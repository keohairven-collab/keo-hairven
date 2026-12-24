"use client";
import Link from "next/link";
import type { PublicLook } from "@/lib/gallery";
import { Heart } from "./Favourites";
import { ManagedEditorialMedia } from "./ManagedEditorialMedia";
import { ShopIcon } from "./ShopIcons";

export function LookTile({ look, priority = false }: { look: PublicLook; priority?: boolean }) {
  const media = look.media.find((m) => m.kind === "video") || look.media[0];
  const still = look.media.find((m) => m.kind === "image");
  return (
    <article className="look-tile">
      <Link href={`/gallery/${look.slug}`} prefetch={false}>
        {media ? (
          <ManagedEditorialMedia
            priority={priority}
            className="look-portrait"
            media={{ ...media, caption: "", poster: media.poster || still?.src }}
          />
        ) : (
          <div className="look-portrait media-fallback">Photo unavailable</div>
        )}
        <div className="look-caption">
          <div>
            <span>
              {look.categoryLabel} · {look.generated ? "Inspiration" : look.provenanceLabel}
            </span>
            <h3>{look.title}</h3>
          </div>
          <ShopIcon name="diagonal" />
        </div>
      </Link>
      <Heart item={`look:${look.id}`} title={look.title} />
    </article>
  );
}
