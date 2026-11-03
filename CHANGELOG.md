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
