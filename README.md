# Kasinotarjoukset

Buildless Finnish casino-offer comparison site hosted on Cloudflare Pages.

## Local preview

From this directory, run:

```powershell
python -m http.server 4173
```

Then open <http://127.0.0.1:4173/>.

## Data and safety

- Visible offer copy and exact CTA destinations live in the casino records in `data/casinos.js`. The normalized `offerRecords` rows reference those fields and support inventory and source-aware condition display; keep the referenced values aligned. Missing facts remain `null`.
- The visible offer cards are pre-rendered from that data into the homepage, bonus page and `/ilmaiskierrokset/` hub. After changing offer data, run `node scripts/render-offers.mjs` and commit the generated HTML with the data change.
- The free-spins hub lists deposit-required casino offers with spins and groups alternative packages into one card. If verified no-deposit offers are added later, update its availability notice and add a separate clearly labelled offer group; do not relabel deposit-required offers as no-deposit offers.
- Article listing metadata lives in `data/articles.json`; after adding or editing an article entry, run `node scripts/render-articles.mjs` to update the static `/artikkelit/` listing. Keep each article's full content in its own `artikkelit/<slug>/index.html` file so it is available without JavaScript.
- Referral URLs are rendered as ordinary links using the stored destinations and are not disabled by a page-level setting. Any campaign pause is handled in the affiliate service; do not change or copy referral URLs into the normalized offer rows.
- Supplied logo assets are included under `assets/logos/` using the paths in the data file. The UI shows a neutral fallback if an asset is ever missing.
- `robots.txt`, the canonical URL and the sitemap entry point to the Cloudflare Pages proof-of-concept URL.
- The human-readable HTML sitemap is available at `/sivukartta/` and lists every intended canonical page.
- IndexNow submissions are manual and explicit: after a meaningful publication, run `node scripts/submit-indexnow.mjs`. Use `node scripts/submit-indexnow.mjs --dry-run` to inspect the payload without sending it. The public root key file verifies this host. IndexNow notifies Bing and other participating search engines; it does not notify Google and does not guarantee indexing. It is not run during builds.
- Google Analytics 4 is loaded directly with `gtag.js` and measurement ID `G-TPTMFMGYHQ`, only after the visitor's saved analytics acceptance. GTM and Consent Mode are not used by this implementation.
- Consent is stored in first-party local storage. If a rejection cannot overwrite an earlier acceptance, a temporary session-level denial takes precedence. Rejecting or withdrawing consent disables the Google tag, clears visible GA4 `_ga` cookies, and reloads without loading the analytics script. The standard GA4 config sends the page view; site code does not send a separate manual `page_view` event.

## External sitemap experiment

The canonical site remains `https://ilmaiskierrokset.pages.dev`. Its existing sitemap remains unchanged. An additional robots.txt line points to a separate copy at `https://tienaanetissa.vercel.app/ilmaiskierrokset-sitemap.xml`, containing this site's 21 canonical URLs only. This does not move the site or change its pages, canonicals, analytics or offers.

Merge and deploy the TienaaNetissä host-file PR first. Confirm that the external URL returns HTTP 200 XML and matches this repository's `sitemap.xml` before merging this robots change. The host project's own sitemap and the existing Laukkutarkistin sitemap stay separate. Submit the external filename through the TienaaNetissä Search Console property with both sites' ownership verified; monitor page indexing in the Ilmaiskierrokset property. A successful fetch is not a guarantee of crawling or indexing and does not prove a Cloudflare block.

The host file is a committed snapshot from this repository's main commit `b11abc7`. Refresh it when canonical routes change; it is not fetched dynamically. Remove this external robots reference before retiring the host file. Google documents this arrangement at https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap#sitemap-cross-submission.

## Release gate

Before final launch, complete the legal, licensing, offer-term, responsible-gambling, privacy, cookie, and advertising-disclosure review.
