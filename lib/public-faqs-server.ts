import { getStarterSuppressions } from "@/lib/categories-server";
import { readPublicSite } from "@/lib/public-store-server";
import { publicRead } from "@/lib/storefront-cache";
import "server-only";
import { getAdminDb } from "@/lib/firebase-admin";
import { publicFaqs, type FaqItem } from "@/lib/faqs";

function fromDoc(id: string, raw: Record<string, any>): (FaqItem & { sortOrder: number }) | null {
  if (typeof raw.question !== "string" || typeof raw.answer !== "string") return null;
  const category = ["getting-started", "appointments", "products-pricing", "waybill-delivery"].includes(raw.group)
    ? raw.group as FaqItem["category"]
    : "getting-started";
  return {
    id,
    category,
    question: raw.question.trim(),
    answer: raw.answer.trim(),
    sortOrder: Number.isFinite(raw.sortOrder) ? Number(raw.sortOrder) : 100,
  };
}

const readPublishedFaqs = publicRead("faqs", async (db) => {
  const snap = await db.collection("publicFaqs").limit(100).get();
  return snap.docs
    .map((doc) => fromDoc(doc.id, doc.data()))
    .filter((item): item is FaqItem & { sortOrder: number } => Boolean(item))
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map(({ sortOrder: _sortOrder, ...faq }) => faq);
});

const readStarterFaqs = publicRead("starter-faqs", async () => {
  const suppressed = await getStarterSuppressions("faqs");
  return publicFaqs.filter((item) => !suppressed.has(item.id));
});

export async function getPublicFaqsServer(): Promise<FaqItem[]> {
  if (!getAdminDb()) return publicFaqs;
  const site = await readPublicSite();
  if (!site) return [];
  const faqs = site.content?.published === true ? await readPublishedFaqs() : await readStarterFaqs();
  return faqs ?? [];
}
