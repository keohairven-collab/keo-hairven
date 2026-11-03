import { test } from "node:test";
import assert from "node:assert/strict";
import { publicProductProjection } from "../lib/public-product-projection.ts";
import type { AdminMediaRecord, AdminProductRecord } from "../lib/admin-product-shared.ts";

const baseProduct: AdminProductRecord = {
  id: "p1", slug: "premium-wig", title: "Premium Wig", category: "bone-straight",
  description: "A verified product listing", priceMode: "quote", currency: "NGN",
  availability: "confirm", mediaIds: ["m1"], variants: [], status: "draft", ownerConfirmed: true, revision: 1,
};
const baseMedia: AdminMediaRecord = {
  id: "m1", secureUrl: "https://example.test/photo.webp", resourceType: "image", alt: "Wig on a mannequin",
};

function assertNoUndefined(value: unknown, path = "root"): void {
  assert.notEqual(value, undefined, `Undefined Firestore value at ${path}`);
  if (Array.isArray(value)) value.forEach((item, i) => assertNoUndefined(item, `${path}.${i}`));
  else if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) assertNoUndefined(item, `${path}.${key}`);
  }
}

test("publishes an uploaded image without optional caption", () => {
  const projection = publicProductProjection(baseProduct, [baseMedia]);
  assertNoUndefined(projection);
  assert.equal(Object.hasOwn(projection.media[0], "caption"), false);
  assert.equal(projection.media[0].alt, "Wig on a mannequin");
});

test("omits blank captions and retains non-empty captions", () => {
  const blank = publicProductProjection(baseProduct, [{ ...baseMedia, caption: "  " }]);
  const captioned = publicProductProjection(baseProduct, [{ ...baseMedia, caption: "  Front view  " }]);
  assertNoUndefined(blank);
  assertNoUndefined(captioned);
  assert.equal(Object.hasOwn(blank.media[0], "caption"), false);
  assert.equal(captioned.media[0].caption, "Front view");
});

test("does not leak undefined optional variant fields", () => {
  const product: AdminProductRecord = {
    ...baseProduct,
    variants: [{ id: "v1", label: "14 inches", priceMode: "quote", lengthInches: undefined,
      sku: undefined, colour: undefined, priceMinor: undefined, minPriceMinor: undefined, maxPriceMinor: undefined }],
  };
  const projection = publicProductProjection(product, [baseMedia]);
  assertNoUndefined(projection);
  assert.equal(projection.variants[0].slug, "premium-wig");
  assert.equal(Object.hasOwn(projection.variants[0], "lengthInches"), false);
});

test("preserves usable variant values and valid focal points", () => {
  const product: AdminProductRecord = {
    ...baseProduct,
    variants: [{ id: "v1", label: "14 inches", priceMode: "fixed", lengthInches: 14,
      colour: "Natural black", sku: "BW-14", priceMinor: 7000000 },
      { id: "v2", label: "16 inches", priceMode: "quote" }],
  };
  const projection = publicProductProjection(product, [{ ...baseMedia, focal: { x: 0.45, y: 0.2 } }]);
  assertNoUndefined(projection);
  assert.equal(projection.variants[0].lengthInches, 14);
  assert.equal(projection.variants[0].priceMinor, 7000000);
  assert.equal(projection.variants[1].slug, "premium-wig-16-inches");
  assert.equal(projection.media[0].focal, "45% 20%");
});
