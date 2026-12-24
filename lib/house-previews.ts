import "server-only";
import type { Bay, Exhibit } from "./house";

// Only cache versioned, public photos on the store's media host. Image data
// lives in the delivery cache. No customer imagery is copied into Git.
const photo =
  /^https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/v\d+\/[\w/-]+\.(?:jpe?g|png|webp|avif)$/i;

async function preview(item: Exhibit) {
  if (!photo.test(item.src)) return;
  const url = item.src.replace("/image/upload/", "/image/upload/c_limit,w_144,h_256,q_65,f_webp/");
  try {
    const res = await fetch(url, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(1100),
      redirect: "error",
    });
    if (!res.ok || res.headers.get("content-type") !== "image/webp") return;
    const data = await res.arrayBuffer();
    if (data.byteLength > 0 && data.byteLength <= 12000)
      return "data:image/webp;base64," + Buffer.from(data).toString("base64");
  } catch {
    // The normal image pipeline will supply the full print on a cache miss.
  }
}

// The opening window is bounded even when a new category contains hundreds
// of styles. A deep-linked piece takes precedence over background scenery.
export async function withPreviews(bays: Bay[], piece?: string, category?: string) {
  const chosen = bays.flatMap((b) => b.items).find((p) => p.id === piece);
  const near = bays.find((b) => b.id === category || (chosen && b.items.includes(chosen)));
  const candidates = [
    ...(chosen ? [chosen] : []),
    ...(near?.items.slice(0, 3) || []),
    ...bays.flatMap((b) => b.items.slice(0, 3)),
  ];
  const opening = Array.from(new Set(candidates)).slice(0, 12);
  const previews = new Map<Exhibit, string>();
  await Promise.all(
    opening.map(async (p) => {
      const src = await preview(p);
      if (src) previews.set(p, src);
    }),
  );
  return bays.map((b) => ({
    ...b,
    items: b.items.map((item) => (previews.has(item) ? { ...item, preview: previews.get(item) } : item)),
  }));
}
