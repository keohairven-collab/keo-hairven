import { createHash } from "node:crypto";

/**
 * Stable reference codes for new and legacy products.
 * The Firestore document ID supplies the product's identity, so renaming a
 * product or changing its category does not silently change its reference.
 * Custom codes entered by an admin take precedence.
 */
const categoryCodes: Record<string, string> = {
  "bone-straight": "BS",
  "braided-wigs": "BW",
  "hair-extensions": "EXT",
  bundles: "BND",
};

export type ReferenceVariant = { id: string; sku?: string };
export type ReferenceProduct<V extends ReferenceVariant> = {
  category: string;
  sku?: string;
  variants: V[];
};

const nonempty = (value: unknown) => typeof value === "string" ? value.trim() : "";

export function automaticProductReference(documentId: string, category: string): string {
  if (!documentId.trim()) throw new Error("A saved product ID is required to generate a reference.");
  // Hash the full case-sensitive Firestore ID; uppercasing the ID itself could
  // otherwise collapse distinct IDs that differ only by case.
  const suffix = createHash("sha256").update(documentId).digest("hex").slice(0, 16).toUpperCase();
  return `KEO-${categoryCodes[category] || "PRD"}-${suffix}`;
}

export function automaticVariantReference(productReference: string, variantId: string): string {
  const suffix = createHash("sha256").update(variantId).digest("hex").slice(0, 8).toUpperCase();
  return `${productReference.slice(0, 71)}-${suffix}`;
}

/** Missing references are filled once and existing/custom values are preserved. */
export function withProductReferences<V extends ReferenceVariant>(
  product: ReferenceProduct<V>,
  documentId: string,
  existing?: Partial<ReferenceProduct<ReferenceVariant>>,
): { sku: string; variants: (V & { sku: string })[] } {
  const sku = nonempty(product.sku) || nonempty(existing?.sku) || automaticProductReference(documentId, product.category);
  const previous = new Map((existing?.variants || []).map((item) => [item.id, nonempty(item.sku)]));
  const variants = product.variants.map((variant) => ({
    ...variant,
    sku: nonempty(variant.sku) || previous.get(variant.id) || automaticVariantReference(sku, variant.id),
  }));
  return { sku, variants };
}
