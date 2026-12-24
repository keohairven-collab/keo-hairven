"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { BrowseProduct } from "@/lib/products";
import { productPriceLabel } from "@/lib/products";
import { filmPoster, isClip } from "@/lib/store-media";
import { Heart } from "./Favourites";
import { ShopIcon } from "./ShopIcons";

export function ProductCard({ product, eager = false }: { product: BrowseProduct; eager?: boolean }) {
  const [failed, setFailed] = useState(false);
  const photo = product.media[0];
  const src = photo && (isClip(photo.src) ? filmPoster(photo.src) : photo.src);
  return (
    <article className="keo-piece">
      <Link href={`/products/${product.slug}`} prefetch={false}>
        <div className="keo-photo">
          {!failed && src ? (
            <Image
              src={src}
              alt={photo.alt === product.title ? "" : photo.alt}
              fill
              loading={eager ? "eager" : "lazy"}
              sizes="(max-width: 700px) 48vw, (max-width: 1050px) 30vw, 23vw"
              style={{
                objectFit: "cover",
                objectPosition: photo.focal === "50% 50%" ? "50% 26%" : photo.focal,
              }}
              onError={() => setFailed(true)}
            />
          ) : (
            <div className="media-fallback">Photo unavailable</div>
          )}
          {product.availability !== "available" && (
            <span className="piece-status">
              {product.availability === "made-to-order"
                ? "Made to order"
                : product.availability === "unavailable"
                  ? "Unavailable"
                  : "Check availability"}
            </span>
          )}
          <span className="card-jump">
            <ShopIcon name="diagonal" />
          </span>
        </div>
        <div className="piece-meta">
          {product.categoryLabel && <span>{product.categoryLabel}</span>}
          <h3>{product.title}</h3>
          <strong>{productPriceLabel(product)}</strong>
        </div>
      </Link>
      {!product.designPreview && <Heart item={`product:${product.id}`} title={product.title} />}
    </article>
  );
}
