# KEO Hairven — Product publishing & automatic reference hotfix (v0.20.2)

## Purpose

This release combines the Firestore publishing fix from v0.20.1 with automatic reference-code generation and clearer optional fields in the product editor. It is based on the supplied `keo-hairven-updated-v0.20.0.zip`; it is not a deployment to the live website.

## Changes

1. **Fixed Firestore `media.0.caption: undefined` publishing errors.** The public-product projection omits absent optional media captions and variant properties before writing to Firestore.
2. **Automatic reference / SKU creation.** Saving a new product with a blank Reference/SKU assigns a code such as `KEO-BS-8A76C51B70F2A613` (example only). Codes are derived from the saved Firestore document ID and therefore stay stable when a product's title or category is edited. The category prefix is set at creation.
3. **Automatic option references.** Options receive distinct code suffixes on save. Previously saved reference codes and manually typed custom codes are retained.
4. **Existing drafts.** A legacy product without a reference receives one on its next Save draft or Publish product action; already assigned references remain unchanged.
5. **Duplicate product protection.** Duplication generates new references rather than copying the source product's SKU and option SKUs.
6. **Optional inputs made explicit.** Hair specifications, colour, length, option SKU, hair care instructions, and option price are optional. The option label is required only when an option is added. An empty option price defaults to “Price on enquiry”; entering a price selects fixed pricing.
7. **Safer publishing feedback.** Failed publish requests display a useful status in the editor; transaction errors are logged on the server with a controlled response.

## Fields still required to publish

- Product name, a valid category, and an accurate description
- At least one real product image with alt text
- Owner confirmation that the details and product photography are accurate
- A price if a fixed/from/range pricing mode is selected (or choose Price on enquiry)
- A label for every option you choose to add

All changes preserve existing admin roles, media storage, public product routes, and WhatsApp enquiries.

## Validation performed in this container

- Targeted category/domain, Firestore projection, and SKU generation tests: **14 passed, 0 failed**.
- TypeScript and TSX **syntax parsed successfully across 223 files**.
- Complete `npm ci`, Next.js production build, TypeScript typecheck, live Firestore publish, and browser QA: **not run here** because project dependencies are unavailable in this environment.

## Test and deploy locally

1. Extract this ZIP into a new working folder and keep your current production copy backed up.
2. Open the `keo-hairven/` directory.
3. Run `npm ci` (use your project-compatible Node version), then `npm test`, `npm run typecheck`, and `npm run build`.
4. Push the verified changes to your GitHub repository and let Vercel deploy them.
5. In the KEO admin, add a test draft without a Reference/SKU, Save draft, and confirm the generated reference appears.
6. Add an option without a separate price or SKU; save and confirm it receives an option code.
7. Upload a real photo with an image description, complete the required details, check owner confirmation, and publish. Confirm that the product opens on the storefront.
8. Duplicate the test product and verify the copy has a different reference.

**Never upload `.env.local`, service account JSON, or secrets with the source.** The ZIP includes source and documentation only, not your production credentials.
