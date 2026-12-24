"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { BrandSelect } from "./BrandSelect";
import { useCategoryOptions } from "./CategoryProvider";
import { MuseTrigger } from "./MuseTrigger";
import { ProductCard } from "./ProductCard";
import { ShopIcon } from "./ShopIcons";
import type { BrowseProduct } from "@/lib/products";
import { searchCatalogue, type Sort } from "@/lib/catalogue";

const sorts = [
  { value: "featured", label: "Featured" },
  { value: "price-low", label: "Price, low to high" },
  { value: "price-high", label: "Price, high to low" },
  { value: "title", label: "Name, A–Z" },
] as const;
const budgets = [
  { value: "", label: "Any price" },
  { value: "100000", label: "Up to ₦100,000" },
  { value: "200000", label: "Up to ₦200,000" },
  { value: "300000", label: "Up to ₦300,000" },
  { value: "500000", label: "Up to ₦500,000" },
] as const;
const batch = 16;

export function ProductSkeleton() {
  return (
    <div className="keo-grid" aria-label="Loading products" aria-busy="true">
      {[1, 2, 3, 4].map((i) => (
        <div className="keo-photo" key={i} />
      ))}
    </div>
  );
}
export function ProductExplorer({ products }: { products: BrowseProduct[] }) {
  const categories = useCategoryOptions("products", "All hair", "all");
  const tabs = useRef<HTMLDivElement>(null);
  const params = useSearchParams();
  const [search, setSearch] = useState("");
  const category = categories.find((c) => c.value === params.get("category"))?.value || "all";
  useEffect(() => {
    const bar = tabs.current;
    const current = bar?.querySelector("button[aria-pressed=true]");
    if (bar && current)
      bar.scrollLeft += current.getBoundingClientRect().left - (bar.clientWidth - current.clientWidth) / 2;
  }, [category]);
  const sort: Sort = sorts.find((s) => s.value === params.get("sort"))?.value || "featured";
  const budget = budgets.find((s) => s.value === params.get("budget"))?.value || "";
  const visible = Math.max(batch, Math.min(products.length, Number(params.get("show")) || batch));
  const filtered = useMemo(
    () => searchCatalogue(products, category, sort, search, Number(budget) * 100),
    [products, category, sort, search, budget],
  );
  // The complete public list is already here. Keep back/forward and shared
  // filter URLs without refetching the catalogue on each filter change.
  function update(name: string, value: string) {
    const next = new URLSearchParams(window.location.search);
    if (name !== "show") next.delete("show");
    if (value && value !== "featured" && value !== "all") next.set(name, value);
    else next.delete(name);
    const url = "/products" + (next.size ? "?" + next.toString() : "");
    if (name === "show") window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
  }
  function reset() {
    setSearch("");
    window.history.pushState(null, "", "/products");
  }
  if (!products.length)
    return (
      <div className="product-empty">
        <h2>
          More hair is <em>on the way.</em>
        </h2>
        <p>Ask us about the look you have in mind.</p>
        <div className="empty-actions">
          <Link href="/contact" className="button button-primary">
            Contact KEO
          </Link>
          <MuseTrigger className="text-link">Ask KEO Muse</MuseTrigger>
        </div>
      </div>
    );
  return (
    <>
      <div ref={tabs} className="shop-tabs" role="group" aria-label="Hair collection">
        {categories
          .filter(
            (c) => c.value === "all" || category === c.value || products.some((p) => p.category === c.value),
          )
          .map((c) => (
            <button
              type="button"
              key={c.value}
              aria-pressed={category === c.value}
              onClick={() => update("category", c.value)}
            >
              {c.label}
            </button>
          ))}
      </div>
      <div className="shop-filters">
        <label className="keo-search">
          <ShopIcon name="search" />
          <span className="sr-only">Search hair</span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search length, colour, texture or code"
            autoComplete="off"
          />
        </label>
        <BrandSelect
          value={budget}
          options={budgets}
          onChange={(v) => update("budget", v)}
          ariaLabel="Filter by budget"
        />
        <BrandSelect
          value={sort}
          options={sorts}
          onChange={(v) => update("sort", v)}
          ariaLabel="Sort products"
        />
      </div>
      <div className="shop-count">
        <span role="status">
          {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
          {budget && " · Based on starting prices"}
        </span>
        {(search || category !== "all" || budget || sort !== "featured") && (
          <button type="button" onClick={reset}>
            Clear filters
          </button>
        )}
      </div>
      {filtered.length > 0 ? (
        <>
          <div className="keo-grid">
            {filtered.slice(0, visible).map((p, i) => (
              <ProductCard eager={i < 4} key={p.id} product={p} />
            ))}
          </div>
          {filtered.length > visible && (
            <div className="shop-more">
              <span>
                Showing {visible} of {filtered.length}
              </span>
              <button
                type="button"
                className="button button-outline"
                onClick={() => update("show", String(visible + batch))}
              >
                Show more hair <ShopIcon name="plus" size={16} />
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="product-empty">
          <h2>
            No matching <em>pieces.</em>
          </h2>
          <p>Try a different length, colour or budget.</p>
          <button type="button" className="button button-outline" onClick={reset}>
            View all hair
          </button>
        </div>
      )}
    </>
  );
}
