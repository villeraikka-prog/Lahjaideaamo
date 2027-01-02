import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getElementsByTagName } from 'domutils';
import { parseDocument } from 'htmlparser2';
import { applyGuideSelection, checkGuideCoverage, guideSelection } from './guide-picks.mjs';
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

test('gift guides render two or three supported recommendations through the shared format', () => {
  const slugs = [...dates.keys()].filter(Boolean);
  checkGuideCoverage(slugs);
  assert.throws(() => checkGuideCoverage([...slugs, 'uusi-opas']), /missing uusi-opas/);
  for (const slug of slugs) {
    const selection = guideSelection(slug);
    if (!selection) continue;
    const source = readFileSync(new URL('../' + slug + '/index.html', import.meta.url), 'utf8');
    const result = applyGuideSelection(source, slug, selection);
    const notice = '<p class="guide-date commercial-note">Opas sisältää mainoslinkkejä. Jos ostat linkin kautta, Lahjaideaamo voi saada palkkion.</p>';
    assert.equal(result.split('class="guide-date commercial-note"').length, 2, slug);
    assert.ok(result.includes(notice) && result.indexOf(notice) < result.indexOf('rel="sponsored"'), slug);
    const dom = parseDocument(result).children;
    const header = getElementsByTagName('header', dom).find(el => /guide-edition-hero/.test(el.attribs.class || ''));
    assert.equal(getElementsByTagName('h1', header.children).length, 1, slug);
    const cards = getElementsByTagName('article', dom).filter(el => el.attribs['data-guide-selection']);
    const imageKey = src => src.replace(/-small\./, '.');
    const cardPhotos = cards.map(card => imageKey(getElementsByTagName('img', card.children)[0].attribs.src));
    assert.equal(new Set(cardPhotos).size, cards.length, 'Repeated suggestion image: ' + slug);
    assert.ok(!cardPhotos.includes(imageKey(selection.cover)), 'Cover repeats inside the guide: ' + slug);
    const visible = cards.filter(el => !Object.hasOwn(el.attribs, 'hidden'));
    assert.ok(visible.length === 2 || visible.length === 3, slug);
    assert.deepEqual(visible.map(el => el.attribs['data-guide-selection']), selection.picks.map(p => p.key));
    for (const card of cards.filter(el => !visible.includes(el))) {
      assert.ok(card.attribs['data-cents'] && /class="(?:hobby|teen|kids)-picker"/.test(result), slug);
    }
    for (const card of cards) {
      assert.equal(card.attribs['data-guide-offer'], card.attribs['data-guide-selection'], slug);
      assert.equal(card.parent.parent.attribs['data-guide-placement'], 'quick-picks', slug);
      assert.equal(getElementsByTagName('img', card.children).length, 1, slug);
      assert.equal(getElementsByTagName('h3', card.children).length, 1, slug);
      const links = getElementsByTagName('a', card.children);
      const sponsored = links.filter(a => a.attribs.rel === 'sponsored');
      if (slug === 'lahja-teinille' && card.attribs['data-guide-selection'] === 'musiikki-kiertue-15') {
        assert.equal(links.length, 1);
        assert.equal(links[0].attribs.href, 'https://www.spreadshirt.fi/suunnittele/lahjat/lahjakortteja');
        assert.equal(sponsored.length, 0);
        continue;
      }
      assert.equal(sponsored.length, 1, slug);
      const [link] = sponsored;
      assert.equal(links.length, 1, slug);
      if (slug === 'lahja-neulojalle' && card.attribs['data-guide-selection'] === 'lankakulho') {
        const tracking = new URL(link.attribs.href);
        assert.equal(tracking.origin, 'https://on.smartasaker.fi');
        assert.equal(tracking.searchParams.get('as'), '2135692721');
        assert.equal(tracking.searchParams.get('cupa_sku'), '13058');
        assert.equal(tracking.searchParams.get('url'), 'https://www.smartasaker.fi/fi/puinen-lankakulho');
      }
      assert.equal(link.attribs.rel, 'sponsored', slug);
      const url = new URL(link.attribs.href);
      if (url.pathname === '/t/t' && url.searchParams.has('as')) {
        assert.equal(url.searchParams.get('epi'), slug);
        assert.equal(url.searchParams.get('epi2'), card.attribs['data-guide-selection']);
      }
    }
  }
  for (const slug of ['lahjaoppaat', 'tarjoukset', 'tulostettava-lahjakortti', 'valitse-yksi-kolmesta', 'yhteislahjalaskuri', 'secret-santa-arvonta']) {
    assert.equal(guideSelection(slug), null);
  }
});

test('guide shortcuts lead directly to unique sections before any product cards', () => {
  for (const [slug, targets] of [
    ['viime-hetken-lahja', ['kotoa', 'kaupasta', 'sahkoiset', 'lahjaehdotukset', 'postitus']],
    ['lahja-teinille', ['13', '14', '15-vuotiaalle', '16', '17', 'budjetti', 'lahjakortti', 'oppaan-sisalto']],
    ['lahja-teinipojalle', ['13', '14', '15', '16', '17', 'valintakortti', 'joulu', 'lahjaehdotukset']],
    ['lahja-teinitytolle', ['13', '14', '15', '16', '17', 'valintakortti', 'joulu', 'lahjaehdotukset']],
    ['joululahja-teinille', ['13-14', '14-vuotiaalle', '15-17', '16-vuotiaalle', '17-vuotiaalle', 'valintakortti',
      'huomenna', '15-vuotiaan-joulutoiveet', 'lahjaehdotukset']]
  ]) {
    const source = readFileSync(new URL('../' + slug + '/index.html', import.meta.url), 'utf8');
    const result = applyGuideSelection(source, slug, guideSelection(slug));
    const dom = parseDocument(result).children;
    const [hero] = getElementsByTagName('header', dom);
    const links = getElementsByTagName('a', hero.children);
    assert.deepEqual(links.map(a => a.attribs.href), targets.map(id => '#' + id), slug);
    assert.equal(getElementsByTagName('nav', hero.children).length, 1, slug);
    assert.equal(getElementsByTagName('p', hero.children)
      .filter(p => p.attribs.class?.includes('commercial-note')).length, 1, slug);
    assert.ok(result.indexOf('class="guide-shortcuts"') < result.indexOf('data-guide-placement="quick-picks"'));
    for (const target of new Set([...targets, 'oppaan-sisalto', 'lahjaehdotukset'])) {
      assert.equal(result.split('id="' + target + '"').length, 2, slug + '#' + target);
    }
    if (slug === 'lahja-teinille') {
      assert.equal(getElementsByTagName('a', dom).filter(a => a.attribs.href === '#valitse-ika').length, 5);
      assert.match(result, /id="valitse-ika"/);
      assert.match(result, /id="15-17"/);
    }
  }
});

test('both old godchild article paths redirect once to the canonical guide', () => {
  const rules = readFileSync(new URL('../_redirects', import.meta.url), 'utf8').trim().split(/\r?\n/);
  const destination = '/joululahja-kummilapselle/';
  for (const ending of ['', '/']) {
    const path = '/blog/joululahja-kummilapselle' + ending;
    assert.deepEqual(rules.filter(rule => rule.startsWith(path + ' ')), [path + ' ' + destination + ' 301']);
  }
  assert.ok(!rules.some(rule => rule.startsWith(destination + ' ')));
  assert.ok(sitemap.includes('<loc>' + origin + destination + '</loc>'));
});

test('other guides keep the shared two-link cover', () => {
  const slug = 'lahja-lapselle';
  const source = readFileSync(new URL('../' + slug + '/index.html', import.meta.url), 'utf8');
  const dom = parseDocument(applyGuideSelection(source, slug, guideSelection(slug))).children;
  const [hero] = getElementsByTagName('header', dom);
  assert.deepEqual(getElementsByTagName('a', hero.children).map(a => a.attribs.href),
    ['#lahjaehdotukset', '#oppaan-sisalto']);
});

test('legacy guide breadcrumbs still take readers straight to the guide index', () => {
  for (const slug of ['lukijalle', 'kokkaajalle', 'retkeilijalle', 'musiikinystavalle', 'puutarhurille', 'lahja-ihmiselle-jolla-on-kaikkea']) {
    const source = readFileSync(new URL('../' + slug + '/index.html', import.meta.url), 'utf8');
    const nav = getElementsByTagName('nav', parseDocument(source).children).find(el => el.attribs.class === 'guide-trail');
    const links = getElementsByTagName('a', nav.children).map(el => new URL(el.attribs.href, origin + '/' + slug + '/').href);
    const crumbs = blocks(source).find(node => node['@type'] === 'BreadcrumbList').itemListElement;
    assert.deepEqual(links, [origin + '/', origin + '/lahjaoppaat/'], slug);
    assert.deepEqual(crumbs.map(x => x.item), [...links, origin + '/' + slug + '/'], slug);
  }
});

test('children’s guides preselect the right ages and keep budgets tied to real products', () => {
  for (const [slug, age] of [['lahja-lapselle', 0], ['lahja-7-vuotiaalle', 7], ['lahja-10-vuotiaalle', 10]]) {
    const source = readFileSync(new URL('../' + slug + '/index.html', import.meta.url), 'utf8');
    const dom = parseDocument(applyGuideSelection(source, slug, guideSelection(slug))).children;
    const form = getElementsByTagName('form', dom).find(n => n.attribs.class === 'kids-picker');
    assert.equal(Number(form.attribs['data-age']), age);
    const cards = getElementsByTagName('article', dom).filter(n => n.attribs['data-kid']);
    for (const {attribs: d} of cards) {
      assert.ok(+d['data-cents'] > 0 && +d['data-min-age'] <= +d['data-max-age']);
      if (age && !('hidden' in d)) assert.ok(+d['data-min-age'] <= age && age <= +d['data-max-age']);
    }
    for (let a = 6; a <= 11; a++) {
      const fits = cards.filter(({attribs: d}) => +d['data-min-age'] <= a && a <= +d['data-max-age']);
      assert.ok(fits.some(c => +c.attribs['data-cents'] <= 1000 && c.attribs['data-kid'].includes('unsure')));
      assert.ok(new Set(fits.map(c => c.attribs['data-family'])).size >= 3);
    }
  }
});
