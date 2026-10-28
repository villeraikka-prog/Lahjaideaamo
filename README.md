# Kasinotarjoukset — private MVP

Buildless, local-only Finnish comparison page for user-supplied casino referral offers.

## Local preview

From this directory, run:

```powershell
python -m http.server 4173
```

Then open <http://127.0.0.1:4173/>.

## Data and safety

- Offer records live in `data/casinos.js`; missing facts are kept as `null`.
- Referral URLs are stored exactly as supplied, and `commercialLinksEnabled` is enabled in the current local/GitHub preview.
- Supplied logo assets are included under `assets/logos/` using the paths in the data file. The UI shows a neutral fallback if an asset is ever missing.
- `robots.txt` allows crawling for the Pages proof-of-concept; the canonical URL and sitemap entry are intentionally pending until the public Pages URL is known.
- No analytics, cookies, tracking, deployment, or production publishing is configured.

## Release gate

Before final launch, set the real canonical host and sitemap URL and complete the legal, licensing, offer-term, responsible-gambling, privacy, cookie, and advertising-disclosure review.
