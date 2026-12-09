# SEO improvements — first implementation wave

Date: 9 December 2026. Comparison baseline: main `114b5db2071bd291e2f8da4c33ac5a1bcf5d7c50`, including the separately merged product-price and affiliate correction and its final shipping-copy cleanup. The measurements below were repeated after rebasing this SEO/voucher work onto that exact commit.

**Release status: BLOCKED pending voucher browser layout, interaction and native print QA.** The automated and static checks below have passed; they do not establish browser approval. Not yet published; a draft PR may preserve this work. Merge awaits browser QA.

## Changes and intent

- Add practical selection help to the teen, teen Christmas, last-minute and under-20-euro Christmas guides. Keep existing headings and anchors. Use existing product photographs, dated product prices and gift budgets based on the product or gift itself.
- Add three downloadable, one-page A4 gift-card templates with previews rendered from the PDFs. Preserve the existing blank PDF, text examples and URL presets. A separate appearance selector retains the user's entered text. Personalized PDF output continues to use the browser's print dialog.
- Add contextual links from relevant guides and the homepage to existing tools and articles. Correct the 80th-birthday article's short-toast/speech distinction without changing its original publication date.
- Use the committed guide sitemap as the source for substantive update dates. The build aligns visible update bylines and `Article.dateModified` with that date, preserving `datePublished`, event dates and delivery deadlines. Known editorial images are added to Article metadata only when the image actually appears on the page.
- Restrict publication to local `content/articles.json` entries and their local HTML. An external delivery alone cannot create a public page, change the public index or override an existing local article. Update the About page to explain the process accurately, without claiming universal human review.

## Maintenance rules

For substantive guide edits, update that URL's `lastmod` in the committed `sitemap.xml`. The build carries this date into visible bylines and Article metadata. Do not refresh every date just because a build runs. Blog dates remain in `content/articles.json`.

New externally delivered blog articles remain pending until deliberately included in the local manifest and supplied as local HTML. Existing twelve articles remain published. The gate is a technical publication decision, not a factual content review.

The commercial rules in the repository's `AGENTS.md` remain in force. The pricing catalog, finder price logic, affiliate destinations and commercial regression tests are retained from main. Do not reintroduce shipping or optional extras into gift budgets, membership-only prices into ordinary budget eligibility, or untracked shopping actions. No private Search Console exports, search queries or performance metrics are included in this change.

## Completed validation

- `npm test`: **63 passed, 0 failed**. Includes the existing blog, finder/runtime, commercial and Secret Santa tests, twelve voucher tests, four metadata tests and six publication-gate tests. The logged `Blog publication failed Error` belongs to an intentional failure scenario and is not a failed test.
- `node scripts/build.mjs --cloudflare`: passed.
- Independent read-only audit of all built pages against the baseline: **87 HTML pages, 86 indexable pages, 86 sitemap URLs**, all twelve existing blog articles retained.
- **5,961 local references checked; zero missing resources or anchors.** Local images, CSS, JS and PDF destinations resolve. No canonical, H1, JSON-LD parse or Article/sitemap date errors.
- The main baseline and this build both have **zero Article/sitemap date discrepancies**. Original publication dates and non-byline time elements remain unchanged. The other eleven blog article HTML files are byte-identical to the main baseline.
- All indexable pages remain reachable within two clicks of the homepage. Robots rules and the noindex 404 page are preserved.
- PDF page geometry, text extraction, font coverage and rendered appearance checked; see [voucher-templates-qa.md](voucher-templates-qa.md).
- `git diff --check`: passed.

## Payload impact

The entire deployed file set grows from 7,522,925 to 7,635,665 bytes: **+112,740 bytes, about 1.5%**. This is the size of all deployed files, not a page-load measurement. The baseline was built from an archive of the exact main commit above without changing the commercial-release worktree.

| Page | Additional HTML and relevant CSS/JS, local gzip estimate |
| --- | ---: |
| Homepage | 17 B |
| Teen guide | 1,500 B |
| Teen Christmas guide | 2,421 B |
| Christmas under €20 | 1,187 B |
| Last-minute guide | 1,762 B |
| Printable gift card | 3,569 B |

Shared stylesheets and the homepage `app.js` are unchanged. The new guide stylesheet loads only on the four edited guides (5,106 B raw / 1,103 B local gzip estimate). Three lazy WebP voucher previews total 16,788 B; three SVG backgrounds total 3,183 B. The three PDFs total 59,663 B and load only when requested. Two existing product images newly used on the teen Christmas page total 66,258 B and load lazily. Duplicate instances use the same resource URL.

These are local file/compression measurements, not PageSpeed results or measured transfer savings. Actual transfer depends on server compression, cache, viewport and lazy loading. No ranking or traffic gain is claimed from implementation alone.

## Remaining release checks

**BLOCKED: browser layout, interaction and native print QA must run against an accessible preview before merging.** The prior request to start a shared localhost server was rejected by the execution permission policy, and this pass did not establish a working browser preview. Automated tests do not establish browser line wrapping or native print output. In particular, check mobile layout, three theme changes, preset links, and maximum-length multi-line voucher text with long names. The rendered PDF asset checks are separate from this still-unfinished browser check.

The production channel is **Cloudflare Workers Builds: lahjaideaamo**. The repository's separate Cloudflare Pages project and legacy Vercel status are not evidence of this site's deployment. After merging, verify the Workers build for the merge SHA and the changed live pages/PDFs.

HTTP-to-HTTPS enforcement remains a Cloudflare zone/account setting to verify. No unconditional same-host `_redirects` rule was added: that would not distinguish HTTP from HTTPS and can loop. The Cloudflare dashboard currently requires sign-in; this setting has not been changed.
