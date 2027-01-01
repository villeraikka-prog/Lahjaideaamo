import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import path from 'node:path';
import {parseDocument} from 'htmlparser2';
import {fillGiftOffers} from './gift-offers.mjs';
import {fillHomeShelf} from './home-shelf.mjs';
import {applyGuideSelection, guideSelection, resolveGuidePick} from './guide-picks.mjs';
import {fillPartnerOffers, taggedPartnerUrl} from './partner-offers.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const additions = createRequire(import.meta.url)('../idea-affiliate-links.js');
const verifiedCatalogLinks = new Set(Object.values(additions)
  .filter(offer => offer.checked === true && offer.sponsored === true && typeof offer.url === 'string')
  .map(offer => offer.url));
// The original finder records are embedded in app.js, outside the enrichment file.
// Compare the whole tracked URL, omitting only the page/idea reference pair.
const originalFinder = readFileSync(path.join(root, 'app.js'), 'utf8');
for (const [, href] of originalFinder.matchAll(/\burl: "(https:\/\/[^"]+\/t\/t\?[^"]+&epi=lahjavalitsin&epi2=[a-z0-9-]+&url=[^"]+)"/g)) {
  const q = new URL(href).searchParams;
  assert.equal(q.get('as'), '2135692721');
  assert.ok(q.get('a') && q.get('cupa_sku') && q.get('fid'));
  verifiedCatalogLinks.add(href.replace(/&epi2?=[^&]*/g, ''));
}
const files = ['index.html', ...readdirSync(root, {withFileTypes: true})
  .filter(entry => entry.isDirectory())
  .map(entry => entry.name + '/index.html')
  .filter(file => existsSync(path.join(root, file)))];
const walk = node => [node, ...(node.children || []).flatMap(walk)];
const text = node => ['script', 'style'].includes(node.name) ? '' : node.type === 'text'
  ? node.data : (node.children || []).map(text).join(' ');
const pages = files.map(file => ({
  file,
  nodes: walk(parseDocument(fillPartnerOffers(readFileSync(path.join(root, file), 'utf8'), file.split('/')[0])))
}));
const guideSlugs = Object.keys(JSON.parse(readFileSync(path.join(root, 'content/guide-picks.json'), 'utf8')));

test('guide and article copy omits shipping charges from gift advice', () => {
  const shippingCosts = /toimituskulu|postikulu|postimaksu|kuljetusmaksu|noutomaksu|postitettuna|toimituksineen|toimituksesta\s+veloitetaan/iu;
  for (const {file, nodes} of pages) {
    const main = nodes.find(node => node.name === 'main');
    if (!main) continue;
    assert.doesNotMatch(text(main), shippingCosts, file);
  }
  for (const file of readdirSync(path.join(root, 'content')).filter(file => file.endsWith('.html'))) {
    const article = parseDocument(readFileSync(path.join(root, 'content', file), 'utf8'));
    assert.doesNotMatch(text(article), shippingCosts, 'content/' + file);
  }
});

// Exact Adtraction feed URL for the guide-only item, with the nested URL encoded.
const bowlLink = 'https://on.smartasaker.fi/t/t?a=1954033026&as=2135692721&t=2&tk=1&cupa_sku=13058&fid=2770&url=https%3A%2F%2Fwww.smartasaker.fi%2Ffi%2Fpuinen-lankakulho';
verifiedCatalogLinks.add(bowlLink);

test('untracked game cards link directly to the Finnish products', () => {
  const games = pages.find(page => page.file === 'lahja-pelaajalle/index.html');
  for (const href of [
    'https://startselect.com/fi-fi/playstation-store-lahjakortti-20/26100',
    'https://startselect.com/fi-fi/xbox-lahjakortti-10-eur/72622',
    'https://startselect.com/fi-fi/nintendo-eshop-kortti-15/50811',
  ]) {
    const link = games.nodes.find(node => node.name === 'a' && node.attribs?.href === href);
    assert.ok(link && !link.attribs.rel?.includes('sponsored'), href);
  }
});

test('the yarn bowl uses distinct guide and inline references for the same Finnish item', () => {
  const slug = 'lahja-neulojalle';
  const bowl = resolveGuidePick(slug, 'x:lankakulho');
  assert.equal(bowl.href, taggedPartnerUrl(bowlLink, slug, 'lankakulho'));
  assert.equal(bowl.price, '42,74 €');
  assert.equal(bowl.image, '/tuote-puinen-lankakulho.webp');
  const knit = pages.find(page => page.file === slug + '/index.html');
  const links = knit.nodes.filter(node => node.name === 'a' && node.attribs?.href?.includes('cupa_sku=13058&'));
  assert.equal(links.length, 1);
  assert.equal(links[0].attribs.href, taggedPartnerUrl(bowlLink, slug, 'lankakulho-tekstissa'));
  assert.equal(links[0].attribs.rel, 'sponsored');
  const legacy = createRequire(import.meta.url)('../content/guide-favorites.json').ideas.find(x => x.id === 'guide-pick-yarwo-tree');
  assert.equal(legacy.title, 'Yarwo Tree -neulekassi');
  assert.equal(legacy.link.url, 'https://c.trackmytarget.com/?a=zd3ca3&i=ig5rnu&ref1=opas-neuloja&r=https%3A%2F%2Fhobbyhall.fi%2Ffi%2Flapset%2Fkoulutarvikkeet%2Faskartelu-ja-kasityotarvikkeet%2Fneulomistarvikkeet%2Fyarwo-villalaukku-neulekassi-matkoille-kasilaukku-virkkauslangalle-ja%3Fid%3D100001840');
});

test('shopping-option links use an affiliate route with a sponsored disclosure', () => {
  for (const {file, nodes} of pages) {
    const shopping = nodes.filter(node => (node.attribs?.class || '').split(/\s+/).includes('shopping-option'));
    for (const area of shopping) for (const link of walk(area).filter(node => node.name === 'a')) {
      const href = link.attribs?.href || '';
      if (!/^https?:/.test(href)) continue;
      assert.match(link.attribs.rel || '', /\bsponsored\b/, file + ': ' + href);
      const url = new URL(href);
      const base = url.pathname === '/t/t' && url.searchParams.has('as') ? href.replace(/&epi2?=[^&]*/g, '') : href;
      const legacyTracking = /trackmytarget\.com|kaalimato\.com\/\?a=|[?&](?:tag|awinaffid)=|[?&]a=525413\b/;
      assert.ok(verifiedCatalogLinks.has(href) || verifiedCatalogLinks.has(base) || legacyTracking.test(href), file + ': ' + href);
    }
  }
});

test('Adtraction guide placements use the approved channel, ad and product variant', () => {
  const placements = [
    {page: 'tupaantuliaislahja', ad: '1712983675', sku: '62837918794115', feed: '1071', destination: 'https://www.finlayson.fi/products/annukka-keittiopyyhe-2-kpl-1'},
    {page: 'tupaantuliaislahja', ad: '1719750621', sku: '587343-01', feed: '1133', destination: 'https://www.nordicnest.fi/tuotemerkit/eva-solo/green-tool-sakset-pyoristetyt-16-cm/?variantId=587343-01'},
    {page: 'lahja-teinille', ad: '1875158455', sku: '3271714', feed: '2143', destination: 'https://www.proshop.fi/Lautapelit/Goliath-Smart-Games-IQ-Link/3271714'},
    {page: 'lahja-kahvin-ystavalle', ad: '2140738503'},
    {page: 'joululahja-alle-50-euroa', ad: '2124503794'}
  ];
  for (const {page, ad, sku, feed, destination} of placements) {
    const {nodes} = pages.find(entry => entry.file === page + '/index.html');
    const link = nodes.find(node => node.name === 'a' && node.attribs?.href?.includes('a=' + ad + '&') &&
      (!sku || node.attribs.href.includes('cupa_sku=' + sku + '&')));
    assert.ok(link, page + ': ' + ad);
    const url = new URL(link.attribs.href);
    assert.equal(url.protocol, 'https:', page);
    assert.equal(url.searchParams.get('as'), '2135692721', page);
    assert.equal(url.searchParams.get('t'), '2', page);
    assert.match(link.attribs.rel || '', /\bsponsored\b/, page);
    assert.equal(link.attribs.referrerpolicy, 'origin', page);
    if (sku) {
      assert.equal(url.searchParams.get('cupa_sku'), sku, page);
      assert.equal(url.searchParams.get('fid'), feed, page);
      assert.equal(url.searchParams.get('url'), destination, page);
    }
  }
});

test('Adtraction and Addrevenue links in gift guides identify the guide and placement', () => {
  for (const slug of guideSlugs) {
    const file = slug + '/index.html';
    const source = readFileSync(path.join(root, file), 'utf8');
    const offers = fillPartnerOffers(fillGiftOffers(source, {slug}), slug);
    const nodes = walk(parseDocument(applyGuideSelection(offers, slug, guideSelection(slug))));
    for (const link of nodes.filter(node => node.name === 'a' && /^https:\/\//.test(node.attribs?.href || ''))) {
      const url = new URL(link.attribs.href);
      if (url.origin === 'https://addrevenue.io' && url.pathname === '/t') {
        const refs = url.searchParams.getAll('r');
        assert.equal(refs.length, 1, file);
        assert.ok(refs[0].startsWith(slug + '-'), file + ': ' + refs[0]);
        assert.equal(link.attribs.rel, 'sponsored', file);
      }
      if (url.pathname !== '/t/t' || !url.searchParams.has('as')) continue;
      assert.deepEqual(url.searchParams.getAll('epi'), [slug], file + ': ' + url.href);
      const placement = url.searchParams.getAll('epi2');
      assert.equal(placement.length, 1, file + ': ' + url.href);
      assert.match(placement[0], /^[a-z0-9]+(?:-[a-z0-9]+)*$/, file + ': ' + url.href);
    }
  }
});

test('offer and guide links have unique EPI placements and keep exact Adtraction destinations', () => {
  const links = {
    'kukat-lahjaksi': [
      ['interflora-kukkalahetys', 'in.interflora.fi', '1099905546', null],
      ['interflora-avoin-kukkatuote', 'in.interflora.fi', '1099905546', 'https://shop.interflora.fi/fi/fi/product/252']
    ],
    'herkkulahja-jouluksi': [
      ['panda-joulupaketti', 'do.pandatehtaanmyymala.fi', '2124503794', null],
      ['panda-tehtaanmyymala', 'do.pandatehtaanmyymala.fi', '1977150719', null],
      ['ruohonjuuri-suklaat', 'to.ruohonjuuri.fi', '1771797213', 'https://www.ruohonjuuri.fi/collections/suklaat-raakasuklaat-ja-raakakaakaot'],
      ['partyking-makeiset', 'ion.partyking.fi', '1954025329', 'https://www.partyking.fi/makeiset/'],
      ['kahvikaveri-kahvit', 'on.kahvikaveri.fi', '1893886427', 'https://www.kahvikaveri.fi/c/kahvi/']
    ],
    'tarjoukset': [
      ['pop-kolme-kahdella', 'at.polarnopyret.fi', '1714248024', 'https://www.polarnopyret.fi/lastenvaatteet/kampanjat/ota-3-maksa-2'],
      ['nanso-kausiale', 'pin.nanso.com', '2124517590', null],
      ['smartphoto-kuvalahjat', 'at.smartphoto.fi', '1802125974', 'smartphoto.fi'],
      ['kicks-joulukalenteri', 'go.kicks.fi', '1204771835', 'https://www.kicks.fi/joulukalenteri'],
      ['elamyslahjat-joulukampanja', 'id.elamyslahjat.fi', '2048058240', 'https://www.elamyslahjat.fi/kampanja/joulu-kampanja/'],
      ['ruohonjuuri-juuri-kolme', 'to.ruohonjuuri.fi', '1771797213', 'https://www.ruohonjuuri.fi/collections/juuri-by-ruohonjuuri'],
      ['hemtex-joulutuotteet', 'dot.hemtex.fi', '1544970608', 'https://www.hemtex.fi/joulu'],
      ['nordic-nest-joulukalenteri', 'do.nordicnest.fi', '1719750619', 'https://www.nordicnest.fi/juhlatapahtumat/joulu/joulukalenteri/'],
      ['ruohonjuuri-jouluostokset', 'to.ruohonjuuri.fi', '1771797213', 'https://www.ruohonjuuri.fi/pages/joulu-2026'],
      ['panda-joulupaketti', 'do.pandatehtaanmyymala.fi', '2124503794', null],
      ['kahvikaveri-caprisette-parallel', 'on.kahvikaveri.fi', '2140738503', null],
      ['nanso-yoasut-neuleet', 'pin.nanso.com', '2124517396', null],
      ['femina-vuositilaus-tilauslahja', 'track.adtraction.com', '2125342687', null],
      ['kahvikaveri-jouluale', 'on.kahvikaveri.fi', '2140738608', null],
      ['kahvikaveri-cfsale', 'on.kahvikaveri.fi', '1893886427', 'www.kahvikaveri.fi']
    ],
    'lahja-kahvin-ystavalle': [['kahvikaveri-caprisette-parallel', 'on.kahvikaveri.fi', '2140738503', null]],
    'lukijalle': [['finlandia-kirja-banneri', 'do.finlandiakirja.fi', '1710657559', null]],
    'joululahja-alle-50-euroa': [['panda-joulupaketti', 'do.pandatehtaanmyymala.fi', '2124503794', null]],
    'joululahja-tyokaverille': [['panda-joulupaketti', 'do.pandatehtaanmyymala.fi', '1977150719', 'www.pandatehtaanmyymala.fi/products/joulupaketti']]
  };
  for (const [slug, expected] of Object.entries(links)) {
    const {nodes} = pages.find(page => page.file === slug + '/index.html');
    const ids = new Set(expected.map(([id]) => id));
    const actual = nodes.filter(node => node.name === 'a' && node.attribs?.href?.includes('epi=' + slug + '&') &&
      ids.has(new URL(node.attribs.href).searchParams.get('epi2')));
    assert.equal(actual.length, expected.length, slug);
    for (const [id, host, advert, destination] of expected) {
      const node = actual.find(node => new URL(node.attribs.href).searchParams.get('epi2') === id);
      assert.ok(node, slug + '/' + id);
      const url = new URL(node.attribs.href);
      assert.equal(url.origin, 'https://' + host);
      assert.equal(url.pathname, '/t/t');
      assert.deepEqual([...url.searchParams], [
        ['a', advert], ['as', '2135692721'], ['t', '2'], ['tk', '1'], ['epi', slug], ['epi2', id],
        ...(destination ? [['url', destination]] : [])
      ]);
      assert.equal(node.attribs.rel, 'sponsored');
      assert.equal(node.attribs.referrerpolicy, 'origin');
      assert.match(node.attribs['aria-label'] || text(node), /mainoslinkki/);
    }
  }
});

test('Takeads guide links retain the issued destination and the approved site origin', () => {
  const guideLinks = {
    'lahja-koiranomistajalle/index.html': 'https://tatrck.com/h/0Hu30_ch0fye?url=https%3A%2F%2Fwww.yoursurprise.fi%2Fjuoma-astiat%2Fkuvamukit%2Fvalkoinen-muki&s=opas-koira-muki&model=CPA',
    'lahja-kalastajalle/index.html': 'https://tatrck.com/h/0Hu30_ch0Utt?url=https%3A%2F%2Fwww.getyourguide.com%2Frovaniemi-l2653%2Frovaniemi-summer-autumn-fishing-tour-in-lapland-bbq-t1494187%2F&s=opas-kala-retki&model=CPA'
  };
  for (const [file, href] of Object.entries(guideLinks)) {
    assert.ok(pages.find(page => page.file === file).nodes.some(node => node.name === 'a' && node.attribs.href === href), file);
  }
  for (const file of ['musiikinystavalle/index.html', 'lahja-tanaan/index.html']) {
    const link = pages.find(page => page.file === file).nodes.find(n => n.attribs?.href === 'https://www.spreadshirt.fi/suunnittele/lahjat/lahjakortteja');
    assert.ok(link && !link.attribs.rel?.includes('sponsored'), file);
    assert.doesNotMatch(text(link), /mainoslinkki/);
  }
  const subIds = Object.values(guideLinks).map(url => new URL(url).searchParams.get('s'));
  assert.ok(subIds.every(Boolean) && new Set(subIds).size === subIds.length, 'Takeads needs a distinct subId per guide product');
  const issuedLinks = new Set(Object.values(additions).filter(offer => offer.network === 'Takeads').map(offer => offer.url));
  const issuedLink = guideLinks['lahja-koiranomistajalle/index.html'];
  for (const [file, id] of [['lahja-koiranomistajalle/index.html','lemmikit-3'], ['lahja-kalastajalle/index.html','kalastus-7']]) {
    const src = new URL(additions[id].url), guide = new URL(guideLinks[file]);
    assert.equal(guide.pathname, src.pathname);
    assert.equal(guide.searchParams.get('url'), src.searchParams.get('url'));
    assert.notEqual(guide.searchParams.get('s'), src.searchParams.get('s'));
  }
  assert.equal(guideSelection('lahja-koiranomistajalle').picks.find(p => p.key === 'lemmikit-3').href, issuedLink);
  const dogGuide = pages.find(page => page.file === 'lahja-koiranomistajalle/index.html');
  assert.ok(dogGuide.nodes.some(node => node.name === 'a' && node.attribs.href === issuedLink));
  assert.ok(dogGuide.nodes.some(node => node.name === 'img' && node.attribs.src === '/tuote-yoursurprise-kuvamuki.webp' && /esimerkki/.test(node.attribs.alt)));
  for (const {file, nodes} of pages) for (const link of nodes.filter(node => node.name === 'a' && /^https:\/\/tatrck\.com\//.test(node.attribs?.href || ''))) {
    assert.equal(new URL(link.attribs.href).searchParams.get('model').toLowerCase(), 'cpa', file);
    assert.ok(guideLinks[file] === link.attribs.href, file);
    assert.ok(!issuedLinks.has(link.attribs.href), 'Do not reuse finder attribution in ' + file);
    assert.equal(link.attribs.referrerpolicy, 'origin', file);
    assert.match(link.attribs.rel || '', /\bsponsored\b/, file);
    assert.doesNotMatch(link.attribs.rel || '', /\bnoreferrer\b/, file);
  }
  for (const [file, ids] of Object.entries({
    'lahja-kalastajalle/index.html': ['kalastus-7']
  })) {
    const guide = pages.find(page => page.file === file);
    for (const id of ids) {
      assert.ok(guide.nodes.some(node => node.name === 'a' && node.attribs.href === guideLinks[file]), file + ': ' + id);
      assert.ok(guide.nodes.some(node => node.name === 'img' && node.attribs.src === additions[id].image && node.attribs.alt), file + ': ' + id);
      const offerCard = guide.nodes.find(node => node.attribs?.['data-idea-id'] === id);
      assert.ok(offerCard, file + ': ' + id);
      const direct = walk(offerCard).find(node => node.name === 'a' && node.attribs.href === new URL(guideLinks[file]).searchParams.get('url'));
      assert.ok(direct && !direct.attribs.rel?.includes('sponsored'));
      const affiliateAction = walk(offerCard).find(node => node.name === 'a' && node.attribs.href === guideLinks[file]);
      assert.match(text(affiliateAction), /etusivulle \(mainoslinkki\)/, file + ': ' + id);
    }
  }
});

test('experience and sport guides lead to specific offers instead of marketplace searches', () => {
  for (const [slug, key] of [['aineeton-lahja','korut-korupaja'], ['lahja-kahdelle','retkeily-jousi'], ['lahja-urheilijalle','liikunta-viikinpadel']]) {
    const guide = pages.find(page => page.file === slug + '/index.html');
    assert.ok(!guide.nodes.some(n => n.name === 'a' && n.attribs.href?.includes('tatrck.com')));
    const offer = guideSelection(slug).picks.find(p => p.key === key);
    const query = new URL(offer.href).searchParams;
    assert.equal(query.get('epi'), slug);
    assert.equal(query.get('epi2'), key);
    assert.equal(query.get('url'), additions[key].sourceUrl);
    assert.ok(offer.image && offer.imageAlt);
  }
});

test('the removed competitor shopping routes do not return in editorial guides', () => {
  const excluded = /^(?:https?:\/\/)?(?:www\.)?(?:verkkokauppa\.com\/fi\/product\/|kauppa\.cruzbroker\.fi\/|proshop\.fi\/Projektori\/|gigantti\.fi\/product\/|karkkainen\.com\/verkkokauppa\/|fotoforma\.fi\/product\/|robotime\.fi\/product\/|antikka\.net\/tuote\/|seksikauppa\.fi\/|lautapelit\.fi\/product\/)/i;
  for (const {file, nodes} of pages) for (const link of nodes.filter(node => node.name === 'a')) {
    assert.doesNotMatch(link.attribs?.href || '', excluded, file);
  }
});

test('photo guide preserves the issued mug subId, origin and sponsored label', () => {
  const slug = 'kuvalahjat';
  const source = readFileSync(path.join(root, slug, 'index.html'), 'utf8');
  const nodes = walk(parseDocument(applyGuideSelection(source, slug, guideSelection(slug))));
  const link = nodes.find(n => n.name === 'a' && n.attribs.href?.startsWith('https://tatrck.com/'));
  assert.equal(link.attribs.href, 'https://tatrck.com/h/0Hu30_ch0fye?url=https%3A%2F%2Fwww.yoursurprise.fi%2Fjuoma-astiat%2Fkuvamukit%2Fvalkoinen-muki&s=kuvalahjat-muki&model=CPA');
  assert.equal(link.attribs.referrerpolicy, 'origin');
  assert.equal(link.attribs.rel, 'sponsored');
});

test('painting clicks distinguish the finder and each guide without changing the product variant', () => {
  const key = 'askartelu-omakuva';
  const base = additions[key].url;
  const get = slug => guideSelection(slug).picks.find(p => p.key === key).href;
  assert.equal(new URL(base).searchParams.get('r'), 'valitsin-askartelu-omakuva');
  assert.equal(resolveGuidePick('lahja-vanhemmille', 'c:' + key).href, base.replace('valitsin-', 'lahja-vanhemmille-'));
  assert.ok(guideSelection('lahja-vanhemmille').picks.some(p => p.key === 'elamykset-lisa-4'));
  assert.equal(get('kuvalahjat'), base.replace('&r=valitsin-askartelu-omakuva', '&r=kuvalahjat-omakuva'));
  assert.equal(new URL(get('kuvalahjat')).searchParams.get('u'), additions[key].sourceUrl);
});

test('catalog markers and inline links keep the approved Addrevenue URL apart from the guide reference', () => {
  for (const [slug, key] of [
    ['lahja-koiranomistajalle', 'askartelu-omakuva'],
    ['lahja-lautapelaajalle', 'lautapelit-vaajasalo'],
    ['syntymapaivalahja-aikuiselle', 'liikunta-reittipalapeli']
  ]) {
    const source = readFileSync(path.join(root, slug, 'index.html'), 'utf8');
    const matches = walk(parseDocument(fillGiftOffers(source, {slug}))).filter(node =>
      node.name === 'a' && node.attribs?.href?.startsWith('https://addrevenue.io/t?'));
    assert.ok(matches.some(node => node.attribs.href === additions[key].url.replace('r=valitsin-', 'r=' + slug + '-')), slug);
  }
});

test('the Awin campaign keeps its original publisher, destination and both references', () => {
  const id = 'nettilamppu-jouluale';
  const page = pages.find(p => p.file === 'tarjoukset/index.html');
  const links = page.nodes.filter(n => n.name === 'a' && n.attribs.href?.includes('clickref2=' + id));
  assert.equal(links.length, 1);
  const {href, rel} = links[0].attribs;
  assert.equal(rel, 'sponsored');
  const validate = url => taggedPartnerUrl(url, 'tarjoukset', id, 'Awin');
  assert.equal(validate(href), href);
  for (const [k,v] of [['clickref','other'], ['clickref2','other'], ['awinaffid','1'], ['awinmid','2'], ['ued','https://example.org/']]) {
    const changed = new URL(href);
    changed.searchParams.set(k, v);
    assert.throws(() => validate(changed.href));
  }
  assert.throws(() => validate(href + '&awinaffid=1'));
  assert.throws(() => validate(href.replace('www.awin1.com', 'other.example')));
});

test('gift shelf cards keep their image, price and the correct guide destination', () => {
  const shelf=fillHomeShelf('<!-- home-shelf-first --><!-- home-shelf-more -->');
  const cards=walk(parseDocument(shelf)).filter(n=>n.name==='article');
  const entries=JSON.parse(readFileSync(path.join(root, 'content/home-shelf.json'), 'utf8'));
  assert.equal(cards.length,entries.length);
  const pictures=new Set();
  for(const [i,entry] of entries.entries()) {
    const nodes=walk(cards[i]);
    const href=nodes.find(n=>n.name==='a').attribs.href;
    const image=nodes.find(n=>n.name==='img').attribs.src;
    const guide=pages.find(p=>p.file===entry.guide+'/index.html');
    assert(guide,href);
    assert(!pictures.has(image),'Repeated gift shelf image: '+image);
    pictures.add(image);
    const target=entry.anchor || 'lahjaehdotus-'+entry.pick;
    assert.equal(href,'/'+entry.guide+'/#'+target);
    if(entry.pick) {
      const idea=guideSelection(entry.guide).picks.find(x=>x.key===entry.pick);
      assert(idea,href);
      if(idea.shop)assert(text(cards[i]).includes(idea.shop),href);
      if(idea.price)assert(text(cards[i]).includes(idea.price),href);
      continue;
    }
    const item=guide.nodes.find(n=>n.attribs?.id===target);
    assert(item,href);
    if(target==='sakura-densya') {
      const link=walk(item).find(n=>n.attribs?.['data-idea-id']==='askartelu-sakura');
      assert(link?.attribs.rel.includes('sponsored'));
      assert.equal(new URL(link.attribs.href).searchParams.get('cupa_sku'),'117051-1');
      assert(text(link).includes(entry.seller) && text(item).includes(entry.price));
      assert(text(item).includes('European Melody') && entry.image.includes('european-melody'));
      assert(originalFinder.includes('cupa_sku=117051-1') && originalFinder.includes('European Melody'));
    } else if(target==='pelihalli') {
      const arcade=guide.nodes.find(n=>n.attribs?.['data-guide-offer']==='arcade-two');
      assert(arcade && text(arcade).includes(entry.seller));
      assert(text(arcade).includes(entry.price.replace('hlö','henkilöä')));
      assert(walk(arcade).some(n=>n.name==='img' && n.attribs.src===entry.image));
    }
  }
});

test('Scandic links distinguish the guide, comparison, and saved list without changing the product', () => {
  const targets = new Set();
  const verify = (href, page, id) => {
    const url = new URL(href);
    assert.equal(url.origin + url.pathname, 'https://www.awin1.com/cread.php');
    for (const [k,v] of [['awinaffid','3170904'],['awinmid','21885'],['clickref',page],['clickref2',id],
      ['ued','https://www.scandichotels.com/fi/tarjoukset/lahjakortti']]) assert.deepEqual(url.searchParams.getAll(k), [v]);
    assert.ok(!targets.has(href));
    targets.add(href);
  };
  for (const [page, section] of [['sahkoinen-lahjakortti','scandic-vertailu'], ['haalahja','scandic-hotelliyo'], ['lahja-kahdelle','scandic-kylpylayo']]) {
    const links = pages.find(p => p.file === page + '/index.html').nodes.filter(x=>x.name==='a' && x.attribs.href?.includes('awinmid=21885'));
    assert.equal(links.length,1);
    assert.match(links[0].attribs.rel,/\bsponsored\b/);
    verify(links[0].attribs.href,page,section);
  }
  for(const slug of ['sahkoinen-lahjakortti','vuosipaivalahja']){
    const pick=resolveGuidePick(slug,'x:scandic-lahjakortti');
    verify(pick.href,slug,'scandic-kortti');
    if(slug==='vuosipaivalahja')verify(pick.originalHref,'suosikit','scandic-kortti');
  }
  assert.equal(targets.size,6);
});

test('the chocolate gift has an article reference and repeated product CTAs point to their card', () => {
  const slug='mita-vieda-kylaan-kukkien-sijaan';
  const markup=readFileSync(path.join(root,'content',slug+'.html'),'utf8');
  const candy=walk(parseDocument(markup)).filter(n=>n.name==='a' && n.attribs.href?.includes('cupa_sku=grmaster&'));
  assert.equal(candy.length,1);
  const url=new URL(candy[0].attribs.href);
  for(const [key,value] of [['as','2135692721'],['a','1893886429'],['epi',slug],['epi2','laurence-suklaa'],
    ['url','https://www.kahvikaveri.fi/p/suklaa-lahjapakkauksessa-laurence-choco-master-pieces-3-x-80-g/']]){
    assert.deepEqual(url.searchParams.getAll(key),[value]);
  }
  assert.match(candy[0].attribs.rel,/\bsponsored\b/);
  for (const [page,key] of [['lahja-neulojalle','clover-merkit'],['lahja-mokkeilijalle','yleinen-0-3']]){
    const pick=guideSelection(page).picks.find(p=>p.key===key);
    assert.ok(pick);
    const source=readFileSync(path.join(root,page,'index.html'),'utf8');
    const nodes=walk(parseDocument(applyGuideSelection(source,page,guideSelection(page))));
    assert.equal(nodes.filter(n=>n.name==='a' && n.attribs.href===pick.href).length,1);
    assert.ok(nodes.some(n=>n.name==='a' && n.attribs.href==='#lahjaehdotus-'+key));
    assert.ok(nodes.some(n=>n.attribs?.id==='lahjaehdotus-'+key));
  }
});

test('guide openings do not recycle the same pair or show three gifts from one merchant', () => {
  const starts = new Map();
  for (const slug of guideSlugs) {
    const {picks}=guideSelection(slug);
    const shops=picks.map(x => x.shop?.trim().toLowerCase()).filter(Boolean);
    if (shops.length === 3) assert.ok(new Set(shops).size > 1, slug);
    for (let i=0; i<picks.length; i++) {
      for (const other of picks.slice(i+1)) {
        const pair=[picks[i].key,other.key].sort().join('/');
        assert.ok(!starts.has(pair), slug+' / '+starts.get(pair)+' · '+pair);
        starts.set(pair,slug);
      }
    }
  }
});

test('guide descriptions give a distinct tip even for the same product', () => {
  const tips = new Map();
  for (const slug of guideSlugs) {
    const source = readFileSync(path.join(root, slug, 'index.html'), 'utf8');
    const offers = fillPartnerOffers(fillGiftOffers(source, {slug}), slug);
    const html = applyGuideSelection(offers, slug, guideSelection(slug));
    const sections = walk(parseDocument(html)).filter(n => n.attribs?.class === 'guide-selection-details');
    assert.ok(sections.length >= 2, slug);
    for (const section of sections) {
      const description = section.children.find(n => n.name === 'p');
      const tip = description?.children.filter(n => n.type === 'text').map(n => n.data).join(' ').trim().replace(/\s+/g,' ');
      assert.ok(tip && !tips.has(tip), slug+' / '+tips.get(tip));
      tips.set(tip,slug);
    }
  }
});
