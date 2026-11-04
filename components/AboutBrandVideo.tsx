import { ManagedEditorialMedia } from "@/components/ManagedEditorialMedia";
import { defaultPublicSiteContent, type SiteContentMedia } from "@/lib/site-content";

/** Visibility and reduced-motion behavior are managed by the shared media component. */
export function AboutBrandVideo({ media = defaultPublicSiteContent.aboutMedia }: { media?: SiteContentMedia }) {
  return <ManagedEditorialMedia media={media} className="about-bag-figure about-bag-frame" priority />;
}
