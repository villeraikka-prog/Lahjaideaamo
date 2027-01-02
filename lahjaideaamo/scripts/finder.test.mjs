import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import offers from '../trade-gifts.js';
import catalogueOffers from '../idea-affiliate-links.js';
import giftQuality from '../gift-quality.js';
import { fillGiftOffers } from './gift-offers.mjs';

const offersSource = readFileSync(new URL('../trade-gifts.js', import.meta.url), 'utf8');
const appSource = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const newOffers = Object.fromEntries(Object.entries(catalogueOffers).filter(([, offer]) => offer.addToFinder));
const affiliateAdditions = Object.fromEntries(Object.entries(catalogueOffers).filter(([, offer]) => !offer.addToFinder));
const additionsSource = 'const ideaAffiliateLinks = ' + JSON.stringify(affiliateAdditions) + ';';
const catalogueSource = readFileSync(new URL('../idea-affiliate-links.js', import.meta.url), 'utf8');
const qualitySource = readFileSync(new URL('../gift-quality.js', import.meta.url), 'utf8');
const stageOneIds = new Set(['yleinen-2-7', 'vaatteet-lisa-5', 'elamykset-5', 'lautapelit-lisa-7', 'kalastus-hyrrakela']);
const stageThreeIds = new Set(['korut-lisa-6', 'kauneus-varit', 'koti-lisa-4', 'elamykset-2', 'elamykset-3',
  'kalastus-rantavirveli', 'musiikki-lisa-6', 'kahvi-lisa-5', 'korut-6', 'liikunta-valmennus', 'kahvi-lisa-7']);
// Approved content batches replace only the explicitly named already-linked gifts.
// Keep these exceptions separate from the 83 original unlinked placeholders.
const curationBatchOneIds = new Set(['yleinen-2-7', 'lautapelit-lisa-1', 'kauneus-4', 'korut-4']);
const curationBatchTwoIds = new Set(['lautapelit-lisa-4', 'musiikki-4']);
const curationBatchThreeIds = new Set(['retkeily-2', 'retkeily-3', 'koti-1', 'puutarha-2', 'liikunta-2', 'lemmikit-4']);
// 29 Dec: new price evidence, same finder links. Keep guide attribution independent.
const refreshDec30 = new Set(['kirjat-lisa-0','lautapelit-lisa-5','yleinen-0-3']);
const reviewedDec29 = new Set(["kahvi-2","kahvi-lisa-5","kahvi-lisa-7","kahvi-lisa-4","kahvi-lemmel","koti-muurla-emalimuki","kahvi-churrot","yleinen-1-4","kahvi-lisa-0","koti-fungo","liikunta-keilarata","retkeily-lasten-retkiopas","elamykset-lastenlauantai","koti-fuzzy","koti-soijakynttila","koti-juustolauta","korut-savikaksikko","ruoka-aeronamnam","lautapelit-lisa-3","lemmikit-alpakat","korut-1","askartelu-paintparty","ruoka-kastehelmi","elamykset-ilmailumuseo","korut-korupaja","korut-lisa-6","koti-aalto18","kahvi-piirrosmuki","koti-5","elamykset-3","ruoka-vohvelit","retkeily-luontoleikki","kahvi-kaakaotikut","kahvi-luoto","elamykset-2","lautapelit-1","kirjat-pakohuonekirja","pelaaminen-iq","askartelu-glow-kristallit","lautapelit-pelipoyta","pelaaminen-lisa-5","kirjat-kuvamerkki","pelaaminen-laser","elamykset-virtuaalilento","askartelu-1","kahvi-paahtimot","askartelu-mustekala","pelaaminen-snes-muki","kirjat-lisa-5","korut-perhoskaulakoru","pelaaminen-3","liikunta-lisa-3","pelaaminen-yoshi-pehmo","pelaaminen-minecraft-vihko","kauneus-kasvomaalaus","kauneus-kampaus","pelaaminen-premium-1","pelaaminen-1","kauneus-lisa-1","kauneus-maskipaja","liikunta-lisa-5","liikunta-siirrettava-frisbeekori","musiikki-0","kahvi-sahkoinen-kahvikortti","musiikki-5","korut-0","musiikki-3","askartelu-premium-2","elamykset-4","pelaaminen-anime-hahmo","liikunta-reaktion","pelaaminen-minicurling","liikunta-tanssipari","liikunta-verkot","liikunta-viikinpadel","pelaaminen-varikuula","pelaaminen-nerf","retkeily-jousi","ruoka-illallinen","retkeily-norpat","liikunta-surffi","kauneus-rovaniemi","kauneus-senvana","pelaaminen-tilan-mysteeri","liikunta-5","liikunta-1","liikunta-reittijuliste","liikunta-6","pelaaminen-trackman","liikunta-luhtajoki","elamykset-lisa-2","kalastus-lisa-3","puutarha-maljakko","elamykset-lisa-4","elamykset-lisa-5","kauneus-malin-goetz-discovery","pelaaminen-kaivos","ruoka-paistoteras","ruoka-pons","askartelu-lasiesine","puutarha-lisa-4"]);
const decemberRefresh = new Set(["kauneus-lisa-1","kauneus-2","retkeily-5","retkeily-lisa-1","lautapelit-1","lautapelit-lisa-3","lautapelit-6","lemmikit-muotokuva","lemmikit-lisa-6","kalastus-lisa-4","puutarha-lisa-0","yleinen-2-4","yleinen-2-2","ruoka-4","ruoka-2","kahvi-lisa-0"]);
const newCurations = new Set(["kauneus-lisa-1","kauneus-2","retkeily-5","retkeily-lisa-1","lautapelit-1","lautapelit-lisa-3","lautapelit-6","lemmikit-muotokuva","lemmikit-lisa-6","ruoka-4","ruoka-2","kahvi-lisa-0"]);
const curationIds = new Set([...curationBatchOneIds, ...curationBatchTwoIds, ...curationBatchThreeIds, ...newCurations]);
const placeholderIds = new Set(Object.entries(affiliateAdditions)
  .filter(([id, offer]) => offer.replacesPlaceholder === true && !curationIds.has(id)).map(([id]) => id));
const replacementIds = new Set([...placeholderIds, ...curationIds]);
const currentGapFillIds = new Set([...stageOneIds, ...stageThreeIds, ...replacementIds]);
function sortedObjectFields(value) {
  if (Array.isArray(value)) return value.map(sortedObjectFields);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.keys(value).sort().map(key => [key, sortedObjectFields(value[key])]));
}
const source = [offersSource, catalogueSource, qualitySource, appSource].join('\n');
// Exercise the same catalog and selection function as the browser, before DOM event wiring.
// Pin the snapshot clock. A separate regression exercises both sides of the sale.
function loadFinder(script = source, stamp = '2026-12-27T12:00:00Z') {
  const sandbox = {window: {}, document: {querySelector: () => ({})}, location: {search: ''}, URL, URLSearchParams,
    Date: class extends Date { static now() { return Date.parse(stamp); } }};
  vm.runInNewContext(script.slice(0, script.indexOf('  function selectionUrl()')) +
    script.slice(script.indexOf('  function affiliateReferrerPolicy('), script.indexOf('  function ideaLink(')) +
    script.slice(script.indexOf('  const themePhoto'), script.indexOf('  // Keep the card illustrated if')) +
    'globalThis.finder = {ideaPools, nearbyOptions, themedIdeas, budgetLabels, maxBudgetLabels, budgetModeForUrl, matchesBudget, makeIdea, recipientLabels, recipientIdeas, isChildPick, ideasById, merchantKey, diverseFirst, discoveryOrder, surpriseChoices, openingIdeas, cardMedia, recipientOpening}; })();', sandbox);
  return sandbox.finder;
}
const baseline = loadFinder([offersSource, appSource].join('\n'));
const {ideaPools, nearbyOptions, themedIdeas, budgetLabels, recipientLabels, ideasById, matchesBudget,
  merchantKey, diverseFirst, discoveryOrder, surpriseChoices, openingIdeas, cardMedia} = loadFinder();
const establishedIdeas = [...ideasById.values()].filter(idea => !Object.hasOwn(newOffers, idea.id));
const recipients = ['', ...Object.keys(recipientLabels)];
const budgets = Object.keys(budgetLabels).map(Number);
const sameConcept = new Map([
  ['kalastus-ahven', 'lures'], ['kalastus-2', 'lures'],
  ['kalastus-5', 'fishing-backpack'], ['kalastus-rantavirveli', 'fishing-backpack'],
  ['pelaaminen-1', 'game-credit'], ['pelaaminen-3', 'game-credit'],
  ['lautapelit-7', 'board-game-weekend'], ['lautapelit-lisa-7', 'board-game-weekend'],
  ['kahvi-7', 'barista-course'], ['kahvi-lisa-7', 'barista-course']
]);
const conceptOf = idea => idea.giftFamily || (!idea.recipients && sameConcept.get(idea.id)) || idea.id;

test('finder details belong to reviewed offers and distinguish a venue from online delivery', () => {
  for (const [id, offer] of Object.entries(catalogueOffers)) {
    if (!offer.finderDetail) continue;
    assert.equal(ideasById.get(id)?.finderDetail, offer.finderDetail, id);
    assert.ok(offer.checked && offer.finderDetail.trim() && offer.finderDetail.length <= 48, id);
  }
  assert.equal(ideasById.get('koti-5').finderDetail, 'Espoo · Opetus englanniksi');
  assert.equal(ideasById.get('korut-puusormus').finderDetail, 'Verkkokurssi · Omat välineet');
  assert.equal(ideasById.get('liikunta-keilarata').finderDetail, 'Kenkävuokra erikseen');
  assert.equal(ideasById.get('korut-6').finderDetail, undefined, 'Where a product was made is not its venue');
});

test('legacy price-band searches retain the reviewed ordered candidate lists', () => {
  const rows = [];
  for (const interest of ['yllata', ...Object.keys(themedIdeas)]) for (const budget of budgets) for (const recipient of recipients) {
    const pools = ideaPools({interest, budget, recipient});
    rows.push([interest, budget, recipient, pools.targeted.map(idea => idea.id), pools.other.map(idea => idea.id)]);
  }
  for (const id of ['koti-0', 'musiikki-lisa-3', 'kauneus-depend-crystal-nail-art', 'pelaaminen-labyrinth', 'pelaaminen-talonmies', 'liikunta-2', 'kahvi-keramiikka', 'askartelu-3', 'korut-lisa-4', 'vaatteet-farkkupaja']) {
    assert.equal(ideasById.get(id).unavailableSince, '29.12.2026');
    assert.ok(rows.every(row => !row[3].includes(id) && !row[4].includes(id)));
  }
  // Cluedo now also fits under 50 €, Seppo moves below 15 €, and the
  // bookmark comes from a different shop. All other eligible IDs were retained.
  const bands = id => [...new Set(rows.filter(r => r[3].includes(id) || r[4].includes(id)).map(r => r[1]))].sort((a,b) => a-b);
  assert.deepEqual(bands('kirjat-lisa-0'), [35,50]);
  assert.deepEqual(bands('lautapelit-lisa-5'), [50,75]);
  assert.deepEqual(bands('yleinen-0-3'), [15,50]);
  assert.deepEqual(bands('kirjat-4'), [35,50]);
  assert.deepEqual(bands('lautapelit-kissaflipperi'), [50,75]);
  assert.deepEqual(bands('pelaaminen-dualsense'), [35,50]);
  assert.deepEqual(bands('askartelu-jaateloauto'), [75]);
  assert.deepEqual(bands('kalastus-4'), [75]);
  assert.deepEqual(bands('kalastus-rantavirveli'), [50,75]);
  assert.deepEqual(bands('koti-krysanteemi'), [35,50]);
  // Every ordered main and surprise candidate across the reviewed 756 band searches.
  assert.equal(rows.length, 756);
  assert.equal(createHash('sha256').update(JSON.stringify(rows)).digest('hex'),
    '8e55dac29ebc401d875c9a47d1d4b113a7008a8db4bcd6378b7104164cd1fa11');
});

test('maximum budgets include their exact boundary and reject unknown or excessive whole-gift prices', () => {
  const {matchesBudget, makeIdea} = loadFinder();
  for (const budget of budgets) {
    for (const price of [0, budget - .01, budget, budget + .01, budget + 1000]) {
      assert.equal(matchesBudget({budgetCeiling: price}, {budget, budgetMode: 'max'}), price <= budget, budget + '/' + price);
    }
    for (const price of [undefined, null, NaN, Infinity, -1, String(budget)]) {
      assert.equal(matchesBudget({budgetCeiling: price}, {budget, budgetMode: 'max'}), false);
    }
  }
  const sample = range => makeIdea(['Gift', 'Whole gift', ['esine'], '', undefined, undefined, range], 'test', 2);
  assert.equal(sample([29, 39]).budgetCeiling, 39, 'A bounded estimate uses its upper end');
  assert.equal(matchesBudget(sample([29, 39]), {budget: 35, budgetMode: 'max'}), false);
  assert.equal(matchesBudget(sample([29, 39]), {budget: 50, budgetMode: 'max'}), true);
  assert.equal(sample([29]).budgetCeiling, null, 'A starting price is not an upper bound');
  assert.equal(sample([39, 29]).budgetCeiling, null);
  assert.equal(sample([-1, 29]).budgetCeiling, null);
  assert.equal(sample([29, Infinity]).budgetCeiling, null);
  assert.equal(sample(undefined).budgetCeiling, 24, 'The existing whole-gift estimate stays usable');
});

test('a 300-euro maximum is finite and every main or surprise candidate stays within its cap', () => {
  for (const budget of budgets) for (const interest of ['yllata', ...Object.keys(themedIdeas)]) for (const recipient of ['', 'lapsi', 'teini']) {
    const pools = ideaPools({interest, budget, budgetMode: 'max', recipient});
    for (const idea of [...pools.targeted, ...pools.other]) {
      assert.ok(Number.isFinite(idea.budgetCeiling) && idea.budgetCeiling >= 0 && idea.budgetCeiling <= budget, idea.id + '/' + budget);
      assert.doesNotMatch(idea.price, /^alkaen /, idea.id);
      assert.notEqual(idea.link?.priceScope, 'component', idea.id);
    }
  }
  assert.ok(ideaPools({interest: 'yllata', budget: 300}).other.some(idea => idea.maxPrice > 300),
    'The old over-150 band still includes its expensive gifts');
  assert.ok(ideaPools({interest: 'yllata', budget: 300, budgetMode: 'max'}).other.length > 3);
});

test('the child home search now fills the 15 euro cap without recovery', () => {
  const filters = {interest:'koti', budget:15, recipient:'lapsi', type:'', today:true, budgetMode:'max'};
  const items = ideaPools(filters).targeted;
  assert.ok(items.length >= 3 && items.some(item => item.id === 'koti-iltasatu-10'));
  assert.equal(nearbyOptions(filters, items.length).length, 0);
});

test('maximum-budget recovery preserves recipient and cap when relaxing another filter', () => {
  for (const filters of [
    {interest: 'pelaaminen', budget: 15, recipient: 'teini', type: 'esine', today: true},
    {interest: 'pelaaminen', budget: 15, recipient: 'teini', type: 'itse', today: true},
    {interest: 'korut', budget: 15, recipient: 'lapsi', type: '', today: true}
  ]) {
    filters.budgetMode = 'max';
    const before = ideaPools(filters).targeted.length;
    const options = nearbyOptions(filters, before);
    assert.ok(options.length, JSON.stringify(filters));
    for (const option of options) {
      assert.equal(option.filters.budget, filters.budget);
      assert.equal(option.filters.budgetMode, 'max');
      assert.equal(option.filters.recipient, filters.recipient);
      const pools = ideaPools(option.filters);
      const candidates = option.filters.interest === 'yllata' ? pools.other : pools.targeted;
      assert.equal(option.count, candidates.length);
      assert.ok(option.count > before);
      assert.ok([...candidates, ...pools.other].every(idea => idea.budgetCeiling <= filters.budget));
    }
  }
});

test('maximum-budget ties favour concrete whole gifts without losing quality, recipient fit or candidates', () => {
  const beforeTies = loadFinder(source.replace(
    'function preferWholeGiftTies(ordered, recipient, visibleCount = categoryLimit, groupBy) {',
    'function preferWholeGiftTies(ordered, recipient, visibleCount = categoryLimit, groupBy) { return ordered;'));
  const afterTies = loadFinder();
  const cases = [
    {recipient: 'teini', interest: 'pelaaminen', budget: 75},
    {recipient: 'ystava', interest: 'retkeily', budget: 75},
    {recipient: 'lapsi', interest: 'askartelu', budget: 35},
    {recipient: 'ystava', interest: 'kauneus', budget: 35},
    {recipient: 'ystava', interest: 'vaatteet', budget: 35},
    {recipient: '', interest: 'yllata', budget: 300}
  ];
  const ids = ideas => Array.from(ideas, idea => idea.id).sort();
  const rank = (finder, recipient, idea) => (finder.recipientIdeas[recipient]?.includes(idea) ? 6 : 0)
    + (recipient === 'lapsi' && finder.isChildPick(idea) ? 12 : 0);
  for (const filters of cases) {
    filters.budgetMode = 'max';
    const before = beforeTies.ideaPools(filters), after = afterTies.ideaPools(filters);
    assert.deepEqual(ids(after.targeted), ids(before.targeted));
    assert.deepEqual(ids(after.other), ids(before.other));
    for (const offset of filters.interest === 'yllata' ? [0, 1, 2] : [0]) {
      const count = filters.interest === 'yllata' ? 4 : 3;
      const oldOrder = count === 4 ? beforeTies.discoveryOrder(before.other, offset, filters.recipient, 'max') : before.targeted;
      const newOrder = count === 4 ? afterTies.discoveryOrder(after.other, offset, filters.recipient, 'max') : after.targeted;
      assert.deepEqual(ids(newOrder), ids(oldOrder));
      for (let index = 0; index < count; index++) {
        assert.ok(giftQuality[newOrder[index].id].score >= giftQuality[oldOrder[index].id].score);
        assert.ok(rank(afterTies, filters.recipient, newOrder[index]) >= rank(beforeTies, filters.recipient, oldOrder[index]));
      }
      for (const visible of [3, count]) for (const key of [
        idea => giftQuality[idea.id].family, idea => giftQuality[idea.id].concept, merchantKey,
        ...(count === 4 ? [idea => idea.id.split('-')[0]] : [])
      ]) {
        assert.ok(new Set(newOrder.slice(0, visible).map(key)).size >= new Set(oldOrder.slice(0, visible).map(key)).size);
      }
    }
  }
  const gaming = afterTies.ideaPools({...cases[0], budgetMode: 'max'}).targeted;
  const byPrice = [...gaming].sort((a,b) => b.budgetCeiling - a.budgetCeiling);
  assert.ok(afterTies.openingIdeas(byPrice,3,false,false).some(idea => idea.id === 'pelaaminen-lisa-4'));
  assert.ok(gaming.slice(3).some(idea => idea.id === 'pelaaminen-0'), 'A DIY gift remains available under Show more');
  assert.ok(afterTies.ideaPools({...cases[2], budgetMode: 'max'}).targeted.slice(0, 3).every(idea => idea.id !== 'askartelu-0'));
  const earlierBeautyOffers = Object.fromEntries(Object.entries(catalogueOffers)
    .filter(([id]) => !['kauneus-senvana', 'kauneus-rovaniemi', 'askartelu-hedelmasaippua', 'kauneus-depend-crystal-nail-art', 'kauneus-malin-goetz-discovery', 'kauneus-banila', 'kauneus-baiobay', 'kauneus-iltakylpy', 'kauneus-viileys'].includes(id)));
  const earlierBeauty = loadFinder([offersSource, 'const ideaAffiliateLinks = ' + JSON.stringify(earlierBeautyOffers) + ';',
    qualitySource, appSource].join('\n'));
  assert.ok(earlierBeauty.ideaPools({...cases[3], budgetMode: 'max'}).targeted.slice(0, 3).some(idea => idea.id === 'kauneus-0'),
    'A stronger personal gift is not replaced merely because another choice has a fixed price');
});

test('editorial metadata covers every active gift without changing saved identities', () => {
  const active = [...ideasById.values()].filter(idea => !idea.unavailableSince).map(idea => idea.id).sort();
  assert.deepEqual(Object.keys(giftQuality).sort(), active);
  for (const [id, review] of Object.entries(giftQuality)) {
    assert.ok(Number.isInteger(review.score) && review.score >= 1 && review.score <= 5, id);
    assert.equal(typeof review.family, 'string', id);
    assert.ok(review.family.length && review.concept.length, id);
  }
  assert.equal(ideasById.size, 419 + Object.keys(newOffers).length);
  assert.ok(ideasById.has('kahvi-siirapit'), 'Retired gifts remain identifiable in saved lists');
});

test('curation replaces routine opening gifts while preserving all eligible ideas', () => {
  for (const budget of [15, 35, 50]) {
    const pool = ideaPools({interest: 'yllata', budget}).other;
    for (let offset = 0; offset < 4; offset++) {
      const selected = discoveryOrder(pool, offset);
      assert.ok(selected.slice(0, 3).every(idea => giftQuality[idea.id].score >= 4), budget + '/' + offset);
      assert.equal(new Set(selected.slice(0, 3).map(merchantKey)).size, 3);
      assert.deepEqual(selected.map(idea => idea.id).sort(), pool.map(idea => idea.id).sort());
    }
  }
});

test('home gifts offer distinct gift families and HAVU uses one actual merchant', () => {
  const items = ideaPools({interest: 'koti', budget: 35}).targeted.slice(0, 3);
  assert.equal(new Set(items.map(idea => giftQuality[idea.id].family)).size, 3);
  assert.ok(items.every(idea => giftQuality[idea.id].score >= 4));
  assert.equal(new Set(items.map(merchantKey)).size, 3);
  assert.equal(merchantKey(ideasById.get('korut-7')), merchantKey(ideasById.get('korut-korpikello')));
});

test('a recipient-specific context keeps suitable teen gifts ahead of generic high scores', () => {
  const pool = ideaPools({interest: 'yllata', budget: 150, recipient: 'teini'}).other;
  const selected = discoveryOrder(pool, 0, 'teini').slice(0, 3);
  assert.deepEqual([...selected].map(idea => idea.id), ['musiikki-6', 'retkeily-6', 'elamykset-lisa-7']);
  assert.ok(selected.every(idea => giftQuality[idea.id].score >= 3));
});

test('a third merchant does not force a weak gift or a repeated gift family', () => {
  const finder = loadFinder();
  const uncurated = loadFinder([offersSource, catalogueSource, appSource].join('\n'));
  const cases = [
    ['kahvi', 35, '', ['kahvi-mutteripannu', 'kahvi-teekutsut', 'kahvi-lisa-2']],
    ['kahvi', 50, 'lapsi', ['kahvi-rooibos', 'kahvi-3', 'kahvi-kaakaotikut']],
    ['kauneus', 35, '', ['kauneus-naamio', 'kauneus-maskipaja', 'kauneus-lisa-4']],
    ['kauneus', 35, 'ystava', ['kauneus-maskipaja', 'kauneus-naamio', 'kauneus-lisa-4']],
    ['kauneus', 50, 'teini', ['kauneus-maskipaja', 'kauneus-0', 'kauneus-lisa-4']],
    ['koti', 35, 'lapsi', ['koti-3', 'koti-tahtitaivas', 'koti-2']],
    ['elamykset', 35, 'kumppani', ['elamykset-5', 'elamykset-filmikuvausretki', 'elamykset-lisa-3']],
    ['elamykset', 35, 'ystava', ['elamykset-2', 'elamykset-filmikuvausretki', 'elamykset-lisa-3']],
    ['elamykset', 35, 'vanhempi', ['elamykset-5', 'elamykset-filmikuvausretki', 'elamykset-lisa-3']],
    ['elamykset', 35, 'teini', ['elamykset-4', 'elamykset-filmikuvausretki', 'elamykset-lisa-3']],
    ['elamykset', 35, 'tyokaveri', ['elamykset-5', 'elamykset-filmikuvausretki', 'elamykset-lisa-3']]
  ];
  for (const [interest, budget, recipient, oldIds] of cases) {
    const filters = {interest, budget, recipient};
    const pool = finder.ideaPools(filters).targeted;
    const current = pool.slice(0, 3), previous = oldIds.map(id => finder.ideasById.get(id));
    // The historical comparison includes the retired trimmer, no longer in the active metadata.
    const review = idea => idea.id === 'kauneus-lisa-4'
      ? {score: 2, family: 'beard-trimmer', concept: 'standard-beard-trimmer'} : giftQuality[idea.id];
    const score = idea => review(idea).score;
    const weak = items => items.filter(idea => score(idea) <= 2).length;
    const families = items => new Set(items.map(idea => review(idea).family)).size;
    const ranks = items => items.map(idea => (finder.recipientIdeas[recipient]?.includes(idea) ? 6 : 0)
      + (recipient === 'lapsi' && finder.isChildPick(idea) ? 12 : 0)).sort((a, b) => b - a);
    const beforeRanks = ranks(previous);
    assert.ok(weak(current) < weak(previous) || families(current) > families(previous) ||
      current.every(idea => score(idea) >= 4), JSON.stringify(filters));
    assert.ok(new Set(current.map(merchantKey)).size >= 2, JSON.stringify(filters));
    assert.ok(Math.min(...current.map(score)) >= Math.min(...previous.map(score)), JSON.stringify(filters));
    assert.ok(current.reduce((sum, idea) => sum + score(idea), 0) >= previous.reduce((sum, idea) => sum + score(idea), 0));
    assert.ok(ranks(current).every((rank, index) => rank >= beforeRanks[index]), 'Recipient relevance: ' + JSON.stringify(filters));
    assert.ok(families(current) >= families(previous));
    for (const key of [idea => review(idea).concept, conceptOf, idea => idea.types[0]]) {
      assert.ok(new Set(current.map(key)).size >= new Set(previous.map(key)).size, JSON.stringify(filters));
    }
    assert.deepEqual([...pool].map(idea => idea.id).sort(),
      [...uncurated.ideaPools(filters).targeted].map(idea => idea.id).sort());
    assert.ok(oldIds.every(id => id === 'kauneus-lisa-4' ? finder.ideasById.get(id).unavailableSince : pool.some(idea => idea.id === id)), 'Earlier gifts remain under Show more');
  }
});

test('quality exceptions do not turn a diverse triple into a one-shop triple', () => {
  for (const [interest, budget, recipient] of [
    ['askartelu', 35, 'lapsi'],
    ['kauneus', 35, 'teini']
  ]) {
    const current = ideaPools({interest, budget, recipient}).targeted.slice(0, 3);
    assert.equal(current.length, 3);
    assert.ok(new Set(current.map(merchantKey)).size >= 2);
    assert.equal(new Set(current.map(idea => giftQuality[idea.id].family)).size, 3);
  }
});

test('themed surprise rotations stay consistent after curation cache hits', () => {
  const filters = {interest: 'kauneus', budget: 35, recipient: 'ystava'};
  const first = ideaPools(filters);
  const firstSurprises = [...surpriseChoices(first.other, first.targeted.slice(0, 3))].map(idea => idea.id);
  assert.ok(firstSurprises.length > 1);
  // Repeat the request to cover the curation cache as well as the first result.
  for (let call = 0; call < 2; call++) {
    const {targeted, other} = ideaPools(filters);
    const main = targeted.slice(0, 3);
    assert.ok(main.every(idea => giftQuality[idea.id].score >= 3));
    assert.ok(!main.some(idea => idea.id === 'kauneus-lisa-4'));
    assert.deepEqual([...surpriseChoices(other, main)].map(idea => idea.id), firstSurprises);
    assert.ok(firstSurprises.every(id => giftQuality[id].score >= 4));
  }
});

test('workshop gifts stay in experience searches and cannot appear as physical objects', () => {
  for (const id of ['kahvi-7', 'askartelu-7']) {
    const interest = id.split('-')[0];
    assert.deepEqual([...ideasById.get(id).types], ['elamys'], id);
    assert.ok(ideaPools({interest, budget: 150, type: 'elamys'}).targeted.some(idea => idea.id === id), id);
    assert.ok(!ideaPools({interest, budget: 150, type: 'esine'}).targeted.some(idea => idea.id === id), id);
    assert.ok(ideaPools({interest, budget: 150}).targeted.some(idea => idea.id === id), id);
  }
});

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
      if (offer.replacesPlaceholder && offer.campaignId !== '25224') {
        const programs = {
          '22348': {host: 'affiliates.kokkiman.com', target: 'kokkiman.com', media: '2577521'},
          '13482': {host: 'affiliates.mulletoi.com', target: 'mulletoi.com', media: '2577519'},
          '13367': {host: 'affiliates.lelufantti.com', target: 'lelufantti.com', media: '2577523'},
          '13366': {host: 'affiliates.inessa.fi', target: 'inessa.fi', media: '2577518'},
          '10451': {host: 'tc.tradetracker.net', target: 'lelut24.fi', media: '2440851'},
          '35259': {host: 'tc.tradetracker.net', target: 'havuwatches.com', media: '12'}
        };
        const program = programs[offer.campaignId];
        assert.ok(program, 'Unknown verified campaign: ' + id);
        assert.equal(url.hostname, program.host, id);
        assert.equal(url.searchParams.get('c'), offer.campaignId, id);
        assert.equal(url.searchParams.get('a'), '525413', id);
        assert.equal(url.searchParams.get('m'), program.media, id);
        const target = new URL(url.searchParams.get('u'), 'https://' + program.target);
        assert.equal(target.hostname.replace(/^www\./, ''), program.target, id);
        assert.ok(target.pathname !== '/', 'Product destination required: ' + id);
      } else if (offer.campaignId === '22348') {
        assert.equal(url.hostname, 'affiliates.kokkiman.com', id);
        assert.equal(url.searchParams.get('c'), offer.campaignId, id);
        assert.equal(url.searchParams.get('a'), '525413', id);
        assert.equal(url.searchParams.get('m'), '12', id);
        assert.match(url.searchParams.get('u'), /^\/(?:brand|product)\//, id);
      } else {
        assert.equal(offer.campaignId, '25224', id);
        assert.equal(url.hostname, 'www.virtasenkauppa.fi', id);
        assert.equal(url.pathname, '/tradetracker/', id);
        assert.equal(url.searchParams.get('tt'), '25224_12_525413_fi-' + id, id);
        if (offer.replacesPlaceholder) {
          assert.equal(new URL(url.searchParams.get('r'), 'https://www.virtasenkauppa.fi').href, offer.sourceUrl, id);
        } else {
          assert.ok(url.searchParams.get('r').startsWith('/harrastukset-ja-vapaa-aika/'), id);
        }
      }
    } else if (offer.network === 'Takeads') {
      const programs = {
        '171816': {path: '/h/0Hu30_ch0fye', host: 'yoursurprise.fi'},
        '126455': {path: '/h/0Hu30_ch0Utt', host: 'getyourguide.com'},
        '161519': {path: '/h/0Hu30_ch0dRl', host: 'klook.com'},
        '173196': {path: '/h/0Hu30_ch0gIC', host: 'hobbyhall.fi'}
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
    const tracked = url.pathname === '/t/t' && url.searchParams.get('as') === '2135692721' && !url.searchParams.has('epi')
      ? offer.url.replace(/(?=&url=|$)/, '&epi=lahjavalitsin&epi2=' + id) : offer.url;
    assert.equal(ideasById.get(id).link.url, tracked, id);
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

test('catalog guide cards pair their photo and checkout link with the correct placement', () => {
  const key = 'kahvi-lisa-1';
  const recorded = catalogueOffers[key];
  const html = fillGiftOffers(
    `<!-- catalog-offer: ${key} -->\n<!-- gift-offer: sushi -->\n<h2>Kirjoita kortti</h2>\n<!-- catalog-offer: ${key} -->`,
    {slug: 'lahja-opettajalle'}
  );
  assert.equal((html.match(/class="guide-offer-grid"/g) || []).length, 1);
  assert.match(html, /<\/div><\/div><\/div>\n<h2>Kirjoita kortti<\/h2>/);
  assert.ok(html.includes(`src="${recorded.image}"`));
  assert.ok(html.includes(`Hinta tarkistettu ${recorded.checkedOn}`));
  const links = [...html.matchAll(/href="([^"]+)"/g)].map(([, href]) => new URL(href.replaceAll('&amp;', '&')));
  for (const url of [links[0], links[2]]) {
    assert.equal(url.searchParams.get('epi'), 'lahja-opettajalle');
    assert.equal(url.searchParams.get('epi2'), key);
    assert.equal(url.searchParams.get('url'), new URL(recorded.url).searchParams.get('url'));
    assert.equal([...url.searchParams.keys()].at(-1), 'url');
  }
  assert.throws(() => fillGiftOffers('<!-- catalog-offer: unknown -->', {slug: 'lahja-opettajalle'}), /Incomplete guide recommendation/);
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

test('Circlewise covers four established gifts with accurate prices, photos and physical gift filters', () => {
  const sandbox = {};
  vm.runInNewContext(additionsSource + '\nglobalThis.additions = ideaAffiliateLinks;', sandbox);
  const entries = Object.entries(sandbox.additions).filter(([id]) => !currentGapFillIds.has(id));
  const circlewise = entries.filter(([, offer]) => offer.network === 'Circlewise');
  const exactPrices = {'liikunta-pyora': 236, 'koti-7': 40, 'korut-rumpu': 85.91};
  const categories = ['musiikki-1'];
  assert.deepEqual(circlewise.map(([id]) => id).sort(), [...Object.keys(exactPrices), ...categories].sort());
  assert.equal(establishedIdeas.length, 419);

  const earlierAdditions = Object.fromEntries(entries.filter(([, offer]) => !['Circlewise', 'Takeads'].includes(offer.network)));
  assert.equal(Object.keys(earlierAdditions).length, 203);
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

test('Takeads additions and the Circlewise migration preserve all earlier product destinations', () => {
  const sandbox = {};
  vm.runInNewContext(additionsSource + '\nglobalThis.additions = ideaAffiliateLinks;', sandbox);
  const entries = Object.entries(sandbox.additions).filter(([id]) => !currentGapFillIds.has(id));
  assert.deepEqual(entries.filter(([, offer]) => offer.network === 'Takeads').map(([id]) => id).sort(), ['lemmikit-3', 'elamykset-lisa-6', 'elamykset-premium-1', 'kalastus-7', 'liikunta-lisa-7', 'elamykset-1'].sort());
  // The rock tumbler belongs to this batch, but now has a working Circlewise deep link.
  const rock = sandbox.additions['korut-rumpu'];
  assert.equal(rock.network, 'Circlewise');
  assert.equal(rock.landingScope, 'exact-product');
  assert.equal(rock.url, 'https://c.trackmytarget.com/?a=zd3ca3&i=ig5rnu&ref1=korut-rumpu&r=https%3A%2F%2Fhobbyhall.fi%2Ffi%2Fkodin-remontointi%2Ftyokalut%2Fkasityokalut%2Fkivien-kiillotuskone-vevor-kd-c3022-181-kg%3Fid%3D117946259');
  assert.equal(new URL(new URL(rock.url).searchParams.get('r')).searchParams.get('id'), rock.sourceSKU);
  const earlierAdditions = Object.fromEntries(entries.filter(([id, offer]) => offer.network !== 'Takeads' && id !== 'korut-rumpu'));
  assert.equal(Object.keys(earlierAdditions).length, 206);
  const prior = loadFinder([offersSource, 'const ideaAffiliateLinks = ' + JSON.stringify(earlierAdditions) + ';', appSource].join('\n'));
  assert.equal(prior.ideasById.size, 419);
  assert.deepEqual(establishedIdeas.map(idea => idea.id), [...prior.ideasById.keys()]);
  const earlierLinked = [...prior.ideasById.values()].filter(idea => idea.link);
  assert.equal(earlierLinked.length, 289);
  for (const idea of earlierLinked) assert.equal(ideasById.get(idea.id).link.url, idea.link.url, idea.id);
  assert.equal(establishedIdeas.filter(idea => idea.link && !currentGapFillIds.has(idea.id)).length, 296);

  const merchantHomeOffers = entries.filter(([, offer]) => offer.landingScope === 'merchant-home');
  assert.equal(merchantHomeOffers.length, 5);
  for (const [id, offer] of merchantHomeOffers) {
    const idea = ideasById.get(id);
    assert.equal(offer.landingCheckedOn, '2026-12-30', id);
    assert.equal(idea.link.productPage, new URL(offer.url).searchParams.get('url'), id);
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
  assert.equal(mug.quote.checked, '30.12.2026');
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

test('stage-one gap filling preserves all prior offers and prices the selected services and product honestly', () => {
  const sandbox = {};
  vm.runInNewContext(additionsSource + '\nglobalThis.additions = ideaAffiliateLinks;', sandbox);
  const entries = Object.entries(sandbox.additions);
  const earlierAdditions = Object.fromEntries(entries.filter(([id]) => !currentGapFillIds.has(id)));
  assert.equal(Object.keys(earlierAdditions).length, 213);
  // Includes reviewed finder details and copy. IDs, references and prices remain pinned.
  assert.equal(createHash('sha256').update(JSON.stringify(earlierAdditions)).digest('hex'),
    '585b59c195181709eead2886a81ff5456a6fc89fda5e626c9fd0c30ca8a0af6d', 'Reviewed historical enrichment records changed');
  const prior = loadFinder([offersSource, 'const ideaAffiliateLinks = ' + JSON.stringify(earlierAdditions) + ';', appSource].join('\n'));
  assert.equal(prior.ideasById.size, 419);
  assert.deepEqual(establishedIdeas.map(idea => idea.id), [...prior.ideasById.keys()]);
  const priorLinked = [...prior.ideasById.values()].filter(idea => idea.link);
  assert.equal(priorLinked.length, 296);
  for (const idea of priorLinked) assert.equal(ideasById.get(idea.id).link.url, idea.link.url, idea.id);
  assert.equal(establishedIdeas.filter(idea => idea.link && !stageThreeIds.has(idea.id) && !replacementIds.has(idea.id)).length, 300);
  assert.deepEqual(entries.filter(([id]) => stageOneIds.has(id)).map(([id]) => id).sort(), [...stageOneIds].sort());

  for (const [id, price, tier] of [
    ['vaatteet-lisa-5', 52, 2], ['elamykset-5', 22.95, 1], ['kalastus-hyrrakela', 169.99, 4]
  ]) {
    const idea = ideasById.get(id);
    assert.equal(prior.ideasById.get(id).link, undefined, id);
    assert.equal(idea.maxPrice, price, id);
    assert.equal(idea.quote.price, price, id);
    assert.equal(idea.tier, tier, id);
  }
  // yleinen-2-7 is now an approved physical gift, checked with the replacements below.
  for (const id of ['vaatteet-lisa-5']) {
    const idea = ideasById.get(id);
    assert.equal(idea.mode, undefined, id);
    assert.ok(existsSync(new URL('..' + idea.image, import.meta.url)), id);
    assert.equal(idea.imageCaption, 'Kuvituskuva', id);
  }
  const theatre = ideasById.get('elamykset-5');
  assert.match(theatre.title, /Tuikkeessa Helsingissä/);
  assert.equal(theatre.image, '/elamys-tuike-sokkoteatteri.webp');
  assert.ok(existsSync(new URL('..' + theatre.image, import.meta.url)));
  assert.match(theatre.text, /yhdelle aikuiselle/);
  assert.match(theatre.note, /12\.3\.–3\.4\.2027/);
  for (const recipient of ['lapsi', 'teini']) {
    assert.ok(!ideaPools({interest: 'elamykset', budget: 35, recipient}).targeted.some(idea => idea.id === theatre.id));
  }
  assert.ok(ideaPools({interest: 'elamykset', budget: 35}).targeted.some(idea => idea.id === theatre.id));
  const fishing = ideasById.get('kalastus-hyrrakela');
  assert.match(fishing.title, /KVD Elite/);
  assert.match(fishing.text, /kampi on vasemmalla/);
  assert.doesNotMatch(fishing.title + ' ' + fishing.text, /MAX X/);
  assert.equal(fishing.image, '/tuote-lews-kvd-elite.webp');
  assert.ok(existsSync(new URL('..' + fishing.image, import.meta.url)));
  assert.ok(!ideaPools({interest: 'kalastus', budget: 150}).targeted.some(idea => idea.id === fishing.id));
  assert.ok(ideaPools({interest: 'kalastus', budget: 300}).targeted.some(idea => idea.id === fishing.id));

  const cabin = ideasById.get('lautapelit-lisa-7');
  assert.equal(cabin.link.priceScope, 'component');
  assert.equal(cabin.price, 'Osuus mökkivuokrasta 100,00 € + ruoat ja mahdollinen vuokran loppuosuus');
  assert.equal(cabin.maxPrice, prior.ideasById.get(cabin.id).maxPrice);
  assert.equal(cabin.quote, prior.ideasById.get(cabin.id).quote);
  assert.match(cabin.link.label, /^Osuus lahjasta:/);
  assert.match(cabin.note, /osamaksuksi/);
  assert.match(cabin.note, /arvio itse koottavalle lahjalle/);
});

test('stage-three gap filling preserves prior offers and prices complete, explicitly scoped gifts', () => {
  const sandbox = {};
  vm.runInNewContext(additionsSource + '\nglobalThis.additions = ideaAffiliateLinks;', sandbox);
  const entries = Object.entries(sandbox.additions);
  const earlierAdditions = Object.fromEntries(entries.filter(([id]) => !stageThreeIds.has(id) && !replacementIds.has(id)));
  assert.equal(Object.keys(earlierAdditions).length, 217);
  // Includes reviewed finder details and copy. IDs, references and prices remain pinned.
  assert.equal(createHash('sha256').update(JSON.stringify(earlierAdditions)).digest('hex'),
    '58ca73b9d2b321bcde8db365bc3bbcb8d471ba7964321f23165b3f001579f4c8', 'Reviewed enrichment records changed');
  const prior = loadFinder([offersSource, 'const ideaAffiliateLinks = ' + JSON.stringify(earlierAdditions) + ';', appSource].join('\n'));
  assert.equal(prior.ideasById.size, 419);
  assert.deepEqual(establishedIdeas.map(idea => idea.id), [...prior.ideasById.keys()]);
  const priorLinked = [...prior.ideasById.values()].filter(idea => idea.link);
  assert.equal(priorLinked.length, 300);
  for (const idea of priorLinked) assert.equal(ideasById.get(idea.id).link.url, idea.link.url, idea.id);
  assert.deepEqual(entries.filter(([id]) => stageThreeIds.has(id)).map(([id]) => id).sort(), [...stageThreeIds].sort());
  assert.equal(establishedIdeas.filter(idea => idea.link && !replacementIds.has(idea.id)).length, 300 + stageThreeIds.size);
  for (const id of stageThreeIds) assert.equal(prior.ideasById.get(id).link, undefined, id);

  for (const [id, price, budget] of [
    ['korut-lisa-6', 169, 300], ['kauneus-varit', 295, 300], ['koti-lisa-4', 105, 150],
    ['elamykset-2', 20, 35], ['elamykset-3', 70, 75], ['kalastus-rantavirveli', 39.99, 50],
    ['musiikki-lisa-6', 400, 300], ['kahvi-lisa-5', 57.52, 75], ['korut-6', 98, 150],
    ['kahvi-lisa-7', 250, 300], ['liikunta-valmennus', 240, 300]
  ]) {
    const idea = ideasById.get(id);
    assert.equal(idea.maxPrice, price, id);
    assert.equal(idea.quote.price, price, id);
    assert.ok(ideaPools({interest: id.split('-')[0], budget}).targeted.some(item => item.id === id), id);
    assert.ok(!ideaPools({interest: id.split('-')[0], budget: 15}).targeted.some(item => item.id === id), id);
  }
  const ring = ideasById.get('korut-lisa-6');
  assert.equal(ring.minAge, 14);
  assert.ok(!ideaPools({interest: 'korut', budget: 300, recipient: 'lapsi'}).targeted.some(idea => idea.id === ring.id));
  assert.match(ring.text, /vahasta/);
  assert.match(ring.text, /Ammattikultaseppä valaa/);
  const painting = ideasById.get('kauneus-varit');
  assert.equal(painting.minAge, 4);
  assert.match(painting.note, /4 vuotta täyttäneille/);
  assert.match(painting.note, /295 € on 10–20 hengen palvelun hinta/);
  const flowers = ideasById.get('koti-lisa-4');
  assert.equal(sandbox.additions[flowers.id].quantity * sandbox.additions[flowers.id].unitPrice, flowers.maxPrice);
  assert.match(flowers.note, /tilaukset erikseen/);
  assert.match(flowers.note, /ei ole automaattisesta kukkatilauksesta/);
  assert.equal(flowers.mode, undefined);
  const minigolf = ideasById.get('elamykset-2');
  assert.match(minigolf.title, /kahdelle/);
  assert.doesNotMatch(minigolf.title, /revanssi/i);
  assert.match(minigolf.note, /Yksi kierros kahdelle/);
  const brunch = ideasById.get('elamykset-3');
  assert.equal(sandbox.additions[brunch.id].landingScope, 'gift-shop-selection');
  assert.match(brunch.link.label, /^Valitse brunssilahjakortti/);
  assert.match(brunch.note, /Valitse lahjakorttikaupasta Sunnuntaibrunssi kahdelle hengelle/);
  const fishing = ideasById.get('kalastus-rantavirveli');
  assert.match(fishing.title, /Kalastusreppu/);
  assert.doesNotMatch(fishing.title, /IFISH/);
  assert.match(fishing.text, /Zebcon repun vieherasiaan/);
  assert.equal(fishing.mode, undefined);
  const studio = ideasById.get('musiikki-lisa-6');
  assert.match(studio.note, /neljän tunnin session yhdelle/);
  assert.match(studio.text, /tiedostona tai CD/);
  const coffee = ideasById.get('kahvi-lisa-5');
  assert.match(coffee.text, /neljä 200 gramman/);
  assert.match(coffee.note, /päättyy automaattisesti/);
  const necklace = ideasById.get('korut-6');
  assert.match(necklace.title, /Helsingissä/);
  assert.match(necklace.text, /925-hopeaa/);
  assert.match(necklace.text, /PET-muovia/);
  assert.equal(new URL(new URL(necklace.link.url).searchParams.get('url')).searchParams.get('variant'), '55041755349315');
  assert.equal(necklace.mode, undefined);
  const golf = ideasById.get('liikunta-valmennus');
  assert.equal(sandbox.additions[golf.id].quantity * sandbox.additions[golf.id].unitPrice, golf.maxPrice);
  assert.match(golf.text, /kolme 60 minuutin lahjakorttia/);
  assert.match(golf.note, /omat mailat/);
  const course = ideasById.get('kahvi-lisa-7');
  assert.match(course.note, /kaksi paikkaa/);
  assert.match(course.note, /vähintään kuuden hengen ryhmässä/);
  for (const id of stageThreeIds) {
    const idea = ideasById.get(id);
    assert.ok(idea.image?.startsWith('/'), id);
    assert.ok(existsSync(new URL('..' + idea.image, import.meta.url)), id);
    assert.ok(idea.imageAlt?.trim(), id);
  }
});

test('Takeads prices the stated participants and keeps old gifts out of active results', () => {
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
  assert.equal(rock.maxPrice, 85.91);
  assert.equal(rock.quote.checked, '30.12.2026');
  assert.match(rock.note, /Hioma-aineet ja hiottavat kivet hankitaan erikseen/);
  assert.ok(existsSync(new URL('..' + rock.image, import.meta.url)));
  const platter = ideasById.get('koti-lisa-6');
  assert.ok(platter.unavailableSince && !platter.link);
  const board = ideasById.get('koti-juustolauta');
  assert.equal(board.maxPrice, 49.90);
  assert.equal(new URL(board.link.url).hostname, 'do.younameit.fi');
  assert.ok(!ideasById.has('musiikki-emp-5'));
  for (const offer of Object.values(catalogueOffers)) {
    assert.doesNotMatch(offer.url + (offer.guideHref || ''), /emp\.fi|royaldesign\.fi|0Hu30_ch0(?:TIT|VNo)/i);
  }
});

test('all original active ideas remain selectable and results respect the selected theme and budget', () => {
  const selectable = new Set();
  assert.deepEqual(establishedIdeas.map(idea => idea.id), [...baseline.ideasById.keys()]);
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
  for (const interest of Object.keys(themedIdeas)) for (const budgetMode of ['band', 'max']) {
    for (const budget of budgetMode === 'band' ? budgets : [15,20,35,50,75,100,150,300]) {
      for (const item of ideaPools({interest,budget,budgetMode,today:true}).targeted) {
        selectable.add(item.id);
      }
    }
  }
  // Some small electronic tickets only show up for a child on a same-day search.
  for (const interest of Object.keys(themedIdeas)) {
    for (const item of ideaPools({interest,budget:15,recipient:'lapsi',today:true}).targeted) selectable.add(item.id);
  }
  assert.deepEqual([...selectable].sort(), [...ideasById.values()].filter(idea => !idea.unavailableSince).map(idea => idea.id).sort());
});

// No FI sales route is available for these cards. A plain link must never count as a paid click.
function directCard(idea) {
  const match = /^(musiikki-thomann|vaatteet-spreadshirt|lemmikit-spreadshirt|musiikki-kiertue)-(\d+)$/.exec(idea.id);
  if (!match) return false;
  assert.equal(idea.cardId, match[1]);
  assert.equal(idea.link.sponsored, false);
  assert.equal(idea.link.url, match[1] === 'musiikki-thomann'
    ? 'https://www.thomann.fi/basket_coupon.html' : 'https://www.spreadshirt.fi/suunnittele/lahjat/lahjakortteja');
  assert.equal(catalogueOffers[idea.id].network, 'Direct');
  assert.equal(idea.link.url, catalogueOffers[idea.id].sourceUrl);
  return true;
}

test('gift shopping actions go to external stores, Hobby Hall links retain their destination and publisher', () => {
  for (const idea of ideasById.values()) {
    if (!idea.link) continue;
    if (directCard(idea)) continue;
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
  const model = new URL(ideasById.get('askartelu-jaateloauto').link.url).searchParams;
  assert.equal(model.get('url'), 'https://www.coolstuff.fi/lelut-pelit/palapelit/3d-palapeli-kassakaappi-pid-15035');
  assert.equal(model.get('epi2'), 'askartelu-jaateloauto');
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
  assert.equal(service.budgetCeiling, null);
  assert.ok(!finder.ideaPools({interest: 'koti', budget: 150, budgetMode: 'max'}).targeted.some(idea => idea.id === id));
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

test('a rent contribution labels the paid part without pricing or illustrating the whole weekend', () => {
  const id = 'lautapelit-lisa-7';
  const original = baseline.ideasById.get(id);
  const contribution = {url: 'https://affiliate.example.test/rent-contribution', label: 'Osuus mökkivuokrasta',
    sponsored: true, checked: true, checkedOn: '9.12.2026', matchType: 'service', priceScope: 'component',
    price: 100, componentLabel: 'Osuus mökkivuokrasta', remainingPartsLabel: 'ruoat ja mahdollinen vuokran loppuosuus',
    image: 'https://images.example.test/cabin.jpg', imageCaption: 'Palvelun kuva'};
  const enriched = loadFinder([offersSource,
    'const ideaAffiliateLinks = ' + JSON.stringify({[id]: contribution}) + ';', appSource].join('\n'));
  const idea = enriched.ideasById.get(id);
  assert.equal(idea.price, 'Osuus mökkivuokrasta 100,00 € + ruoat ja mahdollinen vuokran loppuosuus');
  assert.equal(idea.link.priceScope, 'component');
  assert.equal(idea.budgetCeiling, null);
  assert.ok(!enriched.ideaPools({interest: 'lautapelit', budget: 300, budgetMode: 'max'}).targeted.some(idea => idea.id === id));
  assert.equal(idea.maxPrice, original.maxPrice);
  assert.equal(idea.tier, original.tier);
  assert.equal(idea.quote, original.quote);
  assert.equal(idea.image, original.image);
  assert.equal(idea.imageCaption, undefined);
  assert.ok(!enriched.ideaPools({interest: 'lautapelit', budget: 75}).targeted.some(idea => idea.id === id));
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

test('complete placeholder replacements use the new type, recipient and price without inheriting the old activity', () => {
  const replacement = {url: 'https://affiliate.example.test/gift', label: 'Katso tuote', shop: 'Testikauppa',
    sponsored: true, checked: true, checkedOn: '9.12.2026', matchType: 'exact', replacesPlaceholder: true,
    titleOverride: 'Aikuisten kalastusväline', textOverride: 'Varmennettu tuote aikuiselle.',
    noteOverride: 'Yksi tuote.', price: 90, typesOverride: ['esine'], modeOverride: null,
    sourceUrl: 'https://shop.example.test/gift', image: '/assets/test-gift.webp',
    recipients: ['ystava', 'vanhempi'], preferredRecipients: ['vanhempi'], minAge: 18};
  const withOffer = (id, correction = {}) => loadFinder([offersSource,
    'const ideaAffiliateLinks = ' + JSON.stringify({[id]: {...replacement, ...correction}}) + ';', appSource].join('\n'));
  const adult = withOffer('kalastus-junior');
  const idea = adult.ideasById.get('kalastus-junior');
  assert.equal(idea.id, 'kalastus-junior');
  assert.equal(idea.title, replacement.titleOverride);
  assert.equal(idea.maxPrice, 90);
  assert.equal(idea.mode, undefined);
  for (const recipient of ['lapsi', 'teini', 'kumppani', 'tyokaveri']) {
    assert.ok(!adult.ideaPools({interest: 'kalastus', budget: 150, recipient}).targeted.some(x => x.id === idea.id), recipient);
  }
  assert.ok(adult.ideaPools({interest: 'kalastus', budget: 150, recipient: 'vanhempi'}).targeted.some(x => x.id === idea.id));

  // This ID was previously excluded from children's results by a legacy set.
  const child = withOffer('ruoka-premium-2', {recipients: ['lapsi', 'teini'], preferredRecipients: ['lapsi'], minAge: 6});
  assert.ok(child.ideaPools({interest: 'ruoka', budget: 150, recipient: 'lapsi'}).targeted.some(x => x.id === 'ruoka-premium-2'));
  assert.ok(!child.ideaPools({interest: 'ruoka', budget: 150, recipient: 'vanhempi'}).targeted.some(x => x.id === 'ruoka-premium-2'));

  const service = withOffer('elamykset-lisa-2', {matchType: 'service', priceScope: 'whole-gift', typesOverride: ['elamys']});
  assert.deepEqual([...service.ideasById.get('elamykset-lisa-2').types], ['elamys']);
  const enrichment = withOffer('kalastus-junior', {replacesPlaceholder: false}).ideasById.get('kalastus-junior');
  assert.equal(enrichment.recipients, undefined, 'Historical enrichment does not replace recipient selections');
  assert.equal(enrichment.link.url, replacement.url, 'Historical enrichment remains supported');
});

test('malformed placeholder replacements leave the whole original idea unchanged', () => {
  const id = 'kahvi-keramiikka'; // A former child pick with a same-day activity.
  const replacement = {url: 'https://affiliate.example.test/gift', label: 'Katso tuote', shop: 'Testikauppa',
    sponsored: true, checked: true, checkedOn: '9.12.2026', matchType: 'exact', replacesPlaceholder: true,
    titleOverride: 'Aikuisten kahviväline', textOverride: 'Uusi fyysinen tuote aikuiselle.', noteOverride: 'Yksi tuote.',
    price: 30, typesOverride: ['esine'], recipients: ['vanhempi'], preferredRecipients: ['vanhempi'],
    sourceUrl: 'https://shop.example.test/gift', image: '/assets/test-gift.webp', minAge: 18};
  const original = JSON.stringify(baseline.ideasById.get(id));
  for (const invalid of [
    {matchType: 'category'}, {matchType: 'supplies'}, {matchType: 'service'},
    {matchType: 'category', priceScope: 'whole-gift'}, {matchType: 'supplies', priceScope: 'whole-gift'},
    {matchType: 'service', priceScope: 'component'},
    {recipients: undefined}, {recipients: []}, {recipients: ['unknown']}, {recipients: ['toString']},
    {typesOverride: undefined}, {typesOverride: []}, {typesOverride: ['unknown']}, {typesOverride: ['toString']},
    {titleOverride: ''}, {textOverride: '  '}, {noteOverride: undefined},
    {price: 0}, {price: -1}, {price: '30'}, {price: Infinity}, {checkedOn: ''}, {checkedOn: true},
    {sourceUrl: undefined}, {sourceUrl: 'http://shop.example.test/gift'},
    {image: undefined}, {image: '//unverified.example.test/gift.jpg'},
    {minAge: -1}, {minAge: '18'}, {preferredRecipients: 'vanhempi'}, {preferredRecipients: ['lapsi']}
  ]) {
    const map = {[id]: {...replacement, ...invalid}};
    const finder = loadFinder([offersSource, 'const ideaAffiliateLinks = ' + JSON.stringify(map) + ';', appSource].join('\n'));
    assert.equal(JSON.stringify(finder.ideasById.get(id)), original, JSON.stringify(invalid));
  }
});

test('replacement delivery clears old promises and requires evidence for electronic services', () => {
  const replacement = {url: 'https://affiliate.example.test/gift', label: 'Katso tuote', shop: 'Testikauppa',
    sponsored: true, checked: true, checkedOn: '9.12.2026', matchType: 'exact', replacesPlaceholder: true,
    titleOverride: 'Varmennettu uusi lahja', textOverride: 'Kuvaus uudesta lahjasta.', noteOverride: 'Yksi lahja.',
    price: 30, typesOverride: ['esine'], recipients: ['vanhempi'], minAge: 18,
    sourceUrl: 'https://shop.example.test/gift', image: '/assets/test-gift.webp'};
  const withOffer = (id, correction = {}) => loadFinder([offersSource,
    'const ideaAffiliateLinks = ' + JSON.stringify({[id]: {...replacement, ...correction}}) + ';', appSource].join('\n'));
  const deliveryEvidence = {sourceUrl: 'https://shop.example.test/delivery', checkedOn: '9.12.2026'};
  for (const modeOverride of [undefined, null, 'Kutsu tänään', 'Sähköinen']) {
    const finder = withOffer('kahvi-keramiikka', {modeOverride, deliveryEvidence});
    assert.equal(finder.ideasById.get('kahvi-keramiikka').mode, undefined);
    assert.ok(!finder.ideaPools({interest: 'kahvi', budget: 35, recipient: 'vanhempi', today: true})
      .targeted.some(idea => idea.id === 'kahvi-keramiikka'));
  }
  const service = {matchType: 'service', priceScope: 'whole-gift', typesOverride: ['elamys'], modeOverride: 'Sähköinen'};
  // One ID had no mode; the other claimed the old gift was homemade.
  for (const id of ['elamykset-4', 'elamykset-lisa-0']) {
    const finder = withOffer(id, {...service, deliveryEvidence});
    assert.equal(finder.ideasById.get(id).mode, 'Sähköinen');
    assert.ok(finder.ideaPools({interest: 'elamykset', budget: 35, recipient: 'vanhempi', today: true})
      .targeted.some(idea => idea.id === id));
  }
  for (const evidence of [undefined, null, [], {}, {sourceUrl: 'https://shop.example.test/delivery'},
    {...deliveryEvidence, checkedOn: ''}, {...deliveryEvidence, checkedOn: true},
    {...deliveryEvidence, sourceUrl: 'http://shop.example.test/delivery'}]) {
    const idea = withOffer('elamykset-lisa-0', {...service, deliveryEvidence: evidence}).ideasById.get('elamykset-lisa-0');
    assert.equal(idea.link.url, replacement.url, 'The verified gift remains purchasable without a delivery promise');
    assert.equal(idea.mode, undefined, JSON.stringify(evidence));
  }
});

test('Retired shirt stays readable by ID while only its checked replacement is active', () => {
  const shirt = ideasById.get('liikunta-lisa-4');
  const replacement = ideasById.get('liikunta-stiga');
  assert.equal(shirt.unavailableSince, '21.12.2026');
  assert.ok(replacement.link?.checked && !replacement.unavailableSince);
  for (const idea of ideasById.values()) {
    if (!idea.unavailableSince) assert.doesNotMatch(idea.link?.url || '', /fansjerseyhub|awinmid=126139\b/i, idea.id);
  }
});

test('Placeholder replacements and approved curations preserve untouched offers and every stable ID', () => {
  assert.equal(placeholderIds.size, 83, 'Every remaining unlinked placeholder must be replaced');
  assert.equal(replacementIds.size, 107);
  const curatedAdditions = Object.fromEntries([...curationBatchOneIds].map(id => [id, affiliateAdditions[id]]));
  // Full records, including IDs and URLs, pinned to the approved 2026-12-09 batch metadata.
  assert.equal(createHash('sha256').update(JSON.stringify(sortedObjectFields(curatedAdditions))).digest('hex'),
    'c0b97a670b803f0d52d0d9eb9f6a2c3a4b3caa055594e169e7100392836d4bae', 'Approved batch-one offers changed');
  // Pin the full records including the revised tongue drum description, prices and tracking.
  const batchTwoAdditions = Object.fromEntries([...curationBatchTwoIds].map(id => [id, affiliateAdditions[id]]));
  assert.equal(createHash('sha256').update(JSON.stringify(sortedObjectFields(batchTwoAdditions))).digest('hex'),
    '35e0a6a273b4c21d531629330c2f7cd93ca974e32ea9148fd18435a92fa8e2bc', 'Approved batch-two offers changed');
  const earlierAdditions = Object.fromEntries(Object.entries(affiliateAdditions).filter(([id]) => !replacementIds.has(id)));
  assert.equal(Object.keys(earlierAdditions).length, 228);
  assert.equal(createHash('sha256').update(JSON.stringify(earlierAdditions)).digest('hex'),
    '54dd784f8524ef96faf8d36686af462055ec6ff00a6ac9458f2e2ccc5324d37b', 'Reviewed established enrichment records changed');
  const prior = loadFinder([offersSource, 'const ideaAffiliateLinks = ' + JSON.stringify(earlierAdditions) + ';', appSource].join('\n'));
  assert.equal(prior.ideasById.size, 419);
  assert.deepEqual(establishedIdeas.map(idea => idea.id), [...prior.ideasById.keys()]);
  const linkedBefore = [...prior.ideasById.values()].filter(idea => idea.link);
  assert.equal(linkedBefore.length, 311);
  for (const idea of linkedBefore) {
    const retiredOn = ['kirjat-lisa-5', 'musiikki-2', 'vaatteet-2'].includes(idea.id) ? '26.12.2026'
      : ['kalastus-3', 'askartelu-clover', 'kauneus-lisa-4', 'liikunta-lisa-4', 'pelaaminen-1', 'liikunta-lisa-0', 'liikunta-4'].includes(idea.id) ? '21.12.2026'
      : ['retkeily-lisa-3','retkeily-lisa-4'].includes(idea.id) ? '17.12.2026'
      : ['retkeily-lisa-2','puutarha-4','liikunta-1','kauneus-1','kahvi-lisa-3'].includes(idea.id) ? '20.12.2026' : null;
    const saved = retiredOn ? {...idea, unavailableSince:retiredOn} : idea;
    assert.equal(JSON.stringify(ideasById.get(idea.id)), JSON.stringify(saved), idea.id);
  }
  const electronicIds = new Set(['elamykset-4', 'elamykset-lisa-0', 'elamykset-lisa-1',
    'elamykset-lisa-2', 'elamykset-lisa-4', 'elamykset-lisa-7']);
  for (const id of replacementIds) {
    const old = prior.ideasById.get(id), idea = ideasById.get(id), offer = affiliateAdditions[id];
    if (!curationIds.has(id)) {
      assert.equal(old.link, undefined, 'Only an unlinked placeholder or approved curation may change: ' + id);
    }
    assert.equal(offer.replacesPlaceholder, true, id);
    const tagged = offer.url.includes('&as=2135692721&') && !offer.url.includes('&epi=')
      ? offer.url.replace(/(?=&url=|$)/, '&epi=lahjavalitsin&epi2=' + id) : offer.url;
    assert.equal(idea.link.url, tagged, id);
    assert.equal(idea.maxPrice, offer.price, id);
    if (electronicIds.has(id)) {
      assert.equal(offer.matchType, 'service', id);
      assert.equal(offer.priceScope, 'whole-gift', id);
      assert.equal(offer.modeOverride, 'Sähköinen', id);
      assert.equal(new URL(offer.deliveryEvidence.sourceUrl).protocol, 'https:', id);
      assert.ok(typeof offer.deliveryEvidence.checkedOn === 'string' && offer.deliveryEvidence.checkedOn.trim(), id);
      assert.equal(idea.mode, 'Sähköinen', 'Verified electronic service delivery: ' + id);
    } else {
      assert.equal(idea.mode, undefined, 'No inherited same-day promise: ' + id);
    }
    assert.deepEqual([...idea.types], offer.typesOverride, id);
    assert.deepEqual([...idea.recipients], offer.recipients, id);
    assert.ok(idea.title && idea.text && idea.note, id);
    assert.ok(offer.sourceUrl?.startsWith('https://'), id);
    assert.ok(idea.image && (idea.image.startsWith('/') ? existsSync(new URL('..' + idea.image, import.meta.url)) : new URL(idea.image).protocol === 'https:'), 'Missing verified local image: ' + id);
    assert.equal(idea.quote.checked, refreshDec30.has(id) ? '30.12.2026' : reviewedDec29.has(id) ? '29.12.2026' : id === 'elamykset-lisa-2' ? '16.12.2026' : curationBatchThreeIds.has(id) || decemberRefresh.has(id) ? '15.12.2026' : '9.12.2026', id);
    assert.ok(['exact', 'service'].includes(offer.matchType), 'A replacement must name the purchasable gift: ' + id);
  }
});

test('the discontinued embroidery kit remains readable in saved lists but leaves all searches', () => {
  const idea = ideasById.get('askartelu-3');
  assert.match(idea.title, /kangaskassi/);
  assert.equal(idea.unavailableSince, '29.12.2026');
  for (const today of [true, false]) {
    const pools = ideaPools({interest: 'askartelu', budget: 35, today});
    assert.ok(![...pools.targeted, ...pools.other].some(item => item.id === idea.id));
  }
});

test('postal products stay available without appearing as same-day or electronic gifts', () => {
  for (const id of ['retkeily-2', 'pelaaminen-lisa-2', 'kauneus-lisa-2']) {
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
        const ordered = interest === 'yllata' ? discoveryOrder(items, items.length - 1, recipient) : items;
        assert.deepEqual([...ordered].map(idea => idea.id).sort(), [...items].map(idea => idea.id).sort());
        const firstMerchants = new Set(ordered.slice(0, limit).map(merchantKey).filter(Boolean));
        const families = new Set(items.map(conceptOf));
        assert.equal(new Set(ordered.slice(0, limit).map(conceptOf)).size, Math.min(families.size, limit), JSON.stringify(filters));
        const availableShopCount = bestShopCount(items, limit);
        // Principal cards may use two shops when that avoids a weaker or
        // repeated gift. A fourth discovery card preserves its original variety.
        if (limit === 4) assert.equal(firstMerchants.size, availableShopCount, JSON.stringify(filters));
        else assert.ok(firstMerchants.size >= Math.min(2, availableShopCount), JSON.stringify(filters));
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

test('one-person and two-person barista courses share a concept while both remain available', () => {
  const courseIds = ['kahvi-7', 'kahvi-lisa-7'];
  const original = [...courseIds.map(id => ideasById.get(id)), ideasById.get('kahvi-5'), ideasById.get('kahvi-mutteripannu')];
  assert.ok(original.every(Boolean));
  assert.equal(original[0].maxPrice, 125);
  assert.equal(original[1].maxPrice, 250);
  for (const ordered of [original, [...original].reverse()]) {
    const result = diverseFirst(ordered, 3, idea => idea.types[0]);
    assert.equal(result.slice(0, 3).filter(idea => courseIds.includes(idea.id)).length, 1);
    assert.deepEqual([...result].map(idea => idea.id).sort(), original.map(idea => idea.id).sort());
  }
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

test('surprises do not repeat the featured destination under a different tracking reference', () => {
  for (const [main, duplicate] of [
    ['askartelu-lasiesine', 'askartelu-lisa-6'], ['ruoka-lisa-4', 'kahvi-teekutsut']
  ]) {
    const first = ideasById.get(main);
    const other = ideasById.get(duplicate);
    assert.notEqual(first.link.url, other.link.url);
    assert.equal(new URL(first.link.url).searchParams.get('url'), new URL(other.link.url).searchParams.get('url'));
    assert.equal(surpriseChoices([other], [first]).length, 0);
    const distinct = sampleIdea('test-different-gift', 'Other');
    assert.deepEqual([...surpriseChoices([other, distinct], [first])], [distinct]);
  }
});

test('surprises prioritize editorial quality, a distinct family, and a different shop', () => {
  const main = [sampleIdea('ruoka-1', 'A'), sampleIdea('ruoka-2', 'B')];
  const stronger = sampleIdea('kahvi-4', 'C');
  const equallyStrong = sampleIdea('kahvi-5', 'A');
  const ordinary = sampleIdea('kahvi-2', 'D');
  // The last score-2 gift left the catalogue. Keep exercising the low-quality fallback.
  const {surpriseChoices} = loadFinder([offersSource, catalogueSource, qualitySource,
    "window.GIFT_QUALITY_MAP['test-routine'] = {score:2,family:'notebook',concept:'plain-notebook'};", appSource].join('\n'));
  const routine = sampleIdea('test-routine', 'E');
  assert.deepEqual([...surpriseChoices([routine, ordinary, equallyStrong, stronger], main)], [stronger]);
  assert.deepEqual([...surpriseChoices([routine, ordinary, equallyStrong], main)], [equallyStrong]);
  assert.deepEqual([...surpriseChoices([routine, ordinary], main)], [ordinary]);
  assert.deepEqual([...surpriseChoices([routine], main)], []);
  assert.deepEqual([...surpriseChoices([sampleIdea('pelaaminen-minecraft-vihko', 'C')], [sampleIdea('pelaaminen-minecraftjuliste', 'B')])], []);
});

test('new finder ideas carry exact, verified offers and enter only their intended pools', () => {
  for (const [id, offer] of Object.entries(newOffers)) {
    const idea = ideasById.get(id);
    assert.ok(!baseline.ideasById.has(id));
    assert.ok(idea?.link?.checked && (directCard(idea) || idea.link.sponsored), id);
    assert.equal(idea.budgetCeiling, offer.price, id);
    assert.equal(idea.title, offer.titleOverride, id);
    const url = new URL(idea.link.url);
    assert.equal(url.protocol, 'https:', id);
    if (offer.network === 'Direct') {
      assert.ok(directCard(idea), id);
    } else if (offer.network === 'Addrevenue') {
      assert.equal(url.origin + url.pathname, 'https://addrevenue.io/t');
      assert.equal(url.searchParams.get('c'), '3473422');
      assert.deepEqual(url.searchParams.getAll('r'), [offer.cardId ? 'valitsin-maalaus-' + offer.price : 'valitsin-' + id]);
      assert.equal(url.searchParams.has('clickref'), false);
      assert.equal(url.searchParams.get('m'), 'FI');
      assert.equal(url.searchParams.get('a'), {'HoopyToys':'987009', 'CoolGift':'988638', 'TeddyPost':'986315', 'ARKIV by Unsolved':'985991', 'Paint By Numbers':'988640'}[offer.shop]);
      assert.equal(url.searchParams.get('u'), offer.sourceUrl);
      if (offer.cardId === 'askartelu-numerot') {
        const variant = {25:'41039243772085', 50:'41039243804853', 100:'41039243837621'}[offer.price];
        assert.ok(variant, id);
        assert.deepEqual(url.searchParams.getAll('u'), ['https://www.paintbynumbers.fi/products/lahjakortti?variant=' + variant], id);
      }
    } else if (offer.network === 'Awin') {
      assert.equal(url.origin + url.pathname, 'https://www.awin1.com/cread.php');
      assert.equal(url.searchParams.get('awinaffid'), '3170904');
      assert.equal(url.searchParams.get('awinmid'), '70572');
      assert.equal(url.searchParams.get('clickref'), 'valitsin-fungo');
      assert.equal(url.searchParams.get('ued'), offer.sourceUrl);
    } else if (offer.network === 'Circlewise' && offer.cardId === 'musiikki-elamakerta') {
      assert.equal(url.href, 'https://c.trackmytarget.com/?a=xhqz1l&i=ig5rnu&ref1=fi-elamakerta&r=https%3A%2F%2Fwww.antikvaari.fi%2Flahjakortti');
      assert.equal(url.searchParams.get('r'), offer.sourceUrl);
    } else if (offer.network === 'Takeads' && id === 'korut-kivisetti') {
      assert.equal(url.origin + url.pathname, 'https://tatrck.com/h/0Hu30_ch0nKf');
      assert.equal(offer.programId, '202025');
      assert.equal(offer.sourceSKU, 'TTU78-1-XX');
      assert.equal(offer.sourceUrl, 'https://www.shopping4net.fi/Leikkikalut/Leikkikalut/Radio-ohjattavat/DISCOVERY-tieteellinen-kivien-kiillotuskone.htm');
      assert.deepEqual(url.searchParams.getAll('s'), ['valitsin-korut-kivisetti']);
      assert.deepEqual(url.searchParams.getAll('url'), [offer.sourceUrl]);
      assert.equal(url.searchParams.get('model'), 'CPA');
    } else if (offer.network === 'Takeads' && offer.cardId) {
      assert.equal(url.hostname, 'tatrck.com');
      assert.equal(url.searchParams.get('model'), 'CPA');
      assert.equal(url.searchParams.get('s'), offer.reference);
      assert.equal(idea.link.productPage, offer.cardId === 'vaatteet-hersecret' ? offer.sourceUrl : undefined);
      assert.equal(url.searchParams.get('url'), offer.sourceUrl);
    } else if (offer.network === 'TradeTracker') {
      assert.equal(url.hostname, ({Kokkiman:'affiliates.kokkiman.com', Mulletoi:'affiliates.mulletoi.com', Lelufantti:'affiliates.lelufantti.com'})[offer.shop] || 'deals.yvolve.fi', id);
      assert.equal(url.pathname, '/c', id);
      assert.equal(url.searchParams.get('a'), '525413', id);
      assert.equal(url.searchParams.get('r'), 'valitsin-' + (['Mulletoi','Lelufantti','Kokkiman'].includes(offer.shop) ? id.split('-')[0] : id), id);
      assert.equal(url.searchParams.get('u'), offer.sourceUrl, id);
    } else {
      assert.match(url.pathname, /\/t\/t$/, id);
      assert.match(url.searchParams.get('a'), /^\d+$/, id);
      assert.equal(url.searchParams.get('as'), '2135692721', id);
      assert.equal(url.searchParams.get('epi'), 'lahjavalitsin', id);
      assert.equal(url.searchParams.get('epi2'), offer.cardId ? offer.reference : id, id);
      assert.equal(url.searchParams.get('url'), offer.sourceUrl, id);
      assert.equal([...url.searchParams.keys()].at(-1), 'url', id);
    }
    assert.equal(new URL(offer.sourceUrl).protocol, 'https:', id);
    assert.equal(idea.mode, offer.matchType === 'service' ? 'Sähköinen' : undefined, id);
    if (offer.image?.startsWith('/')) assert.ok(existsSync(new URL('..' + offer.image, import.meta.url)), id);
    else if (offer.image) assert.equal(new URL(offer.image).protocol, 'https:', id);
    else assert.equal(idea.textOnly, true, id);
    const primary = id.split('-')[0];
    for (const [interest, items] of Object.entries(themedIdeas)) {
      assert.equal(items.filter(item => item === idea).length, Number([primary, ...(offer.alsoIn || [])].includes(interest)), id + '/' + interest);
    }
  }
});

test('starter stones suit young collectors, and two tumblers never compete in one search', () => {
  const starter = 'korut-kivisetti', polisher = 'korut-rumpu';
  const gift = ideasById.get(starter);
  assert.equal(gift.minAge, 8);
  assert.equal(gift.budgetCeiling, 54.91);
  assert.equal(gift.image, '/tuote-discovery-kivirumpu.webp');
  const ids = (recipient, budget, budgetMode = 'max', today = false) => {
    const pools = ideaPools({interest: 'korut', recipient, budget, budgetMode, today, type: 'esine'});
    return [...pools.targeted, ...pools.other].map(item => item.id);
  };
  for (const recipient of recipients) for (const budgetMode of ['band', 'max']) {
    for (const budget of budgetMode === 'band' ? budgets : [15,20,35,50,75,100,150,300]) {
      const row = ids(recipient, budget, budgetMode);
      assert.ok(!(row.includes(starter) && row.includes(polisher)));
      if (recipient === 'lapsi') assert.ok(!row.includes(polisher));
      if (recipient && !['lapsi','teini'].includes(recipient)) assert.ok(!row.includes(starter));
      assert.ok(!ids(recipient, budget, budgetMode, true).some(id => id === starter || id === polisher));
    }
  }
  assert.ok(!ids('lapsi', 50).includes(starter));
  assert.ok(ids('lapsi', 75, 'band').includes(starter));
  assert.ok(ids('lapsi', 100).includes(starter));
  assert.ok(!ids('lapsi', 150, 'band').includes(starter));
  assert.ok(ids('teini', 75).includes(starter));
  assert.ok(ids('teini', 100).includes(polisher));
  assert.ok(ids('', 100).includes(polisher));
  assert.ok(ids('ystava', 150, 'band').includes(polisher));
});

test('reviewed maximum searches keep three different gifts and photos in price order', () => {
  const {cardMedia} = loadFinder();
  for (const [interest, budget, recipient] of [
    ['kirjat', 50, ''], ['puutarha', 35, ''], ['korut', 50, 'kumppani'], ['kahvi', 50, ''],
    ['lemmikit', 35, ''], ['lemmikit', 100, ''], ['elamykset', 35, ''],
    ['kalastus', 35, 'lapsi'], ['kalastus', 75, 'teini'], ['kauneus', 35, '']
  ]) {
    const {targeted} = ideaPools({interest, budget, recipient, budgetMode: 'max'});
    const ordered = [...targeted].sort((a, b) => b.budgetCeiling - a.budgetCeiling);
    const main = openingIdeas(ordered, 3, false, false, true);
    const context = [interest, budget, recipient].join('/');
    assert.equal(main.length, 3, context);
    assert.equal(new Set(main.map(item => giftQuality[item.id].family)).size, 3, context);
    assert.equal(new Set(main.map(item => cardMedia(item, false).source)).size, 3, context);
    assert.equal(main[0].budgetCeiling, ordered[0].budgetCeiling, context);
    assert.ok(main.every((item, index) => !index || item.budgetCeiling <= main[index - 1].budgetCeiling), context);
  }
});

test('a €20 sports item search has three different games, not two frisbees', () => {
  for (const recipient of recipients) {
    const {targeted} = ideaPools({interest: 'liikunta', type: 'esine', budget: 20, budgetMode: 'max', recipient});
    const cards = openingIdeas([...targeted].sort((a, b) => b.budgetCeiling - a.budgetCeiling), 3, false, false);
    assert.deepEqual(Array.from(cards, idea => idea.id),
      ['liikunta-heittopeli', 'liikunta-taskukiekko', 'liikunta-koydenveto']);
  }
});

test('a low-priced bowling voucher does not displace a distinct activity near the cap', () => {
  for (const [budget, today, expected] of [[100, false, [100, 90, 85]], [35, true, [34, 30, 29]]]) {
    const {targeted} = ideaPools({interest: 'liikunta', type: 'elamys', budget, budgetMode: 'max', today});
    const cards = openingIdeas([...targeted].sort((a, b) => b.budgetCeiling - a.budgetCeiling), 3, today, false);
    assert.deepEqual(Array.from(cards, idea => idea.budgetCeiling), expected);
    assert.equal(new Set(cards.map(idea => giftQuality[idea.id].family)).size, 3);
  }
});

test('Today gaming results do not open with three escape rooms when a group game fits', () => {
  const {targeted} = ideaPools({interest: 'pelaaminen', budget: 150, budgetMode: 'band', today: true, recipient: ''});
  const cards = openingIdeas(targeted, 3, true, true, false, true);
  assert.equal(cards.length, 3);
  assert.ok(cards.some(idea => idea.id === 'pelaaminen-nerf'));
  assert.ok(cards.some(idea => idea.id === 'pelaaminen-jarvenpaa'));
  assert.ok(targeted.every(idea => !['pelaaminen-labyrinth','pelaaminen-talonmies'].includes(idea.id)));
  assert.ok(new Set(cards.map(merchantKey)).size > 1);
});

test('children’s experiences under the cap keep Lastenlauantai first and show three distinct activities', () => {
  const {targeted} = ideaPools({interest: 'elamykset', recipient: 'lapsi', budget: 15, budgetMode: 'max'});
  // render() orders capped searches by price before selecting the opening cards.
  const cards = openingIdeas([...targeted].sort((a, b) => b.budgetCeiling - a.budgetCeiling), 3, false, false);
  assert.deepEqual(Array.from(cards, idea => idea.id),
    ['elamykset-lastenlauantai', 'liikunta-keilarata', 'elamykset-ilmailumuseo']);
  assert.deepEqual(Array.from(cards, idea => idea.budgetCeiling), [15, 13, 12]);
  assert.equal(new Set(cards.map(idea => giftQuality[idea.id].family)).size, 3);
  assert.equal(new Set(cards.map(idea => cardMedia(idea, false).source)).size, 3);
});

test('a teen gamer gets a puzzle and a playable activity, and can still find the SNES mug under €15', () => {
  const {targeted} = ideaPools({interest: 'pelaaminen', recipient: 'teini', budget: 15, budgetMode: 'max'});
  const cards = openingIdeas([...targeted].sort((a, b) => b.budgetCeiling - a.budgetCeiling), 3, false, false);
  assert.equal(cards[0].id, 'pelaaminen-iq');
  assert.ok(cards.some(idea => idea.id === 'pelaaminen-minicurling'));
  assert.ok(targeted.some(idea => idea.id === 'pelaaminen-snes-muki'));
  assert.ok(cards.every(idea => idea.budgetCeiling <= 15));
  assert.equal(new Set(cards.map(idea => giftQuality[idea.id].family)).size, 3);
});

test('small budgets open with three choices in the audited gaps', () => {
  const examples = [
    ['koti', 'lapsi', 'koti-aurinkokuntatarrat'],
    ['koti', 'tyokaveri', 'koti-muurla-emalimuki'],
    ['kauneus', 'lapsi', 'kauneus-kylpyvaahto'],
    ['kauneus', 'teini', 'kauneus-kasvomaalaus'],
    ['askartelu', 'lapsi', 'askartelu-yksisarviskiteet'],
    ['askartelu', 'tyokaveri', 'kirjat-pakohuonekirja'],
    ['kahvi', '', 'kahvi-kaakaotikut'],
    ['vaatteet', 'lapsi', 'vaatteet-peppi-rannekorut']
  ];
  for (const [interest, recipient, featured] of examples) {
    const {targeted} = ideaPools({interest, recipient, budget: 15, budgetMode: 'max'});
    const main = targeted.slice(0, 3);
    assert.equal(main.length, 3, interest + '/' + recipient);
    assert.ok(main.some(idea => idea.id === featured), featured);
    assert.ok(main.every(idea => idea.budgetCeiling <= 15));
    assert.equal(new Set(main.map(idea => giftQuality[idea.id].family)).size, 3, featured);
  }
  assert.ok(!ideaPools({interest: 'koti', recipient: 'lapsi', budget: 15, budgetMode: 'max'}).targeted.some(idea => idea.id === 'koti-1'));
  assert.ok(!ideaPools({interest: 'retkeily', recipient: 'lapsi', budget: 35}).targeted.some(idea => idea.id === 'retkeily-2'));
});

test('the first Today cards put electronic options first and limit each shop to two', () => {
  for (const interest of Object.keys(themedIdeas)) for (const budget of [...budgets, 20]) for (const recipient of recipients) {
    const {targeted, other} = ideaPools({interest, budget, budgetMode: 'max', today: true, recipient});
    const visible = openingIdeas(targeted, 3, true);
    const shops = visible.map(merchantKey).filter(Boolean);
    assert.ok(visible.every(idea => idea.mode && idea.budgetCeiling <= budget));
    for (const shop of new Set(shops)) assert.ok(shops.filter(value => value === shop).length <= 2);
    for (const extra of surpriseChoices(other, visible, true)) {
      assert.ok(giftQuality[extra.id].score >= 3);
      assert.ok(shops.filter(shop => shop === merchantKey(extra)).length <= 1);
    }
  }
  const filter = {interest: 'askartelu', budget: 75, budgetMode: 'max', today: true};
  const {targeted} = ideaPools(filter);
  const first = openingIdeas(targeted, 3, true);
  assert.equal(first[0].id, 'askartelu-paintparty');
  assert.ok(targeted.length > first.length, 'Extra eligible gifts remain available');
  const singleShop = targeted.filter(idea => merchantKey(idea) === 'proshop');
  assert.ok(singleShop.length >= 3);
  assert.equal(openingIdeas(singleShop, 3, true).length, 2);
});


test('a coffee tasting is followed by a different activity before another tasting', () => {
  const {targeted, other} = ideaPools({interest: 'kahvi', recipient: 'kumppani', budget: 35});
  assert.ok(targeted.slice(0, 3).some(idea => /maistelu/i.test(idea.title)));
  assert.ok(other.some(idea => /maistelu/i.test(idea.title)));
  assert.doesNotMatch(other[0].title, /maistelu/i);
});

test('two lure gifts remain available while first cards use the distinct concepts allowed by the filters', () => {
  const earlierAdditions = Object.fromEntries(Object.entries(affiliateAdditions).filter(([id]) => !placeholderIds.has(id)));
  const prior = loadFinder([offersSource, 'const ideaAffiliateLinks = ' + JSON.stringify(earlierAdditions) + ';', appSource].join('\n'));
  for (const recipient of ['', 'teini', 'lapsi']) {
    const filters = {interest: 'kalastus', budget: 35, recipient};
    const lureIds = ['kalastus-ahven', 'kalastus-2'];
    // Preserve the original sparse-shop regression case independently of new gifts.
    const previous = prior.ideaPools(filters).targeted;
    assert.ok(lureIds.every(id => previous.some(idea => idea.id === id)));
    assert.equal(previous.slice(0, 3).filter(idea => lureIds.includes(idea.id)).length, 1);
    assert.equal(new Set(previous.slice(0, 3).map(conceptOf)).size, 3);
    assert.equal(new Set(previous.slice(0, 3).map(prior.merchantKey).filter(Boolean)).size, 2,
      'The original pool had two shops without repeating the lure concept');

    const current = ideaPools(filters).targeted;
    assert.ok(lureIds.every(id => current.some(idea => idea.id === id)));
    const first = current.slice(0, 3);
    const availableFamilies = new Set(current.map(conceptOf)).size;
    if (availableFamilies >= 3) {
      assert.ok(first.filter(idea => lureIds.includes(idea.id)).length <= 1,
        'Other eligible concepts take precedence over a second lure gift');
    }
    assert.equal(new Set(first.map(conceptOf)).size, Math.min(3, availableFamilies),
      'Strict recipient filters may leave fewer than three gift concepts');
    assert.equal(new Set(first.map(merchantKey).filter(Boolean)).size, bestShopCount(current, 3),
      'New linked gifts may make another distinct shop available');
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
      if (['wobble','hiiri'].includes(offer.key)) {
        assert.equal(params.get('url'), offer.url);
        assert.equal(params.get('as'), '2135692721');
        assert.equal(params.get('a'),offer.key === 'hiiri' ? '1875158455' : '1956645098');
        assert.equal(params.get('epi'),placement === 'valitsin' ? 'lahjavalitsin' :
          offer.key === 'hiiri' ? 'mita-vieda-kylaan-kukkien-sijaan' : 'lahja-koiranomistajalle');
        assert.equal(params.get('epi2'),idea.id);
      } else if (offer.shop === 'Virtasenkauppa') {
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
  const inflatedSandbox = {window: {}, document: {querySelector: () => ({})}, location: {search: ''}, URL, URLSearchParams};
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

test('explicit product prices determine the correct budget band and use verified ordinary prices', () => {
  const prices = {
    'retkeily-4': 39.95, 'kalastus-valoa': 39.95, 'kalastus-junior': 24.99,
    'kirjat-taikatalvi': 8, 'kirjat-muumiperhe': 12, 'liikunta-pyora': 236,
    'elamykset-filmikuvausretki': 22.55, 'kahvi-mutteripannu': 29.08,
    'askartelu-jaateloauto': 69.95, 'koti-krysanteemi': 21.45,
    'askartelu-premium-0': 239.99, 'koti-premium-0': 164.1,
    'koti-premium-1': 599, 'pelaaminen-lisa-4': 53.7,
    'elamykset-retkihuopa': 42.9, 'puutarha-kasvatussetti': 29, 'kauneus-naamio': 19.90
  };
  for (const [id, price] of Object.entries(prices)) {
    // A replaced placeholder keeps its old explicit price in the source catalog;
    // the verified new gift has its own separately checked price below.
    const idea = placeholderIds.has(id) ? baseline.ideasById.get(id) : ideasById.get(id);
    assert.equal(idea.maxPrice, price, id);
    assert.doesNotMatch(idea.price, /HH PLUS/);
    assert.doesNotMatch(idea.note, /sisältää.*toimit|postikulut sisältyvät|Foto-Forma|8 € kahviin/i);
  }
  assert.equal(ideasById.get('kalastus-junior').maxPrice, 24.9, 'Current Mulletoi avokelasetti price');
  assert.equal(ideasById.get('puutarha-kasvatussetti').maxPrice, 22.9, 'Current basil/tomato/rucola growing set price');
  const eligible = (interest, budget) => ideaPools({interest, budget}).targeted.map(idea => idea.id);
  assert.ok(eligible('kirjat', 15).includes('kirjat-muumiperhe'));
  assert.ok(eligible('kauneus', 35).includes('kauneus-naamio'));
  assert.ok(eligible('kahvi', 35).includes('kahvi-mutteripannu'));
  assert.ok(eligible('elamykset', 35).includes('elamykset-filmikuvausretki'));
  assert.ok(!eligible('elamykset', 15).includes('elamykset-filmikuvausretki'));
  assert.ok(!eligible('askartelu', 50).includes('askartelu-jaateloauto'));
  assert.ok(eligible('askartelu', 75).includes('askartelu-jaateloauto'));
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

test('personalised route and nursery gifts stay distinct, including expanded results', () => {
  for (const budgetMode of ['band', 'max']) for (const budget of [...budgets, 20, 100]) {
    if (budgetMode === 'band' && !budgets.includes(budget)) continue;
    for (const recipient of recipients) for (const interest of ['yllata','koti','liikunta','lautapelit','elamykset','retkeily','pelaaminen']) {
      const {targeted, other} = ideaPools({interest, budget, budgetMode, recipient});
      const all = [...targeted, ...other];
      for (const family of ['route-memory','named-soft-toy']) {
        assert.ok(all.filter(i => i.giftFamily === family).length <= 1);
      }
      if (recipient !== 'lapsi') assert.ok(!all.some(i => i.giftFamily === 'named-soft-toy'));
      if (budget <= 35) assert.ok(!all.some(i => i.giftFamily === 'route-memory'));
    }
  }
  for (const [interest, budget, recipient, id] of [
    ['koti',35,'lapsi','koti-fuzzy'], ['koti',50,'lapsi','koti-felix'],
    ['liikunta',50,'ystava','liikunta-reittijuliste'], ['liikunta',50,'kumppani','liikunta-reittipalapeli'],
    ['lautapelit',35,'ystava','lautapelit-vaajasalo']
  ]) {
    const {targeted} = ideaPools({interest, budget, recipient, budgetMode:'max'});
    const main = openingIdeas([...targeted].sort((a,b) => b.budgetCeiling - a.budgetCeiling), 3, false, false);
    if (interest === 'liikunta') {
      assert.ok(main.some(i => i.id === 'liikunta-luhtajoki'));
      assert.ok(targeted.some(i => i.id === id), id);
      const physical = ideaPools({interest,budget,recipient,budgetMode:'max',type:'esine'}).targeted;
      assert.ok(openingIdeas([...physical].sort((a,b)=>b.budgetCeiling-a.budgetCeiling),3,false,false).some(i=>i.id===id),id);
    } else assert.ok(main.some(i => i.id === id), id);
    assert.equal(new Set(main.map(i => giftQuality[i.id].family)).size, 3);
  }
});

test('Today max budgets have a match and exclude withdrawn or duplicate products', () => {
  const hidden = new Set(['lautapelit-lisa-1','lautapelit-lisa-4','korut-5','koti-popcornmaistelu']);
  for (const interest of Object.keys(themedIdeas)) for (const recipient of Object.keys(recipientLabels)) {
    for (const budget of [15,20,35,50,75,100,150,300]) {
      const {targeted} = ideaPools({interest,recipient,budget,budgetMode:'max',today:true});
      assert.ok(targeted.length, [interest,recipient,budget].join('/'));
      assert.ok(targeted.every(item => !hidden.has(item.id)));
    }
  }
});

test('Today band gaps have a matching e-gift, image and tracked product link', () => {
  for (const [interest, budget, id] of [
    ['korut', 35, 'korut-korupaja'], ['korut', 75, 'korut-savikoru'], ['korut', 150, 'korut-lasihelmet'],
    ['retkeily', 150, 'retkeily-nuuksio'], ['retkeily', 300, 'retkeily-karhukoju'],
    ['puutarha', 75, 'puutarha-kukkaseppele'], ['puutarha', 150, 'puutarha-kimppukurssi'],
    ['pelaaminen', 75, 'pelaaminen-7'], ['pelaaminen', 150, 'pelaaminen-tilan-mysteeri'],
    ['kirjat', 150, 'kirjat-kirjoitushetki'], ['lemmikit', 35, 'lemmikit-taitoa-tassuihin'],
    ['retkeily', 75, 'retkeily-hiiden-aarre']
  ]) {
    const recipient = id === 'retkeily-hiiden-aarre' ? 'lapsi' : 'ystava';
    const idea = ideaPools({interest,budget,budgetMode:'band',recipient,today:true}).targeted.find(item => item.id === id);
    assert.equal(idea?.mode, 'Sähköinen', id);
    assert.equal(new URL(idea.link.url).searchParams.get('epi2'), id);
    assert.equal(new URL(idea.link.url).searchParams.get('url'), catalogueOffers[id].sourceUrl);
    assert.ok(existsSync(new URL('..' + idea.image, import.meta.url)), id);
  }
});

test('electronic cards choose one eligible denomination per shop, including strict under-50', () => {
  const values = {
    'lautapelit-mulletoi': [30,50,100,150,200,300],
    'vaatteet-spreadshirt': [15,25,50,100],
    'kirjat-lukuposti': [50,100,150],
    'puutarha-karpaskukka': [30], 'puutarha-lehtitukku': [25,50,100],
    'lemmikit-spreadshirt': [15,25,50], 'ruoka-kokkaus': [30,50],
    'koti-juustohiiret': [50], 'askartelu-astronautti': [50],
    'askartelu-numerot': [25,50,100],
    'ruoka-kokkiman': [200],
    'kauneus-twistbe': [10,20,30,40,50,70,100,150,200,300],
    'kauneus-kicks': [14,15,20,35,49,50,75,100,150,151,300],
    'kalastus-virtanen': [20,30,40,50,60,70,80,90,100,150,200,300,400,500,1000],
    'kalastus-lehtitukku': [25,50,100,150],
    'musiikki-kiertue': [15,25,50,100],
    'musiikki-elamakerta': [10],
    'vaatteet-saunavuoro': [100,200],
    'musiikki-lehtitukku': [25,50,100,150],
    'musiikki-thomann': Array.from({length:246}, (_,i) => i+5),
    'vaatteet-nanso': [20,30,40,50,60,70,80,90,100,120,150,200,250,300],
    'vaatteet-hersecret': [10,20,30,50,75,100,150,200,300,500]
  };
  const bands = {15:[0,14],35:[15,35],50:[0,49],75:[36,75],150:[76,150],300:[151,Infinity]};
  for (const [cardId, amounts] of Object.entries(values)) {
    const interest = cardId.split('-')[0];
    for (const budgetMode of ['band','max']) for (const budget of budgetMode === 'max' ? [15,20,35,50,75,100,150,300] : budgets) {
      const [min,max] = budgetMode === 'max' ? [0,budget] : bands[budget];
      const choices = amounts.filter(n => n >= min && n <= max);
      const price = choices.at(max === Infinity ? 0 : -1);
      const filters = {interest, recipient:'ystava', budget, budgetMode};
      const get = extra => ideaPools({...filters,...extra}).targeted.filter(item => item.cardId === cardId);
      assert.equal(get({}).length, 0);
      assert.equal(get({today:true,type:'esine'}).length, 0);
      for (const extra of [{today:true},{type:'kortti'}]) {
        const cards = get(extra);
        assert.equal(cards.length, price ? 1 : 0, cardId);
        if (!price) continue;
        const card = cards[0];
        assert.equal(card.budgetCeiling,price);
        assert.equal(card.id,cardId + '-' + price);
        assert.equal(card.mode,'Sähköinen');
        assert.equal(ideasById.get(card.id),card);
        assert.ok(card.link.label.includes(price + ' €'));
      }
    }
  }
});

test('December finder refresh targets real selections and protects children and small budgets', () => {
  for (const [id,path] of Object.entries({'kirjat-0':'suosituksia-erilaisiin-lukutarpeisiin','kirjat-lisa-2':'kaunokirjallisuus','kirjat-lisa-4':'?q=kuvitettu','elamykset-3':'category/ravintolapalvelut','elamykset-lisa-2':'category/dayspa'})) {
    const params = new URL(ideasById.get(id).link.url).searchParams;
    assert.equal(params.get('epi'), 'lahjavalitsin');
    assert.equal(params.get('epi2'), id);
    assert.ok(params.get('url').endsWith(path));
  }
  for (const interest of Object.keys(themedIdeas)) for (const budget of [15,20,35,75,150,300]) {
    const {targeted} = ideaPools({interest,budget,budgetMode:'max',recipient:'lapsi'});
    assert.ok(targeted.every(i => i.budgetCeiling <= budget && !['askartelu-clover','askartelu-lisa-2','lautapelit-miniatyyrit'].includes(i.id)));
  }
});

test('new camping gifts replace retired recommendations without taking over old favorites', () => {
  for (const [oldId,id,budget] of [['retkeily-lisa-3','retkeily-leiparauta',35],['retkeily-lisa-4','retkeily-trangia',75]]) {
    const pool = ideaPools({interest:'retkeily',budget,recipient:'ystava'}).targeted;
    assert.ok(pool.some(x=>x.id===id));
    assert.ok(!pool.some(x=>x.id===oldId));
    assert.ok(ideasById.get(oldId).unavailableSince);
    assert.ok(!ideaPools({interest:'retkeily',budget,today:true}).targeted.some(x=>x.id===id));
  }
});

test('child and teen openings use appropriate, distinct gifts within the requested band', () => {
  for (const [interest,recipient,budget,key] of [
    ['kahvi','lapsi',35,'kahvi-leikkikahvila'],
    ['musiikki','teini',150,'musiikki-karaoke'],
    ['retkeily','teini',300,'retkeily-lintukiikarit']
  ]) {
    const {targeted} = ideaPools({interest,recipient,budget,budgetMode:'band'});
    const first = openingIdeas(targeted,3,false);
    assert.equal(first.length,3);
    assert.ok(first.some(item => item.id === key));
    assert.equal(new Set(first.map(item=>giftQuality[item.id].family)).size,3);
    assert.ok(new Set(first.map(merchantKey)).size >= 2);
    if (interest === 'kahvi') assert.ok(!targeted.some(x=>['kahvi-lisa-2','kahvi-lisa-3'].includes(x.id)));
  }
});
test('first three cards do not repeat a photo or gift concept, including same-day searches', () => {
  const {cardMedia,maxBudgetLabels} = loadFinder();
  for (const interest of Object.keys(themedIdeas)) for (const recipient of recipients)
  for (const today of [false,true]) for (const budgetMode of ['band','max'])
  for (const budget of (budgetMode==='max' ? Object.keys(maxBudgetLabels).map(Number) : budgets)) {
    const filters = {interest, recipient, today, budgetMode, budget};
    const {targeted} = ideaPools(filters);
    const pool = budgetMode === 'max' ? [...targeted].sort((a,b)=>b.budgetCeiling-a.budgetCeiling) : targeted;
    const first = openingIdeas(pool,3,today,budgetMode!=='max');
    const images = first.map(item=>cardMedia(item,false).source).filter(Boolean);
    assert.equal(new Set(images).size,images.length,JSON.stringify(filters));
    assert.equal(new Set(first.map(item=>giftQuality[item.id].concept)).size,first.length,JSON.stringify(filters));
    if (budgetMode==='max' && !today) assert.equal(first.length,3,JSON.stringify(filters));
  }
});

test('same-day activities fit the price band, recipient and delivery method', () => {
  for (const [interest, recipient, budget, id] of [
    ['liikunta', 'lapsi', 15, 'liikunta-lastenmaa'],
    ['retkeily', 'lapsi', 35, 'retkeily-koydet'],
    ['lemmikit', 'lapsi', 35, 'lemmikit-taitoa-tassuihin'],
    ['lemmikit', 'ystava', 75, 'lemmikit-koirakoulu'],
    ['ruoka', 'kumppani', 300, 'ruoka-pimeassa']
  ]) {
    const {targeted} = ideaPools({interest,recipient,budget,budgetMode:'band',today:true});
    assert.ok(targeted.some(item => item.id === id && item.mode === 'Sähköinen'), id);
  }
  for (const [budget, price] of [[35, 29.9], [50, 49.9], [100, 49.9]]) {
    const {targeted} = ideaPools({interest:'lemmikit',budget,budgetMode:'max',today:true});
    const school = targeted.filter(x => ['lemmikit-koirakoulu','lemmikit-taitoa-tassuihin'].includes(x.id));
    assert.equal(school.length, 1);
    assert.equal(school[0].budgetCeiling, price);
  }
  for (const id of ['kahvi-kuviot','kauneus-viileys','puutarha-bonsai','retkeily-tulukset','liikunta-koydenveto']) {
    assert.ok(!ideasById.get(id).mode, id);
  }
});

test('garden gifts under 20 euros display just one grow kit and preserve the alternatives', () => {
  for (const recipient of recipients) {
    const {targeted} = ideaPools({interest:'puutarha', budgetMode:'max', budget:20, recipient});
    const first = openingIdeas(targeted,3,false);
    assert.ok(first.filter(x=>giftQuality[x.id].family === 'grow-kit').length <= 1);
    if (!recipient) {
      assert.ok(first.some(x=>x.budgetCeiling === 20));
      assert.ok(!targeted.some(x=>x.id === 'puutarha-lihansyoja'));
      assert.equal(ideasById.get('puutarha-lihansyoja').budgetCeiling, 24.9);
      assert.ok(targeted.some(x=>x.id === 'puutarha-bonsai'));
    }
  }
});

test('all 714 same-day bands have a main result and former gaps have a verified electronic gift', () => {
  const prior = new Map([
    ['kauneus/lapsi/35', 'kauneus-kicks-35'],
    ['askartelu/lapsi/35', 'askartelu-numerot-25'],
    ['korut/lapsi/75', 'korut-korupaja-duo'],
    ['kauneus/lapsi/75', 'kauneus-kicks-50'],
    ['kirjat/lapsi/150', 'kirjat-lukuposti-150'],
    ['kirjat/teini/150', 'kirjat-lukuposti-150'],
    ['kirjat/tyokaveri/150', 'kirjat-lukuposti-150'],
    ['korut/lapsi/150', 'korut-savikaksikko'],
    ['korut/teini/150', 'korut-savikaksikko'],
    ['kahvi/lapsi/150', 'kahvi-luoto'],
    ['vaatteet/lapsi/150', 'vaatteet-spreadshirt-100'],
    ['koti/lapsi/150', 'koti-finlayson-150'],
    ['ruoka/lapsi/300', 'ruoka-kokkiman-200'],
    ['kahvi/lapsi/300', 'kahvi-retkikunta'],
    ['vaatteet/lapsi/300', 'vaatteet-tekstiilimaalaus'],
    ['lemmikit/lapsi/300', 'lemmikit-alpakat'],
    ['lemmikit/teini/300', 'lemmikit-alpakat']
  ]);
  let total = 0;
  for (const interest of Object.keys(themedIdeas)) for (const recipient of recipients) for (const budget of budgets) {
    const {targeted} = ideaPools({interest,recipient,budget,budgetMode:'band',today:true});
    const key = [interest,recipient,budget].join('/');
    const first = openingIdeas(targeted,3,true,true,false,true);
    assert.ok(first.length,key);
    total++;
    if (!prior.has(key)) continue;
    assert.equal(first.length,3,key);
    assert.equal(new Set(first.map(x => x.image)).size,3,key);
    assert.equal(new Set(first.map(x => giftQuality[x.id].concept)).size,3,key);
    assert.equal(new Set(first.map(x => catalogueOffers[x.id].sourceUrl)).size,3,key);
    for (const gift of first) {
      assert.ok(gift.image && (directCard(gift) || gift.link?.sponsored) && gift.link.checked && gift.mode === 'Sähköinen',gift.id);
      assert.ok(matchesBudget(gift,{budget,budgetMode:'band'}),gift.id);
    }
    if (new Set(first.map(merchantKey)).size === 1) {
      assert.equal(new Set(first.map(x => x.operator).filter(Boolean)).size,3,key);
      assert.equal(openingIdeas(targeted,3,true).length,2,key);
      const duplicate = {...first[2],operator:first[0].operator};
      assert.equal(openingIdeas([...first.slice(0,2),duplicate],3,true,true,false,true).length,2,key);
    }
    const item = first.find(x=>x.id === prior.get(key));
    assert.ok(item?.image && (directCard(item) || item.link?.sponsored) && item.link.checked && item.mode === 'Sähköinen',key);
    assert.ok(matchesBudget(item,{budget,budgetMode:'band'}),key);
  }
  assert.equal(total,714);
  assert.equal(prior.size,17);
});

test('Today fills specific bands with distinct, tracked gifts and respects delivery and age', () => {
  for (const [interest, budget, expected] of [
    ['pelaaminen', 35, 'pelaaminen-trackman'], ['kirjat', 35, 'kirjat-nextory'],
    ['kahvi', 35, 'kahvi-paahtimot'], ['puutarha', 75, 'puutarha-lehtitukku-50'],
    ['ruoka', 75, 'ruoka-kokkaus-50'], ['korut', 150, 'korut-puusormus'],
    ['kalastus', 300, 'kalastus-rovaniemi']
  ]) {
    const filters = {interest, recipient: '', today: true, budgetMode: 'band', budget};
    const first = openingIdeas(ideaPools(filters).targeted, 3, true, true, false, true);
    assert.equal(first.length, 3, interest);
    const item = first.find(x => x.id === expected);
    assert.ok(item?.mode === 'Sähköinen' && item.link.checked && item.link.sponsored, expected);
    assert.equal(new Set(first.map(x => cardMedia(x, false).source)).size, 3);
    assert.equal(new Set(first.map(x => giftQuality[x.id].concept)).size, 3);
    assert.ok(first.every(x => matchesBudget(x, filters)));
  }
  for (const recipient of ['lapsi', 'teini']) {
    const {targeted} = ideaPools({interest:'pelaaminen', recipient, today:true, budget:35});
    assert.ok(!targeted.some(x => x.id === 'pelaaminen-bario'));
    assert.ok(targeted.some(x => x.id === 'pelaaminen-laser'));
  }
  for (const [interest, small, large] of [
    ['kahvi','kahvi-paahtimot','kahvi-lisa-5'],
    ['puutarha','puutarha-bloom','puutarha-maljakko']
  ]) {
    const {targeted} = ideaPools({interest, budgetMode:'max', budget:75, today:true});
    assert.ok(targeted.some(x => x.id === large));
    assert.ok(!targeted.some(x => x.id === small));
  }
});

test('small electronic gifts respect the recipient, exact band and tracking', () => {
  for (const [interest, recipient, id, price] of [
    ['pelaaminen', 'ystava', 'pelaaminen-flipperi', 12],
    ['elamykset', 'kumppani', 'elamykset-virtuaalilento', 11.7],
    ['liikunta', 'lapsi', 'liikunta-pikkugolf', 7],
    ['retkeily', 'lapsi', 'retkeily-katrilli', 14],
    ['kalastus', 'lapsi', 'kirjat-lukuretki', 12.99],
    ['kirjat', '', 'kirjat-lukuretki', 12.99]
  ]) {
    const filters = {interest, recipient, budget:15, budgetMode:'band', today:true};
    const pool = ideaPools(filters).targeted;
    const item = pool.find(x => x.id === id);
    assert.ok(item, id);
    assert.equal(item.budgetCeiling, price);
    assert.equal(item.mode, 'Sähköinen');
    assert.match(item.deliveryLabel, /sähköpostiin/);
    const params = new URL(item.link.url).searchParams;
    assert.equal(params.get('epi'), 'lahjavalitsin');
    assert.equal(params.get('epi2'), id);
    assert.equal(cardMedia(item, false).source, '/tuote-' + id + '.webp');
    if (id === 'retkeily-katrilli' || id === 'liikunta-pikkugolf') {
      assert.ok(!ideaPools({...filters,recipient:'ystava'}).targeted.some(x => x.id === id));
    }
  }
});

test('one reading subscription, flight or arcade visit per search even when several packages fit', () => {
  for (const [interest, small, large] of [
    ['kirjat','kirjat-lukuretki','kirjat-nextory'],
    ['elamykset','elamykset-virtuaalilento','elamykset-lisa-4'],
    ['pelaaminen','pelaaminen-flipperi','pelaaminen-lisa-5']
  ]) {
    const ids = ideaPools({interest, budget:100, budgetMode:'max', today:true}).targeted.map(x => x.id);
    assert.ok(ids.includes(large), large);
    assert.ok(!ids.includes(small), small);
  }
});

test('small Today projects put a specific activity before the reading month and link to both offers', () => {
  const cases = [
    ['lautapelit-puistopakka',''], ['puutarha-versokisa','ystava'], ['lemmikit-tassupyyhe','teini'],
    ['kalastus-varasaalis','teini'], ['koti-limubaari',''], ['koti-iltasatu','lapsi'],
    ['askartelu-apila','lapsi'], ['askartelu-vahapaja','kumppani'], ['ruoka-suklaaraati','ystava'],
    ['retkeily-kaakaoretki','vanhempi']
  ];
  for (const [key, recipient] of cases) {
    const interest = key.split('-')[0];
    const filters = {interest, recipient, today:true, budget:15, budgetMode:'band'};
    const pools = ideaPools(filters);
    assert.ok(!pools.other.some(item => item.id === 'kirjat-lukuretki'), key);
    const items = openingIdeas(pools.targeted, 3, true, true, false, true);
    const item = items.find(idea => idea.cardId === key);
    assert.ok(item, key);
    assert.equal(item.budgetCeiling, 10);
    assert.equal(item.mode, 'Sähköinen');
    assert.notEqual(items[0].id, 'kirjat-lukuretki', key);
    const sample = new URL(item.sampleHref), card = new URL(item.link.url);
    assert.equal(sample.hostname, card.hostname);
    assert.equal(sample.searchParams.get('epi'), 'lahjavalitsin');
    assert.equal(sample.searchParams.get('epi2'), key + '-kuva');
    assert.notEqual(sample.searchParams.get('url'), card.searchParams.get('url'));
    assert.ok(cardMedia(item).html.includes(item.sampleHref.replaceAll('&', '&amp;')));
    assert.ok(!ideaPools({...filters,today:false}).targeted.includes(item));
  }
});

test('a child can use a cocoa outing card under a maximum, never in the wrong price band', () => {
  const request = {interest:'kahvi', recipient:'lapsi', today:false, budget:50, budgetMode:'max', type:'kortti'};
  const card = ideaPools(request).targeted.find(item => item.id === 'retkeily-kaakaoretki-10');
  assert.ok(card?.link && card.sampleHref);
  assert.equal(card.budgetCeiling, 10);
  assert.match(card.text, /kaakao/);
  assert.ok(!ideaPools({...request, budgetMode:'band'}).targeted.includes(card));
  assert.ok(!ideaPools({...request, type:'esine'}).targeted.includes(card));
});
test('recipient openings keep all choices and vary the first relevant gift', () => {
  const {recipientOpening} = loadFinder();
  const unique = new Set();
  for (const interest of Object.keys(themedIdeas)) {
    const leaders = new Set();
    for (const recipient of Object.keys(recipientLabels)) {
      for (const budget of [15, 20, 35, 50, 75, 100, 150, 300]) {
        const input = {budget, budgetMode:'max', recipient, interest, today:false, type:''};
        const {targeted} = ideaPools(input);
        const src = [...targeted].sort((a,b) => b.budgetCeiling - a.budgetCeiling);
        const shown = recipientOpening(src, input);
        const itemInput = {...input, type: 'esine'};
        const items = [...ideaPools(itemInput).targeted].sort((a, b) => b.budgetCeiling - a.budgetCeiling);
        const physical = recipientOpening(items, itemInput);
        assert.equal(physical.length, items.length);
        assert.deepEqual([...physical].map(x => x.budgetCeiling), items.map(x => x.budgetCeiling));
        assert.ok(physical.every(x => items.includes(x) && x.types.includes('esine')));
        assert.equal(shown.length, src.length);
        assert.ok(shown.every(x => src.includes(x) && x.budgetCeiling <= budget));
        assert.deepEqual([...shown].map(x => x.id).sort(), src.map(x => x.id).sort());
        for (const change of [{today:true}, {type:'kortti'}, {budgetMode:'band'}]) {
          assert.equal(recipientOpening(src, {...input, ...change}), src);
        }
        if (budget === 50) {
          const first = openingIdeas(shown, 3, false, false)[0];
          leaders.add(first.id);
          unique.add(first.id);
          assert.notEqual(first.id, 'kirjat-hevoshullu');
        }
      }
    }
    assert.ok(leaders.size >= 3, interest + ': different readers deserve different options');
  }
  assert.ok(unique.size >= 67);
});

test('recipient picks stay within reach of the best fitting price in normal capped searches', () => {
  const {recipientOpening} = loadFinder();
  for (const interest of Object.keys(themedIdeas)) {
    for (const recipient of Object.keys(recipientLabels)) {
      for (const budget of [15, 20, 35, 50, 75, 100, 150, 300]) {
        const input = {budget, budgetMode:'max', recipient, interest, today:false, type:''};
        const {targeted} = ideaPools(input);
        const sorted = [...targeted].sort((a,b) => b.budgetCeiling - a.budgetCeiling);
        const shown = openingIdeas(recipientOpening(sorted, input), 3, false, false);
        assert.equal(shown.length, 3);
        assert.ok(shown.some(x => x.budgetCeiling >= sorted[0].budgetCeiling * .65),
          [interest, recipient, budget].join('/'));
      }
    }
  }
});

test('each recipient has three options per topic in capped same-day and object searches', () => {
  for (const recipient of Object.keys(recipientLabels)) {
    for (const interest of Object.keys(themedIdeas)) {
      for (const filters of [{today:true, type:''}, {today:false, type:'esine'}]) {
        const {targeted} = ideaPools({interest,recipient,budget:50,budgetMode:'max',...filters});
        const sample = openingIdeas(targeted, 3, filters.today, false);
        assert.equal(sample.length, 3, recipient + '/' + interest);
        for (const x of sample) {
          assert.ok(x.link && x.budgetCeiling <= 50);
          assert.ok(filters.today ? !!x.mode : x.types.includes('esine'));
        }
      }
    }
  }
});

test('jewellery today stays on topic and physical products respect the end of the sale', () => {
  for (const recipient of recipients) {
    const {targeted} = ideaPools({interest:'korut', recipient, budget:15, budgetMode:'max', today:true});
    assert.ok(!targeted.some(x=>x.id==='kirjat-lukuretki'));
    if (recipient==='ystava') assert.ok(targeted.some(x=>x.id==='vaatteet-hersecret-10'));
  }
  for(const [stamp,prices] of [['2026-12-27T21:59:59Z',[109,379,79.9]],['2026-12-27T22:00:00Z',[179,499,79.9]]]){
    const f=loadFinder(source, stamp);
    for(const [idx,id] of ['musiikki-soitin','puutarha-kasvihuone','puutarha-6'].entries()){
      const x=f.ideasById.get(id);
      assert.equal(x.budgetCeiling,prices[idx]);
      assert.equal(x.mode,undefined);
      assert.equal(x.link.matchType,'exact');
      const q=new URL(x.link.url).searchParams;
      assert.equal(q.get('epi2'),id);
      assert.equal(q.get('url'),affiliateAdditions[id].sourceUrl);
    }
  }
});

test('finder tags programme landing pages without changing their destination', () => {
  const hotel = [...ideasById.values()].filter(x => x.link?.url.includes('dot.omenahotels.com/t/t?'));
  assert.ok(hotel.length > 1);
  for (const idea of hotel) {
    const params = new URL(idea.link.url).searchParams;
    assert.equal(params.get('epi'), 'lahjavalitsin');
    assert.equal(params.get('epi2'), idea.id);
  }
  assert.equal(openingIdeas(hotel, 3, false, false).length, 1);
});

test('verified electronic gifts diversify the capped Today selection without losing price or availability', () => {
  for (const [interest, budget, id] of [
    ['liikunta', 35, 'pelaaminen-trackman'], ['pelaaminen', 15, 'pelaaminen-minicurling'],
    ['liikunta', 50, 'liikunta-luhtajoki'], ['liikunta',150,'liikunta-eazygolf']
  ]) {
    const {targeted} = ideaPools({interest,recipient:'ystava',today:true,budgetMode:'max',budget});
    const top = openingIdeas([...targeted].sort((a,b)=>b.budgetCeiling-a.budgetCeiling),3,true,false);
    assert.ok(top.some(x=>x.id===id), id);
    assert.equal(top.length,3);
    assert.ok(new Set(top.map(merchantKey)).size>1);
    assert.ok(top.every(x=>x.budgetCeiling<=budget));
  }
  const expired=loadFinder(source,'2027-08-01T10:00:00Z');
  const saved=expired.ideasById.get('pelaaminen-labyrinth');
  assert.ok(saved.unavailableSince && !saved.link);
  assert.ok(!expired.ideaPools({interest:'pelaaminen',today:true,budgetMode:'max',budget:150}).targeted.includes(saved));
});

test('audited FI references keep the original destination fields and identify the selected idea', () => {
  const refs = new Set();
  for (const idea of ideasById.values()) {
    if (!idea.link?.url || idea.unavailableSince || !Object.hasOwn(giftQuality,idea.id)) continue;
    const url = new URL(idea.link.url), q = url.searchParams;
    if (url.hostname === 'c.trackmytarget.com') {
      assert.equal(q.get('i'),'ig5rnu',idea.id);
      assert.equal(q.getAll('ref1').length,1,idea.id);
      const ref = q.get('ref1');
      assert.match(ref,/^(?:fi-|korut-)[a-z0-9-]+$/,idea.id);
      assert.ok(!refs.has(ref),idea.id);
      refs.add(ref);
    }
    if (q.get('a') === '525413' && q.has('u')) {
      assert.equal(q.getAll('r').length,1,idea.id);
      assert.ok(q.get('r'),idea.id);
      if (q.get('r').startsWith('fi-')) assert.equal(q.get('r'),'fi-'+idea.id);
    }
  }
  assert.equal(refs.size,8);
});

test('replacement gifts preserve publisher, product option, price, image and finder references', () => {
  const cases = [
    ['kirjat-lisa-0', '110794-3', 15.9, 'tuote-kirjat-mustekala.jpg', /Mustekala/i],
    ['lautapelit-lisa-5', 'MCF-30523', 44.9, 'tuote-cluedo-kartano.jpg', /Cluedo/],
    ['yleinen-0-3', 'MCF-31304', 13.9, 'tuote-hukka-seppo.jpg', /Seppo/]
  ];
  for (const [id, sku, price, image, name] of cases) {
    const idea = ideasById.get(id), offer = affiliateAdditions[id];
    assert.equal(idea.maxPrice,price);
    assert.equal(idea.budgetCeiling,price);
    assert.equal(offer.sourceSKU,sku);
    assert.equal(idea.image,'/'+image);
    assert.match(idea.title,name);
    assert.equal(idea.mode,undefined);
    assert.equal(idea.link.sponsored,true);
    const q = new URL(idea.link.url).searchParams;
    if (id === 'kirjat-lisa-0') {
      assert.equal(q.get('as'),'2135692721');
      assert.equal(q.get('cupa_sku'),sku);
      assert.equal(q.get('epi'),'lahjavalitsin');
      assert.equal(q.get('epi2'),id);
      assert.equal(q.get('url'),'https://www.partyking.fi/3d-kirjanmerkki-110794.html#110794-3');
      assert.equal(new URL(idea.link.url).hash,'');
    } else {
      assert.equal(q.get('a'),'525413');
      assert.equal(q.get('c'),'13482');
      assert.equal(q.get('r'),'fi-'+id);
      assert.equal(q.get('u'),offer.sourceUrl);
      assert.ok(offer.sourceUrl.includes('/product/'+sku.slice(4)+'/'));
    }
  }
});


test('reviewed products keep the FI publisher, exact SKU, price, image and finder placement', () => {
  const products = [
    ['askartelu-sakura', '1954025330', '2751', '117051-1', 69.9, 'tuote-european-melody.webp', 'https://www.partyking.fi/diy-book-nook-european-melody-soittorasiakirja-117051.html'],
    ['kirjat-4', '1954033026', '2770', '13851', 27.25, 'tuote-kaksiosainen-lukuvalo.webp', 'https://www.smartasaker.fi/fi/lukuvalo-kahdella-valaisimella'],
    ['lautapelit-kissaflipperi', '1875158455', '2143', '2803312', 41.89, 'tuote-klask-kaksinpeli.webp', 'https://www.proshop.fi/Lautapelit/Competo-KLASK-lautapeli-PohjoismaaENG/2803312'],
    ['musiikki-otamatone', '1811255740', '1684', '26285857', 50.29, 'tuote-korg-monotron-delay.webp', 'https://www.csmegastore.fi/i/26285857/korg-monotron-delay-analoginen-nauhasyntetisaattori-viiveell%c3%a4'],
    ['pelaaminen-dualsense', '1811255740', '1684', '7234546', 30.43, 'tuote-qa-dualsense.webp', 'https://www.csmegastore.fi/i/7234546/sony-dualsense-latausasema-latausasema-verkkovirtasovitin-2-l%c3%a4ht%c3%b6liitint%c3%a4-sony-dualsense-playstation-5'],
    ['askartelu-jaateloauto', '1487385377', '413', '15035', 69.95, 'tuote-ugears-kassakaappi.webp', 'https://www.coolstuff.fi/lelut-pelit/palapelit/3d-palapeli-kassakaappi-pid-15035'],
    ['askartelu-premium-0', '1875158455', '2143', '3340406', 239.99, 'tuote-qa-askartelu-premium-0.webp', 'https://www.proshop.fi/LEGO/LEGO-Ideas-21359-Italian-Riviera/3340406'],
    ['elamykset-filmikuvausretki', '1875158455', '2143', '3237782', 22.55, 'tuote-funsaver.webp', 'https://www.proshop.fi/Kamerat/KODAK-Fun-Saver-Otuc-27E-Disposable-Single-Use-Camera/3237782'],
    ['kahvi-mutteripannu', '1875158455', '2143', '2773886', 29.08, 'tuote-bialetti-moka-3.webp', 'https://www.proshop.fi/Kahvi-ja-Espresso/Bialetti-Moka-Express-3-kupillista/2773886'],
    ['kalastus-4', '1771796858', '1532', '1010474', 62.99, 'tuote-fox-rage-speedflow.webp', 'https://www.kuntokauppa.fi/fox-rage-speedflow-ii-compact-haavi'],
    ['kalastus-ahven', '1771796858', '1532', '1005887', 24.99, 'tuote-ahven-kuha-jigit.webp', 'https://www.kuntokauppa.fi/-jigilajitema-ahven--kuha'],
    ['kalastus-hyrrakela', '1771796858', '1532', '1007068', 169.99, 'tuote-lews-kvd-elite.webp', 'https://www.kuntokauppa.fi/lews-kvd-elite-hyrrakela-vasen'],
    ['kalastus-rantavirveli', '1771796858', '1532', '1006212', 39.99, 'tuote-zebco-trophy-reppu.webp', 'https://www.kuntokauppa.fi/trophy-rucksack-and-box-23l'],
    ['koti-krysanteemi', '1811255740', '1684', '21061007', 21.45, 'tuote-qa-lego-10368.webp', 'https://www.csmegastore.fi/i/21061007/lego-botanicals-10368-krysanteemi'],
    ['koti-premium-0', '1811255740', '1684', '24544223', 164.1, 'tuote-qa-samsung-hw-b450f.webp', 'https://www.csmegastore.fi/i/24544223/samsung-hw-b450f-en-soundbar-2-1-kanavainen-bluetooth-musta'],
    ['koti-premium-1', '1875158455', '2143', '3240906', 599, 'tuote-qa-nebula-capsule-3.webp', 'https://www.proshop.fi/Projektori/Anker-Projektori-Capsule-3-1920-x-1080-200-ANSI-lumens/3240906'],
    ['lautapelit-miniatyyrit', '1875158455', '2143', '3017636', 116.51, 'tuote-heroquest-peruspeli.webp', 'https://www.proshop.fi/Lautapelit/Avalon-Hill-HeroQuest-English/3017636'],
    ['liikunta-lumilauta', '1487384753', '481', '10272277', 238.9, 'tuote-k2-tree-splitter.webp', 'https://www.jollyroom.fi/urheilu/talviurheilu/lumilautailu/1785004_k2-tree-splitter-lumilauta'],
    ['pelaaminen-lisa-4', '1811255740', '1684', '21032177', 53.7, 'tuote-mario-party-jamboree.webp', 'https://www.csmegastore.fi/i/21032177/nintendo-super-mario-party-jamboree-peli-nintendo-switch-uk4'],
    ['askartelu-kudonta', '1811255740', '1684', '7167806', 181.12, 'tuote-cricut-joy-kortit.webp', 'https://www.csmegastore.fi/i/7167806/cricut-joy-leikkauskone'],
    ['askartelu-animaatio', '1875158455', '2143', '3229501', 189.03, 'tuote-joby-gorillapod-mobile.webp', 'https://www.proshop.fi/Kamerajalustat/Joby-Vloggkit-Smartphone-GorillaPod/3229501']
  ];
  const photos = new Set();
  for (const [id, ad, feed, sku, price, image, target] of products) {
    const gift = ideasById.get(id);
    assert.equal(gift.mode, undefined, id);
    assert.equal(gift.link.sponsored, true, id);
    assert.equal(gift.link.matchType, 'exact', id);
    assert.equal(gift.budgetCeiling, price, id);
    const link = new URL(gift.link.url);
    assert.equal(link.protocol, 'https:');
    assert.equal(link.pathname, '/t/t');
    assert.equal(link.hash, '');
    for (const [name, value] of Object.entries({as: '2135692721', t: '2', tk: '1', a: ad,
      fid: feed, cupa_sku: sku, epi: 'lahjavalitsin', epi2: id, url: target})) {
      assert.deepEqual(link.searchParams.getAll(name), [value], id + ' ' + name);
    }
    const media = cardMedia(gift, false);
    assert.equal(media.source, '/' + image, id);
    assert.ok(existsSync(new URL('../' + image, import.meta.url)), id);
    assert.match(media.html, /alt="[^"]+"/, id);
    photos.add(media.source);
  }
  assert.equal(photos.size, products.length);
  for (const budgetMode of ['band', 'max']) for (const budget of [50, 75]) {
    const first = ideaPools({interest:'kalastus', budget, budgetMode}).targeted.slice(0, 3);
    assert.equal(first.length, 3);
    assert.ok(first.filter(x => ['kalastus-5', 'kalastus-rantavirveli'].includes(x.id)).length <= 1);
  }
});
