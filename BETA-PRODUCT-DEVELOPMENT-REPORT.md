# Beta Product Development Package 01 — completion report

**Checked:** 3 November 2026\
**Scope:** local QA and documentation only. No staging, commit, push, deployment, registration, or deposit was performed.

## Completed product work retained

- `data/casinos.js` contains 14 normalized records: five no-deposit spin offers, five deposit-linked spin add-ons, one unclassified SpinFever promotion, one OlyBet offer, and two mutually exclusive Coolbet alternatives.
- Normalized records point back to the casino copy and existing destination through `sourceCopyPath` and `affiliateDestinationPath`. No referral URL was copied into an offer record.
- The visible offer cards still use the existing casino records for their supplied descriptions and CTA destinations. The normalized model supplies offer inventory data, source-aware terms disclosures, and the wagering-condition gate.
- General operator terms are labelled as general and are not presented as campaign-specific proof. Unknown numeric terms, including wagering multipliers, remain `null`.
- The Book of Dead pilot remains below the playable demo area. It explains only mechanics in Play’n GO’s guide, links to that guide and the existing RTP explainer, and states that the SlotsReach build is unspecified. It makes no version-specific RTP or volatility claim.
- The offer inventory and six-game content matrix remain in the project. The offer inventory was regenerated from the current normalized model; the game matrix was cross-checked against the six configured game routes, names, providers, and slugs.

## Affiliate links

The obsolete page-level `commercialLinksEnabled` property and renderer gates were removed. Both `app.js` and `scripts/render-offers.mjs` now produce ordinary anchors from the existing `referralUrl` values. They retain `target="_blank"` and `rel="nofollow sponsored noopener noreferrer"`. Missing destinations produce no CTA, never a disabled button.

The original baseline fixture matches all 18 static CTA placements, hrefs, labels, and attributes. A rendering test also ran both renderers with a temporary false site-level flag and confirmed that the same 18 links remain anchors with their original destinations and attributes. The temporary test data was isolated and removed after the test.

This confirms the site-side markup and exact URL preservation. It does not verify whether each affiliate campaign is currently enabled or whether each external operator accepts a real visitor. Earlier direct probes were blocked for some destinations; no registrations or deposits were attempted.

## Wagering-condition handling

The earlier implementation inferred “Ei kierrätysvaatimusta” from the phrase `wagering-free` in supplied marketing copy. That inference has been removed from both renderers.

The UI now requires all of the following before displaying the claim: an explicitly verified campaign condition, a campaign-specific source, and a normalized statement exactly identifying a wagering-free offer. None of the current 14 records meets that standard. The five owner-supplied deposit-spin descriptions remain marked as unverified in the inventory, and their wagering multipliers remain `null`; the cards do not present them as confirmed terms.

## Data-source assessment

The current structure has two representations in one file:

1. The legacy casino records contain display copy, card classification, and the exact affiliate destinations consumed by the existing UI and HTML generator.
2. `offerRecords` normalizes values for inventory and source-aware conditions and refers back to the legacy copy and destination by path.

This is not yet a single normalized source for every offer fact. To avoid a broad rewrite, this pass keeps the existing UI source intact and adds validation that known normalized numeric values occur in their referenced source copy. The validation found no numeric mismatch. Future offer edits must update the referenced source copy and normalized row together until a separately approved data migration removes the duplication.

## Sources recorded in the project

- Book of Dead mechanics: [Play’n GO guide](https://www.playngo.com/post/a-complete-guide-on-how-to-play-book-of-dead). The page explicitly notes that the embedded build may differ from the guide.
- General bonus terms for Spinokkio, Pottila, BigWin, Pelikaani, and Pelikioski are recorded in `OFFER_TERM_SOURCES` in `data/casinos.js`; each is labelled non-campaign-specific.
- The OlyBet help article is recorded as a related, unresolved source, not as verified campaign terms. The referral-code relationship and deposit-threshold mismatch remain unresolved.
- Campaign-specific terms were not found for the Coolbet alternatives. No missing terms were inferred.
- The six game mechanics/source matrix is in `DEMO-GAME-CONTENT-MATRIX.csv`; its rows match the current six configured games.

## Validation results

Passed:

- `node --check app.js`
- `node --check scripts/render-offers.mjs`
- `node --check data/casinos.js`
- `node tests/validate-offers.mjs`
- `node tests/validate-offer-model.mjs`
- `node tests/validate-affiliate-rendering.mjs`
- `node tests/validate-beta-product.mjs`
- `git diff --check` (only existing LF/CRLF normalization warnings were printed)
- Nu HTML Checker: all 22 dirty HTML files were submitted. The two errors in `kasinobonukset/index.html` were fixed by removing a generic `aria-label` and naming the offer legend as a group; visible content and layout were not changed. One error remains at `kasinot/ninjacasino/index.html:34`. That page belongs to the Pikakasinot-related work and was not changed. Informational checker messages also remain on some casino/Pikakasinot pages.
- Local HTTP smoke test: all 18 intended published routes returned HTTP 200 and exactly matched their corresponding local HTML files. The test also checked 26 referenced local CSS, JavaScript, and image resources; all returned non-empty HTTP 200 responses.

Known test limitation:

- `node tests/validate-demo-games.mjs` still fails its local sitemap count assertion (`21 !== 18`). The three additional local entries are `/pikakasinot/`, `/kasinot/ninjacasino/`, and `/kasinot/boostcasino/`. The sitemap and those routes were not changed. The intended set of 18 published routes was tested separately over local HTTP and passed.

## Remaining checks and limitations

- Visual desktop/mobile inspection and browser console inspection are **incomplete**. The existing browser-control session stopped at its URL-verification safety boundary; no attempt was made to bypass it. The responsive CSS rules are present, but source inspection is not a substitute for rendered visual QA.
- External referral landing pages were not clicked again in this completion pass. Local link rendering and exact destinations passed; some earlier external probes were blocked, so external campaign availability remains unverified.
- The remaining Nu HTML Checker error is in a Pikakasinot-related NinjaCasino page, which was left untouched by request.
- The worktree remains intentionally dirty and `main` is two commits behind `origin/main`. No changes were staged or published.

## Files changed or added for this completion

- Modified: `README.md`, `app.js`, `data/casinos.js`, `kasinobonukset/index.html`, `scripts/render-offers.mjs`, `tests/validate-beta-product.mjs`, `tests/validate-offer-model.mjs`, `tests/validate-offers.mjs`.
- Added: `tests/validate-affiliate-rendering.mjs`, `BETA-PRODUCT-DEVELOPMENT-REPORT.md`, `BETA-PRODUCT-MAINTENANCE-GUIDE.md`.
- Refreshed from the existing data: `OFFER-DATA-INVENTORY.csv`.
- Verified without modification: `DEMO-GAME-CONTENT-MATRIX.csv` and the existing Book of Dead pilot page.
