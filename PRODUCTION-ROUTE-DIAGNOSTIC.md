# Production route diagnostic — Ilmaiskierrokset

**Checked:** 2026-11-03, Europe/Helsinki. Read-only HTTP and Git inspection. No website files or deployment settings were changed.

## Result

The three Pikakasinot URLs are not deployed as their intended pages. They return HTTP 200 with the exact same response body as the homepage, including the homepage title, H1 and canonical. This is a soft 404 caused by the deployed Pages build not containing these routes, combined with Cloudflare Pages' default SPA fallback.

## Route evidence

| Requested route | HTTP / final URL | Response | Title | H1 | Canonical | Robots meta |
|---|---|---|---|---|---|---|
| `/pikakasinot/` | `200`, no redirect; final URL is the requested URL | 26,656 bytes; SHA-256 equals homepage and the other two routes | Ilmaiskierrokset ilman talletusta \| Kasinotarjoukset | Ilmaiskierrokset ilman talletusta | `https://ilmaiskierrokset.pages.dev/` | absent |
| `/kasinot/ninjacasino/` | `200`, no redirect; final URL is the requested URL | Same 26,656-byte body and SHA-256 as homepage | Ilmaiskierrokset ilman talletusta \| Kasinotarjoukset | Ilmaiskierrokset ilman talletusta | `https://ilmaiskierrokset.pages.dev/` | absent |
| `/kasinot/boostcasino/` | `200`, no redirect; final URL is the requested URL | Same 26,656-byte body and SHA-256 as homepage | Ilmaiskierrokset ilman talletusta \| Kasinotarjoukset | Ilmaiskierrokset ilman talletusta | `https://ilmaiskierrokset.pages.dev/` | absent |

The local files have distinct titles, H1s and self-referencing canonicals. For example, the local Pikakasinot page has title `Pikakasinot vertailussa – Ninja Casino ja Boost Casino | Kasinotarjoukset`, H1 `Pikakasinot vertailussa.` and canonical `/pikakasinot/`.

## Cause

1. The local sitemap has 21 URLs; the production sitemap has 18. The missing three are exactly `/pikakasinot/`, `/kasinot/ninjacasino/` and `/kasinot/boostcasino/`.
2. The local `pikakasinot/` and `kasinot/` files exist, but `git ls-files -- pikakasinot kasinot` returns no tracked files. Git status reports both directories as untracked. They therefore are not part of the deployed `main` source snapshot.
3. The deployed `_redirects` file contains only three `/demo-test` redirects, not a catch-all. There is no root `404.html`, `_headers` file, `_routes.json` or Pages Function in the project.
4. Cloudflare's [Pages serving documentation](https://developers.cloudflare.com/pages/configuration/serving-pages/) says that when a top-level `404.html` is absent, Pages assumes an SPA and serves `/` for a path that does not match a deployed static asset. That matches the observed status, identical homepage body and homepage canonical.

No `X-Robots-Tag` header was present on the tested routes. Production `robots.txt` returns 200 and contains `User-agent: *`, `Allow: /` and the production sitemap URL. The robots file is not the cause.

## Proposed fix — not applied

- Include the intended Pikakasinot landing page, both profile pages, their required assets/scripts/styles, and the matching sitemap update in a reviewed deployment commit. The current local directories are untracked; do not assume they are included in a Pages deploy until they are tracked and pushed.
- After Pages deploys, re-request all three routes and require each to have its own content, title, H1 and self-canonical. Verify the production sitemap has the same three entries.
- Because this is a multi-page static site, consider adding a real root `404.html` in a separate reviewed change. That would make future missing URLs return a 404 page instead of the homepage fallback. This diagnostic did not add one.

## Other checks

- Production sitemap: HTTP 200, valid XML, 18 `<loc>` entries.
- Local sitemap: 21 `<loc>` entries, including the three affected URLs.
- Production robots: HTTP 200; crawling is allowed.
- Git branch: `main`, aligned with `origin/main` at `1e3ba6f` before any report files from this research were created. The pre-existing worktree already contains local edits and untracked project content; none was changed for this diagnostic.
