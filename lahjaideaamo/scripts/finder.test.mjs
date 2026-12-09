import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import offers from '../trade-gifts.js';
import { fillGiftOffers } from './gift-offers.mjs';

const offersSource = readFileSync(new URL('../trade-gifts.js', import.meta.url), 'utf8');
const appSource = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const additionsFile = new URL('../idea-affiliate-links.js', import.meta.url);
const additionsSource = existsSync(additionsFile) ? readFileSync(additionsFile, 'utf8') : '';
const source = [offersSource, additionsSource, appSource].join('\n');
// Exercise the same catalog and selection function as the browser, before DOM event wiring.
function loadFinder(script = source) {
  const sandbox = {document: {querySelector: () => ({})}, location: {search: ''}, URL, URLSearchParams};
  vm.runInNewContext(script.slice(0, script.indexOf('  function selectionUrl()')) +
    'globalThis.finder = {ideaPools, nearbyOptions, themedIdeas, budgetLabels, recipientLabels, ideasById, merchantKey, diverseFirst, discoveryOrder, surpriseChoices}; })();', sandbox);
  return sandbox.finder;
}
const baseline = loadFinder([offersSource, appSource].join('\n'));
const {ideaPools, nearbyOptions, themedIdeas, budgetLabels, recipientLabels, ideasById,
  merchantKey, diverseFirst, discoveryOrder, surpriseChoices} = loadFinder();
const recipients = ['', ...Object.keys(recipientLabels)];
const budgets = Object.keys(budgetLabels).map(Number);
const sameConcept = new Map([
  ['kalastus-ahven', 'lures'], ['kalastus-2', 'lures'],
  ['kalastus-junior', 'fishing-set'], ['kalastus-rantavirveli', 'fishing-set'],
  ['pelaaminen-1', 'game-credit'], ['pelaaminen-3', 'game-credit'],
  ['lautapelit-7', 'board-game-weekend'], ['lautapelit-lisa-7', 'board-game-weekend']
]);
const conceptOf = idea => sameConcept.get(idea.id) || idea.id;

// Exhaust possible first-card sets independently of the production ordering.
// This distinguishes an unavoidable shop/concept conflict from a bad ranking.
function bestShopCount(items, limit) {
  const count = Math.min(limit, items.length);
  const families = new Set(items.map(conceptOf));
  const shops = new Set(items.map(merchantKey).filter(Boolean));
  if (families.size === items.length) return Math.min(count, shops.size);
  const goal = Math.min(count, families.size);
  const choices = [...new Map(items.map(idea => {
    const pair = {family: conceptOf(idea), shop: merchantKey(idea)};
    return [JSON.stringify(pair), pair];
  })).values()];
  function possible(start, left, selectedFamilies, selectedShops, wanted) {
    if (!left) return selectedFamilies.size === goal && selectedShops.size >= wanted;
    if (choices.length - start < left || selectedFamilies.size + left < goal || selectedShops.size + left < wanted) return false;
    for (let index = start; index <= choices.length - left; index++) {
      const {family, shop} = choices[index];
      const nextShops = new Set(selectedShops);
      if (shop) nextShops.add(shop);
      if (possible(index + 1, left - 1, new Set([...selectedFamilies, family]), nextShops, wanted)) return true;
    }
    return false;
  }
  for (let wanted = Math.min(count, shops.size); wanted >= 0; wanted--) {
    if (possible(0, Math.min(count, choices.length), new Set(), new Set(), wanted)) return wanted;
  }
  return 0;
}

test('published additions target existing unlinked IDs and verified network channels', () => {
  const sandbox = {};
  vm.runInNewContext(additionsSource + '\nglobalThis.additions = ideaAffiliateLinks;', sandbox);
  for (const [id, offer] of Object.entries(sandbox.additions)) {
    assert.ok(baseline.ideasById.has(id), 'Unknown idea: ' + id);
    assert.equal(baseline.ideasById.get(id).link, undefined, 'Existing link overwritten: ' + id);
    const url = new URL(offer.url);
    assert.equal(url.protocol, 'https:', id);
    if (offer.network === 'Circlewise') {
      const programs = {
        4405: {advertiser: 'q0k191', sid: 'uwwpw9'},
        5572: {advertiser: 'zd3ca3', sid: 'sp5fj5', host: 'hobbyhall.fi'},
        5811: {advertiser: 'xhqz1l', sid: 'xkknlt', host: 'antikvaari.fi'},
        5601: {advertiser: 'txa79v', sid: 'uips7a', host: 'djusie.com'}
      };
      const program = programs[offer.programId];
      assert.ok(program, 'Unknown verified Circlewise program: ' + id);
      assert.equal(offer.programSID, program.sid, id);
      assert.equal(url.hostname, 'c.trackmytarget.com', id);
      assert.equal(url.searchParams.get('i'), 'ig5rnu', id);
      assert.equal(url.searchParams.get('a'), program.advertiser, id);
      if (program.host) {
        const target = new URL(url.searchParams.get('r'));
        assert.equal(target.protocol, 'https:', id);
        assert.equal(target.hostname.replace(/^www\./, ''), program.host, id);
      } else {
        // The verified leg&go product creative already selects the destination.
        assert.equal(url.searchParams.get('r'), null, id);
      }
    } else if (offer.network === 'TradeTracker') {
      if (offer.campaignId === '22348') {
        assert.equal(url.hostname, 'affiliates.kokkiman.com', id);
        assert.equal(url.searchParams.get('c'), offer.campaignId, id);
        assert.equal(url.searchParams.get('a'), '525413', id);
        assert.equal(url.searchParams.get('m'), '12', id);
        assert.match(url.searchParams.get('u'), /^\/(?:brand|product)\//, id);
      } else {
        assert.equal(offer.campaignId, '25224', id);
        assert.equal(url.hostname, 'www.virtasenkauppa.fi', id);
        assert.equal(url.pathname, '/tradetracker/', id);
        assert.equal(url.searchParams.get('tt'), '25224_12_525413_', id);
        assert.ok(url.searchParams.get('r').startsWith('/harrastukset-ja-vapaa-aika/'), id);
      }
    } else if (offer.network === 'Takeads') {
      const programs = {
        '171816': {path: '/h/0Hu30_ch0fye', host: 'yoursurprise.fi'},
        '126455': {path: '/h/0Hu30_ch0Utt', host: 'getyourguide.com'},
        '161519': {path: '/h/0Hu30_ch0dRl', host: 'klook.com'},
        '173196': {path: '/h/0Hu30_ch0gIC', host: 'hobbyhall.fi'},
        '128498': {path: '/h/0Hu30_ch0VNo', host: 'royaldesign.fi'}
      };
      const program = programs[offer.programId];
      assert.ok(program, id);
      assert.equal(url.hostname, 'tatrck.com', id);
      assert.equal(url.pathname, program.path, id);
      assert.equal(url.searchParams.get('model'), 'cpa', id);
      assert.equal(url.searchParams.get('s'), id, id);
      const target = new URL(url.searchParams.get('url'));
      assert.equal(target.protocol, 'https:', id);
      assert.equal(target.hostname.replace(/^www\./, ''), program.host, id);
      if (id === 'lemmikit-3') assert.equal(target.pathname, '/juoma-astiat/kuvamukit/valkoinen-muki', id);
      else assert.ok(target.href.includes(offer.sourceSKU), id);
    } else {
      assert.equal(url.searchParams.get('as'), '2135692721', id);
      assert.equal(url.searchParams.get('t'), '2', id);
    }
    assert.equal(ideasById.get(id).link.url, offer.url, id);
    if (offer.matchType === 'exact' || offer.priceScope === 'whole-gift') {
      assert.ok(Number.isFinite(offer.price) && offer.price > 0, id);
      assert.equal(ideasById.get(id).maxPrice, offer.price, id);
    }
  }
});

test('shop picks share a grid, keep their tracking links and have useful image text', () => {
  const [first, second] = offers.filter(offer => !offer.unavailableSince);
  const html = fillGiftOffers(`<!-- gift-offer: ${first.key} -->\n<!-- gift-offer: ${second.key} -->`);
  assert.equal((html.match(/class="guide-offer-grid"/g) || []).length, 1);
  assert.equal((html.match(/class="guide-shop-offer"/g) || []).length, 2);
  assert.ok(html.includes(`alt="${first.title.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')}"`));
  assert.ok(html.includes(`href="${first.guideHref.replaceAll('&', '&amp;')}"`));
  assert.ok(!fillGiftOffers(`<!-- gift-offer: ${first.key} -->`).includes('guide-offer-grid'));
});

test('TradeTracker additions price the complete tea gift and preserve category scope', () => {
  const tea = ideasById.get('kahvi-astiasto');
  assert.equal(tea.maxPrice, 143.9);
  assert.equal(tea.link.matchType, 'category');
  assert.ok(tea.note.includes('79 €') && tea.note.includes('64,90 €') && tea.note.includes('erikseen'));
  assert.ok(ideaPools({interest: 'kahvi', budget: 150, recipient: ''}).targeted.some(idea => idea.id === tea.id));
  assert.ok(!ideaPools({interest: 'kahvi', budget: 75, recipient: ''}).targeted.some(idea => idea.id === tea.id));
  const mug = ideasById.get('koti-3');
  assert.equal(mug.maxPrice, 31.9);
  assert.equal(mug.link.shop, 'Kokkiman');
  assert.match(mug.title, /Turkulaisen/);
  assert.match(mug.image, /warm-lattekuppi/);
  assert.equal(mug.mode, undefined);
  const lure = ideasById.get('kalastus-2');
  assert.equal(lure.link.matchType, 'category');
  assert.equal(lure.title, baseline.ideasById.get(lure.id).title);
  assert.equal(lure.price, baseline.ideasById.get(lure.id).price);
  assert.equal(lure.image, undefined);
});

test('Circlewise fills eight existing gifts with accurate prices, photos and physical gift filters', () => {
  const sandbox = {};
  vm.runInNewContext(additionsSource + '\nglobalThis.additions = ideaAffiliateLinks;', sandbox);
  const entries = Object.entries(sandbox.additions);
  const circlewise = entries.filter(([, offer]) => offer.network === 'Circlewise');
  const exactPrices = {'lautapelit-miniatyyrit': 99.99, 'kalastus-4': 48.32,
    'liikunta-pyora': 236, 'koti-7': 40};
  const categories = ['lautapelit-lisa-3', 'musiikki-1', 'kalastus-ahven', 'liikunta-lumilauta'];
  assert.deepEqual(circlewise.map(([id]) => id).sort(), [...Object.keys(exactPrices), ...categories].sort());
  assert.equal(ideasById.size, 419);

  const earlierAdditions = Object.fromEntries(entries.filter(([, offer]) => !['Circlewise', 'Takeads'].includes(offer.network)));
  assert.equal(Object.keys(earlierAdditions).length, 221);
  const prior = loadFinder([offersSource, 'const ideaAffiliateLinks = ' + JSON.stringify(earlierAdditions) + ';', appSource].join('\n'));
  for (const [id, idea] of prior.ideasById) {
    if (idea.link) assert.equal(ideasById.get(id).link.url, idea.link.url, 'Earlier affiliate destination changed: ' + id);
  }
  for (const [id, price] of Object.entries(exactPrices)) {
    const idea = ideasById.get(id);
    assert.equal(idea.link.matchType, 'exact', id);
    assert.equal(idea.maxPrice, price, id);
    assert.equal(idea.quote.price, price, id);
    assert.match(idea.image, /^(?:https:\/\/[^\s]+|\/(?!\/)[^\s]+)$/, 'Exact product needs its verified photo: ' + id);
  }
  for (const id of categories) {
    const idea = ideasById.get(id), original = baseline.ideasById.get(id);
    assert.equal(idea.link.matchType, 'category', id);
    for (const field of ['price', 'maxPrice', 'tier', 'image']) {
      assert.equal(idea[field], original[field], 'Selection must keep the original estimate/illustration: ' + id + ':' + field);
    }
  }
  for (const [id] of circlewise) {
    const idea = ideasById.get(id);
    const filters = {interest: id.split('-')[0], budget: [15, 35, 75, 150, 300][idea.tier]};
    assert.equal(idea.mode, undefined, 'Online product has no verified same-day availability: ' + id);
    assert.ok(ideaPools(filters).targeted.some(item => item.id === id), id);
    assert.ok(!ideaPools({...filters, today: true}).targeted.some(item => item.id === id), id);
  }
  const artwork = ideasById.get('koti-7');
  assert.deepEqual([...artwork.types], ['esine']);
  assert.doesNotMatch(artwork.title + ' ' + artwork.text, /sisustusneuvonta|konsultaatio/i);
  assert.ok(ideaPools({interest: 'koti', budget: 75, type: 'esine'}).targeted.some(idea => idea.id === artwork.id));
  assert.ok(!ideaPools({interest: 'koti', budget: 75, type: 'elamys'}).targeted.some(idea => idea.id === artwork.id));
});

test('Takeads fills existing gifts and preserves all earlier destinations', () => {
  const sandbox = {};
  vm.runInNewContext(additionsSource + '\nglobalThis.additions = ideaAffiliateLinks;', sandbox);
  const entries = Object.entries(sandbox.additions);
  assert.deepEqual(entries.filter(([, offer]) => offer.network === 'Takeads').map(([id]) => id).sort(), ['lemmikit-3', 'elamykset-lisa-6', 'elamykset-premium-1', 'kalastus-7', 'liikunta-lisa-7', 'elamykset-1', 'korut-rumpu', 'koti-lisa-6'].sort());
  const earlierAdditions = Object.fromEntries(entries.filter(([, offer]) => offer.network !== 'Takeads'));
  assert.equal(Object.keys(earlierAdditions).length, 229);
  const prior = loadFinder([offersSource, 'const ideaAffiliateLinks = ' + JSON.stringify(earlierAdditions) + ';', appSource].join('\n'));
  assert.equal(prior.ideasById.size, 419);
  assert.deepEqual([...ideasById.keys()], [...prior.ideasById.keys()]);
  const earlierLinked = [...prior.ideasById.values()].filter(idea => idea.link);
  assert.equal(earlierLinked.length, 312);
  for (const idea of earlierLinked) assert.equal(ideasById.get(idea.id).link.url, idea.link.url, idea.id);
  assert.equal([...ideasById.values()].filter(idea => idea.link).length, 320);

  const merchantHomeOffers = entries.filter(([, offer]) => offer.landingScope === 'merchant-home');
  assert.equal(merchantHomeOffers.length, 7);
  for (const [id, offer] of merchantHomeOffers) {
    const idea = ideasById.get(id);
    assert.equal(offer.landingCheckedOn, '2026-12-09', id);
    assert.match(idea.link.label, /\betsi\b/i, id);
    assert.match(idea.note, /Linkki avaa .+ etusivun\. Hae /, id);
  }
  assert.equal(sandbox.additions['lemmikit-3'].landingScope, 'exact-product');

  const mug = ideasById.get('lemmikit-3');
  assert.equal(prior.ideasById.get(mug.id).link, undefined);
  assert.equal(mug.title, 'Kuvamuki oman lemmikin kuvalla');
  assert.doesNotMatch(mug.title + ' ' + mug.text + ' ' + mug.note, /avaimenperä/i);
  assert.equal(mug.link.shop, 'YourSurprise');
  assert.equal(mug.link.matchType, 'exact');
  assert.equal(mug.maxPrice, 11.69);
  assert.equal(mug.quote.price, 11.69);
  assert.equal(mug.quote.checked, '9.12.2026');
  assert.deepEqual([...mug.types], ['esine']);
  assert.equal(mug.mode, undefined);
  assert.equal(mug.image, '/tuote-yoursurprise-kuvamuki.webp');
  assert.ok(existsSync(new URL('..' + mug.image, import.meta.url)));
  assert.match(mug.imageAlt, /esimerkki/);
  assert.match(mug.note, /325 ml/);
  assert.ok(ideaPools({interest: 'lemmikit', budget: 15, type: 'esine'}).targeted.some(idea => idea.id === mug.id));
  assert.ok(!ideaPools({interest: 'lemmikit', budget: 35, type: 'esine'}).targeted.some(idea => idea.id === mug.id));
  assert.ok(!ideaPools({interest: 'lemmikit', budget: 15, today: true}).targeted.some(idea => idea.id === mug.id));
});

test('Takeads prices the stated participants and keeps a platter component separate from the gift budget', () => {
  for (const [id, price, shop] of [
    ['elamykset-lisa-6', 107, 'GetYourGuide'], ['elamykset-premium-1', 328, 'GetYourGuide'],
    ['kalastus-7', 89, 'GetYourGuide'], ['liikunta-lisa-7', 69, 'GetYourGuide'],
    ['elamykset-1', 10, 'Klook']
  ]) {
    const idea = ideasById.get(id);
    assert.equal(idea.link.shop, shop, id);
    assert.equal(idea.link.matchType, 'service', id);
    assert.equal(idea.maxPrice, price, id);
    assert.equal(idea.quote.price, price, id);
    assert.match(idea.price, /^alkaen /, id);
    assert.ok(existsSync(new URL('..' + idea.image, import.meta.url)), id);
    assert.match(idea.imageCaption, /^(Palvelun|Museon) kuva$/, id);
    assert.equal(idea.mode, undefined, id);
  }
  const husky = ideasById.get('elamykset-premium-1');
  assert.match(husky.note, /kahdelle aikuiselle/);
  assert.ok(!ideaPools({interest: 'elamykset', budget: 150}).targeted.some(idea => idea.id === husky.id));
  assert.ok(ideaPools({interest: 'elamykset', budget: 300}).targeted.some(idea => idea.id === husky.id));
  assert.equal(ideasById.get('liikunta-lisa-7').minAge, 10);

  const rock = ideasById.get('korut-rumpu');
  assert.equal(rock.maxPrice, 106.57);
  assert.match(rock.note, /Hioma-aineet ja hiottavat kivet hankitaan erikseen/);
  assert.ok(existsSync(new URL('..' + rock.image, import.meta.url)));
  const platter = ideasById.get('koti-lisa-6');
  assert.equal(platter.link.matchType, 'supplies');
  assert.equal(platter.maxPrice, baseline.ideasById.get(platter.id).maxPrice);
  assert.equal(platter.price, 'Vati 99,50 € + juustot');
  assert.equal(platter.quote, baseline.ideasById.get(platter.id).quote);
  assert.match(platter.link.label, /^Lahjan osa:/);
  assert.match(platter.note, /Juustot eivät sisälly/);
  assert.equal(platter.image, undefined);
});

test('all original active ideas remain selectable and results respect the selected theme and budget', () => {
  const selectable = new Set();
  assert.deepEqual([...ideasById.keys()], [...baseline.ideasById.keys()]);
  for (const interest of ['yllata', ...Object.keys(themedIdeas)]) {
    for (const recipient of recipients) for (const budget of budgets) {
      const pools = ideaPools({interest, recipient, budget});
      const matches = interest === 'yllata' ? pools.other : pools.targeted;
      assert.equal(new Set(matches.map(idea => idea.id)).size, matches.length);
      if (themedIdeas[interest]) assert.ok(matches.every(idea => themedIdeas[interest].includes(idea)));
      const tier = {15: 0, 35: 1, 75: 2, 150: 3, 300: 4}[budget];
      assert.ok(matches.every(idea => budget === 50 ? idea.maxPrice < 50 : idea.tier === tier));
      matches.forEach(idea => selectable.add(idea.id));
    }
  }
  assert.deepEqual([...selectable].sort(), [...baseline.ideasById.values()].filter(idea => !idea.unavailableSince).map(idea => idea.id).sort());
});

test('gift shopping actions go to external stores, Hobby Hall links retain their destination and publisher', () => {
  for (const idea of ideasById.values()) {
    if (!idea.link) continue;
    assert.equal(idea.link.sponsored, true, 'An external shopping action needs a verified affiliate destination: ' + idea.id);
    const url = new URL(idea.link.url);
    assert.equal(url.protocol, 'https:');
    assert.ok(!url.host.includes('lahjaideaamo'));
    if (url.searchParams.get('a') === 'zd3ca3') {
      assert.equal(url.searchParams.get('i'), 'ig5rnu');
      const target = new URL(url.searchParams.get('r'));
      assert.equal(target.host, 'hobbyhall.fi');
      if (idea.link.matchType === 'category') assert.ok(target.pathname.startsWith('/fi/'));
      else assert.ok(target.searchParams.get('id'));
      assert.equal(idea.link.sponsored, true);
    }
  }
  assert.equal(new URL(new URL(ideasById.get('askartelu-jaateloauto').link.url).searchParams.get('r')).searchParams.get('id'), '119855071');
});

test('ideas without a verified affiliate destination keep their identity without a shopping link', () => {
  for (const id of ['ruoka-atlas', 'puutarha-kasvatussetti', 'korut-sydan', 'pelaaminen-premium-1',
    'liikunta-boulderointi', 'liikunta-pyora', 'vaatteet-usva', 'lemmikit-muotokuva',
    'kalastus-rantavirveli', 'kalastus-ahven', 'kalastus-junior', 'kalastus-jigi',
    'kalastus-hyrrakela', 'kalastus-perhokurssi', 'kalastus-onkisetti']) {
    const idea = baseline.ideasById.get(id);
    assert.ok(idea?.title && idea.text, id);
    assert.equal(idea.link, undefined, id);
  }
});

test('affiliate additions preserve existing links and identity, and only verified whole gifts update price', () => {
  const originalLinked = [...baseline.ideasById.values()].filter(idea => idea.link);
  assert.equal(originalLinked.length, 83);
  for (const original of originalLinked) {
    assert.equal(ideasById.get(original.id).link.url, original.link.url, original.id);
  }
  const verified = {url: 'https://affiliate.example.test/gift', label: 'Valikoima: testikauppa', sponsored: true, checked: true, checkedOn: '9.12.2026'};
  const map = {
    'ruoka-atlas': {...verified, matchType: 'category', price: 1, image: '/wrong-product.jpg'},
    'retkeily-0': {...verified, matchType: 'supplies', price: 999, image: '/wrong-material.jpg'},
    'ruoka-5': {...verified, matchType: 'service', price: 2, image: '/wrong-service.jpg'},
    'koti-5': {...verified, matchType: 'service', priceScope: 'whole-gift', price: 250,
      noteOverride: 'Kaksi paikkaa, materiaalit sisältyvät.', minAge: 18},
    'vaatteet-usva': {...verified, matchType: 'exact', price: 42.5, image: 'https://images.example.test/usva.jpg'},
    'kirjat-4': {...verified, matchType: 'exact', price: 999},
    'musiikki-0': {...verified, matchType: 'category', checked: false},
    'musiikki-1': {...verified, matchType: 'exact', url: 'javascript:alert(1)'},
    'unknown-id': {...verified, matchType: 'category'}
  };
  const enriched = loadFinder([offersSource, 'const ideaAffiliateLinks = ' + JSON.stringify(map) + ';', appSource].join('\n'));
  assert.equal(enriched.ideasById.size, baseline.ideasById.size);
  for (const [id, original] of baseline.ideasById) {
    const idea = enriched.ideasById.get(id);
    assert.equal(idea.title, original.title, id);
    assert.equal(idea.text, original.text, id);
    assert.equal(idea.unavailableSince, original.unavailableSince, id);
    if (original.link) assert.equal(idea.link.url, original.link.url, id);
  }
  for (const id of ['ruoka-atlas', 'retkeily-0', 'ruoka-5']) {
    const original = baseline.ideasById.get(id);
    const idea = enriched.ideasById.get(id);
    for (const field of ['title', 'text', 'price', 'maxPrice', 'tier', 'note', 'image']) assert.equal(idea[field], original[field], id + ':' + field);
    assert.equal(idea.link.matchType, map[id].matchType);
  }
  const exact = enriched.ideasById.get('vaatteet-usva');
  assert.equal(exact.maxPrice, 42.5);
  assert.equal(exact.price, '42,50 €');
  assert.equal(exact.tier, 2);
  assert.equal(exact.image, map['vaatteet-usva'].image);
  assert.match(exact.note, /Tuotehinta tarkistettu 9\.12\.2026\./);
  const service = enriched.ideasById.get('koti-5');
  assert.equal(service.maxPrice, 250);
  assert.equal(service.price, '250,00 €');
  assert.equal(service.tier, 4);
  assert.equal(service.image, baseline.ideasById.get('koti-5').image);
  assert.ok(service.note.startsWith('Kaksi paikkaa, materiaalit sisältyvät.'));
  assert.match(service.note, /Palvelun hinta tarkistettu 9\.12\.2026\./);
  for (const recipient of ['lapsi', 'teini']) {
    assert.ok(!enriched.ideaPools({interest: 'koti', budget: 300, recipient}).targeted.some(idea => idea.id === 'koti-5'));
  }
  assert.ok(enriched.ideaPools({interest: 'koti', budget: 300}).targeted.some(idea => idea.id === 'koti-5'));
  assert.equal(enriched.ideasById.get('musiikki-0').link, undefined);
  assert.equal(enriched.ideasById.get('musiikki-1').link, undefined);
  const sharedDestinationIds = enriched.ideaPools({interest: 'yllata', budget: 50}).other.map(idea => idea.id);
  assert.ok(sharedDestinationIds.includes('retkeily-0'));
  assert.ok(sharedDestinationIds.includes('vaatteet-usva'));
});


test('a verified whole service may have a from-price and its own photo while components keep their original estimate and illustration', () => {
  const id = 'koti-5';
  const original = baseline.ideasById.get(id);
  const offer = {url: 'https://affiliate.example.test/workshop', label: 'Keramiikkapaja – Testikauppa',
    sponsored: true, checked: true, matchType: 'service', priceScope: 'whole-gift',
    price: 125, priceFrom: true, checkedOn: '9.12.2026', image: 'https://images.example.test/workshop.jpg',
    imageAlt: 'Osallistujat muovailevat savea', imageCaption: 'Kuva työpajasta: Testikauppa'};
  const withOffer = correction => loadFinder([offersSource,
    'const ideaAffiliateLinks = ' + JSON.stringify({[id]: {...offer, ...correction}}) + ';', appSource].join('\n'));
  const finder = withOffer({});
  const service = finder.ideasById.get(id);
  assert.equal(service.price, 'alkaen 125,00 €');
  assert.equal(service.maxPrice, 125);
  assert.equal(service.quote.price, 125);
  assert.equal(service.image, offer.image);
  assert.equal(service.imageAlt, offer.imageAlt);
  assert.equal(service.imageCaption, offer.imageCaption);
  assert.ok(finder.ideaPools({interest: 'koti', budget: 150}).targeted.some(idea => idea.id === id));
  assert.ok(!finder.ideaPools({interest: 'koti', budget: 75}).targeted.some(idea => idea.id === id));
  assert.equal(withOffer({image: '/workshop.webp'}).ideasById.get(id).image, '/workshop.webp');
  for (const priceFrom of [undefined, false, 'true']) {
    assert.equal(withOffer({priceFrom}).ideasById.get(id).price, '125,00 €');
  }
  for (const correction of [{priceScope: undefined}, {priceScope: 'component'}, {checkedOn: undefined}]) {
    const component = withOffer(correction).ideasById.get(id);
    assert.equal(component.price, original.price);
    assert.equal(component.image, original.image);
    assert.equal(component.imageAlt, undefined);
    assert.equal(component.imageCaption, undefined);
  }
  for (const correction of [
    {matchType: 'category'}, {matchType: 'supplies'}, {image: 'javascript:alert(1)'},
    {image: '//images.example.test/workshop.jpg'}, {image: 'http://images.example.test/workshop.jpg'},
    {image: undefined}, {checkedOn: '   '}
  ]) {
    const idea = withOffer(correction).ideasById.get(id);
    assert.equal(idea.image, original.image);
    assert.equal(idea.imageAlt, undefined);
    assert.equal(idea.imageCaption, undefined);
  }
});

test('only verified exact offers can apply a nonempty list of known gift types', () => {
  const original = baseline.ideasById.get('koti-7');
  assert.deepEqual([...original.types], ['esine', 'elamys']);
  const offer = {url: 'https://affiliate.example.test/artwork', label: 'Taidejuliste: testikauppa',
    sponsored: true, checked: true, matchType: 'exact', price: 40, checkedOn: '9.12.2026',
    typesOverride: ['esine']};
  const withOffer = correction => loadFinder([offersSource,
    'const ideaAffiliateLinks = ' + JSON.stringify({'koti-7': {...offer, ...correction}}) + ';', appSource].join('\n'));
  const corrected = withOffer({});
  assert.deepEqual([...corrected.ideasById.get(original.id).types], ['esine']);
  assert.ok(corrected.ideaPools({interest: 'koti', budget: 75, type: 'esine'}).targeted.some(idea => idea.id === original.id));
  assert.ok(!corrected.ideaPools({interest: 'koti', budget: 75, type: 'elamys'}).targeted.some(idea => idea.id === original.id));
  for (const correction of [
    {typesOverride: []}, {typesOverride: 'esine'}, {typesOverride: null},
    {typesOverride: ['esine', 'unknown']}, {typesOverride: ['toString']},
    {matchType: 'category'}, {matchType: 'supplies'}, {matchType: 'service'}, {checked: false}
  ]) {
    const idea = withOffer(correction).ideasById.get(original.id);
    assert.deepEqual([...idea.types], [...original.types], JSON.stringify(correction));
  }
});

test('postal products stay available without appearing as same-day or electronic gifts', () => {
  for (const id of ['retkeily-2', 'askartelu-3', 'pelaaminen-lisa-2', 'kauneus-lisa-2']) {
    const idea = ideasById.get(id);
    assert.ok(baseline.ideasById.get(id).mode, id);
    assert.equal(idea.mode, undefined, id);
    const filters = {interest: id.split('-')[0], budget: [15, 35, 75, 150, 300][idea.tier]};
    assert.ok(ideaPools(filters).targeted.some(item => item.id === id), id);
    assert.ok(!ideaPools({...filters, today: true}).targeted.some(item => item.id === id), id);
  }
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
        const limit = interest === 'yllata' ? 4 : 3;
        const ordered = interest === 'yllata' ? discoveryOrder(items, items.length - 1) : items;
        assert.deepEqual([...ordered].map(idea => idea.id).sort(), [...items].map(idea => idea.id).sort());
        const firstMerchants = new Set(ordered.slice(0, limit).map(merchantKey).filter(Boolean));
        const families = new Set(items.map(conceptOf));
        assert.equal(new Set(ordered.slice(0, limit).map(conceptOf)).size, Math.min(families.size, limit), JSON.stringify(filters));
        assert.equal(firstMerchants.size, bestShopCount(items, limit), JSON.stringify(filters));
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

test('young children’s gifts do not appear for teens and old product destinations stay deduplicated', () => {
  for (const interest of Object.keys(themedIdeas)) for (const budget of budgets) {
    const {targeted} = ideaPools({interest, budget, recipient: 'teini'});
    assert.ok(!targeted.some(i => ['kirjat-kuvakirjat', 'liikunta-pyora'].includes(i.id)));
  }
  const {other} = ideaPools({interest: 'yllata', budget: 50});
  const urls = other.filter(i => i.link && !i.link.matchType).map(i => i.link.url);
  assert.equal(new Set(urls).size, urls.length);
});

test('merchant identity follows the shop across affiliate networks and branded redirect hosts', () => {
  const key = (url, shop) => merchantKey({link: {url, shop}});
  assert.equal(key('https://go.adt242.com/t/t?url=https%3A%2F%2Fwww.proshop.fi%2Fgift'), 'proshop');
  assert.equal(key('https://tc.tradetracker.net/?c=123&u=%2Fgift', 'Proshop'), 'proshop');
  assert.equal(key('https://www.awin1.com/cread.php?ued=https%3A%2F%2Fwww.proshop.fi%2Fgift'), 'proshop');
  assert.equal(key('https://deals.akkukauppa.com/c?c=4055&u=%2Fgift'), 'akkukauppa');
  assert.equal(key('https://tc.tradetracker.net/?c=4055&u=%2Fgift', 'Akkukauppa.com'), 'akkukauppa');
  assert.equal(key('https://c.trackmytarget.com/?r=https%3A%2F%2Fhobbyhall.fi%2Fgift'), 'hobbyhall');
  assert.equal(key('https://another-tracker.example/link', 'Hobby Hall'), 'hobbyhall');
  assert.equal(key('https://id.elamyslahjat.fi/t/t?a=1'), 'elamyslahjat');
  assert.equal(key('https://tc.tradetracker.net/?c=14528', 'TEMPUR'), 'tempur');
  assert.equal(key('https://dot.naantalispa.fi/t/t?a=1'), 'naantalinkylpyla');
  assert.equal(key('https://tc.tradetracker.net/?c=unknown'), '');
  assert.equal(key('https://go.adt242.com/t/t?a=unknown'), '');
  assert.equal(merchantKey({}), '');
  assert.equal(key('invalid URL'), '');
  for (const idea of ideasById.values()) {
    if (idea.link) assert.ok(merchantKey(idea), 'Published merchant could not be identified: ' + idea.id);
  }
});

const sampleIdea = (id, shop, type = 'esine') => ({id, types: [type], ...(shop ? {
  link: {shop, url: 'https://tc.tradetracker.net/?c=test&u=%2F' + id}
} : {})});

test('merchant variety takes priority over type variety while all matching gifts remain available', () => {
  const original = [sampleIdea('ruoka-1', 'A'), sampleIdea('ruoka-2', 'A', 'elamys'),
    sampleIdea('ruoka-3', 'A', 'kortti'), sampleIdea('ruoka-4', 'B'), sampleIdea('ruoka-5', 'C')];
  const ordered = diverseFirst(original, 3, idea => idea.types[0]);
  assert.deepEqual([...ordered.slice(0, 3)].map(merchantKey), ['a', 'b', 'c']);
  assert.deepEqual([...ordered].map(idea => idea.id).sort(), original.map(idea => idea.id).sort());
  assert.deepEqual(original.map(idea => idea.id), ['ruoka-1', 'ruoka-2', 'ruoka-3', 'ruoka-4', 'ruoka-5']);

  const varied = [...original, sampleIdea('ruoka-6', 'B', 'elamys'), sampleIdea('ruoka-7', 'C', 'kortti')];
  const first = diverseFirst(varied, 3, idea => idea.types[0]).slice(0, 3);
  assert.equal(new Set(first.map(merchantKey)).size, 3);
  assert.equal(new Set(first.map(idea => idea.types[0])).size, 3, 'Types still vary when distinct shops offer them');
});

test('different gift concepts retain three shops when another choice makes both possible', () => {
  const original = [sampleIdea('kalastus-2', 'A'), sampleIdea('kalastus-ahven', 'B'),
    sampleIdea('ruoka-1', 'A'), sampleIdea('kirjat-1', 'C')];
  const ordered = diverseFirst(original, 3, idea => idea.types[0]);
  assert.equal(new Set(ordered.slice(0, 3).map(merchantKey)).size, 3);
  assert.equal(new Set(ordered.slice(0, 3).map(conceptOf)).size, 3);
  assert.deepEqual([...ordered].map(idea => idea.id).sort(), original.map(idea => idea.id).sort());
});

test('a sparse merchant pool keeps every gift and does not invent a retailer for unlinked ideas', () => {
  const oneShop = [sampleIdea('ruoka-1', 'A'), sampleIdea('ruoka-2', 'A'), sampleIdea('ruoka-3', 'A')];
  assert.deepEqual([...diverseFirst(oneShop, 3, idea => idea.types[0])], oneShop);
  const unlinked = [sampleIdea('ruoka-4'), sampleIdea('ruoka-5', undefined, 'itse')];
  const mixed = diverseFirst([...oneShop, ...unlinked], 3, idea => idea.types[0]);
  assert.equal(mixed[0], oneShop[0]);
  assert.ok(mixed.slice(1, 3).every(idea => !idea.link));
  assert.deepEqual([...mixed].map(idea => idea.id).sort(), [...oneShop, ...unlinked].map(idea => idea.id).sort());
  assert.equal(new Set(mixed.map(idea => idea.id)).size, mixed.length);
});

test('general discovery varies shops and topics after every rotation without losing candidates', () => {
  const original = [sampleIdea('retkeily-1', 'A'), sampleIdea('ruoka-1', 'A'),
    sampleIdea('kirjat-1', 'A'), sampleIdea('korut-1', 'A'), sampleIdea('retkeily-2', 'B'),
    sampleIdea('ruoka-2', 'B'), sampleIdea('kirjat-2', 'C'), sampleIdea('korut-2', 'D')];
  const initial = discoveryOrder(original, 0).slice(0, 4);
  assert.equal(new Set(initial.map(merchantKey)).size, 4);
  assert.equal(new Set(initial.map(idea => idea.id.split('-')[0])).size, 4);
  for (let offset = 0; offset < original.length; offset++) {
    const ordered = discoveryOrder(original, offset);
    assert.equal(new Set(ordered.slice(0, 4).map(merchantKey)).size, 4);
    assert.deepEqual([...ordered].map(idea => idea.id).sort(), original.map(idea => idea.id).sort());
  }
});

test('surprises use another eligible shop when possible and fall back without widening filters', () => {
  const main = [sampleIdea('ruoka-1', 'A'), sampleIdea('ruoka-2', 'B')];
  const alternatives = [sampleIdea('kahvi-1', 'A'), sampleIdea('kahvi-2', 'C'),
    sampleIdea('kahvi-3', 'C'), sampleIdea('kahvi-4'), sampleIdea('kahvi-5', 'B')];
  assert.deepEqual([...surpriseChoices(alternatives, main)].map(idea => idea.id), ['kahvi-2', 'kahvi-3']);
  assert.deepEqual([...surpriseChoices([alternatives[0], alternatives[3]], main)].map(idea => idea.id), ['kahvi-4']);
  assert.deepEqual([...surpriseChoices([alternatives[0], alternatives[4]], main)], [alternatives[0], alternatives[4]]);
  assert.deepEqual([...surpriseChoices([], main)], []);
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
    const first = ids.slice(0, 3).map(id => ideasById.get(id));
    assert.equal(new Set(first.map(conceptOf)).size, 3);
    assert.equal(new Set(first.map(merchantKey).filter(Boolean)).size, 2,
      'Three shops would require both lure concepts; the third different gift stays unlinked');
  }
});

test('partner gifts keep their product destination, product budget and age restrictions', () => {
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
    assert.equal(idea.maxPrice, offer.price);
    assert.ok(readFileSync(new URL('../tuote-tt-' + offer.key + '.webp', import.meta.url)).length > 100);
  }
  const eligible = (interest, recipient, budget) => ideaPools({interest, recipient, budget}).targeted.map(idea => idea.id);
  assert.ok(eligible('askartelu', 'lapsi', 50).includes('askartelu-astro'));
  assert.ok(eligible('askartelu', 'lapsi', 50).includes('askartelu-jungle'));
  assert.ok(!eligible('lautapelit', 'lapsi', 35).includes('lautapelit-horror'));
});

test('postage never changes product budget eligibility or the guide price', () => {
  const inflatedSource = source.replace(/price:\s*(\d+(?:\.\d+)?)/g, 'postage: 9999, price: $1');
  assert.notEqual(inflatedSource, source);
  const inflatedSandbox = {document: {querySelector: () => ({})}, location: {search: ''}, URL, URLSearchParams};
  vm.runInNewContext(inflatedSource.slice(0, inflatedSource.indexOf('  function selectionUrl()')) +
    'globalThis.finder = {ideaPools, ideasById}; })();', inflatedSandbox);
  const finder = inflatedSandbox.finder;
  const sushi = finder.ideasById.get('ruoka-sushi');
  assert.equal(sushi.maxPrice, 11.9);
  assert.equal(sushi.price, '11,90 €');
  assert.ok(finder.ideaPools({interest: 'ruoka', budget: 15}).targeted.some(idea => idea.id === sushi.id));

  const offer = offers.find(offer => offer.key === 'sushi');
  const originalPostage = offer.postage;
  try {
    offer.postage = 9999;
    const card = fillGiftOffers('<!-- gift-offer: sushi -->');
    assert.match(card, /<span>11,90\s€<\/span>/);
    assert.doesNotMatch(card, /postitettuna|toimituksineen|9999|10\s?010/);
    assert.ok(card.includes(offer.guideHref.replaceAll('&', '&amp;')));
    const article = fillGiftOffers('<!-- gift-offer: sushi -->', {article: true});
    assert.match(article, /11,90\s€/);
    assert.doesNotMatch(article, /postitettuna/);
  } finally { if (originalPostage === undefined) delete offer.postage; else offer.postage = originalPostage; }
});

test('explicit product prices determine the correct budget band and use ordinary Hobby Hall prices', () => {
  const prices = {
    'retkeily-4': 39.95, 'kalastus-valoa': 39.95, 'kalastus-junior': 24.99,
    'kirjat-taikatalvi': 8, 'kirjat-muumiperhe': 12, 'liikunta-pyora': 236,
    'elamykset-filmikuvausretki': 34.69, 'kahvi-mutteripannu': 32.5,
    'askartelu-jaateloauto': 49, 'koti-krysanteemi': 36.99,
    'askartelu-premium-0': 318.99, 'koti-premium-0': 189,
    'koti-premium-1': 601, 'pelaaminen-lisa-4': 59,
    'elamykset-retkihuopa': 42.9, 'puutarha-kasvatussetti': 29, 'kauneus-naamio': 19.90
  };
  for (const [id, price] of Object.entries(prices)) {
    const idea = ideasById.get(id);
    assert.equal(idea.maxPrice, price, id);
    assert.doesNotMatch(idea.price, /HH PLUS/);
    assert.doesNotMatch(idea.note, /sisältää.*toimit|postikulut sisältyvät|Foto-Forma|8 € kahviin/i);
  }
  const eligible = (interest, budget) => ideaPools({interest, budget}).targeted.map(idea => idea.id);
  assert.ok(eligible('kirjat', 15).includes('kirjat-muumiperhe'));
  assert.ok(eligible('kauneus', 35).includes('kauneus-naamio'));
  assert.ok(eligible('kahvi', 35).includes('kahvi-mutteripannu'));
  assert.ok(eligible('elamykset', 35).includes('elamykset-filmikuvausretki'));
  assert.ok(!eligible('elamykset', 15).includes('elamykset-filmikuvausretki'));
  assert.ok(eligible('askartelu', 50).includes('askartelu-jaateloauto'));
  assert.ok(!eligible('pelaaminen', 50).includes('pelaaminen-lisa-4'));
});
test('an unavailable gift stays identifiable in an old list and leaves new recommendations', () => {
  const idea = ideasById.get('kahvi-siirapit');
  assert.ok(idea.unavailableSince);
  assert.match(idea.note, /loppu/);
  const targeted = ideaPools({interest: 'kahvi', budget: 35, recipient: ''});
  const discovery = ideaPools({interest: 'yllata', budget: 50, recipient: ''});
  assert.ok(!targeted.targeted.includes(idea) && !discovery.other.includes(idea));
});
