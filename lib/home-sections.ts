/** The hero and the WhatsApp CTA remain anchored. These six story blocks can move. */
export const HOME_SECTION_ORDER = ["mood", "featured", "collections", "gallery", "manifesto", "journey"] as const;
export type HomeSectionKey = (typeof HOME_SECTION_ORDER)[number];
export const HOME_SECTION_LABELS: Record<HomeSectionKey, string> = {
  mood: "Find your mood · category spotlight",
  featured: "Your next favourite · published products",
  collections: "Browse collections · product categories",
  gallery: "Gallery editorial",
  manifesto: "Brand story",
  journey: "Three easy steps",
};

export function normaliseHomeSectionOrder(raw: unknown): HomeSectionKey[] {
  const valid = Array.isArray(raw) ? raw.filter((value): value is HomeSectionKey =>
    typeof value === "string" && (HOME_SECTION_ORDER as readonly string[]).includes(value)) : [];
  return [...new Set([...valid, ...HOME_SECTION_ORDER])];
}
export function normaliseMoodMode(raw: unknown): "auto" | "click" { return raw === "click" ? "click" : "auto"; }
export function normaliseMoodSeconds(raw: unknown): number {
  if (typeof raw !== "number" || !Number.isFinite(raw)) return 7;
  return Math.max(4, Math.min(15, Math.round(raw)));
}
