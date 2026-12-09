# Gift-content improvement batch 1 — 2026-12-09

Approved scope: four existing gift IDs. Guides and later batches are outside this release. The complete replacement metadata uses the existing atomic enrichment mechanism; no finder ranking or rendering algorithm changes are required.

## Selection and classification

| Stable ID | Previous idea | New gift | Product price | Editorial quality | Family |
|---|---|---|---:|---:|---|
| `yleinen-2-7` | Lempivaatteen ratkenneen sauman korjaus | Dubai-suklaasetti omaan suklaailtaan — Coolstuff | 49.95 € | 4/5 | `chocolate-making-kit` |
| `lautapelit-lisa-1` | Noppia tai uusi korttipakka | Huzzle Quartet -metallipulma — Coolstuff | 14.90 € | 4/5 | `mechanical-puzzle` |
| `kauneus-4` | Varapakkaus suosikkituotetta | Lenoitesin silkkinen kiharrusnauhasetti — Nordicfeel | 49.00 € | 4/5 | `hair-styler` |
| `korut-4` | Korurasia ja kaulakoru | Soiva sydänkorurasia — Kulta-Center | 59.00 € | 4/5 | `jewellery-box` |

The chocolate kit replaces routine clothing repair, the Quartet puzzle replaces a basic card pack, and the heatless curling set replaces a cosmetic refill/category link. The musical jewellery box replaces an incomplete box-and-necklace promise with one purchasable gift. The jewellery score stays 4/5: the improvement is the accurate gift scope and destination.

All four use physical delivery (`modeOverride: null`), without a Today or electronic-delivery promise. Dubai is both a physical object and an edible gift; the other three are objects. Prices cover the listed product itself, not shipping or optional extras. Product evidence retains its original 9.12.2026 date.

All adult recipient roles are eligible. Quartet and the box are also suitable for teens. Editorial minimum ages are 18, 14, 18 and 13 respectively; these are curation decisions, not manufacturer safety-age claims. No relationship gets an automatic preferred-recipient bonus. The curling set and jewellery box reuse their existing broad families so similar gifts are not treated as unrelated.

## Product and image evidence

Images are unchanged copies of the already collected, visually reviewed exact-product photographs. No new availability checks are required or permitted in this or future correction batches, following the owner’s instruction recorded in AGENTS.md. Existing evidence must never be labelled freshly checked.

### yleinen-2-7

- Product: https://www.coolstuff.fi/p/diy-dubai-suklaasetti
- Merchant SKU: `22879`
- Image source: https://cdn.coolstuff.com/pub_images/original/22879_09.jpg?timestamp=1747757698
- Local image: `tuote-dubai-suklaasetti.jpg` (1184 × 888, 112373 bytes)
- Image SHA-256: `a1d54d233349bb5330cc86345b98fa82eeb9b96c919a6058a696ded58fedfd51`
- Issued affiliate URL: https://go.coolstuff.fi/t/t?a=1099569216&as=2135692721&t=2&tk=1&url=www.coolstuff.fi/p/diy-dubai-suklaasetti

### lautapelit-lisa-1

- Product: https://www.coolstuff.fi/lelut-pelit/palapelit/huzzle-games-metallipulmat-mahdoton-pid-18374?variant=17176
- Merchant SKU: `17176`
- Image source: https://cdn.coolstuff.com/pub_images/original/17176_01.jpg?timestamp=1629224237
- Local image: `tuote-huzzle-quartet.jpg` (640 × 640, 27419 bytes)
- Image SHA-256: `bcbc4d1e3de160fb9b6b7f80cab60184ad95de8dcb7c9ec5c5eb601bb0e271a6`
- Issued affiliate URL: https://go.coolstuff.fi/t/t?a=1099569216&as=2135692721&t=2&tk=1&url=www.coolstuff.fi/lelut-pelit/palapelit/huzzle-games-metallipulmat-mahdoton-pid-18374?variant=17176

### kauneus-4

- Product: https://www.nordicfeel.com/fi/product/lenoites-heatless-curls-in-mulberry-silk-small-196147
- Merchant SKU: `196147`
- Image source: https://www.nordicfeel.com/storage/9836DBD2C4A4BFE9A1E5A0AC0C0A6A8168C100917E7D4A70048AD800C0489B36/9ca069dd74a44c7b8cb327d334dfdede/jpg/media/4ddcc2d8ce2048b484973969ee579fe4/P-196147.jpg
- Local image: `tuote-lenoites-small-black.jpg` (1500 × 1500, 69935 bytes)
- Image SHA-256: `dc334881603ccb9cb3d623696b1cfe69c688d33f22ea258a107e45b6be99cc6c`
- Issued affiliate URL: https://at.nordicfeel.com/t/t?a=997227857&as=2135692721&t=2&tk=1&url=www.nordicfeel.com/fi/product/lenoites-heatless-curls-in-mulberry-silk-small-196147

### korut-4

- Product: https://www.kulta-center.com/fi/korurasia-iso-sydan-078689
- Merchant SKU: `078689`
- Image source: https://www.kulta-center.com/media/catalog/product/cache/74c1057f7991b4edb2bc7bdaa94de933/0/7/078689.jpg
- Local image: `tuote-soiva-sydankorurasia.jpg` (886 × 886, 39399 bytes)
- Image SHA-256: `c27a7cd73313eb05d66897c45f80a6827fbecb9543a1a97de7f6b1b8a039e214`
- Issued affiliate URL: https://at.kulta-center.com/t/t?a=1498456315&as=2135692721&t=2&tk=1&url=www.kulta-center.com/fi/korurasia-iso-sydan-078689

All four URLs were issued by the authenticated Adtraction Create link UI for lahjaideaamo.fi channel 2135692721. The Quartet destination retains variant 17176. This verifies link issuance and destination metadata; no checkout or purchase-attribution test is claimed. Existing sponsored attributes and affiliate disclosures remain in the application.

## Specific acceptance decisions

- The Dubai description states the ingredients and tools actually included; its note retains the original allergen and best-before information.
- Quartet is one difficulty-6/6 puzzle, not a multipack. The editorial teen recommendation is worded as our recommendation.
- Lenoites Small Black has a silk-covered ribbon and satin hair ties. The description does not call the whole set silk or promise suitability for every hair length.
- The box contains no jewellery. The copy says it plays music without inventing a mechanism or tune.
- Removing the old box-and-necklace child targeting makes the child/jewellery/36–75 € search empty. Existing recovery offers “Budjetti Alle 50 € (4 ideaa)” and changes only the budget after a click. No inappropriate child tag is retained to fill the gap.

## Validation

- `npm test`: 102 passed, 0 failed, 0 skipped. The historical frozen tests now exempt exactly the four approved curations and retain strict hashes for untouched offers; a separate approved-record hash pins all four replacements.
- `npm run build`: succeeded (13 blog pages plus the existing site).
- Independent VM comparison against commit `95f680fed2da5f0ecd1a584d9569ab8f44683c50`: 419 stable IDs, 418 active ideas, exactly four runtime records changed and 415 records/affiliate destinations unchanged. All approved metadata and four image hashes match.
- 10,584 initial filter settings and focused rotation cases were audited with the actual application functions. No unexpected metadata, ID, destination or filter violations were found. Saved/shared lists, Today exclusion and explicit budget recovery were exercised through the VM event harness.
- Among the same 610 full ordinary opening triples, six improve their editorial score sum and five improve merchant variety. Weak-gift triples remain 54/610. Across the same 1,607 full triples including type/Today filters, weak-gift triples fall from 138 to 129. These are counts of settings, not measured visitor traffic or conversion results.
- Coverage has explicit tradeoffs: the child/beauty/36–75 € ordinary result shrinks from three cards to two. Three specific filter states become empty: child/jewellery/36–75 € with all types or objects, and general discovery/child/intangible/36–75 €. Existing recovery offers explicit filter changes; no new recipient or delivery claims are invented to pad the results.
- Rotation offsets can point at different gifts after a pool changes. Among 2,598 common tested rotation states, score sums decrease in 121 and increase in 124; minimum scores change 4→3 in 11 and 3→4 in 12. Merchant/family/concept counts do not decrease, and weak-gift counts do not increase. This release does not change the ranking algorithm.
- Native local browser execution is unavailable: the installed Chromium launcher points to a missing executable. No local browser pass is claimed. The published application is reviewed in the connected browser after the production build.

Product availability is outside the QA scope. Reused product evidence retains its original observation date.
