import "server-only";
import { cache } from "react";
import { revalidateTag, unstable_cache } from "next/cache";
import type { Firestore } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase-admin";

type PublicKey = "products" | "looks" | "categories-products" | "categories-gallery" |
  "settings" | "faqs" | "starter-faqs" | "chat";

const tag = (key: PublicKey) => `keo-public-${key}`;

// Only call after a successful write. A removed item must disappear on the next read.
export function expirePublic(...keys: PublicKey[]) {
  for (const key of keys) revalidateTag(tag(key), { expire: 0 });
}

// Firestore can retry for much longer than a visitor should wait for a page.
async function bounded<T>(query: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      query,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("Storefront read timed out")), 4500);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

// Only for published data. Keep the cache key independent of the visitor, URL and slug.
// Concurrent misses share an origin read per worker. During a failure, keep checking
// the Data Cache so a previous successful version remains usable on refresh.
export function publicRead<T>(key: PublicKey, read: (db: Firestore) => Promise<T>) {
  let pending: Promise<T> | undefined;
  let retryAt = 0;
  const cached = unstable_cache(
    async () => {
      const db = getAdminDb();
      if (!db || Date.now() < retryAt) throw new Error("Storefront read unavailable");
      if (!pending) {
        pending = bounded(read(db)).catch((error) => {
          retryAt = Date.now() + 60_000;
          const code = error?.code === 8 ? "quota exceeded" : "read failed or timed out";
          console.warn(`[storefront] ${key}: ${code}. Backing off for 60s.`);
          throw new Error(`Storefront ${key} unavailable`);
        }).finally(() => { pending = undefined; });
      }
      return pending;
    },
    ["keo-public-v1", process.env.FIREBASE_PROJECT_ID || "local", key],
    { revalidate: key === "chat" ? 120 : 1800, tags: [tag(key)] },
  );

  // React deduplicates layout/page/metadata calls in the same render. Never store
  // an outage fallback as a valid empty catalogue or try Firestore during a build.
  return cache(async (): Promise<T | undefined> => {
    if (process.env.NEXT_PHASE === "phase-production-build" || !getAdminDb()) return undefined;
    try {
      return await cached();
    } catch {
      return undefined;
    }
  });
}
