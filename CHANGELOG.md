## 0.22.0 — The salon and the portrait gallery (2026-12-24)

- Replaced the revolving display with two first-person, catalogue-driven WebGL spaces. Use drag, floor taps, guided steps, keyboard controls or the direct directory.
- Added a short home entrance, variable room lighting, real photographic reliefs and a suspended portrait exhibition. Products and looks link back to their displays.
- Kept direct shopping and accessible non-WebGL browsing, with matching storefront styling and no new customer tracking or database changes.
- Added scene navigation and inventory-window tests. See the [page plan and reference notes](docs/HOUSE.md).

## 0.21.0 — The KEO boutique (2026-12-24)

- Added a full-width campaign, shoppable 3D shelf and browser-local favourites for hair and gallery looks.
- Added product search, budget filtering, price-range sorting, full-photo inspection and compact product details.
- Updated the gallery, collections, public navigation and small-screen Muse placement. The existing content editor and WhatsApp enquiry path remain in place.
- Added catalogue and media tests. See the [design and release plan](docs/BOUTIQUE.md).

## 0.20.5 — Dynamic collections and homepage studio (2026-11-04)

- Collections now derive from product categories and actual photos of published products (not hardcoded editorial moods).
- Editable category descriptions and category-based media rotation; no pause/play controls.
- Configurable homepage section order and Find Your Mood animation mode in the admin content editor.
- New category preview section after Featured Products and browse-all link.
- Gallery terminology; two-column mobile gallery and collections with full-width odd final item.
- Added collection, section-order, and category-editing regression tests.
- No database migration or deployment performed. See docs/KEO-DYNAMIC-COLLECTIONS-AND-HOMEPAGE-PLAN-v0.20.5.md.

## 0.20.4 — 2026-11-04

- Two-column mobile product and gallery grids with odd final item spanning the full row, including filtered views.
- Responsive image sizing and mobile typography refinements.
- Full-width final tile for odd KEO mobile collections.
- See `docs/ADAPTIVE-MOBILE-CATALOGUE-0.20.4.md` for QA, scope and deployment checks.

## 0.20.3 — AI assistant UX refresh (2026-11-04)

- Refined Muse's editorial welcome with four guided shopping pathways and distinct desktop/mobile compositions.
- Added persistent human WhatsApp handoff, contextual follow-up chips, clear product labels and duplicate-name guidance.
- Preserved reply cancellation, retry, saved-answer disclosure, moderation, and existing `/api/chat` contract.
- Retained all v0.20.2 Firestore caption/publishing and automatic Reference/SKU fixes.

---

## v0.20.2 — Product references and publishing hardening (2026-11-03)

- Generate stable product reference/SKU codes on Save draft or Publish when blank.
- Generate option-level references; preserve custom and existing values.
- Give duplicated products fresh reference codes.
- Identify optional fields in the admin editor and allow enquiry pricing for options without a separate price.
- Improve publishing failure messages. Includes Firestore undefined-caption publishing fix from v0.20.1.
- Add product-reference regression tests and release documentation.

# v0.19.0 — 1 November 2026

Editorial public storefront redesign: unified palette and locally hosted type; campaign homepage, collection navigation and lookbook feature; shared responsive navigation, CTA and footer; progressive reveals and motion controls; supporting public route styling. Keeps real catalogue and admin behavior. Updated stale legacy tests to current KEO categories and explicit in-memory catalogue lifecycle fixtures. See `docs/REDESIGN-VERIFICATION.md`.

# KEO Hairven Development Changelog

## 0.1.0 — Hair-only catalogue rebrand (12 October 2026)

- Brand palette and transparent KEO assets applied.
- Refactored public home, navigation, Shop, Collections, About, Contact, Lookbook, FAQ and Privacy.
- Hair-specific specifications and variant metadata added through admin storage and public projection.
- Product detail image thumbnails and generated WhatsApp enquiry details.
- Empty catalogue safely displayed without source-site draft products; source business number removed.
- Original data-import endpoint disabled; salon public pages redirected and obsolete nav removed.
- Cloudinary namespace renamed; AI assistant disabled publicly.
- Source parser and isolated WhatsApp/product messaging checks pass. Full dependency-backed checks pending.

## Legacy source

The original Zara Luxe Strands CHANGELOG described the upstream project's history and is not a KEO release history. Refer to the original uploaded ZIP if that history is needed.
