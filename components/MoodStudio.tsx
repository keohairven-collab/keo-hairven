"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { ProductCollection } from "@/lib/collections";
import { CollectionMediaStage } from "./CollectionMediaStage";
import { ShopIcon } from "./ShopIcons";

export function MoodStudio({
  collections,
  mode,
  seconds,
}: {
  collections: ProductCollection[];
  mode: "auto" | "click";
  seconds: number;
}) {
  const [active, setActive] = useState(0);
  const [exploring, setExploring] = useState(false);
  useEffect(() => {
    if (
      exploring ||
      mode !== "auto" ||
      collections.length < 2 ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const interval = setInterval(() => setActive((n) => (n + 1) % collections.length), seconds * 1000);
    return () => clearInterval(interval);
  }, [mode, seconds, exploring, collections.length]);
  const current = collections[active] || collections[0];
  if (!current) return null;
  const link = (id: string) => "/boutique?category=" + encodeURIComponent(id);
  return (
    <div className="house-edit">
      <Link
        key={current.id}
        href={link(current.id)}
        className="edit-card-image"
        aria-label={"Visit " + current.title}
      >
        <CollectionMediaStage media={current.media} sizes="(max-width: 720px) 95vw, 44vw" />
      </Link>
      <nav
        aria-label="View a collection in the boutique"
        onPointerEnter={() => setExploring(true)}
        onPointerLeave={() => setExploring(false)}
      >
        {collections.map((c, i) => (
          <Link
            href={link(c.id)}
            prefetch={false}
            key={c.id}
            className={i === active ? "in-light" : ""}
            onFocus={() => {
              setExploring(true);
              setActive(i);
            }}
            onPointerEnter={() => setActive(i)}
          >
            <small>{String(i + 1).padStart(2, "0")}</small>
            {c.title}
            <small>{c.products}</small>
            <ShopIcon name="diagonal" />
          </Link>
        ))}
      </nav>
    </div>
  );
}
