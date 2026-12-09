# Product prices and affiliate shopping links

## Purpose

Guide prices and finder budget filters must describe the gift itself. Shipping and optional extras were previously included in several prices and could move a product into the wrong budget group. Several editorial recommendations also placed an untracked competitor shopping link beside the site's affiliate link.

This release corrects that commercial behavior while keeping the existing layout, images and tools. The separate SEO content and gift-card redesign remains outside this release.

## Changes

- All 63 partner-catalog entries use the recorded product price. The 63 unused postage fields and the combined-total calculation are removed from the runtime catalog.
- Product price determines both the displayed amount and budget eligibility, including the correct budget band for explicitly priced products. General Hobby Hall recommendations use the ordinary price.
- Correct individual product prices previously including delivery, coffee, film development or similar extras. For example, the sushimat is €11.90, the LEGO astronaut €42.90, the Moka Express €32.50, and the Rolife ice-cream truck €49.
- Correct pricing/copy in 22 guides, the About page and the group-gift calculator. Remove ancillary-cost calculations from two blog passages. Keep the actual product-price check dates and original publication dates.
- Remove all 16 untracked competitor shopping links identified in 14 product sections, plus untracked standalone shopping calls to action. All existing affiliate destinations remain. Add tracked versions of the existing Antikvaari and Naturelle gift-card destinations using the site's existing publisher and campaign identifiers.
- Remove 15 untracked finder shopping destinations while retaining all 419 ideas, their IDs, images and saved-list compatibility. The finder retains 83 ideas with affiliate destinations.
- Record the owner's pricing and affiliate requirements in the repository's `AGENTS.md`.

## Price evidence

Existing separated product-price evidence remains dated 2–3 December 2026. Two prices were checked again on 9 December on the same merchant/product destinations already used by the affiliate links:

- [Kodak FunSaver 27, Hobby Hall product 8881722](https://hobbyhall.fi/fi/puhelimet-alylaitteet-ja-kamerat/kamerat-ja-tarvikkeet/pikakamerat/kodak-48617763-fun-saver-27-kertakayttokamera?id=8881722): ordinary product price €34.69.
- [LEGO Krysanteemi 10368, Hobby Hall product 13995928](https://hobbyhall.fi/fi/lapset/lelut-yli-3-vuotiaille-lapsille/legot-ja-rakennuslelut/lego-botanicals-krysanteemi-10368?id=13995928): ordinary product price €36.99. The changing PLUS price is not used.

The Naturelle Biodance four-mask pack uses its existing separated €19.90 product price, recorded in the published 3 December guide. Approximate prices remain clearly marked as estimates when no precise supported product price is available. No unsupported affiliate IDs or substitute products were introduced.

## Validation

- `npm test`: **46 passed, 0 failed**.
- `node scripts/build.mjs --cloudflare`: passed.
- New regression coverage verifies that a synthetic €9,999 postage field cannot change product pricing or budget eligibility; the same product price appears in the finder, guide card and article mention.
- Tests preserve previous finder filtering, history navigation, favorites, sharing, age restrictions, Secret Santa and gift-card behavior.
- Tests check all explicit finder shopping destinations are sponsored, removed destinations do not remain on saved-item images, guide copy has no shipping-price language, and the removed competitor routes do not return.
- Independent output audit: all 150 rendered product cards match their product-price data; all 92 previous unique affiliate URLs remain and two are added; 217 CSS/image/font/PDF/voucher files are byte-identical to the baseline.
- Product-image elements, existing guide anchors/internal links and resource references are preserved. No new layout CSS, image assets, runtime scripts or dependencies are introduced.

The substantive update date is 9 December on the 59 static pages affected by direct copy edits, changed rendered product cards or the homepage's dynamic price changes. Original publication dates and delivery/event dates remain unchanged. Three directly edited blog entries and three entries with changed rendered product prices have explicit modification times; the other six blog entries are unchanged.

## Release channel

Production uses **Cloudflare Workers Builds: lahjaideaamo**. The repository's other Cloudflare Pages project and legacy Vercel status do not represent this deployment. Verify the Workers build for the merge SHA and live pricing/affiliate destinations after release.

## Live follow-up

The production finder shows the €11.90 sushi mat in the under-€15 group; saving and removing a favorite works. The Italian Riviera section retains only its existing affiliate shopping destination. All 63 partner-catalog entries remain product-priced.

The live check also caught a remaining tandem-delivery fee sentence and a postal-fee reference in the birthday-card article. These are removed in the follow-up. The commerce scan now includes all local blog source files and those wording variants. All three commerce checks and the Cloudflare build pass after the copy correction. No runtime, styling, image or affiliate destination changed in the follow-up.
