import { ShopIcon } from "@/components/ShopIcons";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { WhatsAppCta } from "@/components/WhatsAppCta";
import { CollectionCards } from "@/components/CollectionCards";
import { buildProductCollections } from "@/lib/collections";
import { getBrowseProductsServer } from "@/lib/public-products-server";
import { getPublicCategoryRegistry } from "@/lib/public-store-server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Collections",
  description: "Browse KEO Hairven product categories and their published wigs, hair extensions and bundles.",
  alternates: { canonical: "/collections" },
};
export default async function CollectionsPage() {
  const [products, categoryRegistry] = await Promise.all([
    getBrowseProductsServer(false),
    getPublicCategoryRegistry("products"),
  ]);
  const collections = buildProductCollections(categoryRegistry.entries, products);
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        <section className="shop-title">
          <div>
            <div className="keo-kicker">Explore by style</div>
            <h1>
              The <em>collections.</em>
            </h1>
          </div>
          <Link href="/boutique" className="text-link">
            Enter 3D boutique <ShopIcon name="diagonal" size={17} />
          </Link>
        </section>
        <section className="section collections-browse-section" aria-label="Hair product collections">
          {collections.length ? (
            <>
              <nav className="collection-directory" aria-label="Jump to a shelf">
                {collections.map((c, i) => (
                  <Link prefetch={false} key={c.id} href={"/boutique?category=" + encodeURIComponent(c.id)}>
                    <small>{String(i + 1).padStart(2, "0")}</small>
                    {c.title} <ShopIcon name="diagonal" size={14} />
                  </Link>
                ))}
              </nav>
              <CollectionCards collections={collections} full />
              <p className="editorial-disclosure">
                Please confirm current prices and availability with us before ordering.
              </p>
            </>
          ) : (
            <div className="product-empty">
              <div className="eyebrow">COLLECTIONS COMING SOON</div>
              <h2>
                Beautiful pieces
                <br />
                <em>are on their way.</em>
              </h2>
              <p>Collections will appear here as soon as products with confirmed images are published.</p>
              <Link href="/products" className="button button-primary">
                Browse all products <ShopIcon name="diagonal" size={17} />
              </Link>
            </div>
          )}
        </section>
        <WhatsAppCta />
      </main>
      <SiteFooter />
    </>
  );
}
