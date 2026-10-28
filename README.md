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
- `robots.txt` blocks all crawlers and the canonical URL is a placeholder until a launch is approved.
- No analytics, cookies, tracking, deployment, or production publishing is configured.

## Release gate

Do not change the canonical host, remove the robots block, or publish until the legal, licensing, offer-term, responsible-gambling, privacy, cookie, and advertising-disclosure review is complete.
