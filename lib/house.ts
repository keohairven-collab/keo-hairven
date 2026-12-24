import type { ProductCollection } from "./collections";
import type { PublicLook } from "./gallery";
import { productPriceLabel, type BrowseProduct } from "./products";
import { filmPoster, isClip } from "./store-media";

export type Exhibit = {
  id: string;
  title: string;
  caption: string;
  href: string;
  src: string;
  focal?: string;
  preview?: string;
};
export type Bay = { name: string; id: string; href: string; items: Exhibit[] };

export function shopBays(collections: ProductCollection[], products: BrowseProduct[]): Bay[] {
  return collections.flatMap(({ id, title, href }) => {
    const items = products
      .filter((p) => p.category === id && p.status === "published" && !p.designPreview)
      .sort((a, b) => a.featuredOrder - b.featuredOrder)
      .flatMap((p) => {
        const photo =
          p.media.find((m) => m.actualItem && m.src && !isClip(m.src)) ||
          p.media.find((m) => m.actualItem && m.src);
        if (!photo) return [];
        const src = isClip(photo.src) ? filmPoster(photo.src) : photo.src;
        return [
          {
            id: p.id,
            title: p.title,
            caption: productPriceLabel(p),
            href: "/products/" + p.slug,
            src: src || "",
            focal: photo.focal,
          },
        ];
      });
    return items.length ? [{ name: title, id, href, items }] : [];
  });
}

export function galleryBays(looks: PublicLook[]): Bay[] {
  return looks.flatMap((look) => {
    const frame = look.media.find((m) => m.kind === "image") || look.media[0];
    if (!frame || look.status !== "published") return [];
    const src = frame.kind === "video" ? filmPoster(frame.src, frame.poster) : frame.src;
    const href = "/gallery/" + look.slug;
    return [
      {
        id: look.id,
        name: look.title,
        href,
        items: [
          {
            id: look.id,
            title: look.title,
            caption: look.provenanceLabel,
            href,
            src: src || "",
            focal: frame.focal,
          },
        ],
      },
    ];
  });
}
