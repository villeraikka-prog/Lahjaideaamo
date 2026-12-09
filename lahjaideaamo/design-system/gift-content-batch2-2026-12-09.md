# Gift-content improvement batch 2 — 2026-12-09

Approved scope: replace exactly two existing finder gifts. The stable IDs, saved/shared-list behavior and existing card styling remain in use. No guide or later-batch content is included.

## Replacements

| Stable ID | Previous gift | New gift | Product price | Editorial quality | Family |
|---|---|---|---:|---:|---|
| `lautapelit-lisa-4` | Raaco game-component storage box, Proshop | Sling Puck two-player game, Partyking | 14.90 € | 1/5 → 4/5 | `tabletop-dexterity-game` |
| `musiikki-4` | Lenco vinyl-cleaning kit, Proshop | MM Tongue Drum, Partyking | 34.90 € | 2/5 → 4/5 | `tongue-drum` |

Sling Puck provides a complete shared game instead of storage. The tongue drum offers playing music instead of cleaning equipment. Both retain their prior budget bands and are physical objects with no same-day/electronic delivery promise. The stated prices cover the product itself.

## Targeting and copy

- Sling Puck's exact-product packaging photo visibly states two players and 6+. The root and independent reviewer inspected this marking. The new record therefore includes children with `minAge: 6`, and the visible main description includes the 6+ recommendation. This resolves the original plan's missing numeric-age evidence without reopening the product page.
- The tongue drum remains editorially targeted to adults and teens. `minAge: null` clears inherited numeric metadata; the explicit recipient list excludes children. No manufacturer numeric age, musical key, songbook language or health benefit is invented.
- Both have an empty preferred-recipient list; recipient roles alone receive no ranking bonus.
- Sling Puck shares the existing `tabletop-dexterity-game` family with the cat dexterity game. The drum and harmonica are distinct instruments but remain broadly related musical gifts; the report does not call them unrelated gift types.
- Main descriptions carry the useful facts. Hidden secondary notes and check dates remain internal, as required by the already-published card presentation change.

## Product, image and link evidence

Content and prices reuse the earlier 9.12.2026 Partyking research. Only the exact image-file URLs already recorded in that research were downloaded. Images are unchanged original JPEG files. Product pages, stock, checkout and delivery availability were not rechecked.

The authenticated Adtraction Create link UI issued both product links for lahjaideaamo.fi, channel `2135692721`, Partyking FI programme `1954025328`, AD ID `1954025329`. No affiliate IDs were inferred. Link issuance and exact destinations are verified; purchase attribution is not claimed.

### lautapelit-lisa-4

- Product: https://www.partyking.fi/sling-puck-lautapeli-77837.html
- Merchant SKU: `77837-1`
- Image source: https://images.partyking.org/fit-in/1300x0/products/original/sling-puck-bradspel-77837-2.jpg
- Local image: `tuote-sling-puck.jpg` (1300 × 1300, 130188 bytes)
- Image SHA-256: `959d9d984e00d03bc726fd83b3a732db4f96cf68772ec158f3fbe627feb87edc`
- Issued affiliate URL: https://ion.partyking.fi/t/t?a=1954025329&as=2135692721&t=2&tk=1&url=www.partyking.fi/sling-puck-lautapeli-77837.html

### musiikki-4

- Product: https://www.partyking.fi/mm-tongue-drum-102282.html
- Merchant SKU: `102282-1`
- Image source: https://images.partyking.org/fit-in/1300x0/products/original/mm-tongue-steel-drum-102282-1.jpg
- Local image: `tuote-mm-tongue-drum.jpg` (1300 × 1300, 91203 bytes)
- Image SHA-256: `61095a233dd4e8680da199f84b9e6eea403252776436dc55e5aa648da092578e`
- Issued affiliate URL: https://ion.partyking.fi/t/t?a=1954025329&as=2135692721&t=2&tk=1&url=www.partyking.fi/mm-tongue-drum-102282.html

## Validation

- `npm test`: 103 passed, 0 failed, 0 skipped.
- `npm run build`: succeeded, including 13 blog pages and the existing site.
- Existing historical catalogue tests retain their strict original baseline and batch-one hash. Only the two approved batch-two IDs are added as explicit exceptions; remaining historical-record hashes are computed against commit `95f680fed2da5f0ecd1a584d9569ab8f44683c50` with those named exclusions. Batch two has its own complete-record hash.
- Independent comparison against the pre-change production-equivalent tree: 419 stable IDs, 418 active ideas, exactly two changed runtime records. The remaining 417 ideas and their links, offer records and quality metadata are unchanged.
- Focused application QA covers 63 filter settings (music, board games and discovery; budgets 15, 35 and 50; seven recipient choices), four default starts and relevant rotation/More/saved/shared/Today cases. No structural violations or new empty searches.
- Music at 15–35 € improves in six general/adult/teen settings: editorial scores 4/4/2 become 4/4/4 and the opening triple uses two merchants instead of one. In the 62 common full triples, weak-gift triples decrease from six to zero with no measured decline in the focused comparison. These are counts of tested settings, not visitor or conversion metrics.
- Child music at 15–35 € intentionally falls from three matches to two; under 50 € its pool falls from nine to eight while the opening triple remains unchanged. This is not reported as a fixed child triple. Sling Puck's documented 6+ targeting preserves the board-game child pools at seven and thirteen matches.
- Images were visually reviewed. Live browser verification and the Cloudflare Workers Builds: lahjaideaamo production result are recorded in the release evidence after publication. No local browser pass is claimed where the installed browser runtime is unavailable.

Availability rechecks are excluded from this and future correction batches under the owner's instruction in AGENTS.md.
