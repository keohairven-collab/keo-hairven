import { withPreviews } from "@/lib/house-previews";
import { House } from "@/components/house/House";
import { galleryBays } from "@/lib/house";
import type { Metadata } from "next";
import { Suspense } from "react";
import { GalleryExplorer, GallerySkeleton } from "@/components/GalleryExplorer";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { WhatsAppCta } from "@/components/WhatsAppCta";
import { getPublicLooksServer } from "@/lib/public-looks-server";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Browse KEO Hairven hair gallery inspiration and clearly labelled real work, then ask about a look on WhatsApp.",
  alternates: { canonical: "/gallery" },
};

export const dynamic = "force-dynamic";

export default async function GalleryPage({ searchParams }: { searchParams: Promise<{ work?: string }> }) {
  const { work } = await searchParams;
  const looks = await getPublicLooksServer();
  // Lead with the same portrait featured in the home edit when still published.
  const lead = looks.find((look) => look.slug === "look-sp2dml" && !look.generated);
  const ordered = lead ? [lead, ...looks.filter((look) => look.id !== lead.id)] : looks;
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        <House page="gallery" bays={await withPreviews(galleryBays(ordered), work)} piece={work} />
        <section className="shop-title" id="gallery-index">
          <div>
            <div className="keo-kicker">The KEO edit</div>
            <h2>
              The <em>gallery.</em>
            </h2>
          </div>
          <p>
            Save a style for inspiration or ask us about a similar piece. Gallery looks may differ from
            available stock.
          </p>
        </section>
        <section className="section gallery-browse-section">
          <Suspense fallback={<GallerySkeleton />}>
            <GalleryExplorer looks={ordered} />
          </Suspense>
        </section>
        <WhatsAppCta />
      </main>
      <SiteFooter />
    </>
  );
}
