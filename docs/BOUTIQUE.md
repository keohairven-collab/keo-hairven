# KEO Hairven boutique

## Storefront review and design plan

The review covered the public home page, shop, individual pieces, collections, gallery, individual looks, story, contact, FAQ and privacy pages. The catalogue snapshot on 24 December 2026 contained 133 products across seven populated collections and seven gallery looks. Those figures describe the review sample. The application reads the current published records.

| Shopping moment | Finding | Design decision |
| --- | --- | --- |
| Arriving | A portrait film competed with a separate inset image. | Give the film one full-width stage. Keep the wordmark, main action and boutique entrance visible at the same time. |
| Discovering a texture | The same collections appeared in several similar layouts. | Introduce the rotating collection wall at home. Offer a dedicated shoppable shelf and a fast grid with the same destinations. |
| Comparing prices | Five products had a range and a zero in the unused fixed-price field. | Sort by the low or high end of the range as appropriate. Use the starting price for budget filters and keep unknown prices out of budget results. |
| Inspecting a piece | Some descriptions repeated the title. A portrait crop could hide the ends of long hair. | Suppress repeated copy, show the price and WhatsApp action before specifications and open the full photograph on tap. |
| Looking for inspiration | The gallery mixed discovery with an always-visible reset action. | Separate gallery looks from stock, show a reset only when filtering, and let people save either type of item. |
| Returning | There was no shortlist. | Remember the shelf position in the URL and store only favourite IDs in the current browser. Recheck the public records when opening the shortlist. |

## Research that informed the work

- [Dior Beauty and Harrods, Atelier of Dreams](https://emperiavr.com/project/dior-beauty/) shows how physical retail architecture can structure digital discovery. KEO uses a single continuous wall of illuminated arches with a direct product link at the centre.
- [Hikky’s Hair, Ashley](https://hikkyshair.com/product/ashley/) puts the hair specifications and naira price together. KEO keeps only confirmed fields such as texture, colour, density and closure, with a reference the team can use in WhatsApp.
- [Luvme’s straight collection](https://shop.luvmehair.com/collections/straight?page=1) illustrates the value of narrowing a large inventory. The KEO grid combines category, price ceiling, sort and a search that understands 5×5, 5by5, inches and product references.

## Implementation

1. Map the routes and shared data readers with [Graphify](https://docs.graphify.com/open-source/quickstart). Preserve published product projections, the content editor, WhatsApp configuration and KEO Muse.
2. Use the original logo, local fonts, published campaign film and existing customer and product photographs. Keep the brand colours chocolate #442913 and sand #D4BBAC. The only new image in the storefront is the empty walnut, brass and stone display rendered in Blender.
3. Arrange nine reusable bays with [CSS perspective and preserve-3d](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transform-style). Each bay covers 20 degrees. The distance from the axis is half a bay width divided by tan(10°). The wall turns in the browser. Product photos stay separate from the set, so publishing a new piece does not require another render. There are no synthetic product models.
4. Provide swipe, mouse drag, keyboard and previous/next navigation. Keep vertical scrolling and pinch zoom available. The home collection mode and interval still follow the content editor. The dedicated shop moves on request. Muted campaign media loops while visible, with a still for reduced motion. Decorative motion has no playback buttons.
5. Test product links, range prices, search, saved looks, full-size images, Back, mobile navigation and reduced motion. Use the existing application build without adding production packages or changing the database schema.

## Release checks

Run `npm ci`, `npm test`, `npm run typecheck` and `npm run build` with a supported Node version. Use the project's existing production settings. A local run without Firebase can verify the empty state but cannot verify inventory.

After deployment, confirm the deployment's commit, then check the root page and `/boutique` on the custom domain. Move to a second product, open its full image, verify the link, price and reference in the WhatsApp draft, and return to the same shelf position. Save a piece and a gallery look, reload `/saved`, then remove both. Verify that the grid and collections reflect the current catalogue. Check reduced motion on a phone, resize the desktop view and confirm there are no broken images or horizontal page scroll.

No database migration is required. If rollback is necessary, restore the previous successful deployment and verify the custom domain and product links.
