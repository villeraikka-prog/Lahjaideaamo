# Lahjaideaamo: Nordic gift studio

The brief is a complete visual revamp: modern, cool, Scandinavian clarity with colour. The visitor wants a thoughtful gift, selected by recipient, interest and budget. The finder stays the primary action.

## Design decisions

- Paper #fafbf7, ink #202743, cobalt #3949d8, lavender #e7e5fb, mint #e5eee4 and butter #f5e8a9.
- Self-hosted Manrope for both text and headlines. Strong sans typography replaces the previous narrow serif, with moderate weights and generous line spacing.
- A horizontal navigation on every page, with a native disclosure for deeper browsing and an explicit mobile menu. Favourite controls remain visible and keyboard accessible.
- A split hero: left-aligned typographic message with a tactile original gift photograph. A wide, three-input finder follows immediately. Product photography leads the gift cards. Guides and tools use the same visual system.
- The image carries the main expressive element. No decorative counter statistics, star ratings, invented testimonials, autoplay motion or extra visual badges.
- Existing URLs, metadata, filtering rules, favourite storage, affiliate destinations, disclosures and tool functions are preserved.

## Review of the initial direction

The UI/UX skill's automatic gift-shop system suggested a red/gold/pink gaming-like palette and Russo One/Chakra Petch. Both the initial and narrowed query returned the same unsuitable match. Those suggestions were rejected. The project's custom palette, Manrope typography and quieter structure follow the user's Nordic brief; accessibility, touch-target and responsive-layout guidance is retained.

## Assets

The gift hero was generated with the built-in imagegen tool for this project: two matte lavender/butter gift boxes, cobalt fabric bows, one ceramic espresso cup and a green branch in directional daylight. It is an illustration of the gift occasion, not a product photograph. Responsive WebP assets are provided at 1200 × 900 and 600 × 450. Existing shop images are retained. Final image QA adds 22 verified photographs of the exact recommended products and labels every finder image as a product photograph or illustration. The three product-image-sources-batch*.md files record the source and variant checks. Twelve previously image-free gift guides receive relevant cover photographs, and two long guides receive explanatory figures.

The Manrope font files are licensed under SIL OFL; see manrope-license.txt. Fonts are self-hosted to avoid a new third-party runtime request.

## Browser previews

Captured from the built site on 8 December 2026. These are screenshots of the implementation.

### Homepage

![Desktop homepage](preview-desktop.jpg)

### Guide directory

![Guide directory](preview-guides.jpg)

### Narrow mobile layout

![Mobile homepage](preview-mobile.jpg)

On small phones the finder comes before the hero photograph, so the main task can be started immediately. The recipient occupies a full row; interest and budget share the next row in the same order as keyboard navigation. At 380 px and below every field uses its own row. The screenshot includes the 390 px responsive QA frame.

## Validation

- `npm run build` and `node scripts/build.mjs --cloudflare` both pass.
- `npm test`: 21 passed, 0 failed.
- `git diff --check` passes.
- All 87 generated HTML pages contain each shared stylesheet and the deferred navigation script once. New local links, images and fonts resolve to build output files.
- Browser review covers the homepage, guide directory, individual guide, article directory, gift-card editor, group-cost calculator and Secret Santa tool, using a desktop window and 360/390/768 px responsive frames. Sampled views have no horizontal document overflow.
- Gift filtering, additional suggestions, saving/removing favourites, shared-link feedback and the mobile menu (including Escape and focus return) were exercised.
- Gift-card fields update the preview. The calculator splits EUR 100 into two EUR 33.33 shares and one EUR 33.34 share. A three-person Secret Santa draw starts and reveals a different recipient.

The system print dialog and a physical mobile device were not exercised. Existing print rules and the downloadable PDF are preserved. Final release QA and the old/new evaluation are recorded in final-qa.md. The user authorized merging and publishing through the existing Cloudflare Workers build when all three assessed categories improve.
