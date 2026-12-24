import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { BoutiqueShelf, type ShelfItem } from "@/components/BoutiqueShelf";
import { ShopIcon } from "@/components/ShopIcons";
import { getCategoryRegistry } from "@/lib/categories-server";
import { getBrowseProductsServer } from "@/lib/public-products-server";
import { productPriceLabel } from "@/lib/products";
import { buildProductCollections } from "@/lib/collections";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "3D Boutique",
  description: "Browse KEO Hairven pieces on our virtual shelves, save a favourite and choose your look.",
  alternates: { canonical: "/boutique" },
};
export default async function BoutiquePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; piece?: string }>;
}) {
  const [params, products, categories] = await Promise.all([
    searchParams,
    getBrowseProductsServer(false),
    getCategoryRegistry("products"),
  ]);
  const collections = buildProductCollections(categories.entries, products);
  const category = collections.find((c) => c.id === params.category);
  const items: ShelfItem[] = products
    .filter((p) => !category || p.category === category.id)
    .sort((a, b) => a.featuredOrder - b.featuredOrder)
    .flatMap((p) => {
      const photo = p.media.find((m) => m.actualItem && m.src);
      if (!photo || p.status !== "published" || p.designPreview) return [];
      return [
        {
          id: p.id,
          href: `/products/${p.slug}`,
          product: true,
          title: p.title,
          subtitle: productPriceLabel(p),
          photo,
        },
      ];
    });
  const start = Math.max(
    0,
    items.findIndex((item) => item.id === params.piece),
  );
  return (
    <>
      <SiteHeader />
      <main className="keo-boutique" id="main-content">
        <div className="boutique-head">
          <h1>
            The <em>boutique.</em>
          </h1>
          <Link className="text-link" prefetch={false} href={category?.href || "/products"}>
            <ShopIcon name="grid" size={16} /> Grid view
          </Link>
        </div>
        {items.length ? (
          <>
            <nav className="shelf-categories" aria-label="Boutique collections">
              <Link
                href="/boutique"
                aria-current={!category ? "page" : undefined}
                prefetch={false}
                scroll={false}
              >
                All hair
              </Link>
              {collections.map((c) => (
                <Link
                  key={c.id}
                  href={`/boutique?category=${encodeURIComponent(c.id)}`}
                  aria-current={category?.id === c.id ? "page" : undefined}
                  prefetch={false}
                  scroll={false}
                >
                  {c.title}
                </Link>
              ))}
            </nav>
            <BoutiqueShelf key={category?.id || "all"} items={items} start={start} remember />
          </>
        ) : (
          <div className="section">
            <p>Our next display is in preparation.</p>
            <Link className="text-link" href="/products">
              Visit the shop
            </Link>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
