# Kasinotarjoukset

Buildless Finnish casino-offer comparison site hosted on Cloudflare Pages.

## Local preview

From this directory, run:

```powershell
python -m http.server 4173
```

Then open <http://127.0.0.1:4173/>.

## Data and safety

- Offer records live in `data/casinos.js`; missing facts are kept as `null`.
- The visible offer cards are pre-rendered from that data into both HTML pages. After changing offer data, run `node scripts/render-offers.mjs` and commit the generated HTML with the data change.
- Article listing metadata lives in `data/articles.json`; after adding or editing an article entry, run `node scripts/render-articles.mjs` to update the static `/artikkelit/` listing. Keep each article's full content in its own `artikkelit/<slug>/index.html` file so it is available without JavaScript.
- Referral URLs are stored exactly as supplied, and `commercialLinksEnabled` is enabled in the current site configuration.
- Supplied logo assets are included under `assets/logos/` using the paths in the data file. The UI shows a neutral fallback if an asset is ever missing.
- `robots.txt`, the canonical URL and the sitemap entry point to the Cloudflare Pages proof-of-concept URL.
- No analytics, cookies, or tracking libraries are used.

## Release gate

Before final launch, complete the legal, licensing, offer-term, responsible-gambling, privacy, cookie, and advertising-disclosure review.
