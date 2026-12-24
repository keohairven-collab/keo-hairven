import { BoutiqueShelf } from "./BoutiqueShelf";
import type { ProductCollection } from "@/lib/collections";

export function MoodStudio({
  collections,
  mode,
  seconds,
}: {
  collections: ProductCollection[];
  mode: "auto" | "click";
  seconds: number;
}) {
  return (
    <BoutiqueShelf
      interval={mode === "auto" ? seconds * 1000 : 0}
      items={collections.map((collection) => ({
        id: collection.id,
        title: collection.title,
        href: collection.href,
        photo: collection.media[0],
        subtitle: `${collection.products} ${collection.products === 1 ? "piece" : "pieces"}`,
      }))}
    />
  );
}
