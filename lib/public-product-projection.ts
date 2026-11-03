import type { AdminMediaRecord, AdminProductRecord } from "./admin-product-shared.ts";

function slugFragment(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "product";
}

/**
 * Construct a Firestore-safe public projection without writing undefined
 * values. Admin documents may deserialize optional media and variant fields
 * as undefined, but Firestore does not accept them in transaction.set().
 * Keeping this builder independent of firebase-admin makes it testable.
 */
export function publicProductProjection(product: AdminProductRecord, media: AdminMediaRecord[]) {
  const productImages = media.filter((item) => item.resourceType === "image" && item.secureUrl);
  const variants = product.variants.length
    ? product.variants.map((variant, index) => ({
        id: variant.id || `option-${index + 1}`,
        label: variant.label,
        priceMode: variant.priceMode,
        ...(Number.isFinite(variant.lengthInches) ? { lengthInches: variant.lengthInches } : {}),
        ...(typeof variant.colour === "string" && variant.colour.trim() ? { colour: variant.colour.trim() } : {}),
        ...(typeof variant.sku === "string" && variant.sku.trim() ? { sku: variant.sku.trim() } : {}),
        ...(Number.isInteger(variant.priceMinor) ? { priceMinor: variant.priceMinor } : {}),
        ...(Number.isInteger(variant.minPriceMinor) ? { minPriceMinor: variant.minPriceMinor } : {}),
        ...(Number.isInteger(variant.maxPriceMinor) ? { maxPriceMinor: variant.maxPriceMinor } : {}),
        title: `${product.title}${variant.label ? ` — ${variant.label}` : ""}`,
        slug: index === 0 ? product.slug : `${product.slug}-${slugFragment(variant.label || `option-${index + 1}`)}`,
      }))
    : [{
        id: `${product.id}-default`,
        label: "Standard",
        priceMode: product.priceMode,
        ...(Number.isInteger(product.priceMinor) ? { priceMinor: product.priceMinor } : {}),
        ...(Number.isInteger(product.minPriceMinor) ? { minPriceMinor: product.minPriceMinor } : {}),
        ...(Number.isInteger(product.maxPriceMinor) ? { maxPriceMinor: product.maxPriceMinor } : {}),
        title: product.title,
        slug: product.slug,
      }];

  return {
    id: product.id,
    slug: product.slug,
    title: product.title,
    category: product.category,
    description: product.description,
    productType: product.productType || "",
    hairMaterial: product.hairMaterial || "",
    hairTexture: product.hairTexture || "",
    hairColour: product.hairColour || "",
    hairDensity: product.hairDensity || "",
    laceType: product.laceType || "",
    sku: product.sku || "",
    careInstructions: product.careInstructions || "",
    priceMode: product.priceMode,
    ...(Number.isInteger(product.priceMinor) ? { priceMinor: product.priceMinor } : {}),
    ...(Number.isInteger(product.minPriceMinor) ? { minPriceMinor: product.minPriceMinor } : {}),
    ...(Number.isInteger(product.maxPriceMinor) ? { maxPriceMinor: product.maxPriceMinor } : {}),
    currency: "NGN" as const,
    availability: product.availability,
    ownerConfirmed: true,
    status: "published" as const,
    featuredOrder: 100,
    media: productImages.map((item) => ({
      src: item.secureUrl,
      alt: item.alt,
      // An optional blank caption must be omitted, not written as undefined.
      ...(typeof item.caption === "string" && item.caption.trim() ? { caption: item.caption.trim() } : {}),
      focal: item.focal && Number.isFinite(item.focal.x) && Number.isFinite(item.focal.y)
        ? `${Math.round(item.focal.x * 100)}% ${Math.round(item.focal.y * 100)}%`
        : "50% 50%",
      actualItem: true,
    })),
    variants,
  };
}
