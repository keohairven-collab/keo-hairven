/** Product categories are the only source of public collection names and order.
 * A collection is a view onto published products, never a separate catalogue.
 * Do not fall back to campaign or unverified imagery when a category is empty.
 */
import type { CategoryEntry } from "./category-shared";
import type { BrowseProduct } from "./products";

export type CollectionMedia = {
  src: string;
  alt: string;
  kind: "image" | "video";
  poster?: string;
  focal?: string;
  productSlug: string;
  productTitle: string;
};

export type ProductCollection = {
  id: string;
  title: string;
  description: string;
  href: string;
  products: number;
  media: CollectionMedia[];
};

const knownVideo = (url: string) => /\.(mp4|webm|mov)(?:[?#]|$)/i.test(url) || /\/video\/upload\//i.test(url);

export function buildProductCollections(entries: readonly CategoryEntry[], products: readonly BrowseProduct[]): ProductCollection[] {
  return entries.flatMap((category) => {
    const published = products.filter((product) => product.category === category.id && product.status === "published" && !product.designPreview);
    const mediaSets: CollectionMedia[][] = published.map((product) => product.media
      .filter((item) => typeof item.src === "string" && item.src.trim().length > 0 && item.actualItem)
      .map((item) => ({
        src: item.src,
        alt: item.alt || product.title,
        kind: knownVideo(item.src) ? "video" as const : "image" as const,
        focal: item.focal,
        productSlug: product.slug,
        productTitle: product.title,
      })));
    // Alternate products first, then additional pictures of each product.
    const media: CollectionMedia[] = [];
    for (let index = 0; index < Math.max(0, ...mediaSets.map((set) => set.length)); index++) {
      for (const set of mediaSets) if (set[index]) media.push(set[index]);
    }
    // No photo or video? Keep the catalogue honest: do not display a misleading campaign image.
    const seen = new Set<string>();
    const distinctMedia = media.filter((item) => {
      const url = item.src.trim();
      if (seen.has(url)) return false;
      seen.add(url);
      return true;
    });
    if (!published.length || !distinctMedia.length) return [];
    return [{
      id: category.id,
      title: category.label,
      description: category.description?.trim() || `Explore ${category.label.toLowerCase()} products and their current options.`,
      href: `/products?category=${encodeURIComponent(category.id)}`,
      products: published.length,
      media: distinctMedia,
    }];
  });
}
