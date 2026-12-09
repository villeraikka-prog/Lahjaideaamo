# Gift content batch 7: one dated music experience

The intangible Christmas gift guide gains one specific affiliate destination alongside its existing free ideas and shared experiences. All four free and six paid idea categories, card texts and internal links remain. The new card is a concrete music-experience example; it does not add a finder item.

## The gift and its price

- Matkapojat's Viking Grace cruise from Turku, 24–25 January 2027.
- The programme is a tribute to Katri Helena's songs, performed by other artists. It does not promise a performance by Katri Helena herself.
- The stored 9 December 2026 quote is **€76 for two adults**: one Inside Four inside cabin at €54 plus two mandatory €11 ETS charges. Meals, transport to the port and optional additions are outside this example.
- The card labels this as a price example, states the date and port, and asks the giver to agree the Sunday-to-Monday trip with the recipient. No minimum travel age, flexible cancellation, Stockholm day visit or cabin upgrade is invented.
- Product and booking evidence is reused from the earlier research. No availability, cabin inventory, booking or product price check was repeated. Only the previously recorded original promotional image was downloaded.

The original 1420 × 706 promotional image is `tuote-matkapojat-kiitos-katri-helena.png`, SHA-256 `7f58c8d76ba4fa5f1defb3450e385125eda56bd01425c30eeb5ce7fb58a47b3e`. Its source is the `og:image` saved in the earlier product snapshot: `https://www.matkapojat.fi//images/imagemanager/originals/kiitos-katri-helena-grace-1420x706.png`.

The authenticated Adtraction Create link dialog issued the exact URL for programme `1727512736`, AD `1727512739`, channel `2135692721`. The link targets the cruise's programme page and uses a visible mainoslinkki label and `rel="sponsored"`. No merchant preview, booking link or affiliate destination was opened to test it.

## Expiration

The card and its matching commercial disclosure both carry `data-expires-at="2027-01-23T00:00:00+02:00"`. Starting at **23 January 2027, 00:00 Helsinki** (22 January, 22:00 UTC), the Worker removes both elements and their content from new HTML responses. This is an editorial end date before departure, not a merchant availability claim.

`worker/index.mjs` serves the target guide through the existing ASSETS binding and Cloudflare's HTMLRewriter. `assets.run_worker_first` is limited to the guide's base path and child paths; the handler covers the canonical URL, no-slash redirect and index.html alias. Other assets retain their existing handling. Successful HTML responses are not stored, and their static ETag/Last-Modified validators are removed. Conditional and range headers are removed before retrieving the full source so an old 304 or partial response cannot preserve an expired card.

The expiry uses server time and needs neither client JavaScript nor another deployment. It affects new page requests; a document already open in a browser is unchanged until reloaded. Invalid expiry values remove the affected element. There is no public query parameter or request header for overriding the clock. The injected clock is only an argument used by local runtime tests.

Miniflare is a development dependency for tests in the actual workerd/HTMLRewriter runtime. The tests cover the end-date boundary, empty/invalid dates, original content preservation, conditional caching, HEAD requests, aliases and unrelated responses. Existing application tests remain in the test command.

Technical references:

- [Cloudflare static asset binding and selective Worker routing](https://developers.cloudflare.com/workers/static-assets/binding/)
- [HTMLRewriter element removal](https://developers.cloudflare.com/workers/runtime-apis/html-rewriter/)
- [Miniflare runtime testing](https://developers.cloudflare.com/workers/testing/miniflare/writing-tests/)
