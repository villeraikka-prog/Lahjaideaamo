# Blog illustration delivery optimization

Verified on 2026-12-08. Eleven existing `lehti-*.jpg` illustrations now have WebP delivery copies. The original JPG files are unchanged and remain available. No illustration, text, dimensions or cropping was redesigned.

## Encoding and measured bytes

Compared WebP quality 80 and 82, then selected **quality 82, method 6** for every delivered copy. Encoded with Pillow from the existing JPGs, preserving any embedded ICC color profile. No resizing or cropping was performed.

| Original basename | Dimensions | JPG bytes | WebP bytes | Bytes saved |
| --- | --- | ---: | ---: | ---: |
| `lehti-ilta` | 1200 × 600 | 46,201 | 18,052 | 28,149 |
| `lehti-joulukassit` | 1200 × 600 | 44,355 | 16,944 | 27,411 |
| `lehti-joulun-vihjekortti` | 1200 × 600 | 51,579 | 20,380 | 31,199 |
| `lehti-kortti` | 1200 × 600 | 31,331 | 11,868 | 19,463 |
| `lehti-kutsu` | 1200 × 600 | 42,411 | 15,384 | 27,027 |
| `lehti-kylakassi` | 1200 × 600 | 37,513 | 14,608 | 22,905 |
| `lehti-osuus` | 1200 × 600 | 35,289 | 13,444 | 21,845 |
| `lehti-puhe` | 1200 × 600 | 32,323 | 11,860 | 20,463 |
| `lehti-rahatasku` | 1200 × 600 | 33,749 | 12,136 | 21,613 |
| `lehti-synttaribistro` | 1200 × 600 | 120,646 | 47,472 | 73,174 |
| `lehti-yllatyslippu` | 1138 × 727 | 73,389 | 27,808 | 45,581 |
| **Total** | | **548,786** | **209,956** | **338,830 (61.74%)** |

These are unique asset byte totals, not a claim that one page downloads all eleven images. The heavy birthday bistro article's hero alone saves 73,174 bytes. Browser performance measurements belong to the final integrated build.

## Visual review

Opened the originals and encoded WebPs at their native dimensions:

- **`lehti-synttaribistro`**, the largest and most texture-rich illustration: checked the fine tablecloth grid, plate outlines, slanted menu edges and serif lettering. No visible degradation was observed in the reviewed full-size images.
- **`lehti-yllatyslippu`**, the next most detailed illustration: checked the thin concentric lines, high-contrast large lettering, small form labels, fine rules and bottom instruction line. No visible degradation or lost text legibility was observed.

The dimensions, crop and color profile were also checked programmatically for all eleven pairs. Lossy WebP is not pixel-identical to the source JPEG; acceptance is based on the visual review and preserved geometry/color metadata, not on a claim of lossless conversion.

## References and integration

- `scripts/blog-pages.mjs` maps only the eleven known local illustrations to their WebP copies for article heroes and list-card `<img>` elements. Its intrinsic-dimension map uses those WebP URLs.
- `scripts/guide-visuals.mjs` uses `/lehti-ilta.webp` in `/lahja-kahdelle/` and `/lehti-yllatyslippu.webp` in `/joululahja-teinille/`.
- `content/articles.json` retains its original JPG metadata URLs. Open Graph and JSON-LD images therefore keep their existing sharing URLs, while visible page images use WebP. Unknown or external images pass through unchanged.
- **No change to `scripts/build.mjs` is needed:** its existing root-asset copy expression already includes `webp`, and it already calls both generators. No build was run by this task.

## Validation

- All eleven JPG originals match their `HEAD` blobs byte for byte.
- All eleven WebP copies decode successfully with the exact source dimensions and ICC profiles.
- In-memory rendering of all **13 blog pages** verified **19 optimized illustration references**: one on each of 12 articles, plus seven list cards. No visible blog `<img>` references a `lehti-*.jpg` file.
- Two guide generator checks verified both contextual image references, bringing the covered total to **21 optimized `<img>` references**.
- All 12 article hero width/height attributes match the files. All original Open Graph JPG references remain present.
- Verified passthrough for an unrelated external JPG image.
- Both changed modules passed `node --check`; `git diff --check` passed.
- No build, commit or browser session was run.
