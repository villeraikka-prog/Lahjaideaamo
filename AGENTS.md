# Lahjaideaamo maintenance rules

These rules apply to the nested Lahjaideaamo site, not the other site in this repository. They record the owner's pricing and affiliate-link instructions.

## Prices and gift budgets

- Guide prices and gift-finder budget filters use the price of the gift/product itself.
- Do not add shipping, gift wrapping, travel, optional accessories, refreshments or other extras to a product's advertised price or budget classification.
- If a gift explicitly consists of a bundle of products, its price may include those products. Do not silently turn a single-product recommendation into a larger bundle.
- Use a supported product price. Do not infer a product price by subtracting an assumed shipping charge. If the price cannot be established, omit the exact amount until it is verified.
- Keep the actual price-check date. Do not present an old price as freshly checked. Label membership-only prices clearly; use the ordinary price for general budget eligibility.
- Delivery timing may remain where it helps users choose a last-minute gift. Do not confuse timing with adding delivery charges to the gift budget.

## Affiliate business model

- Commercial calls to action should use the site's existing, verified affiliate destinations.
- Do not place an untracked competitor shopping link or retailer-price comparison next to an affiliate recommendation. This applies even when the competitor's price is equal or lower.
- Do not invent affiliate IDs or label an untracked link as an affiliate link. When replacing an unlinked placeholder with a different gift, update the title, description, price, image and selection metadata to describe the actual linked gift.
- Keep clear affiliate disclosures and appropriate sponsored link attributes.
- Ordinary factual sources, documentation, image credits and required attribution are separate from shopping calls to action and should remain when relevant.

## Gift-finder affiliate coverage

- Unlinked finder ideas are placeholders. Replace them with verified affiliate gifts that suit the interest category, recipient and actual price band; an exact match to the placeholder's old product, activity or wording is not required. For example, an unlinked swimming ticket can become suitable sporting equipment in the sport category.
- Fill these unlinked slots before a separate curation pass over already linked ideas. Preserve stable idea IDs, saved/shared list functionality and all existing working affiliate URLs. Updating a placeholder's complete gift concept is authorized.
- A replacement must receive its own accurate gift type, recipient restrictions, price, image and availability metadata. Do not inherit an old activity's same-day delivery flag or age suitability for a physical product.
- Match each gift to suitable approved merchants across the available programs. Do not force one advertiser into unrelated gift ideas or pursue an advertiser-specific quantity target.
- A tracked product deeplink can attribute other eligible purchases at that merchant. Use the verified channel/program link or original feed URL; never imply that every transaction is unconditionally commissionable.
- Distinguish a purchasable gift, a genuine selection page and optional materials/components. A component link must say what it buys and must not present its price as the whole gift's price.
- Old approximate prices are not fixed selection limits. A verified product or complete service price may correct the budget band; include the participants explicitly promised by the gift.
- Do not check product availability again in this or future correction batches. The owner explicitly instructed this on 2026-12-09. Reuse the product evidence already collected and retain its original observation date; do not reopen product pages, feeds or checkout flows to recheck stock, order buttons or availability wording. Do not describe reused evidence as a fresh availability check. Local application QA and affiliate-link creation are separate from product availability checks.

## Finder card presentation

- Finder cards and saved/shared gift cards show the main description only. Do not render the secondary `idea.note` paragraph or price-check dates, or append them to copied gift summaries. Keep the underlying evidence and its original date in the catalogue for internal maintenance.
- Keep the merchant action clearly visible and tasteful: use the existing solid indigo accent with white readable text, a generous touch target and visible keyboard focus. Preserve the exact affiliate destination, descriptive link label and clear Mainoslinkki disclosure. Save and shuffle remain secondary actions.

## Release

Production uses **Cloudflare Workers Builds: lahjaideaamo**. The repository's other Cloudflare Pages project and legacy Vercel integration are not this site's production deployment.

- Publish Lahjaideaamo through the GitHub repository villeraikka-prog/Lahjaideaamo, branch main, Worker root lahjaideaamo. Start with a clean checkout of the latest GitHub main. A local folder named origin or master can be stale. Use a normal fast-forward push only, never a forced push, direct production Wrangler deploy or a build from a historical copy. This also applies to the offers automation.
- Before pushing, run npm test, npm run build -- --cloudflare and node scripts/release-check.mjs from lahjaideaamo. The Cloudflare deploy command also requires the production comparison. Do not bypass it. Review intentional route retirements with redirects and keep saved idea IDs readable. Check the deployed commit, live sitemap, guide links and finder after publication.
