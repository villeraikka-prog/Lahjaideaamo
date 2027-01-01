import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseDocument} from 'htmlparser2';
import {fillGiftOffers} from './gift-offers.mjs';
import {fillGuideFavorites, favoriteAssets, guideFavoriteIdeas} from './guide-favorites.mjs';
import {guideSelection, applyGuideSelection, tradeReference, resolveGuidePick} from './guide-picks.mjs';
import {insertChoices} from './shop-choices.mjs';
import shortlist from '../teen-picker.js';
import quality from '../gift-quality.js';

const read = slug => readFileSync(new URL('../' + slug + '/index.html', import.meta.url), 'utf8');
const walk = node => [node, ...(node.children || []).flatMap(walk)];

test('all quick picks and product cards receive working hidden-until-enhanced controls', () => {
  for (const [slug, count] of [['lahja-teinille', 6], ['joululahja-teinille', 7], ['lahja-teinipojalle', 5]]) {
    const source = fillGiftOffers(read(slug));
    const result = fillGuideFavorites(source, slug);
    const nodes = walk(parseDocument(result));
    const buttons = nodes.filter(node => node.name === 'button' && node.attribs?.['data-favorite-id']);
    assert.equal(buttons.length, count, slug);
    for (const button of buttons) {
      assert.equal(button.attribs.type, 'button');
      assert.equal(button.attribs['aria-pressed'], 'false');
      assert.ok(button.attribs['data-favorite-title']);
      assert.ok(Object.hasOwn(button.parent.attribs, 'hidden'), 'No dead button without JS');
    }
    const sponsored = html => walk(parseDocument(html)).filter(node => node.name === 'a' && node.attribs?.rel?.includes('sponsored')).map(node => node.attribs.href);
    assert.deepEqual(sponsored(result), sponsored(source), 'All commercial destinations remain exact');
    assert.equal(fillGuideFavorites(result, slug), result, 'Build processing is idempotent');
  }
});

test('two-player karting is a separate stable identity and cannot collide with single-player catalogue gift', () => {
  const idea = guideFavoriteIdeas.find(entry => entry.id === 'guide-vm-karting-two');
  assert.equal(idea.id, 'guide-vm-karting-two');
  assert.equal(quality[idea.id], undefined);
  assert.equal(idea.maxPrice, 44);
  assert.match(idea.link.url, /karting-ajo-kahdelle/);
  const built = fillGuideFavorites(fillGiftOffers(read('joululahja-teinille')), 'joululahja-teinille');
  assert.match(built, /data-guide-offer="karting-two" data-favorite-id="guide-vm-karting-two" data-idea-id="guide-vm-karting-two"/);
});

test('a replaced product, package price or conflicting ID fails instead of saving the wrong gift', () => {
  const christmas = fillGiftOffers(read('joululahja-teinille'));
  assert.throws(() => fillGuideFavorites(christmas.replaceAll('karting-ajo-kahdelle', 'karting-ajo-aikuinen'), 'joululahja-teinille'), /product differs/);
  assert.throws(() => fillGuideFavorites(christmas.replace('44 € / 2 henkilöä', '25 € / 2 henkilöä'), 'joululahja-teinille'), /price or package differs/);
  const general = fillGiftOffers(read('lahja-teinille'));
  assert.throws(() => fillGuideFavorites(general.replace('data-idea-id="askartelu-1"', 'data-idea-id="kirjat-1"'), 'lahja-teinille'), /Conflicting/);
});

test('enhancement assets are scoped and the home catalogue/store execute before app.js', () => {
  const home = favoriteAssets('<head><script src="app.js" defer></script></head>', '');
  assert.ok(home.indexOf('/favorites-store.js') < home.indexOf('src="app.js"'));
  assert.ok(home.indexOf('/guide-favorites-catalog.js') < home.indexOf('src="app.js"'));
  assert.equal(favoriteAssets(home, ''), home);
  const plain = '<head></head><body></body>';
  assert.equal(favoriteAssets(plain, 'lahja-opettajalle'), plain);
  assert.match(favoriteAssets(plain, 'lahja-teinille'), /guide-favorites.css/);
});

test('price shortcuts show three different gifts strictly within each threshold', () => {
  const slug='lahja-alle-20-euroa';
  const nodes=walk(parseDocument(applyGuideSelection(read(slug),slug,guideSelection(slug))));
  const cards = new Map(nodes.filter(node => node.attribs?.['data-cents']).map(node => [node.attribs['data-guide-selection'], node]));
  const lists = nodes.filter(node => node.attribs?.['data-keys']).map(node => node.attribs['data-keys'].split(' '));
  assert.equal(lists.length, 3);
  assert.equal(new Set(lists.flat()).size, 9);
  lists.forEach((keys,i) => {
    assert.equal(keys.length, 3);
    for (const key of keys) {
      const card = cards.get(key);
      const price = Number(card.attribs['data-cents']);
      assert.ok(price > 0 && price < [1000,1500,2000][i],key);
      assert.ok(walk(card).some(n => n.name === 'a' && n.attribs.rel === 'sponsored'), key);
    }
  });
});

test('hobby pickers have priced, distinct and purchasable results for every supported topic and budget', () => {
  for (const slug of ['lahja-pelaajalle','lukijalle','lahja-kahvin-ystavalle','lahja-kalastajalle','retkeilijalle','lahja-lautapelaajalle']) {
    const selection = guideSelection(slug);
    const html = applyGuideSelection(read(slug), slug, selection);
    const nodes = walk(parseDocument(html));
    const cards = nodes.filter(node => node.attribs?.['data-cents']);
    const byKey = new Map(cards.map(card => [card.attribs['data-guide-selection'], card]));
    assert.equal(cards.length, byKey.size);
    assert.equal(cards.filter(node => !Object.hasOwn(node.attribs, 'hidden')).length, selection.picks.length);
    const topics = nodes.filter(node => node.attribs?.['data-keys']);
    assert.equal(topics.length, 5);
    for (const topic of topics) {
      const keys = topic.attribs['data-keys'].split(' ');
      assert.equal(new Set(keys).size, keys.length);
      assert.ok(keys.every(key => byKey.has(key)));
      assert.ok(keys.some(key => Number(byKey.get(key).attribs['data-cents']) <= 2000), slug);
    }
    for (const [key, card] of byKey) {
      const links = walk(card).filter(node => node.name === 'a');
      assert.equal(links.length, 1);
      assert.equal(links[0].attribs.rel, 'sponsored');
      assert.match(links[0].attribs['aria-label'], /mainoslinkki/);
      if (key !== 'antikvaari') assert.ok(card.attribs['data-idea-id'], key);
      const url = new URL(links[0].attribs.href);
      if (url.pathname === '/t/t') {
        assert.equal(url.searchParams.get('epi'), slug);
        assert.equal(url.searchParams.get('epi2'), key);
      }
      if (url.searchParams.get('a') === '525413') assert.equal(url.searchParams.get('r'), slug + '--' + key);
    }
  }
});

test('current guide prices and placement references match the checked products', () => {
  const find = (slug, key) => guideSelection(slug).picks.find(p => p.key === key);
  for (const [slug, key, price] of [['tupaantuliaislahja','ruoka-vohvelit','29,99 €'], ['lahja-lapselle','retkeily-luontoleikki','19,90 €']]) {
    const pick = find(slug,key);
    assert.equal(pick.price.replaceAll('\u00a0',' '), price);
    assert.equal(pick.priceDate, '29.12.2026');
  }
  const lamp = new URL(find('18-vuotislahja','koti-fungo').href).searchParams;
  assert.equal(lamp.get('awinaffid'), '3170904');
  assert.equal(lamp.get('clickref'), '18-vuotislahja-fungo');
  assert.ok(lamp.get('ued').endsWith('10015105.html'));
  for (const slug of ['lahja-opettajalle','aitienpaivalahja']) {
    assert.equal(new URL(find(slug,'kahvi-piirrosmuki').href).searchParams.get('r'),slug+'-kahvi-piirrosmuki');
  }
});

test('both budget guides show three distinct choices strictly below each advertised limit', () => {
  for (const [slug, limits] of [['lahja-alle-20-euroa',[10,15,20]], ['lahja-alle-50-euroa',[30,40,50]]]) {
    const nodes = walk(parseDocument(applyGuideSelection(read(slug),slug,guideSelection(slug))));
    const cards = new Map(nodes.filter(n => n.attribs?.['data-cents']).map(n => [n.attribs['data-guide-selection'], n]));
    const choices = nodes.filter(n => n.attribs?.['data-keys']);
    assert.equal(choices.length, limits.length);
    const used = new Set();
    for (const [index, choice] of choices.entries()) {
      const keys = choice.attribs['data-keys'].split(' ');
      assert.equal(keys.length, 3);
      const images = new Set();
      for (const key of keys) {
        const card = cards.get(key);
        assert.ok(!used.has(key) && +card.attribs['data-cents'] < limits[index] * 100, key);
        used.add(key);
        const children = walk(card);
        images.add(children.find(n => n.name === 'img').attribs.src);
        assert.equal(children.filter(n => n.name === 'a' && n.attribs.rel === 'sponsored').length,1);
      }
      assert.equal(images.size,3);
    }
  }
});

test('references preserve encoded destinations and unrelated partner links', () => {
  for (const slug of ['lahja-kalastajalle','lahja-lautapelaajalle']) {
    for (const item of guideSelection(slug).picks) {
      const tagged = tradeReference(item.originalHref, slug, item.key);
      const original = new URL(item.originalHref);
      const params = new URL(tagged).searchParams;
      const ref = original.searchParams.has('tt') ? 'tt' : 'r';
      for (const [k,v] of original.searchParams) if (k !== ref) assert.equal(params.get(k), v);
      if (original.pathname === '/t/t') assert.equal(tagged, item.originalHref);
      else assert.ok(params.get(ref).endsWith(slug + '--' + item.key));
    }
  }
});

test('teen picker keeps the original fallback and respects age, interests and maximum price', () => {
  const slug = 'lahja-teinille';
  const page = applyGuideSelection(read(slug), slug, guideSelection(slug));
  const cards = walk(parseDocument(page)).filter(n => n.attribs?.['data-topics']);
  assert.equal(cards.length, 34);
  assert.equal(cards.filter(n => !Object.hasOwn(n.attribs, 'hidden')).length, 3);
  const items = cards.map(node => {
    const { 'data-cents':cents, 'data-min':min, 'data-best':best, 'data-topics':topics, 'data-idea-id':id } = node.attribs;
    assert.ok(id && Number(cents) > 0 && Number(min) >= 13 && Number(best) >= Number(min));
    const links = walk(node).filter(n => n.name === 'a');
    assert.equal(links.length, 1);
    if (id === 'musiikki-kiertue-15') {
      assert.equal(links[0].attribs.href, 'https://www.spreadshirt.fi/suunnittele/lahjat/lahjakortteja');
      assert.equal(links[0].attribs.rel, undefined);
      assert.doesNotMatch(links[0].attribs['aria-label'], /mainoslinkki/);
    } else {
      assert.equal(links[0].attribs.rel, 'sponsored');
      assert.match(links[0].attribs['aria-label'], /mainoslinkki/);
    }
    return {cents, min, best, topics, id};
  });
  assert.equal(new Set(items.map(item => item.id)).size, items.length);
  for (const age of [13,14,15,16,17]) {
    for (const topic of ['yllata','pelaaminen','musiikki','kauneus','liikunta','askartelu','lautapelit']) {
      for (const limit of [0,20,30,50,100]) {
        const results = shortlist(items, age, topic, limit);
        assert.ok(results.length >= 3, [age,topic,limit].join(' '));
        for (const item of results) {
          assert.ok(item.min <= age);
          assert.ok(!limit || item.cents <= limit * 100);
          assert.ok(topic === 'yllata' || item.topics.split(' ').includes(topic));
        }
      }
    }
  }
  assert.notDeepEqual(shortlist(items,13,'pelaaminen',0).slice(0,3), shortlist(items,17,'pelaaminen',0).slice(0,3));
  assert.ok(shortlist(items,0,'yllata',0).every(item => Number(item.min) === 13));
});

test('the three under-20 price bands are disjoint and match all nine products', () => {
  const slug = 'lahja-alle-20-euroa';
  const nodes = walk(parseDocument(applyGuideSelection(read(slug), slug, guideSelection(slug))));
  const cards = new Map(nodes.filter(n => n.attribs?.['data-cents']).map(n =>
    [n.attribs['data-guide-selection'], Number(n.attribs['data-cents'])]));
  const bands = nodes.filter(n => n.attribs?.['data-keys']).map(n => n.attribs['data-keys'].split(' '));
  assert.equal(bands.length, 3);
  assert.equal(new Set(bands.flat()).size, 9);
  for (const [i, keys] of bands.entries()) {
    assert.equal(keys.length, 3);
    for (const key of keys) {
      assert.ok(cards.get(key) >= [0, 1000, 1500][i] && cards.get(key) < [1000, 1500, 2000][i], key);
    }
  }
});

test('each known gaming device has one matching gift card row, with its own help link', () => {
  const slug = 'lahja-pelaajalle';
  const nodes = walk(parseDocument(applyGuideSelection(read(slug), slug, guideSelection(slug))));
  const rows = nodes.filter(n => n.name === 'tr' && n.attribs['data-platform']);
  const devices = nodes.filter(n => n.name === 'input' && n.attribs['data-platform']).map(n => n.attribs['data-platform']);
  assert.deepEqual(devices, ['PC', 'PlayStation', 'Xbox', 'Nintendo', 'En tiedä']);
  assert.deepEqual(rows.map(n => n.attribs['data-platform']), devices.slice(0, 4));
  for (const row of rows) {
    assert.ok(row.attribs.id);
    assert.ok(walk(row).some(n => n.name === 'a' && n.attribs.href.startsWith('https://') && !n.attribs.rel));
  }
});

test('teen closing picks are new choices, with the right photo, price, link and save ID', () => {
  for (const [slug, ids] of [['lahja-teinille', ['lautapelit-kuvapakka', 'askartelu-revontulet']],
                          ['joululahja-teinille', ['askartelu-hedelmasaippua', 'musiikki-4']]]) {
    const html = insertChoices(fillGuideFavorites(fillGiftOffers(read(slug), {slug}), slug), slug);
    const nodes = walk(parseDocument(html));
    const key = card => card.attribs['data-idea-id'];
    const cards = nodes.filter(node => node.attribs?.['data-idea-id']);
    const last = nodes.find(node => node.attribs?.['data-guide-placement'] === 'teen-more');
    const end = walk(last).filter(node => node.attribs?.['data-idea-id']);
    assert.equal(end.length, slug === 'lahja-teinille' ? 2 : 4);
    for (const card of end) assert.equal(cards.filter(node => key(node) === key(card)).length, 1, key(card));
    for (const id of ids) {
      const offer = resolveGuidePick(slug, 'c:' + id);
      const parts = walk(cards.find(node => key(node) === id));
      assert.ok(parts.some(node => node.name === 'button' && node.attribs['data-favorite-id'] === id));
      assert.ok(parts.some(node => node.name === 'a' && node.attribs.href === offer.href && node.attribs.rel === 'sponsored'));
      assert.ok(parts.some(node => node.name === 'img' && node.attribs.src === offer.image));
      assert.ok(parts.some(node => node.type === 'text' && node.data === offer.price));
    }
  }
});
