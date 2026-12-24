"use client";
import { useCategoryOptions } from "./CategoryProvider";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import type { PublicLook } from "@/lib/gallery";
import { LookTile } from "./LookTile";
import { ShopIcon } from "./ShopIcons";

export function GallerySkeleton() {
  return (
    <div className="look-grid" aria-busy="true" aria-label="Loading looks">
      {[1, 2, 3].map((i) => (
        <div className="look-portrait" key={i} />
      ))}
    </div>
  );
}
export function GalleryExplorer({ looks }: { looks: PublicLook[] }) {
  const categories = useCategoryOptions("gallery", "All looks", "all");
  const params = useSearchParams();
  const category = categories.find((c) => c.value === params.get("category"))?.value || "all";
  const [search, setSearch] = useState(params.get("q") || "");
  const terms = search.toLowerCase().trim().split(/\s+/);
  const filtered = looks.filter(
    (look) =>
      (category === "all" || look.category === category) &&
      terms.every((t) =>
        [look.title, look.categoryLabel, look.reference, ...look.tags].join(" ").toLowerCase().includes(t),
      ),
  );
  function choose(value: string) {
    const path = value === "all" ? "/gallery" : "/gallery?category=" + encodeURIComponent(value);
    window.history.pushState(null, "", path);
  }
  const reset = () => {
    setSearch("");
    choose("all");
  };
  return (
    <>
      <div className="look-filters">
        <div className="shop-tabs" role="group" aria-label="Look category">
          {categories
            .filter(
              (c) => c.value === "all" || category === c.value || looks.some((l) => l.category === c.value),
            )
            .map((c) => (
              <button
                key={c.value}
                type="button"
                aria-pressed={category === c.value}
                onClick={() => choose(c.value)}
              >
                {c.label}
              </button>
            ))}
        </div>
        <label className="keo-search">
          <ShopIcon name="search" />
          <span className="sr-only">Search looks</span>
          <input
            type="search"
            placeholder="Search looks"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoComplete="off"
          />
        </label>
      </div>
      <div className="shop-count">
        <span role="status">
          {filtered.length} {filtered.length === 1 ? "look" : "looks"}
        </span>
        {(search || category !== "all") && (
          <button type="button" onClick={reset}>
            Clear filters
          </button>
        )}
      </div>
      {filtered.length ? (
        <div className="look-grid">
          {filtered.map((look, i) => (
            <LookTile priority={i === 0} key={look.id} look={look} />
          ))}
        </div>
      ) : (
        <div className="product-empty">
          <h2>
            No matching <em>looks.</em>
          </h2>
          <p>Try a different style or category.</p>
          <button className="button button-outline" type="button" onClick={reset}>
            View all looks
          </button>
        </div>
      )}
    </>
  );
}
