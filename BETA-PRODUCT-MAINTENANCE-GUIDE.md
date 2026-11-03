# Beta product maintenance guide

This guide describes the current static offer and demo-game data workflow. Keep the changes small and preserve the supplied copy and referral URLs exactly.

## Add or update an offer

1. Edit the relevant casino entry in `data/casinos.js`. The legacy casino record is the current source for visible offer copy, card category, logo path, and CTA destination.
2. Add or update the corresponding `offerRecords` row. Set `sourceCopyPath` to the casino copy field and `affiliateDestinationPath` to the existing destination field. Do not copy a referral URL into `offerRecords`.
3. Keep the structured values aligned with the referenced copy. `tests/validate-offer-model.mjs` checks the offer categories, null handling, path resolution, and whether known normalized numbers occur in their source copy.
4. Preserve existing HTML CTA anchors and their `target` and `rel` attributes. The page has no affiliate activation switch. If a campaign is paused, that state belongs in the affiliate service; do not rewrite or disable the site link.
5. After changing offer data, run `node scripts/render-offers.mjs` to update the two pre-rendered card sections. Review its full diff because the script writes both pages.
6. Regenerate the inventory with `node scripts/export-offer-inventory.mjs`.

## Unknown values and wagering conditions

- Use `null` when the offer copy or an adequate source does not establish a value. Do not use `0` for unknown wagering, expiry, spin value, or maximum win.
- Keep the supplied description separate from a verified condition. `wageringStatement` may document an owner-supplied claim, but the source and verification state must be explicit.
- The UI may show “Ei kierrätysvaatimusta” only when `officialCampaignTermsVerified` is `true`, `termsSource.campaignSpecific` is `true`, and `wageringStatement` is the normalized exact value `wagering-free` or `no wagering requirement`.
- A general bonus-terms page is not campaign-specific evidence. Use `officialTermsStatus: "general-only"`, `campaignSpecific: false`, and `officialCampaignTermsVerified: false` for that case.
- Use `related-unresolved` when an official page is relevant but does not establish that the exact referral offer is covered. Record the uncertainty in `termsSource.note`.
- Use `not-found` with `termsSource: null` when no usable official terms page was found. Do not invent an official URL.

## Normalized offer records

For the original casino offer cards, display text and CTA URLs remain in the existing casino records; `offerRecords` supplies normalized values for inventory and source tracking. For the Ninja and Boost partner campaign cards, the short source copy lives at `campaignOfferCopy`, detailed values live in `offerRecords`, and the affiliate URL remains only on the casino record. Update each referenced source and normalized row together and run the model test; do not assume duplicate values will synchronize automatically.

For each row:

- Use a unique kebab-case `id`.
- Set `offerType`, `placement`, market, currency, and deposit flags only when the supplied record supports them.
- Preserve a specific `sourceCopyPath` and `affiliateDestinationPath`.
- Use `missingInfo` to list unknown offer data instead of filling gaps with assumptions.
- Keep campaign verification false for general terms, related help pages, or owner copy alone.

## Ninja Casino and Boost Casino campaign offers

The supplied campaign descriptions for Ninja Casino and Boost Casino are stored in two `offerRecords` rows linked by the existing partner IDs. The concise source copy lives on each casino record at `campaignOfferCopy`; normalized terms, eligibility, dates and restrictions live in the offer row. The affiliate destination remains only on the casino record. Do not add a second offer registry or copy either affiliate URL into an offer record.

- Ninja's `sportsbook-deposit-bonus` record stores all three exact first-deposit choices in `exactDepositOptions`. Each option's rollover base is deposit plus bonus and its required turnover is stored separately. The card labels this as a sports-betting bonus and explicitly says it cannot be used in casino games. No campaign-specific terms URL was supplied; `officialTermsStatus` is `user-supplied-only`, not externally verified.
- Boost's `deposit-required-free-spins` record stores the €30 minimum deposit, 100 spins, €0.20 spin value, Razor Ways, 30x on `winnings_generated_from_free_spins`, €1,000 maximum withdrawable winnings, bet limits, eligible game contribution, and the full `excludedGames` array. Its €20 nominal spin value is not stored as cash bonus or as a guaranteed win. The supplied Razor Ways page and general terms URL are separate from the affiliate URL.
- Both rows record `sourceType: "user-supplied-campaign-description"` and `sourceCapturedAt: "2026-11-03"`. Keep `officialCampaignTermsVerified` false unless campaign-specific external evidence is later provided and reviewed.
- Their `placement: "partner-card"` records render on the existing `/kasinobonukset/` partner surface. The static generator and `app.js` fallback must show the same offer copy and terms. This describes the Ninja/Boost integration only; later BitKingz and Lucky Wins campaigns are documented below. The unfinished `/pikakasinot/` routes, navigation, and sitemap remain outside this integration.

After editing these campaign rows, run `node scripts/render-offers.mjs` and `node scripts/export-offer-inventory.mjs`, then run the partner, offer-model, Beta, and CTA regression tests. The model version at that stage was `1.1`; the current model is `1.2`.

## BitKingz and Lucky Wins campaign offers

These later user-supplied campaign offers are stored in the same `offerRecords` model and use the existing partner profiles and affiliate destinations. Keep them on `/kasinobonukset/`; do not create a second casino identity, offer registry, route, or site-level link switch.

- BitKingz has one record, `bitkingz-first-deposit-150-bonus-100-spins`, with `presentationType: "single-bonus-free-spins"`. Its source is `campaignOfferCopy`; normalized values cover the 150% first-deposit bonus (up to €1,000; €20 minimum), BK1 code, 100 spins split 50 per day across two days, activation and validity periods, John Hunter and the Mayan Gods / Pragmatic Play, 45x on bonus and spins, €5 maximum bet, one-month cash-bonus validity, and the stated supported-game fallback. The spin's monetary value is intentionally `null`.
- Lucky Wins has two records, `luckywins-welcome-package-100-percent` and `luckywins-welcome-package-150-percent-cashback`, sharing `casinoId: "luckywins"`, `presentationGroupId: "luckywins-welcome-packages"`, and the profile's single referral destination. Their source paths point to `campaignOfferCopy[0]` and `[1]`. Keep the offers as two alternatives in one partner card with one shared CTA.
- Both Lucky Wins options store 100 spins at €0.10, the location-dependent game assignment (`Gold Rush with Johnny Cash` or `Big Bass Splash`), 40x bonus rollover, and a 5x bonus win cap. Option A is 100% up to €1,000 with a €20 minimum; option B is 150% up to €1,500 with a €100 minimum and 5% daily cashback for seven days. The calculation basis for the 40x condition remains `null` with `wageringBasisDisclosure: "not-provided"`; do not infer it. No separate cashback wagering rule is supplied, so do not add one.
- Both partner profiles record `marketAvailability.status: "user-confirmed"` for FI on `2026-11-03`, based on the owner's explicit confirmation. Their campaign source metadata is user-supplied and must remain `officialTermsStatus: "user-supplied-only"` and `officialCampaignTermsVerified: false` unless new campaign-specific evidence is independently provided.
- The affiliate destinations remain only on each casino profile and are tested against the exact supplied URLs. The profile and referral mapping are not duplicated in offer rows. Lucky Spins remains without an offer.

When adding future partner offers, update the static generator and `app.js` renderer together, preserve one-card grouping for package alternatives, regenerate `kasinobonukset/index.html` and `OFFER-DATA-INVENTORY.csv`, and verify the output with `validate-partners.mjs`, `validate-offer-model.mjs`, `validate-beta-product.mjs`, and `validate-affiliate-rendering.mjs`.

## Terms links

`OFFER_TERM_SOURCES` in `data/casinos.js` holds the operator page URL, its recorded title, source type, whether it is campaign-specific, and the recorded check date. The current UI adds a collapsed note for general terms and labels them as general. Do not describe those links as the exact offer's terms.

## Demo-game data

1. Update the game name, provider, and exact SlotsReach slug in `data/demo-games.js` only from the confirmed game record.
2. Keep each game's static page under `demopelit/<game-id>/index.html`, and preserve the user-initiated iframe loading behavior.
3. Base factual mechanics on a cited provider source. If the embedded build is not confirmed, say so; do not infer build-specific RTP, volatility, or rules from a provider page for another version.
4. Update `DEMO-GAME-CONTENT-MATRIX.csv` to reflect the current configured game routes and the source/uncertainty for each game.
5. Run `node tests/validate-beta-product.mjs` to check that the matrix agrees with the six configured names, providers, slugs, and routes.

## Affiliate URL preservation tests

- `tests/fixtures/affiliate-url-baseline.json` is the captured comparison for the original casino destinations and 18 card CTA placements.
- `node tests/validate-offer-model.mjs` confirms the source URL mapping and static CTA markup.
- `node tests/validate-affiliate-rendering.mjs` renders cards in isolated temporary data with a false legacy flag and runs the static generator in a temporary copy. It confirms the original URLs, labels, and safe link attributes remain ordinary anchors. The temporary flag and output are deleted after the test.
- Do not run registrations or deposits as part of URL QA. If an external service blocks a request, record it as untested; do not replace the supplied URL.

## Recommended validation sequence

```powershell
node --check app.js
node --check scripts/render-offers.mjs
node --check data/casinos.js
node tests/validate-offers.mjs
node tests/validate-offer-model.mjs
node tests/validate-affiliate-rendering.mjs
node tests/validate-beta-product.mjs
node scripts/export-offer-inventory.mjs
git diff --check
```

`tests/validate-demo-games.mjs` currently expects 18 sitemap URLs. The local sitemap also contains three Pikakasinot-related routes, so that count check fails until those routes are handled in a separately approved release scope. Do not edit the sitemap to hide the difference; check the 18 intended production paths separately.

## Casino partner profiles

Partner identity is stored in the existing `casinos` array in `data/casinos.js`; do not create a second partner registry. A partner entry uses a stable `id`, `name`, `partnerGroup`, local `logo` path, `logoAlt`, source `logoWidth`/`logoHeight`, and its exact `referralUrl`. Partner-only entries keep `displayEnabled: false` so they do not enter offer-card grids. Do not add `registrationOffer`, deposit bonus, or campaign fields until their contents have been supplied.

Current partner profiles:

| ID | Name | Group | Affiliate link |
|---|---|---|---|
| `ninjacasino` | Ninja Casino | Pikakasinot | Supplied NCE URL in `data/casinos.js` |
| `boostcasino` | Boost Casino | Pikakasinot | Supplied NCE URL in `data/casinos.js` |
| `bitkingz` | BitKingz | Muut nettikasinot | Supplied BitKingz URL in `data/casinos.js` |
| `luckywins` | Lucky Wins! | Muut nettikasinot | Supplied Lucky Wins URL in `data/casinos.js` |
| `luckyspins` | Lucky Spins | Muut nettikasinot | `null` — awaiting an actual link |

The complete supplied source package, including its README, is preserved unchanged under `partner-assets/incoming/`. Public copies are under `assets/logos/partners/`:

| Partner | Public asset | Selected source variant and surface |
|---|---|---|
| Ninja Casino | `ninja-casino-light.png` | `ninja-casino/logo-transparent.png`; suitable for the white card |
| Boost Casino | `boost-casino-black.png` | `boost-casino/logo-black.png`; black logo for a light card |
| BitKingz | `bitkingz-light.png` | `bitkingz/logo-on-light-background.png`; light-card variant |
| Lucky Wins! | `lucky-wins-light.png` | `lucky-wins/logo-black-on-white.png`; white background is baked in, so keep it on a white/light surface |
| Lucky Spins | `lucky-spins-light.png` | `lucky-spins/logo-dark-gray.png`; light-card variant; not listed publicly until its link exists |

The archive also contains dark/background variants and the Boost compact mark. Keep those source variants in the incoming folder unless a future surface needs them. Do not remove or key out the Lucky Wins! white background. The supplied logo files are small PNGs and are used as copied; no extra image package or destructive optimization is needed. Card images set intrinsic dimensions, lazy loading, async decoding, and `object-fit: contain` styling.

## Add a partner and publish its card

1. Confirm the partner's exact display name, group, logo source, dimensions, and affiliate URL have been supplied. Keep the source files and README under `partner-assets/incoming/`; copy the chosen variant unchanged to `assets/logos/partners/`.
2. Add one partner-only record to `data/casinos.js` with a stable ID, `partnerGroup` (`pikakasinot` or `muut-nettikasinot`), chosen logo details, and exact URL. Use `null` when there is no link. Keep `displayEnabled: false` and omit offer fields.
3. The existing partner card markers on `/kasinobonukset/` are populated by `scripts/render-offers.mjs`. The card renderer derives its visible type from the partner group, uses a normal anchor only when a URL exists, and does not show offer claims. Update the existing generator rather than manually duplicating brand names or URLs in HTML.
4. Run `node scripts/render-offers.mjs`, then review the complete generated diff. It rewrites existing offer-card markers too; the 18-CTA fixture test must still pass exactly.
5. Add or update validation in `tests/validate-partners.mjs`. Confirm that every rendered logo path exists, each CTA has the exact supplied URL, and a missing URL (such as Lucky Spins) creates no card or empty link.

The existing `data/affiliate-destinations.js` for the unfinished Pikakasinot pages is intentionally separate and unchanged in this phase. Its Ninja/Boost records remain inactive with null URLs; the new supplied destinations are stored in the shared casino records for the new partner cards. Do not change the unfinished Pikakasinot routes, pages, navigation, or destination data as part of this workflow.

## Link partners to future offer data

When offer information is supplied later, use the partner's stable casino `id` as `offerRecords[].casinoId`. Keep the partner's identity, group, logo, and referral URL on the casino record; put only offer/campaign facts in the linked offer record and reference the copy with `sourceCopyPath`. Unknown offer facts stay `null`. Do not interpret an affiliate commission, link, or logo as evidence of a player bonus or a bonus condition. The existing `validate-offer-model.mjs`, `validate-affiliate-rendering.mjs`, and `validate-partners.mjs` tests protect source references and the 18 previous CTA URLs.
