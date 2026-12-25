import { withPreviews } from "@/lib/house-previews";
import { House } from "@/components/house/House";
import { shopBays } from "@/lib/house";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getPublicCategoryRegistry } from "@/lib/public-store-server";
import { getBrowseProductsServer } from "@/lib/public-products-server";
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
    getPublicCategoryRegistry("products"),
  ]);
  const collections = buildProductCollections(categories.entries, products);
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        <House
          page="boutique"
          bays={await withPreviews(shopBays(collections, products), params.piece, params.category)}
          piece={params.piece}
          category={params.category}
        />
      </main>
      <SiteFooter />
    </>
  );
}
