import { test } from "node:test";
import assert from "node:assert/strict";
import type { BrowseProduct } from "../lib/products.ts";
import { searchCatalogue } from "../lib/catalogue.ts";
import { filmPoster } from "../lib/store-media.ts";

const base: BrowseProduct = {
  id: "one",
  slug: "one",
  title: "26” bone straight chestnut color 5by5 closure",
  sku: "KEO-BS-123",
  category: "straight",
  priceMode: "fixed",
  priceMinor: 44_000_000,
  currency: "NGN",
  availability: "available",
  media: [],
  status: "published",
  ownerConfirmed: true,
  designPreview: false,
  featuredOrder: 2,
};
const pieces: BrowseProduct[] = [
  base,
  {
    ...base,
    id: "two",
    category: "curls",
    title: "Curls",
    priceMode: "range",
    priceMinor: 0,
    minPriceMinor: 40_000_000,
    maxPriceMinor: 56_000_000,
    featuredOrder: 1,
  },
  { ...base, id: "three", title: "16 inch wig", priceMinor: 20_000_000 },
  { ...base, id: "four", title: "Bespoke", priceMode: "quote", priceMinor: 0 },
];
test("price ranges sort by the relevant edge, with quote requests last", () => {
  assert.deepEqual(
    searchCatalogue(pieces, "all", "price-low", "").map((p) => p.id),
    ["three", "two", "one", "four"],
  );
  assert.deepEqual(
    searchCatalogue(pieces, "all", "price-high", "").map((p) => p.id),
    ["two", "one", "three", "four"],
  );
  assert.deepEqual(
    pieces.map((p) => p.id),
    ["one", "two", "three", "four"],
  );
});
test("filters honour the starting price and do not treat unknown prices as free", () => {
  assert.deepEqual(
    searchCatalogue(pieces, "all", "featured", "", 40_000_000).map((p) => p.id),
    ["two", "three"],
  );
  assert.deepEqual(
    searchCatalogue(pieces, "straight", "featured", "", 40_000_000).map((p) => p.id),
    ["three"],
  );
});
test("different ways of writing inches, closure size, colour and SKU match", () => {
  for (const phrase of ["26 inches 5 x 5", "colour chestnut", "5×5 straight 26in", "KEO-BS-123 chestnut"]) {
    assert.deepEqual(searchCatalogue(pieces, "all", "featured", phrase), [base]);
  }
  assert.deepEqual(searchCatalogue(pieces, "all", "featured", "6 inch"), []);
});
test("posters use the uploaded video frame and preserve custom artwork", () => {
  const video = "https://res.cloudinary.com/test/video/upload/v12345/media/hero.mp4";
  assert.equal(
    filmPoster(video, "/assets/campaign/sample.webp"),
    "https://res.cloudinary.com/test/video/upload/so_0,c_limit,w_900,q_auto/v12345/media/hero.jpg",
  );
  assert.equal(filmPoster(video, "/owner.webp"), "/owner.webp");
  assert.equal(filmPoster("/clip.mp4", "/fallback.webp"), "/fallback.webp");
});
