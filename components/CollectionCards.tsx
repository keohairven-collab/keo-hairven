import { ShopIcon } from "@/components/ShopIcons";
import Link from "next/link";
import { CollectionMediaStage } from "@/components/CollectionMediaStage";
import type { ProductCollection } from "@/lib/collections";

export function CollectionCards({
  collections,
  full = false,
}: {
  collections: ProductCollection[];
  full?: boolean;
}) {
  return (
    <div className={`edit-grid live-collection-grid ${full ? "edit-grid-full" : ""}`}>
      {collections.map((collection, index) => (
        <Link
          prefetch={false}
          className="edit-card live-collection-card"
          href={collection.href}
          key={collection.id}
        >
          <div className="edit-card-image">
            <CollectionMediaStage
              eager={full && index < 2}
              media={collection.media.slice(0, 4)}
              sizes={full ? "(max-width: 640px) 100vw, 50vw" : "(max-width: 640px) 50vw, 25vw"}
            />
          </div>
          <div className="edit-card-label">
            <h3>{collection.title}</h3>
            <ShopIcon name="diagonal" size={17} />
          </div>
          {!collection.description.endsWith("products and their current options.") && (
            <p>{collection.description}</p>
          )}
          <small className="collection-product-count">
            {collection.products} {collection.products === 1 ? "product" : "products"}
          </small>
        </Link>
      ))}
    </div>
  );
}
