import type { BrowseProduct } from "./products";

export type Sort = "featured" | "price-low" | "price-high" | "title";
export function priceEdge(p: BrowseProduct, high = false) {
  switch (p.priceMode) {
    case "fixed":
      return p.priceMinor;
    case "from":
      return p.minPriceMinor || p.priceMinor;
    case "range":
      return high ? p.maxPriceMinor : p.minPriceMinor;
    default:
      return undefined;
  }
}
function simplify(value: string) {
  return value
    .toLowerCase()
    .replace(/(\d)\s*(?:by|x|×)\s*(?=\d)/g, "$1x")
    .replace(/(\d)\s*(?:inches|inch|in)\b/g, "$1")
    .replace(/colou?r/g, "colour")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function searchCatalogue(
  products: BrowseProduct[],
  category: string,
  sort: Sort,
  search: string,
  budget?: number,
) {
  const terms = simplify(search).split(" ").filter(Boolean);
  const filtered = products.filter((p) => {
    if (category !== "all" && category !== p.category) return false;
    if (budget && (priceEdge(p) ?? Infinity) > budget) return false;
    if (!terms.length) return true;
    const words = simplify(
      [
        p.title,
        p.sku,
        p.hairColour,
        p.categoryLabel,
        p.hairDensity,
        p.productType,
        p.laceType,
        p.hairMaterial,
        p.hairTexture,
        ...(p.variants || []).flatMap((v) => [v.colour, v.lengthInches, v.label, v.sku]),
      ].join(" "),
    ).split(" ");
    return terms.every((t) =>
      words.some((w) => (/^\d+$/.test(t) ? w === t || w === t + "g" : w.includes(t))),
    );
  });
  return filtered.sort((a, b) => {
    if (sort === "title") return a.title.localeCompare(b.title);
    if (sort === "featured") return a.featuredOrder - b.featuredOrder;
    const high = sort === "price-high";
    const left = priceEdge(a, high),
      right = priceEdge(b, high);
    if (left === undefined || right === undefined)
      return Number(left === undefined) - Number(right === undefined);
    return high ? right - left : left - right;
  });
}
