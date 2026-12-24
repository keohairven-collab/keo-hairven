# KEO Hairven — Boutique identity

## Product and audience
A hair-only catalogue for customers exploring wigs, bone-straight hair, extensions and bundles. Primary journey: discover → view published product/options → contact the brand to confirm availability, delivery and payment. Brand tagline: **Confidence in every strand.**

## Direction and palette

The [boutique plan](docs/BOUTIQUE.md) explains the storefront audit and design decisions. The full-width campaign leads into a shoppable display, a filtered grid, a gallery and a local shortlist. `app/boutique.css` follows the public editorial styles and uses the site header to scope storefront overrides. The admin application retains its own styles.

| Role | Token | Value |
| --- | --- | --- |
| Chocolate | `--raspberry` (legacy alias) | #442913 |
| Text | `--ink` | #352016 |
| Ivory | `--paper`, `--white` | #FAF6F0 |
| Sand | `--rose` | #D4BBAC |
| Muted ink | `--muted` | #725E52 |
| Line | `--line` | #DDCFC1 |
| Soft surface | `--blush` | #ECDFD3 |

## Typography
Self-hosted **Bodoni Moda 400**, normal and italic, for campaign/display headings. **DM Sans 400/500/600** for public body, navigation, labels and controls. All WOFF2 and font licenses live in `public/assets/fonts/`; no external font service or new runtime dependency. Existing Cormorant Garamond and Manrope remain available for original admin components. Do not add display type to dense admin tables.

Public type roles: desktop hero 56–98px, major section titles 40–64px, route titles 52–88px, card titles 22–35px, body 13–15px, labelled utility 10–12px. Mobile headings recompose rather than shrinking every dimension. Body line height 1.7–1.9. Use italics as emphasis, with sufficient contrast.

## Layout and imagery

Use fluid gutters for the content and full bleed for the campaign and shelf. Keep collection photos, stock and gallery labels attached to their public records. Product images must come from the published catalogue. The gallery may also contain labelled inspiration.

## Interaction and motion
- One root `MotionProvider`: shared OS preference, progressive IntersectionObserver reveals and route cleanup.
- Hero line entrance, supporting-copy stagger, seamless duplicated marquee, image hover scale and mobile menu entrance/exit.
- Once-only scroll reveals, using transform/opacity. No hidden essential content without JS/observer support. Focused reveal regions become visible immediately.
- The campaign and About page share `ManagedEditorialMedia`. Loops run silently while visible. Reduced motion shows the poster and disables automatic shelf rotation and decorative transitions.
- The marquee and ambient film have no playback buttons. The dedicated boutique offers arrows, direct selection and horizontal dragging.

- No cursor replacement, scroll hijacking, click-interception route curtain or artificial loading delay.
- Navigation uses native links, active-page semantics, a skip link, modal mobile menu, Escape, focus trap/restoration and inert background while open.
- Controls include hover/focus/pressed/disabled states, minimum 44px menu/icon controls and 48–52px primary buttons. Global scrollbar baseline remains visible and supports forced colors.

## Cross-page contracts
Catalogue filter/sort URLs, product options, contact forms, published content toggles, Firestore projections, admin permissions and routes retain their existing owners. Keep button labels aligned with what happens. If no verified business number is configured, use Contact; do not guess a WhatsApp number or imply payment completion.

## Verification

See [the boutique release checks](docs/BOUTIQUE.md#release-checks) for the current public experience.

## Studio and Muse

**KEO Muse** is the brand's AI hair guide. Its espresso header, small italic m. avatar, ivory conversation surface and rose user bubbles derive from the public palette. The launcher is quiet and persistent; a native dialog owns focus, inertness and responsive bottom-sheet behavior. AI versus saved-answer states are explicit. `app/muse.css` owns these surfaces and shared dialog transitions.

**KEO Studio** is the admin register. `app/studio.css` deliberately adapts the same palette: dark espresso sidebar, ivory panels, restrained rose highlights and DM Sans controls/table headings. Display typography is limited to overview/launch/login headings. Actual ready/error semantics use a muted green or warning tone with a text label, never color alone. Existing records, role checks and publishing rules are retained.

`UX-CONTRACT.md` maps shared behavior and authoritative backend owners. `HANDOFF.md` supersedes older launch notes; Muse is now connected in code. External services still require the owner's credentials and live checks.
