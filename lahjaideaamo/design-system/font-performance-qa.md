# Manrope delivery consolidation

Verified on 2026-12-08, on `perf/technical-qa` after the Nordic UI release.

## Change

The five existing Manrope CSS faces (400, 500, 600, 700 and 800) now share one self-hosted variable WOFF2 resource, `manrope-variable-latin.woff2`. Their discrete weight descriptors and explicit `wght` settings retain the existing font matching behavior. In particular, the site's `font-weight: 650` declarations continue to select the 700 face. Declaring a continuous `font-weight: 400 800` range would instead render 650 and subtly change the design.

`font-display: swap`, font families, sizes, line heights and all other CSS remain unchanged. The obsolete Instrument Serif preload was removed from `lahjaoppaat/index.html`. The old font files remain available; the current Manrope CSS faces no longer reference them.

| Resource | Before | After |
| --- | ---: | ---: |
| Distinct Manrope resource URLs | 5 | 1 |
| Combined Manrope file bytes | 80,248 | 30,776 |
| Manrope byte reduction | — | 49,472 (61.65%) |
| Guide catalog's forced obsolete font bytes | 21,032 | 0 |
| Guide catalog's combined font byte reduction | — | 70,504 |

These are local file byte counts, excluding HTTP headers. The root agent's pre-change PageSpeed waterfall observed all five Manrope files. The post-build browser waterfall must confirm that the shared URL produces one font transfer; this change does not itself claim a measured LCP improvement.

## Official source and license

- Upstream: [Google Fonts Manrope](https://github.com/google/fonts/tree/main/ofl/manrope), font version **4.505**.
- Original variable TTF: [Manrope[wght].ttf](https://raw.githubusercontent.com/google/fonts/main/ofl/manrope/Manrope%5Bwght%5D.ttf), **164,700 bytes**, SHA-256 `3ae11c49db0455a3cc33e37d380f20fdb8c7f8b41dc07625c177e3d87a9d6ae6`.
- Original axis: `wght`, minimum/default **200**, maximum **800**. The production CSS exposes only the same five previously used weights.
- Delivered subset: **30,776 bytes**, SHA-256 `758bea693147d39216a76f65030a0d6f05aa230f328c39843fc95da46c81b8e1`.
- License: **SIL Open Font License 1.1**. The repository's existing `manrope-license.txt` is byte-identical to [Google Fonts' OFL.txt](https://raw.githubusercontent.com/google/fonts/main/ofl/manrope/OFL.txt): **4,387 bytes**, SHA-256 `58172e0c0fac2cda8a37b348164bb55e44b0e69051e557e92b1d3f6910141f7b`.
- CSS behavior reference: [CSS Fonts Level 4, font variation resolution](https://www.w3.org/TR/css-fonts-4/#font-variation-settings-def). Face descriptors constrain automatic axis selection; the explicit face variation setting keeps each existing weight instance fixed.

The standard Google Fonts API Latin variable resource was also inspected. It is smaller (24,532 bytes), but contains only 218 mapped code points, versus 335 in each of the site's existing static fonts. It would drop existing coverage including Š/š and Ž/ž. The delivered subset instead preserves the existing 335-code-point set exactly, plus the glyphs required by OpenType layout. It contains 405 glyphs and retains naming, copyright and layout information.

## Verification

Compared the new variable font instantiated at **400, 500, 600, 700 and 800** against each corresponding existing static WOFF2 with fontTools 4.61.1:

- All **335 mapped code points** are preserved at every weight, with no added or missing mapped code points.
- Every mapped glyph's advance width and left side bearing match exactly at every weight.
- Units per em, ascent/descent/line gap, typographic metrics, Windows ascent/descent, x-height and cap-height match exactly. Units per em remain **2,000**.
- Glyph contour point counts match. Variable interpolation and the old static font's coordinate rounding differ by at most **1 font unit** (0.032 CSS px at a 64 px font size).
- Pillow with RAQM shaped six representative Finnish strings at **16, 32 and 64 px**, at all five weights: 90 comparisons. All pixel bounding boxes were identical; the largest text advance difference was **0.03125 px**, reflecting fractional layout rounding. The strings included the wordmark, Finnish diacritics, euro/dash characters, and long guide titles.
- No build or browser was run by this font task. Root owns the final build and screen/network comparison.

Representative shaping strings: `Lahjaideaamo`, `Ää Öö Åå Šš Žž – 20–50 €`, `Lahja ihmiselle, jolla on kaikkea`, `Yhteislahjan järjestäminen`, `Syntymäpäivä ystävälle kympillä`, and `Lahja käsityöharrastajalle`.

## Reproduction

Run from the site's nested root with fontTools 4.61.1 and Brotli support. Check the source hash before subsetting; the upstream URL is mutable. Existing static font files provide the exact coverage set. `recalcTimestamp=False` retains upstream timestamps for deterministic output.

```python
from io import BytesIO
from urllib.request import urlopen
from hashlib import sha256
from fontTools.ttLib import TTFont
from fontTools import subset

url = "https://raw.githubusercontent.com/google/fonts/main/ofl/manrope/Manrope%5Bwght%5D.ttf"
source = urlopen(url).read()
assert sha256(source).hexdigest() == "3ae11c49db0455a3cc33e37d380f20fdb8c7f8b41dc07625c177e3d87a9d6ae6"
font = TTFont(BytesIO(source), recalcTimestamp=False)
coverage = TTFont("manrope-400.woff2").getBestCmap()
options = subset.Options()
options.name_IDs = ["*"]
options.name_legacy = True
options.name_languages = ["*"]
options.layout_features = ["*"]
options.glyph_names = True
subsetter = subset.Subsetter(options=options)
subsetter.populate(unicodes=coverage)
subsetter.subset(font)
font.flavor = "woff2"
font.save("manrope-variable-latin.woff2")
```
