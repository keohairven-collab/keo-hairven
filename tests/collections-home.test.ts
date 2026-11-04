import test from "node:test";
import assert from "node:assert/strict";
import { buildProductCollections } from "../lib/collections.ts";
import { HOME_SECTION_ORDER, normaliseHomeSectionOrder, normaliseMoodMode, normaliseMoodSeconds } from "../lib/home-sections.ts";
import { changeCategories } from "../lib/category-shared.ts";

const categories = [
  { id: "bone-straight", label: "Bone Straight", description: "Sleek everyday looks" },
  { id: "bundles", label: "Bundles" },
  { id: "braided-wigs", label: "Braided Wigs" },
];
const product = (id: string, category: string, images: string[], status: "published" | "design-preview" = "published") => ({
  id, slug: id, title: id, category, priceMode: "quote" as const, currency: "NGN" as const,
  availability: "confirm" as const, media: images.map((src) => ({ src, alt: id, actualItem: true })),
  status, ownerConfirmed: true, designPreview: status === "design-preview", featuredOrder: 1,
});

test("collections derive only from categories with published, actual-product media", () => {
  const collections = buildProductCollections(categories, [
    product("bone-10", "bone-straight", ["/a.jpg", "/a-two.jpg"]),
    product("bone-12", "bone-straight", ["/b.jpg"]),
    product("braids-preview", "braided-wigs", ["/preview.jpg"], "design-preview"),
    product("bundles-no-media", "bundles", []),
  ]);
  assert.deepEqual(collections.map((item) => item.title), ["Bone Straight"]);
  assert.deepEqual(collections[0].media.map((item) => item.src), ["/a.jpg", "/b.jpg", "/a-two.jpg"]);
  assert.equal(collections[0].href, "/products?category=bone-straight");
  assert.equal(collections[0].products, 2);
  assert.equal(collections[0].description, "Sleek everyday looks");
});

test("collection assets deduplicate repeated URLs and never promote inspiration", () => {
  const products = [product("one", "bone-straight", ["/repeat.webp", "/clip.mp4"]),product("two", "bone-straight", ["/repeat.webp"])];
  const collections = buildProductCollections(categories, products);
  assert.deepEqual(collections[0].media.map((m) => m.src), ["/repeat.webp", "/clip.mp4"]);
  assert.equal(collections[0].media[1].kind, "video");
  products[0].media[0].actualItem = false;
  products[1].media[0].actualItem = false;
  assert.deepEqual(buildProductCollections(categories, products)[0].media.map((m) => m.src), ["/clip.mp4"]);
});

test("category names, descriptions and order are editable and preserved", () => {
  const reordered = changeCategories(categories, { type:"reorder", ids:["bundles", "braided-wigs", "bone-straight"] });
  const renamed = changeCategories(reordered, { type:"rename", id:"bundles", label:"Hair Bundles" });
  const described = changeCategories(renamed, { type:"describe", id:"bundles", description:"Long, smooth bundles" });
  assert.equal(described[0].label, "Hair Bundles");
  assert.equal(described[0].description, "Long, smooth bundles");
  assert.equal(buildProductCollections(described, [product("bundle", "bundles", ["/b.jpg"]),product("straight", "bone-straight", ["/a.jpg"])])[0].title, "Hair Bundles");
});

test("homepage section order repairs invalid and older draft payloads", () => {
  assert.deepEqual(normaliseHomeSectionOrder(null), [...HOME_SECTION_ORDER]);
  assert.deepEqual(normaliseHomeSectionOrder(["gallery", "featured", "gallery", "unexpected"]), ["gallery","featured","mood","collections","manifesto","journey"]);
  assert.equal(normaliseHomeSectionOrder(["mood","mood"]).length, 6);
});

test("mood settings are bounded and backward-compatible", () => {
  assert.equal(normaliseMoodMode("auto"), "auto");
  assert.equal(normaliseMoodMode("click"), "click");
  assert.equal(normaliseMoodMode("unknown"), "auto");
  assert.equal(normaliseMoodSeconds(-5), 4);
  assert.equal(normaliseMoodSeconds(100), 15);
  assert.equal(normaliseMoodSeconds(null), 7);
});
