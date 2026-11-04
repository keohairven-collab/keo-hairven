# Responsive catalogue grids — Zara Luxe Strands v0.24.0 / KEO Hairven v0.20.4

## Requested behavior

- 0 items: preserve existing empty-state interface.
- 1 item: one full-width card.
- 2 items: two columns on mobile.
- 3 items: a row of two followed by one full-width card.
- 4 items: two rows of two.
- 5 items: two rows of two followed by one full-width card.
- Continue the same pattern for 6, 7, 8, and so on.
- Recalculate automatically after category or search filtering. No data migration, backend rule, or admin change needed.
- Preserve existing three-column desktop catalogues and their design systems.

## Code changed

Shared across both projects:
- `app/globals.css`: mobile grid, odd-last full-width, fluid image ratio, card typography and spacing, tablet odd-last behavior. KEO's collection grid also uses the odd-card rule.
- `components/ProductExplorer.tsx`: adjust Next/Image responsive `sizes` based on actual filtered item position.
- `components/GalleryExplorer.tsx`: adjust Next/Image responsive `sizes` based on actual filtered item position.
- `package.json`: bump source version.

Zara only:
- `app/services/page.tsx`: responsive image-size hint for odd last service.
- `app/globals.css`: transform mobile/tablet service rows into compact cards while retaining media, quote label, detail link, and minimum 44px target. Odd last service spans full width.

KEO only:
- `package-lock.json`: sync source version without changing package dependencies.
- `app/globals.css`: expand a lone/last collection tile on mobile.

## Scope notes

- KEO's `/services` route redirects to `/products` in the supplied source. It was intentionally preserved; there is no separate KEO service catalogue to re-layout.
- No Firebase data, publishing logic, automatic SKU handling, admin dashboard, or either AI assistant was modified.
- All photos shown in the catalogue continue to be supplied by the original projects. This update does not create or claim new product photography.

## Verification performed

- Real Chromium layout tests: 100 combinations (320px, 375px, 440px, 820px, 1024px × item counts 1, 2, 3, 5 × Zara products/gallery/services and KEO products/gallery). Verified columns, last-card expansion, overflow, desktop column preservation and 44px service action target.
- All 434 TS/TSX/MTS files in the combined source trees passed TypeScript transpile syntax checks (not full typechecking).
- Both full stylesheets parsed without top-level CSS syntax errors.
- Zara's 4 dependency-free domain tests passed. Zara's `tests/services.test.mts` could not run: `firebase-admin` dependency is not installed in the environment.
- KEO's 10 reference-generation/product-projection tests passed.
- Full `next build`, TypeScript project typechecking, Firebase integration, and live storefront browser verification remain necessary in a dependency-equipped environment. Do not treat this as a production-build certificate.

## Post-deployment smoke checklist

1. At 375px and 440px widths visit `/products` with 1, 2, 3, and 5 published products, and verify columns and the last card.
2. On `/gallery`, choose a category or search that produces an odd/even count, and verify the last card expands only when unpaired.
3. On Zara's `/services`, verify both hair and nail cards appear side by side on mobile, descriptions are readable, and tap actions open the correct detail pages.
4. At 820px verify tablet odd-card behavior; at 1024px verify the established desktop layout.
5. Open the AI assistants, confirm the mobile chat footer remains accessible, and confirm product and gallery links are still clickable.
6. Check standard publishing and WhatsApp flows on the live domain before promoting the deployment.
