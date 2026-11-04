# KEO Hairven v0.20.5 — Category-driven Collections & Homepage Studio

## Design decision

**Collections are product categories, not a separate store inventory.** There is one authoritative category registry in Admin → Categories and one authoritative published product catalogue in Firestore. This prevents duplicated maintenance and campaign images being mistaken for actual products.

For example, if the admin category `Bone Straight` contains three published products with their own actual-item media, the Bone Straight collection contains those products' media. Multiple product photos rotate through the collection, alternating product by product. Publishing or unpublishing a product changes its category's slideshow on the next public page load.

There are no hardcoded collection images or invented product entries in the Collections page or the Find Your Mood section. Categories with no published product images are excluded from those sections. A user can still browse the category in the Products filter.

## UX plan — completed

1. **Clarity:** Rename visible Lookbook language to **Gallery** in header, footer, page SEO, FAQs and AI navigation. Route stays `/gallery` (no broken links).
2. **Category source:** Reuse existing Firestore category registry. Support editable name, order and 200-character collection description in Admin → Categories. Maintain current category IDs and product assignment rules.
3. **Published media:** Build collection tiles only from `publicProducts` with status `published`, actual-item media, and valid category assignments. Support images and video URLs in the collection playback layer; do not invent assets.
4. **Motion:** When a category has more than one image, rotate its media automatically while visible, without pause/play buttons. User's reduced-motion settings suppress automatic slides. Image changes are simple studio crossfades.
5. **Homepage studio:** Add a section-order array saved to the existing draft/public website content model. Hero and WhatsApp CTA remain fixed; six sections can move via accessible Up/Down buttons. Old published documents default safely to the original order.
6. **Spotlight options:** Edit Find Your Mood heading, supporting text, automatic or click-to-select mode and category-change cadence (4–15 seconds). In auto mode, manual category buttons still work.
7. **Homepage discovery:** Add a Browse Collections preview immediately after Featured Products in the default order, with a Browse All Collections CTA.
8. **Responsive behaviour:** Collections and Gallery use two columns on narrow screens and a single full-width final tile for odd item counts. Tablets also give the final odd item full width. Desktop retains a spacious grid.

## Admin usage

1. **Admin → Categories → Product categories:** create/rename/reorder categories and set their public descriptions. The categories list is also the collections list; there is no second editor.
2. **Admin → Products:** assign each item to the right category, upload actual product images, save and publish. Only published products appear in collections.
3. **Admin → Website Content → Homepage sections:** move sections Up or Down, show/hide each and save. Configure **Collection spotlight · Find Your Mood** in the following panel.
4. **Save draft → Publish changes:** Section order and motion settings appear on the homepage only after publishing. Product category changes appear through the category registry and live product data.

## Compatibility & limitations

- This release is a source ZIP; it is **not deployed** to Vercel.
- KEO's admin product uploader presently supports **photos**; the new carousel renderer supports video URLs when media is supplied by a compatible product pipeline. Video uploads through the product editor are **not added by this change**.
- Starter artwork used elsewhere for the editorial hero/empty catalogue states is unchanged; none of it is presented as an actual category product.
- Existing Firebase documents, product SKUs, published item references, KEO Muse, WhatsApp links, permissions, and endpoints are preserved.
- Existing FAQ answers saved in Firestore may still say "Lookbook" until edited and republished in Admin → Website Content.
- Content remains visible with motion reduced for users who choose reduced-motion accessibility settings.

## Verification performed

- 28 dependency-free tests passed (19 product/collection/home-section and 9 KEO Muse).
- All 229 TypeScript/TSX source files parsed without syntax errors.
- CSS parsed without top-level errors.
- 40 Chromium CSS-layout checks passed at 320, 375, 440, 768 and 1280px with 1/2/3/5 cards across Gallery and Collections; screenshot fixture saved in `docs/qa/collections-mobile-375-fixture.png` (layout fixture, not a live Next.js page).
- Full Next.js build/typecheck and authenticated Firebase/production browser QA **not verified**; dependencies could not be installed using the available offline npm cache and the provided Node runtime (22.16) is below the project engine minimum (22.18).

## Deployment steps

1. Back up the current production code and Firebase configuration; deploy the ZIP to a **preview branch** first.
2. On a supported Node version (22.18+ or compatible Node 24), run `npm ci`, `npm run typecheck`, `npm test`, and `npm run build`.
3. Test adding and publishing a product with two distinct photos into a category; verify it appears in `/products?category=...`, `/collections`, and the homepage mood spotlight.
4. Test empty categories, editing category descriptions/order, publishing homepage section reorder and both motion modes.
5. Test Gallery and Collections at 320px, 375px, 440px, tablet, and desktop widths (including odd item counts); check keyboard focus, reduced motion, and no cropped cards.
6. Promote the preview to production only after those checks pass.

## Product category example

If there are two published Bone Straight products with images `A1`, `A2` and `B1`, `B2`, the media sequence becomes `A1 → B1 → A2 → B2 → A1 ...`. It is independent of draft products and excludes identical duplicate URLs. In automatic mode, the main Home spotlight moves to the next published category at the configured cadence. In click mode, category changes only when a shopper chooses one, but photos within that category still rotate while visible.
