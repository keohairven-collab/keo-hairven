import "server-only";
import { getCategoryRegistry } from "@/lib/categories-server";
import { defaultCategories, type CategoryGroup, type CategoryRegistry } from "@/lib/category-shared";
import { publicRead } from "@/lib/storefront-cache";

export const readPublicSite = publicRead("settings", async (db) => {
  const site = (await db.collection("publicSettings").doc("site").get()).data();
  return { business: site?.business ?? null, content: site?.content ?? null };
});

const registries = {
  products: publicRead("categories-products", () => getCategoryRegistry("products")),
  gallery: publicRead("categories-gallery", () => getCategoryRegistry("gallery")),
};

// Admin validation still uses the strict registry. A storefront navigation miss
// must never prevent the layout (including the error and 404 pages) from rendering.
export async function getPublicCategoryRegistry(group: CategoryGroup): Promise<CategoryRegistry> {
  const registry = await registries[group]();
  if (registry && Array.isArray(registry.entries)) return registry;
  return { group, revision: 0, entries: defaultCategories[group] };
}
