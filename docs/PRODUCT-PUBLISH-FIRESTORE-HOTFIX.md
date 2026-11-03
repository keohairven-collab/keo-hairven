# KEO Hairven — Firestore product publish hotfix

## Incident
Production `POST /api/admin/products/[id]/publish` failed with:

> Value for argument "data" is not a valid Firestore document. Cannot use "undefined" as a Firestore value (found in field "media.0.caption").

## Root cause
The `publicProductProjection()` function constructed product media as:

```ts
caption: item.caption || undefined,
```

Firestore rejects `undefined` in a document passed to `transaction.set()` unless configured to ignore such values. In addition, product variants deserialized from existing documents included optional `undefined` properties, and the previous projection spread those objects directly into the public document. Removing only the caption field would leave further potential failures.

## Fix
- Moved the pure projection to `lib/public-product-projection.ts`.
- Builds each public variant explicitly, omitting optional properties unless they contain valid data.
- Includes the `caption` property only when it is a nonempty string.
- Keeps all public product fields and slugs consistent with the existing schema.
- Keeps `publicProductProjection` re-exported from `lib/admin-products.ts`, so the publish route does not change.
- Added regression tests in `tests/product-projection.test.ts` and included the test in the package test command.

## Deployment instructions
1. Apply the changed files to the **KEO Hairven** GitHub repository; do not apply this fix to Zara.
2. Run `npm install` if dependencies are not installed, then `npm run typecheck`, `npm test`, and `npm run build` locally.
3. Commit and push the files to the GitHub branch connected to Vercel Production (normally `main`). Verify Vercel's deployment status is **Ready** for that new commit.
4. In KEO's admin dashboard, open the existing product draft and click **Publish product** again. **You normally do not need to re-upload the image.**
5. Confirm the product appears at `/products` and that Vercel runtime logs show no more Firestore value errors.

## Verification in this handoff
- Four new projection regression tests: **passed**.
- TypeScript syntactic transpilation of changed TS files: **passed**.
- Full app build / Firebase integration tests: **not performed** in this environment (dependencies unavailable). Running the original full `npm test` command passed 17 tests; 2 test files could not load because `firebase-admin` is not installed here.

This fixes the identified bug in the supplied KEO v0.20.0 source ZIP. If production code has since changed, apply the patch to the current repository instead of replacing the entire repository with an older ZIP.
