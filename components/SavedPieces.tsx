"use client";
import Link from "next/link";
import type { BrowseProduct } from "@/lib/products";
import type { PublicLook } from "@/lib/gallery";
import { useFavourites, removeFavourites } from "./Favourites";
import { LookTile } from "./LookTile";
import { ProductCard } from "./ProductCard";

export function SavedPieces({ products, looks }: { products: BrowseProduct[]; looks: PublicLook[] }) {
  const saved = useFavourites();
  const pieces = products.filter((p) => saved.has("product:" + p.id));
  const styles = looks.filter((l) => saved.has("look:" + l.id));
  const valid = new Set([...pieces.map((p) => "product:" + p.id), ...styles.map((l) => "look:" + l.id)]);
  const missing = [...saved].filter((id) => !valid.has(id));
  return (
    <div className="section saved-pieces">
      <div
        className={
          pieces.length && styles.length && pieces.length <= 2 && styles.length <= 2
            ? "saved-pair"
            : undefined
        }
      >
        {pieces.length > 0 && (
          <section>
            <h2>Hair</h2>
            <div className="keo-grid">
              {pieces.map((product, i) => (
                <ProductCard eager={i < 2} product={product} key={product.id} />
              ))}
            </div>
          </section>
        )}
        {styles.length > 0 && (
          <section>
            <h2>Gallery looks</h2>
            <div className="look-grid">
              {styles.map((look, i) => (
                <LookTile priority={i === 0} look={look} key={look.id} />
              ))}
            </div>
          </section>
        )}
      </div>
      {missing.length > 0 && (
        <div className="shop-count">
          <p>
            {missing.length} saved {missing.length === 1 ? "item is" : "items are"} currently unavailable.
          </p>
          <button type="button" onClick={() => removeFavourites(missing)}>
            Remove unavailable
          </button>
        </div>
      )}
      {!saved.size && (
        <div className="saved-start">
          <h2>
            Keep the looks <em>you love.</em>
          </h2>
          <p>Tap the heart on a piece or gallery look to save it here.</p>
          <Link className="button button-primary" href="/products">
            Shop all hair
          </Link>
          <Link className="text-link" href="/gallery">
            Explore the gallery
          </Link>
        </div>
      )}
    </div>
  );
}
