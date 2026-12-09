# Comprehensive QA — 9 December 2026

Baseline: `3af83a5fdba1e44000781f86de13c61d2d00ca18`.

## Why these changes

The day's product replacements left some generic placeholder titles and descriptions next to exact affiliate products. A third merchant could also force a weaker gift or a repeated gift family into the principal three recommendations. Keyboard navigation and historical shared lists had small clarity issues.

## Changes

- Clarify 65 gift descriptions/titles using the already recorded product or service facts. Cover actual products, participant counts, duration, language, season and fixed-term magazine gifts where they affect the choice. Keep the removed secondary card note and price-check dates hidden.
- Classify the barista course (`kahvi-7`) and craft-workshop selection (`askartelu-7`) as experiences only. They no longer appear under physical gifts because of obsolete espresso/sewing-machine alternatives.
- Replace the generic illustration of `askartelu-3` with the exact original product photograph. The image URL came from the previously saved research HTML; only that static JPEG was retrieved. No product page or stock check was made.
- Allow three principal merchants to become two only when quality or gift-family variety improves and recipient relevance, minimum/summed editorial quality, concept/type variety and all eligibility rules remain protected. Preserve the existing surprise-card choices and their rotation; otherwise keep the previous principal triple.
- Close compact navigation when keyboard focus leaves it without moving the next focus target. Keep desktop navigation visible.
- Give guide shopping buttons an indigo keyboard-focus outline matching the current brand.
- Explain a retired gift in saved/shared lists with “Ei enää lahjavalitsimen valikoimassa”. Preserve its stable ID and do not restore a shopping action.
- Add the existing short page-level affiliate disclosure to six pages. Their individual shopping links already had visible advertising labels and `rel=sponsored`.

## Validation and scope

The complete npm suite passes 118 tests. The production build uses `node scripts/build.mjs --cloudflare`. The compiled site has 87 HTML files, 86 sitemap URLs, 6,084 local references and 246 static sponsored shopping links. The all-route static scan reports no broken route, fragment, asset, metadata or affiliate-label issue. The 85-reference difference from the ordinary build is removal of Vercel analytics for Cloudflare.

Finder QA covers 10,584 initial filter settings, the rotation states and recovery suggestions. Ranking-only comparisons are kept separate from the two intentional type corrections. The first independent review caught a fourth-card regression; the final implementation protects the previous surprise rotation instead of accepting it. Full before/after details are retained in the QA evidence outside this Git repository.

Real desktop browser checks cover finder filters, more results, surprise rotation, reload/URL restoration, favorites, cross-tab updates, shared links, clipboard actions, calculator valid/error inputs, Secret Santa validation/turn privacy, voucher presets/long text, and guide/article navigation. The user's original saved list is restored after the synthetic favorite test.

All 334 local raster images decode, and the five existing static PDF templates parse and render. Existing images/PDFs are byte-identical to the tested baseline; the new JPEG is an exact copy of its recorded source image.

Actual mobile/tablet rendering and native printing to a custom PDF could not be verified in this environment. Runtime tests model the DOM/storage/clipboard rather than claiming native browser permissions or mobile layout coverage. No new stock, delivery, checkout or booking checks were made. Exact affiliate URLs, prices and original observation dates remain unchanged. The seven existing merchant-home destinations keep their honest “Etsi” actions and gain exact identifiers; they are not described as verified direct product links.

## Product-image provenance

- Source research: `research/b/proshop-3325677.html` (saved before this QA).
- Exact image: `https://www.proshop.fi/Images/915x900/3325677_b93dc1100617.jpg`.
- Local asset: `/tuote-creativ-punch-needle-kassi.jpg`.
- Size: 915 × 900 pixels, 55,628 bytes.
- SHA-256: `e9093156f260b0979c4c22c0253f090e8929899d1bae10b066e852272198f3c5`.

Deployment verification and the live commit are recorded in the user-facing QA report after publication. This note does not claim publication before it occurs.
