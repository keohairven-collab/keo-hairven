import { withPreviews } from "@/lib/house-previews";
import { House } from "@/components/house/House";
import { shopBays } from "@/lib/house";
import { ShopIcon } from "@/components/ShopIcons";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { WhatsAppCta } from "@/components/WhatsAppCta";
import { Campaign, type Film } from "@/components/Campaign";
import { ProductCard } from "@/components/ProductCard";
import { MoodStudio } from "@/components/MoodStudio";
import { MuseTrigger } from "@/components/MuseTrigger";
import { EditorialMarquee } from "@/components/EditorialMarquee";
import { CollectionCards } from "@/components/CollectionCards";
import { getPublicSiteContentServer } from "@/lib/public-content-server";
import { getBrowseProductsServer } from "@/lib/public-products-server";
import { getPublicLooksServer } from "@/lib/public-looks-server";
import { getPublicCategoryRegistry } from "@/lib/public-store-server";
import { buildProductCollections } from "@/lib/collections";
import type { HomeSectionKey } from "@/lib/home-sections";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, content, categories, looks] = await Promise.all([
    getBrowseProductsServer(false),
    getPublicSiteContentServer(),
    getPublicCategoryRegistry("products"),
    getPublicLooksServer(),
  ]);
  const collections = buildProductCollections(categories.entries, products);
  const photos = looks.flatMap((look) => {
    const photo = look.media.find((media) => media.kind === "image" && !look.generated);
    return photo ? [{ look, photo }] : [];
  });
  // Prioritise these existing campaign portraits while they are published.
  // New gallery entries fill any gaps if a look is retired or replaced.
  const preferred = ["look-sp2dml", "look-iialgl", "look-v2bs5m"];
  const galleryPhoto = photos.find((entry) => entry.look.slug === "look-sp2dml")?.photo || photos[0]?.photo;
  const campaign: Film[] = [{ label: "The KEO edit", href: "/collections", media: content.homeHeroMedia }];
  if (content.showNailEditorial) {
    const rank = (slug: string) => (preferred.includes(slug) ? preferred.indexOf(slug) : preferred.length);
    photos
      .sort((a, b) => rank(a.look.slug) - rank(b.look.slug))
      .slice(0, 3)
      .forEach(({ look, photo }) => {
        campaign.push({
          label: look.title.replace(/[✨🔥]/gu, "").trim(),
          href: `/gallery/${look.slug}`,
          media: { ...photo, alt: look.title, kind: "image", caption: "" },
        });
      });
  }
  const featured = [...products].sort((a, b) => a.featuredOrder - b.featuredOrder).slice(0, 4);

  const homeSections: Record<HomeSectionKey, ReactNode> = {
    mood:
      content.showBeautyEdit && collections.length ? (
        <section key="mood" id="hair-edit" className="hall-preview" aria-labelledby="collections-heading">
          <div className="section-heading hall-heading" data-reveal>
            <div>
              <div className="eyebrow">{content.moodEyebrow}</div>
              <h2 id="collections-heading">
                {content.moodHeadingLead} <em>{content.moodHeadingEmphasis}</em>
              </h2>
            </div>
            <div className="section-intro">
              <p>
                {content.moodIntro ===
                "Find your style among our published hair categories. Each image comes from the collection's products."
                  ? "Choose a collection to see its pieces on the shelf."
                  : content.moodIntro}
              </p>
              <Link href="/collections" className="text-link">
                Browse all collections <ShopIcon name="diagonal" size={17} />
              </Link>
            </div>
          </div>
          <MoodStudio
            collections={collections.map((item) => ({ ...item, media: item.media.slice(0, 1) }))}
            mode={content.moodMode}
            seconds={content.moodIntervalSeconds}
          />
        </section>
      ) : null,

    featured: content.showCollection ? (
      <section key="featured" className="section featured-edit" aria-labelledby="featured-heading">
        <div className="section-heading" data-reveal>
          <div>
            <div className="eyebrow">THE KEO SELECTION</div>
            <h2 id="featured-heading">
              Your next <em>favourite.</em>
            </h2>
          </div>
          <Link href="/products" className="text-link">
            Browse the shop <ShopIcon name="diagonal" size={17} />
          </Link>
        </div>
        {featured.length ? (
          <div className="keo-grid">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="collection-preview" data-reveal>
            <div className="collection-preview-photo">
              <Image
                src="/assets/campaign/hair-collection.webp"
                fill
                alt="Editorial inspiration, not available inventory"
                sizes="(max-width: 640px) 100vw, 40vw"
                style={{ objectFit: "cover" }}
              />
              <span>EDITORIAL INSPIRATION</span>
            </div>
            <div className="collection-preview-copy">
              <span className="eyebrow">GOOD HAIR STARTS WITH A CONVERSATION</span>
              <h3>
                Let’s find the
                <br />
                <em>one for you.</em>
              </h3>
              <p>
                Our published catalogue is on its way. Ask KEO about current options or save a little
                inspiration for later.
              </p>
              <MuseTrigger className="text-link">
                Find a starting point with Muse <span aria-hidden="true">✦</span>
              </MuseTrigger>
            </div>
          </div>
        )}
      </section>
    ) : null,

    collections:
      content.showCollections && collections.length ? (
        <section
          key="collections"
          className="section home-collections-edit"
          aria-labelledby="home-collections-heading"
        >
          <div className="section-heading" data-reveal>
            <div>
              <div className="eyebrow">EXPLORE BY CATEGORY</div>
              <h2 id="home-collections-heading">
                Your hair. <em>Your collection.</em>
              </h2>
            </div>
            <div className="section-intro">
              <p>Browse by texture, cut or finish.</p>
              <Link href="/collections" className="text-link">
                Browse collections <ShopIcon name="diagonal" size={17} />
              </Link>
            </div>
          </div>
          <CollectionCards collections={collections.slice(0, 4)} />
          <Link href="/collections" className="button button-outline home-collections-browse">
            Browse all collections <ShopIcon name="diagonal" size={17} />
          </Link>
        </section>
      ) : null,

    gallery: content.showNailEditorial ? (
      <section key="gallery" className="lookbook-feature" aria-labelledby="gallery-feature-heading">
        <div className="lookbook-feature-photo" data-reveal="image">
          {galleryPhoto ? (
            <Image
              src={galleryPhoto.src}
              alt="Style inspiration from the KEO gallery"
              fill
              sizes="(max-width: 640px) 100vw, 55vw"
              style={{ objectFit: "cover", objectPosition: galleryPhoto.focal || "50% 28%" }}
            />
          ) : (
            <Image
              src="/assets/campaign/braids-inspiration.webp"
              alt="Editorial inspiration: long braided hairstyle"
              fill
              sizes="(max-width: 640px) 100vw, 55vw"
              style={{ objectFit: "cover", objectPosition: "50% 28%" }}
            />
          )}
          <span className="lookbook-photo-caption">THE GALLERY / STYLE INSPIRATION</span>
        </div>
        <div className="lookbook-feature-copy" data-reveal>
          <div className="eyebrow">A LITTLE INSPIRATION</div>
          <h2 id="gallery-feature-heading">
            The <em>gallery.</em>
          </h2>
          <p>
            See how the hair moves, falls and frames a face. Save your favourite looks for your next enquiry.
          </p>
          <Link href="/gallery" className="button button-outline">
            Explore the gallery <ShopIcon name="diagonal" size={17} />
          </Link>
          <div className="lookbook-small-note">See a style you love? Ask us about similar options.</div>
        </div>
      </section>
    ) : null,

    manifesto: content.showManifesto ? (
      <section
        key="manifesto"
        className="section brand-manifesto"
        data-reveal
        aria-labelledby="promise-heading"
      >
        <div className="eyebrow">MORE THAN A FINISHING TOUCH</div>
        <h2 id="promise-heading">
          Hair is personal.
          <br />
          <em>So is confidence.</em>
        </h2>
        <div className="manifesto-bottom">
          <span className="manifesto-star" aria-hidden="true">
            ✦
          </span>
          <p>
            It’s how you show up, how you switch things up, how you feel like yourself. At KEO Hairven, we’re
            here to help you explore the possibilities.
          </p>
          <Link href="/about" className="text-link">
            The KEO story <ShopIcon name="diagonal" size={17} />
          </Link>
        </div>
      </section>
    ) : null,

    journey: content.showHowItWorks ? (
      <section key="journey" className="section enquiry-journey" aria-labelledby="journey-heading">
        <div className="journey-heading" data-reveal>
          <div className="eyebrow">YOUR LOOK STARTS HERE</div>
          <h2 id="journey-heading">
            From a little browsing
            <br />
            to <em>“that’s the one.”</em>
          </h2>
          <Link href="/faq" className="text-link">
            A few helpful answers <ShopIcon name="diagonal" size={17} />
          </Link>
        </div>
        <ol className="journey-steps">
          <li data-reveal>
            <span className="journey-number">01</span>
            <h3>Find your look</h3>
            <p>Tap the heart on any style to keep it in your favourites.</p>
          </li>
          <li data-reveal>
            <span className="journey-number">02</span>
            <h3>Make it yours</h3>
            <p>Check the length, colour and lace details on the product page.</p>
          </li>
          <li data-reveal>
            <span className="journey-number">03</span>
            <h3>Let’s talk details</h3>
            <p>Confirm availability, delivery and payment with us directly before you commit.</p>
          </li>
        </ol>
      </section>
    ) : null,
  };

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="keo-home">
        <div className="house-entrance">
          <House page="home" bays={await withPreviews(shopBays(collections, products))} />
        </div>
        <Campaign films={campaign} heading={content.homeHeading} description={content.homeSupportingText} />
        <EditorialMarquee />
        <div id="homepage-sections" className="home-ordered-sections">
          {content.homeSectionOrder.map((sectionKey) => homeSections[sectionKey])}
        </div>
        <WhatsAppCta />
      </main>
      <SiteFooter />
    </>
  );
}
