import { test } from "node:test";
import assert from "node:assert/strict";
import { automaticProductReference, automaticVariantReference, withProductReferences } from "../lib/product-reference.ts";

test("creates stable category-specific product references from saved IDs", () => {
  const code = automaticProductReference("abcDef123456", "bone-straight");
  assert.match(code, /^KEO-BS-[0-9A-F]{16}$/);
  assert.equal(code, automaticProductReference("abcDef123456", "bone-straight"));
  assert.notEqual(code, automaticProductReference("ABCDEF123456", "bone-straight"));
  assert.match(automaticProductReference("anotherDoc", "bundles"), /^KEO-BND-/);
  assert.match(automaticProductReference("anotherDoc", "unlisted-category"), /^KEO-PRD-/);
  assert.throws(() => automaticProductReference("", "bundles"), /saved product ID/);
});

test("automatically generates product and option references with no manual input", () => {
  const result = withProductReferences({
    category: "braided-wigs", sku: "", variants: [
      { id: "v1", label: "14 inches", priceMode: "quote" },
      { id: "v2", label: "16 inches", priceMode: "quote" },
    ],
  }, "savedDocId");
  assert.match(result.sku, /^KEO-BW-/);
  assert.equal(result.variants.length, 2);
  assert.match(result.variants[0].sku, /^KEO-BW-/);
  assert.notEqual(result.variants[0].sku, result.variants[1].sku);
  assert.equal(result.variants[0].sku, automaticVariantReference(result.sku, "v1"));
});

test("does not overwrite manual references or previously saved references on edit", () => {
  const existing = { category: "bundles", sku: "MY-STOCK-CODE", variants: [{ id: "v1", sku: "MY-OPTION" }] };
  const result = withProductReferences({ category: "hair-extensions", sku: "", variants: [
    { id: "v1", sku: "", label: "10 inch" },
    { id: "v2", sku: "CUSTOM-V2", label: "12 inch" },
  ] }, "savedDocId", existing);
  assert.equal(result.sku, "MY-STOCK-CODE");
  assert.equal(result.variants[0].sku, "MY-OPTION");
  assert.equal(result.variants[1].sku, "CUSTOM-V2");
});

test("keeps auto-generated references stable across later edits", () => {
  const first = withProductReferences({ category: "bundles", variants: [{ id: "v1" }, { id: "v2" }] }, "product-x");
  const second = withProductReferences({ category: "bone-straight", sku: "", variants: [
    { id: "v2", sku: "" }, { id: "v1", sku: "" },
  ] }, "product-x", { category: "bundles", ...first });
  assert.equal(second.sku, first.sku);
  assert.equal(second.variants[0].sku, first.variants[1].sku);
  assert.equal(second.variants[1].sku, first.variants[0].sku);
});

test("variant references stay within the allowed 80-character field length", () => {
  const variant = automaticVariantReference("C".repeat(120), "variant-1");
  assert.ok(variant.length <= 80);
  assert.match(variant, /-[0-9A-F]{8}$/);
});

test("duplicating a product creates new references instead of copying its inventory identifiers", () => {
  const original = withProductReferences({ category: "hair-extensions", variants: [{ id: "length-14" }] }, "original-id");
  const copied = withProductReferences({
    category: "hair-extensions", sku: "",
    variants: original.variants.map((option) => ({ ...option, sku: "" })),
  }, "new-copy-id");
  assert.notEqual(copied.sku, original.sku);
  assert.notEqual(copied.variants[0].sku, original.variants[0].sku);
});
