import Link from "next/link";
import { CollectionMediaStage } from "@/components/CollectionMediaStage";
import type { ProductCollection } from "@/lib/collections";

export function CollectionCards({ collections, full = false }: { collections: ProductCollection[]; full?: boolean }) {
  return <div className={`edit-grid live-collection-grid ${full ? "edit-grid-full" : ""}`}>
    {collections.map((collection) => <Link aria-label={`Browse ${collection.title}: ${collection.products} published products`} className="edit-card live-collection-card" href={collection.href} key={collection.id}>
      <div className="edit-card-image">
        <CollectionMediaStage media={collection.media} sizes={full ? "(max-width: 640px) 100vw, 50vw" : "(max-width: 640px) 50vw, 25vw"} />
        <span className="edit-card-action" aria-hidden="true">↗</span>
        <span className="edit-card-hint">Browse category</span>
      </div>
      <div className="edit-card-label"><h3>{collection.title}</h3><span aria-hidden="true">↗</span></div>
      <p>{collection.description}</p>
      <small className="collection-product-count">{collection.products} {collection.products === 1 ? "product" : "products"}</small>
    </Link>)}
  </div>;
}
