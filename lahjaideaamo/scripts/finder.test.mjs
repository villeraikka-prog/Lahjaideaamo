import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import offers from '../trade-gifts.js';
import { fillGiftOffers } from './gift-offers.mjs';

const source = ['trade-gifts.js', 'app.js'].map(file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')).join('\n');
const sandbox = {
  document: {querySelector: () => ({})}, location: {search: ''}, URL, URLSearchParams
};
// Exercise the same catalog and selection function as the browser, before DOM event wiring.
vm.runInNewContext(source.slice(0, source.indexOf('  function selectionUrl()')) +
  'globalThis.finder = {ideaPools, nearbyOptions, themedIdeas, budgetLabels, recipientLabels, ideasById}; })();', sandbox);
const {ideaPools, nearbyOptions, themedIdeas, budgetLabels, recipientLabels, ideasById} = sandbox.finder;
const recipients = ['', ...Object.keys(recipientLabels)];
const budgets = Object.keys(budgetLabels).map(Number);

test('shop picks share a grid, keep their tracking links and have useful image text', () => {
  const [first, second] = offers.filter(offer => !offer.unavailableSince);
  const html = fillGiftOffers(`<!-- gift-offer: ${first.key} -->\n<!-- gift-offer: ${second.key} -->`);
  assert.equal((html.match(/class="guide-offer-grid"/g) || []).length, 1);
  assert.equal((html.match(/class="guide-shop-offer"/g) || []).length, 2);
  assert.ok(html.includes(`alt="${first.title.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')}"`));
  assert.ok(html.includes(`href="${first.guideHref.replaceAll('&', '&amp;')}"`));
  assert.ok(!fillGiftOffers(`<!-- gift-offer: ${first.key} -->`).includes('guide-offer-grid'));
});

test('every recipient, interest and budget has three unique matching ideas', () => {
  const failures = [];
  for (const [interest, theme] of Object.entries(themedIdeas)) {
    for (const recipient of recipients) for (const budget of budgets) {
      const {targeted} = ideaPools({interest, recipient, budget});
      if (new Set(targeted.map(idea => idea.id)).size < 3) failures.push([interest,recipient,budget,targeted.length].join(':'));
      assert.ok(targeted.every(idea => theme.includes(idea)));
      if (budget === 50) assert.ok(targeted.every(idea => idea.maxPrice < 50));
    }
  }
  assert.deepEqual(failures, []);
});

test('gift shopping actions go to external stores, Hobby Hall links retain product and publisher', () => {
  for (const idea of ideasById.values()) {
    if (!idea.link) continue;
    const url = new URL(idea.link.url);
    assert.equal(url.protocol, 'https:');
    assert.ok(!url.host.includes('lahjaideaamo'));
    if (url.searchParams.get('a') === 'zd3ca3') {
      assert.equal(url.searchParams.get('i'), 'ig5rnu');
      const target = new URL(url.searchParams.get('r'));
      assert.equal(target.host, 'hobbyhall.fi');
      assert.ok(target.searchParams.get('id'));
      assert.equal(idea.link.sponsored, true);
    }
  }
  assert.equal(new URL(new URL(ideasById.get('askartelu-jaateloauto').link.url).searchParams.get('r')).searchParams.get('id'), '119855071');
});


test('strict searches offer only counted, explicit changes when results run low', () => {
  const cases = new Set();
  for (const interest of ['yllata', ...Object.keys(themedIdeas)]) for (const recipient of recipients) {
    for (const budget of budgets) for (const today of [true, false]) {
      for (const type of ['', 'esine', 'kortti', 'elamys', 'itse', 'syotava', 'aineeton']) {
        const filters = {interest, recipient, budget, today, type};
        const matches = f => {
          const pools = ideaPools(f);
          return interest === 'yllata' ? pools.other : pools.targeted;
        };
        const items = matches(filters);
        assert.ok(items.every(item => (!today || item.mode) && (!type || item.types.includes(type))));
        if (budget === 50) assert.ok(items.every(item => item.maxPrice < 50));
        if (themedIdeas[interest]) assert.ok(items.every(item => themedIdeas[interest].includes(item)));
        const options = nearbyOptions(filters, items.length);
        if (items.length >= 3) { assert.equal(options.length, 0); continue; }
        cases.add(items.length);
        assert.ok(options.length, JSON.stringify(filters));
        for (const option of options) {
          assert.equal(option.filters.recipient, recipient);
          assert.equal(option.filters.interest, interest);
          assert.equal(matches(option.filters).length, option.count);
          assert.ok(option.count > items.length);
        }
      }
    }
  }
  assert.deepEqual([...cases].sort(), [0, 1, 2]);
});

test('first choices vary by type, and young children’s gifts do not appear for adults or teens', () => {
  for (const interest of Object.keys(themedIdeas)) for (const budget of budgets) {
    const {targeted} = ideaPools({interest, budget, recipient: 'teini'});
    assert.ok(!targeted.some(i => ['kirjat-kuvakirjat', 'liikunta-pyora'].includes(i.id)));
    const kinds = new Set(targeted.map(i => i.types[0]));
    assert.equal(new Set(targeted.slice(0, 3).map(i => i.types[0])).size, Math.min(kinds.size, 3));
  }
  const {other} = ideaPools({interest: 'yllata', budget: 50});
  const urls = other.filter(i => i.link).map(i => i.link.url);
  assert.equal(new Set(urls).size, urls.length);
});


test('a coffee tasting is followed by a different activity before another tasting', () => {
  const {targeted, other} = ideaPools({interest: 'kahvi', recipient: 'kumppani', budget: 35});
  assert.ok(targeted.slice(0, 3).some(idea => /maistelu/i.test(idea.title)));
  assert.ok(other.some(idea => /maistelu/i.test(idea.title)));
  assert.doesNotMatch(other[0].title, /maistelu/i);
});

test('two lure gifts remain available, with only one among the first three', () => {
  for (const recipient of ['', 'teini', 'lapsi']) {
    const ids = ideaPools({interest: 'kalastus', budget: 35, recipient}).targeted.map(idea => idea.id);
    const lureIds = ['kalastus-ahven', 'kalastus-2'];
    assert.ok(lureIds.every(id => ids.includes(id)));
    assert.equal(ids.slice(0, 3).filter(id => lureIds.includes(id)).length, 1);
  }
});

test('partner gifts keep their product destination, delivery budget and age restrictions', () => {
  for (const offer of offers) {
    const idea = ideasById.get(offer.theme + '-' + offer.key);
    for (const [placement, href] of [['valitsin', idea.link.url], ['opas', offer.guideHref]]) {
      const link = new URL(href);
      const params = link.searchParams;
      const ref = placement + '-' + offer.key;
      const target = new URL(offer.url);
      const path = target.pathname + target.search + target.hash;
      if (offer.shop === 'Virtasenkauppa') {
        assert.equal(link.hostname, target.hostname);
        assert.equal(params.get('tt'), '25224_12_525413_' + ref);
        assert.equal(params.get('r'), path);
      } else {
        assert.equal(params.get('a'), '525413');
        assert.equal(params.get('m'), '12');
        assert.equal(params.get('r'), ref);
        assert.equal(params.get('u'), path);
      }
    }
    assert.equal(idea.link.sponsored, true);
    assert.equal(idea.maxPrice, Math.round((offer.price + offer.postage) * 100) / 100);
    assert.ok(readFileSync(new URL('../tuote-tt-' + offer.key + '.webp', import.meta.url)).length > 100);
  }
  const eligible = (interest, recipient, budget) => ideaPools({interest, recipient, budget}).targeted.map(idea => idea.id);
  assert.ok(eligible('askartelu', 'lapsi', 50).includes('askartelu-astro'));
  assert.ok(!eligible('askartelu', 'lapsi', 50).includes('askartelu-jungle'));
  assert.ok(!eligible('lautapelit', 'lapsi', 35).includes('lautapelit-horror'));
});
test('an unavailable gift stays identifiable in an old list and leaves new recommendations', () => {
  const idea = ideasById.get('kahvi-siirapit');
  assert.ok(idea.unavailableSince);
  assert.match(idea.note, /loppu/);
  const targeted = ideaPools({interest: 'kahvi', budget: 35, recipient: ''});
  const discovery = ideaPools({interest: 'yllata', budget: 50, recipient: ''});
  assert.ok(!targeted.targeted.includes(idea) && !discovery.other.includes(idea));
});
