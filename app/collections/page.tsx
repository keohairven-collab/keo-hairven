import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { WhatsAppCta } from "@/components/WhatsAppCta";
import { CollectionCards } from "@/components/CollectionCards";
import { buildProductCollections } from "@/lib/collections";
import { getBrowseProductsServer } from "@/lib/public-products-server";
import { getCategoryRegistry } from "@/lib/categories-server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Collections",
  description: "Browse KEO Hairven product categories and their published wigs, hair extensions and bundles.",
  alternates: { canonical: "/collections" },
};
export default async function CollectionsPage() {
  const [products, categoryRegistry] = await Promise.all([getBrowseProductsServer(false), getCategoryRegistry("products")]);
  const collections = buildProductCollections(categoryRegistry.entries, products);
  return <><SiteHeader /><main id="main-content">
    <section className="section collections-heading-section">
      <div className="eyebrow">CURATED FROM THE LIVE CATALOGUE</div>
      <h1>A look for<br /><em>every you.</em></h1>
      <p>Each collection is one of our hair product categories. The images come directly from published products, and change as new pieces are added.</p>
    </section>
    <section className="section collections-browse-section" aria-label="Hair product collections">
      {collections.length ? <><CollectionCards collections={collections} full /><p className="editorial-disclosure">Product images are taken from published catalogue items. Confirm exact availability, options and pricing before ordering.</p></> :
        <div className="product-empty"><div className="eyebrow">COLLECTIONS COMING SOON</div><h2>Beautiful pieces<br /><em>are on their way.</em></h2><p>Collections will appear here as soon as products with confirmed images are published.</p><Link href="/products" className="button button-primary">Browse all products <span aria-hidden="true">↗</span></Link></div>}
    </section>
    <WhatsAppCta />
  </main><SiteFooter /></>;
}
