import type { Metadata } from "next";
import Link from "next/link";
import { ShopIcon } from "@/components/ShopIcons";
import { Suspense, cache } from "react";
import { ProductExplorer, ProductSkeleton } from "@/components/ProductExplorer";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { isProductDesignPreviewEnabled } from "@/lib/products";
import { getBrowseProductsServer } from "@/lib/public-products-server";
import { whatsappUrl } from "@/lib/site";
import { getPublicBusinessServer } from "@/lib/public-business-server";

export const dynamic = "force-dynamic";
const readProducts = cache(getBrowseProductsServer);

export async function generateMetadata(): Promise<Metadata> {
  const previewMode = isProductDesignPreviewEnabled();
  const products = await readProducts(previewMode);
  const previewOnly = products.length === 0 || products.every((product) => product.designPreview);
  return {
    title: "Products",
    description:
      "Browse KEO Hairven catalogue entries and confirm current product details and availability on WhatsApp.",
    alternates: { canonical: "/products" },
    robots: previewOnly ? { index: false, follow: true } : undefined,
  };
}

async function Catalogue() {
  const products = await readProducts(isProductDesignPreviewEnabled());
  return <ProductExplorer products={products} />;
}

export default async function ProductsPage() {
  const business = await getPublicBusinessServer();
  const deliveryUrl = whatsappUrl(
    `Hi KEO Hairven! I’d like to discuss waybill. ${business.deliveryNote}`,
    business.whatsappDigits,
  );

  return (
    <>
      <SiteHeader />
      <main id="main-content">
        <section className="shop-title">
          <div>
            <div className="keo-kicker">The collection</div>
            <h1>
              Shop <em>hair.</em>
            </h1>
          </div>
          <Link href="/boutique" prefetch={false} className="text-link">
            <ShopIcon name="room" /> Enter 3D boutique <ShopIcon name="diagonal" size={16} />
          </Link>
        </section>
        <section className="section product-browse-section">
          <Suspense fallback={<ProductSkeleton />}>
            <Catalogue />
          </Suspense>
        </section>

        <section className="section product-waybill-section">
          <div className="eyebrow">NEED IT SENT TO YOU?</div>
          <h2>
            Ask us about <em>waybill.</em>
          </h2>
          <p>{business.deliveryNote}</p>
          <a className="button button-outline" href={deliveryUrl} target="_blank" rel="noopener noreferrer">
            {business.whatsappDigits ? "Discuss delivery" : "Contact KEO"}{" "}
            <ShopIcon name="diagonal" size={17} />
          </a>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
