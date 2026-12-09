import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { guideModificationDates, fillGuideMetadata } from './guide-metadata.mjs';

const origin = 'https://lahjaideaamo.fi';
const sitemap = readFileSync(new URL('../sitemap.xml', import.meta.url), 'utf8');
const dates = guideModificationDates(sitemap, origin);
const blocks = html => [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
  .flatMap(([, value]) => { const data = JSON.parse(value); return data['@graph'] || [data]; });

test('all guide bylines and Article updates follow the committed content date, preserving publication dates', () => {
  for (const [slug, date] of dates) {
    const input = readFileSync(new URL('../' + (slug ? slug + '/' : '') + 'index.html', import.meta.url), 'utf8');
    const output = fillGuideMetadata(input, { lastModified: date, origin });
    const before = blocks(input).filter(node => node['@type'] === 'Article');
    const after = blocks(output).filter(node => node['@type'] === 'Article');
    after.forEach((article, index) => {
      assert.equal(article.dateModified, date, slug);
      assert.equal(article.datePublished, before[index].datePublished, slug);
    });
    const visible = output.match(/Päivitetty\s*<time\b[^>]*datetime="([^"]+)"[^>]*>([^<]+)<\/time>/);
    if (visible) {
      assert.equal(visible[1], date, slug);
      const [y, m, d] = date.split('-');
      assert.equal(visible[2], `${Number(d)}.${Number(m)}.${y}`, slug);
    }
    assert.equal(fillGuideMetadata(output, { lastModified: date, origin }), output, 'Repeated builds must be stable: ' + slug);
  }
});

test('updates affect only the byline, not a delivery deadline or publication date', () => {
  const input = '<p>Päivitetty <time datetime="2026-12-01">1.12.2026</time></p><p>Lähetä <time datetime="2026-12-18">18.12.</time></p>';
  const output = fillGuideMetadata(input, { lastModified: '2026-12-09', origin });
  assert.match(output, /datetime="2026-12-09">9\.12\.2026/);
  assert.match(output, /datetime="2026-12-18">18\.12\./);
});

test('Article image metadata describes a visible editorial image only', () => {
  const input = '<script type="application/ld+json">{"@type":"Article","datePublished":"2026-11-29","image":"old.jpg"}</script>';
  assert.equal(blocks(fillGuideMetadata(input, { lastModified: '2026-12-09', image: '/retkikahvit.webp', origin }))[0].image, 'old.jpg');
  const visible = '<img src="/retkikahvit.webp" alt="Retkikahvit">' + input;
  assert.equal(blocks(fillGuideMetadata(visible, { lastModified: '2026-12-09', image: '/retkikahvit.webp', origin }))[0].image, origin + '/retkikahvit.webp');
});

test('invalid, foreign or duplicate sitemap metadata fails instead of inventing a build date', () => {
  for (const xml of [
    '<url><loc>https://lahjaideaamo.fi/a/</loc></url>',
    '<url><loc>https://lahjaideaamo.fi/a/</loc><lastmod>2026-02-30</lastmod></url>',
    '<url><loc>https://example.com/a/</loc><lastmod>2026-12-09</lastmod></url>',
    '<url><loc>https://lahjaideaamo.fi/a/</loc><lastmod>2026-12-09</lastmod></url>'.repeat(2)
  ]) assert.throws(() => guideModificationDates(xml, origin));
  assert.throws(() => fillGuideMetadata('', { origin }));
});
