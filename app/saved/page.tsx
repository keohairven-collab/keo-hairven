import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SavedPieces } from "@/components/SavedPieces";
import { getPublicLooksServer } from "@/lib/public-looks-server";
import { getBrowseProductsServer } from "@/lib/public-products-server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Favourites",
  robots: { index: false, follow: false },
  alternates: { canonical: "/saved" },
};

export default async function SavedPage() {
  const [products, looks] = await Promise.all([getBrowseProductsServer(false), getPublicLooksServer()]);
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        <div className="shop-title">
          <div>
            <div className="keo-kicker">Saved on this device</div>
            <h1>
              Your <em>favourites.</em>
            </h1>
          </div>
        </div>
        <SavedPieces products={products} looks={looks} />
      </main>
      <SiteFooter />
    </>
  );
}
