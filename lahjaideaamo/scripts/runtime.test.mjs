import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import vm from 'node:vm';
import {parseDocument} from 'htmlparser2';
import {finderOptions} from './finder-options.mjs';

const appSource = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const qualitySource = readFileSync(new URL('../gift-quality.js', import.meta.url), 'utf8');
const offersSource = readFileSync(new URL('../trade-gifts.js', import.meta.url), 'utf8');
const additionsFile = new URL('../idea-affiliate-links.js', import.meta.url);
const additionsSource = existsSync(additionsFile) ? readFileSync(additionsFile, 'utf8') : '';
const navigationSource = readFileSync(new URL('../home-navigation.js', import.meta.url), 'utf8');
const favoritesStoreSource = readFileSync(new URL('../favorites-store.js', import.meta.url), 'utf8');
const guideFavoritesSource = readFileSync(new URL('../guide-favorites-catalog.js', import.meta.url), 'utf8');
const storageKey = 'lahjaideaamo.suosikit.v1';

// Run the actual event handlers without a browser. This models only the DOM
// operations the finder uses; layout and native keyboard behavior need browser QA.
function boot({query = '', store = new Map(), storage = {}, withOffers = true, withAdditions = true, withQuality = true, withNavigation = false, withSharedFavorites = true, compactNavigation = true, affiliateAdditions, clipboardFails = false} = {}) {
  let url = new URL('https://lahjaideaamo.fi/' + query);
  const elements = new Map();
  const windowListeners = new Map();
  const documentListeners = new Map();
  const copied = [];
  const historyCalls = [];
  let document;

  class Element {
    constructor(key) {
      this.key = key;
      this.hidden = false;
      this.open = false;
      this.checked = false;
      this.value = '';
      this.textContent = '';
      this.attrs = {};
      this.dataset = {};
      this.listeners = new Map();
      this.children = new Map();
      this.options = [];
      this.buttons = [];
      this.headings = [];
      this.html = '';
      this.classList = {add() {}};
    }
    addEventListener(name, callback) {
      if (!this.listeners.has(name)) this.listeners.set(name, []);
      this.listeners.get(name).push(callback);
    }
    async emit(name, event = {}) {
      for (const callback of this.listeners.get(name) || []) {
        await callback({target: this, preventDefault() {}, ...event});
      }
    }
    setAttribute(name, value) { this.attrs[name] = String(value); }
    getAttribute(name) { return this.attrs[name] ?? null; }
    get selectedOptions() { return this.options.filter(option => option.value === this.value); }
    set innerHTML(html) {
      this.html = html;
      this.buttons = [...html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)].map(([, attrs, text], index) => {
        const button = new Element(this.key + '/button' + index);
        button.textContent = text;
        for (const [, name, value] of attrs.matchAll(/([\w-]+)="([^"]*)"/g)) {
          button.attrs[name] = value;
          if (name.startsWith('data-')) button.dataset[name.slice(5)] = value;
        }
        return button;
      });
      this.headings = [...html.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>/g)].map(([, text], index) => {
        const heading = new Element(this.key + '/h3' + index);
        heading.textContent = text;
        return heading;
      });
    }
    get innerHTML() { return this.html; }
    querySelector(selector) {
      if (selector.includes('result-card--surprise') && !this.html.includes('result-card--surprise')) return null;
      if (!this.children.has(selector)) this.children.set(selector, new Element(this.key + '/' + selector));
      return this.children.get(selector);
    }
    querySelectorAll(selector) {
      if (selector === 'h3') return this.headings;
      if (!selector.startsWith('button')) return [];
      const id = selector.match(/data-idea="([^"]+)"/)?.[1];
      return id ? this.buttons.filter(button => button.dataset.idea === id) : this.buttons;
    }
    closest(selector) { return selector.startsWith('button') ? this : null; }
    contains(element) { return this === element || [...this.children.values()].some(child => child.contains(element)); }
    append() {}
    after() {}
    scrollIntoView() {}
    select() {}
    focus() { document.activeElement = this; }
  }

  const get = selector => {
    if (!elements.has(selector)) elements.set(selector, new Element(selector));
    return elements.get(selector);
  };
  const filterButtons = Object.entries(finderOptions).flatMap(([name, options]) => options.slice(1).map(([value]) => {
    const button = new Element(name + ':' + value);
    button.dataset.filter = name;
    button.value = value;
    return button;
  }));
  document = {
    activeElement: null,
    addEventListener(name, callback) {
      if (!documentListeners.has(name)) documentListeners.set(name, []);
      documentListeners.get(name).push(callback);
    },
    querySelector: get,
    getElementById: id => get('#' + id),
    querySelectorAll: selector => selector === '[data-filter]' ? filterButtons : [],
    createElement: name => new Element(name)
  };
  const select = (name, options) => {
    const field = name === 'type' ? get('#gift-type') : new Element(name);
    field.options = options.map(([value, textContent]) => ({value: String(value), textContent}));
    field.value = field.options[0]?.value || '';
    return field;
  };
  const form = get('#gift-form');
  form.hidden = true;
  form.elements = {
    recipient: select('recipient', finderOptions.recipient),
    interest: select('interest', finderOptions.interest),
    budget: select('budget', [[15, 'Alle 15 €'], [35, '15–35 €'], [50, 'Alle 50 €'], [75, '36–75 €'], [150, '76–150 €'], [300, 'Yli 150 €']]),
    budgetMode: select('budgetMode', [['max', 'Enimmäissumma'], ['band', 'Tarkka hintaluokka']]),
    type: select('type', [['', 'Kaikki tyypit'], ['esine', 'Tavara'], ['kortti', 'Lahjakortti'], ['elamys', 'Elämys'], ['itse', 'Itse tehty'], ['syotava', 'Syötävä'], ['aineeton', 'Aineeton']]),
    today: get('#today-filter')
  };
  get('#copy-button').textContent = 'Kopioi ideat ja linkki';
  const location = Object.fromEntries(['href', 'search', 'hash', 'pathname', 'origin'].map(key => [key, '']));
  for (const key of Object.keys(location)) Object.defineProperty(location, key, {get: () => url[key]});
  const localStorage = {
    getItem(key) {
      if (storage.readFails) throw new Error('Storage disabled');
      return store.get(key) ?? null;
    },
    setItem(key, value) {
      if (storage.writeFails) throw new Error('Storage quota exceeded');
      store.set(key, value);
    }
  };
  const sandbox = {
    document, location, localStorage, URL, URLSearchParams, Date,
    requestAnimationFrame: callback => callback(),
    setTimeout() {}, clearTimeout() {},
    window: {matchMedia(query) {
      return {matches: query === '(max-width: 1050px)' && compactNavigation, addEventListener() {}};
    }, addEventListener(name, callback) {
      if (!windowListeners.has(name)) windowListeners.set(name, []);
      windowListeners.get(name).push(callback);
    }},
    FormData: class {
      constructor(element) { this.form = element; }
      get(name) { return name === 'today' ? (this.form.elements.today.checked ? '1' : null) : this.form.elements[name]?.value ?? null; }
    },
    history: {replaceState(state, title, nextUrl) {
      url = new URL(nextUrl, url);
      historyCalls.push(url.href);
    }},
    navigator: {clipboard: {async writeText(text) {
      if (clipboardFails) throw new Error('Clipboard denied');
      copied.push(text);
    }}}
  };
  vm.createContext(sandbox);
  sandbox.window.localStorage = localStorage;
  if (withSharedFavorites) vm.runInContext(favoritesStoreSource, sandbox);
  vm.runInContext(guideFavoritesSource, sandbox);
  if (withNavigation) vm.runInContext(navigationSource, sandbox);
  if (withQuality) vm.runInContext(qualitySource, sandbox);
  if (withOffers) vm.runInContext(offersSource, sandbox);
  if (affiliateAdditions) vm.runInContext('const ideaAffiliateLinks = ' + JSON.stringify(affiliateAdditions) + ';', sandbox);
  else if (withAdditions && additionsSource) vm.runInContext(additionsSource, sandbox);
  // Read-only state access makes URL roundtrips comparable without reimplementing selection.
  const snapshot = 'globalThis.snapshot = () => ({selection, rotation, expandedCount, lastSelection: lastSelection.map(idea => idea.id), savedIds: [...savedIds], sharedIds: [...sharedIds], canStore});' +
    'globalThis.inspectIdea = id => ideasById.get(id);' +
    'globalThis.inspectFinder = () => { const {targeted, other} = ideaPools(selection); return {merchants: lastSelection.map(merchantKey), matchingIds: (selection.interest === "yllata" ? other : targeted).map(idea => idea.id), surpriseIds: surpriseChoices(other, targeted.slice(0, categoryLimit)).map(idea => idea.id)}; };';
  vm.runInContext(appSource.replace(/\}\)\(\);\s*$/, snapshot + '})();'), sandbox);
  const emitWindow = async (name, event = {}) => {
    for (const callback of windowListeners.get(name) || []) await callback(event);
  };
  return {
    get, form, document, copied, store, filterButtons, historyCalls,
    get url() { return url.href; },
    state: () => JSON.parse(JSON.stringify(sandbox.snapshot())),
    idea: id => JSON.parse(JSON.stringify(sandbox.inspectIdea(id))),
    finder: () => JSON.parse(JSON.stringify(sandbox.inspectFinder())),
    async navigate(nextUrl, event = 'popstate') { url = new URL(nextUrl, url); await emitWindow(event); },
    storageEvent: (key = storageKey) => emitWindow('storage', {key, storageArea: localStorage}),
    async save(id) {
      const button = new Element('save:' + id);
      button.dataset.idea = id;
      await get('#idea-results').emit('click', {target: button});
    }
  };
}

test('guide-only gifts survive finder saves, shared links and a fresh recipient context', async () => {
  const guideId = 'guide-vm-karting-two';
  const initial = [guideId, 'askartelu-astro'];
  const page = boot({query: '#suosikit', store: new Map([[storageKey, JSON.stringify(initial)]])});
  const inspectCard = html => {
    assert.match(html, /VM Karting kahdelle, Vantaa/);
    assert.match(html, /44,00 € \/ 2 henkilöä/);
    assert.match(html, /karting-ajo-kahdelle/);
    assert.doesNotMatch(html, /9\.12\.2026|Tuotehinta tarkistettu|paikan päältä ostettava 2 € huppu/);
  };
  inspectCard(page.get('#favorites-list').innerHTML);
  assert.ok(!page.finder().matchingIds.includes(guideId), 'A saved guide package must not enter the finder pool');
  await page.save('pelaaminen-6');
  assert.deepEqual(JSON.parse(page.store.get(storageKey)), [...initial, 'pelaaminen-6']);
  await page.get('#copy-favorites').emit('click');
  const link = new URL(page.copied.at(-1));
  const receiver = boot({query: link.search + link.hash});
  assert.deepEqual(receiver.state().sharedIds, [...initial, 'pelaaminen-6']);
  inspectCard(receiver.get('#favorites-list').innerHTML);
  await receiver.save(guideId);
  assert.deepEqual(receiver.state().savedIds, [guideId]);
});

test('shared store preserves other valid IDs and refreshes the home list on pageshow', async () => {
  const store = new Map([[storageKey, '["askartelu-astro","future-valid-product"]']]);
  const page = boot({store});
  await page.save('pelaaminen-6');
  assert.deepEqual(JSON.parse(store.get(storageKey)), ['askartelu-astro', 'future-valid-product', 'pelaaminen-6']);
  assert.ok(!page.state().savedIds.includes('future-valid-product'), 'Unknown gifts are kept in storage without rendering invented cards');
  store.set(storageKey, '["guide-vm-karting-two"]');
  await page.navigate(page.url, 'pageshow');
  assert.deepEqual(page.state().savedIds, ['guide-vm-karting-two']);
  assert.match(page.get('#favorites-list').innerHTML, /VM Karting kahdelle/);
});

test('finder saving still works if the shared-store script fails to load', async () => {
  const page = boot({withSharedFavorites: false});
  await page.save('askartelu-astro');
  assert.deepEqual(page.state().savedIds, ['askartelu-astro']);
  assert.equal(page.get('#save-feedback').hidden, false);
  await page.save('askartelu-astro');
  assert.equal(page.get('#save-feedback').hidden, true);
  assert.deepEqual(page.state().savedIds, []);
});

test('compact navigation closes when keyboard focus leaves it without moving focus; desktop navigation remains visible', async () => {
  for (const compactNavigation of [true, false]) {
    const page = boot({withNavigation: true, compactNavigation});
    const menu = page.get('#home-menu');
    const nav = page.get('#home-navigation');
    const discovery = nav.querySelector('.nav-discover');
    if (compactNavigation) await menu.emit('click');
    discovery.open = true;

    const inside = nav.querySelector('a');
    inside.focus();
    await nav.emit('focusout', {relatedTarget: inside});
    assert.equal(nav.hidden, false, 'Moving between navigation links must not close the menu');
    assert.equal(discovery.open, true);

    const outside = page.form.elements.recipient;
    outside.focus();
    await nav.emit('focusout', {relatedTarget: outside});
    assert.equal(nav.hidden, compactNavigation, 'Leaving the compact menu must close it; desktop links must stay visible');
    assert.equal(discovery.open, false);
    assert.equal(page.document.activeElement, outside, 'The next keyboard target must retain focus');
    assert.equal(menu.getAttribute('aria-expanded'), 'false');
  }
});

test('new visits and campaign tags start with a maximum; old filter URLs keep price bands', () => {
  for (const query of ['', '?utm_source=newsletter', '?unrelated=example', '?budjettimalli=max&budjetti=75&saaja=teini']) {
    const page = boot({query});
    assert.equal(page.state().selection.budgetMode, 'max', query);
    assert.equal(page.form.elements.budgetMode.value, 'max');
    assert.equal(page.get('#gift-budget-label').textContent, 'Enintään');
    assert.equal(page.form.elements.budget.options.find(option => option.value === '300').textContent, '300 €');
  }
  for (const query of ['?budjetti=75', '?saaja=teini', '?aihe=pelaaminen', '?tyyppi=esine', '?tanaan=1', '?ideat=kirjat-4', '?vaihto=2', '?maara=6']) {
    const page = boot({query});
    assert.equal(page.state().selection.budgetMode, 'band', query);
    assert.equal(page.form.elements.budgetMode.value, 'band');
    assert.equal(page.get('#gift-budget-label').textContent, 'Hintaluokka');
    assert.equal(page.form.elements.budget.options.find(option => option.value === '300').textContent, 'Yli 150 €');
  }
});

test('maximum-budget sharing, reload and history preserve filters and the ordered results', async () => {
  const page = boot({query: '?budjettimalli=max&saaja=teini&aihe=pelaaminen&budjetti=75#tulokset'});
  await page.get('#shuffle-button').emit('click');
  await page.get('#more-button').emit('click');
  const maximum = page.state();
  await page.get('#copy-button').emit('click');
  await new Promise(resolve => setImmediate(resolve));
  const shareUrl = new URL(page.copied.at(-1).split('\n').at(-1));
  assert.equal(shareUrl.searchParams.get('budjettimalli'), 'max');
  assert.equal(shareUrl.searchParams.get('budjetti'), '75');
  assert.match(page.copied.at(-1), /Enintään 75 €/);
  const reloaded = boot({query: shareUrl.search + shareUrl.hash});
  assert.deepEqual(reloaded.state(), maximum);
  assert.ok(maximum.lastSelection.every(id => page.idea(id).budgetCeiling <= 75));

  page.form.elements.budgetMode.value = 'band';
  await page.form.emit('change');
  const bandUrl = page.url;
  const band = page.state();
  assert.equal(new URL(bandUrl).searchParams.has('budjettimalli'), false);
  assert.equal(band.selection.budgetMode, 'band');
  assert.ok(band.lastSelection.every(id => page.idea(id).tier === 2));
  const writes = page.historyCalls.length;
  await page.navigate(shareUrl.href);
  assert.deepEqual(page.state(), maximum);
  assert.equal(page.form.elements.budgetMode.value, 'max');
  await page.navigate(bandUrl);
  assert.deepEqual(page.state(), band);
  assert.equal(page.form.elements.budgetMode.value, 'band');
  assert.equal(page.historyCalls.length, writes, 'History traversal must not create new history entries');
});

test('the general shelf follows submitted and shared searches, including the default budget', async () => {
  const page = boot({query: '?utm_source=test'});
  const shelfTitle = page.get('#home-shelf-title');
  const original = page.state();
  await page.form.emit('submit');
  assert.equal(shelfTitle.textContent, 'Selaa myös muita ideoita');
  assert.equal(page.get('#home-shelf-note').hidden, false);
  assert.deepEqual(page.state(), original);
  await page.navigate('https://lahjaideaamo.fi/');
  assert.equal(shelfTitle.textContent, 'Lahjahylly');
  assert.equal(page.get('#home-shelf-note').hidden, true);
  await page.navigate('https://lahjaideaamo.fi/?budjetti=20&budjettimalli=max#tulokset');
  assert.equal(page.get('#home-shelf-note').hidden, false);
  assert.equal(page.get('#results-kicker').textContent, 'Kenelle tahansa · Enintään 20 €');
});

test('the 50-euro maximum includes exactly 50 while its old URL retains strictly-under-50 results', () => {
  for (const mode of ['band', 'max']) {
    const page = boot({query: '?aihe=yllata&budjetti=50' + (mode === 'max' ? '&budjettimalli=max' : '')});
    const candidates = page.finder().matchingIds.map(id => page.idea(id));
    assert.ok(candidates.every(idea => mode === 'max' ? idea.budgetCeiling <= 50 : idea.maxPrice < 50));
    assert.equal(page.get('#results-kicker').textContent, mode === 'max' ? 'Kenelle tahansa · Enintään 50 €' : 'Kenelle tahansa · Alle 50 €');
  }
});

test('accepting a recovery suggestion never widens the maximum or changes the recipient', async () => {
  const query = '?budjettimalli=max&saaja=teini&aihe=pelaaminen&budjetti=15&tyyppi=esine&tanaan=1#tulokset';
  const initial = boot({query});
  assert.equal(initial.state().lastSelection.length, 0);
  const count = initial.get('#recovery-actions').buttons.length;
  assert.ok(count > 0);
  for (let index = 0; index < count; index++) {
    const page = boot({query});
    const action = page.get('#recovery-actions').buttons[index];
    await page.get('#recovery-actions').emit('click', {target: action});
    assert.ok(page.state().lastSelection.length > 0);
    assert.equal(page.state().selection.budgetMode, 'max');
    assert.equal(page.state().selection.budget, 15);
    assert.equal(page.state().selection.recipient, 'teini');
    assert.equal(new URL(page.url).searchParams.get('budjettimalli'), 'max');
    assert.ok(page.state().lastSelection.every(id => page.idea(id).budgetCeiling <= 15));
  }
});

test('Back and Forward restore filters, results, expanded count and navigation state', async () => {
  const original = '?aihe=kahvi&budjetti=35&saaja=kumppani&tyyppi=esine&vaihto=1&maara=6#tulokset';
  const page = boot({query: original});
  const before = page.state();
  await page.navigate('#gift-recipient', 'hashchange');
  Object.assign(page.form.elements.interest, {value: 'retkeily'});
  page.form.elements.budget.value = '75';
  page.form.elements.recipient.value = 'teini';
  page.form.elements.type.value = 'elamys';
  page.form.elements.today.checked = true;
  await page.form.emit('change');
  const forwardUrl = page.url;
  const forward = page.state();
  const historyWrites = page.historyCalls.length;
  await page.navigate(original);
  assert.deepEqual(page.state(), before);
  assert.equal(page.form.elements.interest.value, 'kahvi');
  assert.equal(page.form.elements.today.checked, false);
  assert.equal(page.filterButtons.find(button => button.value === 'kahvi').getAttribute('aria-pressed'), 'true');
  assert.equal(page.historyCalls.length, historyWrites, 'History traversal must not create or replace entries');
  await page.navigate(forwardUrl);
  assert.deepEqual(page.state(), forward);
  assert.equal(page.form.elements.recipient.value, 'teini');
});

test('rendered general results keep four different merchants while shuffling and Show more retains every match', async () => {
  const page = boot({query: '?aihe=yllata&budjetti=35'});
  const expected = page.finder().matchingIds;
  for (let count = 0; count < 6; count++) {
    assert.equal(page.state().lastSelection.length, 4);
    assert.equal(page.finder().merchants.filter(Boolean).length, 4);
    assert.equal(new Set(page.finder().merchants).size, 4);
    assert.ok(page.state().lastSelection.every(id => expected.includes(id)));
    await page.get('#shuffle-button').emit('click');
  }
  let clicks = 0;
  while (!page.get('#more-button').hidden && clicks++ < expected.length) await page.get('#more-button').emit('click');
  assert.equal(page.get('#more-button').hidden, true);
  assert.deepEqual([...page.state().lastSelection].sort(), [...expected].sort());
  assert.equal(new Set(page.state().lastSelection).size, expected.length);
});

test('themed results keep three shops, cycle distinct surprise gifts, and expose every strict match', async () => {
  const page = boot({query: '?aihe=retkeily&budjetti=35'});
  const expected = page.finder().matchingIds;
  const choices = page.finder().surpriseIds;
  const main = page.state().lastSelection.slice(0, 3);
  assert.ok(choices.length > 1);
  assert.equal(new Set(page.finder().merchants.slice(0, 3)).size, 3);
  const seen = new Set();
  for (let count = 0; count < choices.length; count++) {
    const current = page.state().lastSelection;
    assert.deepEqual(current.slice(0, 3), main);
    assert.ok(choices.includes(current[3]));
    assert.equal(new Set(page.finder().merchants).size, 4);
    assert.ok(!seen.has(current[3]), 'Shuffle must advance before repeating a surprise');
    seen.add(current[3]);
    await page.get('#shuffle-button').emit('click');
  }
  assert.equal(seen.size, choices.length);
  assert.equal(page.state().lastSelection[3], choices[0]);
  let clicks = 0;
  while (!page.get('#more-button').hidden && clicks++ < expected.length) await page.get('#more-button').emit('click');
  assert.equal(page.get('#more-button').hidden, true);
  const expanded = page.state().lastSelection;
  assert.ok(expected.every(id => expanded.includes(id)));
  assert.equal(expanded.length, expected.length + 1);
  assert.equal(new Set(expanded).size, expanded.length);
});

test('Back to the initial unparameterized page restores the original price-ordered selection', async () => {
  const page = boot();
  const initial = page.state();
  await page.navigate('#gift-recipient', 'hashchange');
  page.form.elements.interest.value = 'ruoka';
  await page.form.emit('change');
  await page.navigate('/');
  assert.deepEqual(page.state(), initial);
});

test('the first three physical gifts never put two fishing backpacks side by side', () => {
  for (const budgetMode of ['max', 'band']) for (const budget of [50, 75]) {
    const page = boot({query: '?aihe=kalastus&tyyppi=esine&budjettimalli=' + budgetMode + '&budjetti=' + budget});
    const ids = page.state().lastSelection.slice(0, 3);
    assert.equal(ids.length, 3);
    assert.ok(ids.filter(id => id === 'kalastus-5' || id === 'kalastus-rantavirveli').length <= 1);
    if (budgetMode === 'max') {
      assert.equal(page.idea(ids[0]).budgetCeiling, budget === 50 ? 39.99 : 74.90);
    }
  }
});

test('maximum-budget results start at the highest eligible prices in the selected theme', async () => {
  for (const budget of [35, 50, 75, 100, 150, 300]) {
    const page = boot({query: '?budjettimalli=max&aihe=askartelu&saaja=ystava&tyyppi=esine&budjetti=' + budget});
    assert.equal(page.state().selection.budget, budget);
    const matching = new Set(page.finder().matchingIds);
    const price = id => page.idea(id).budgetCeiling;
    const expected = [...matching].map(price).sort((a, b) => b - a);
    assert.ok(expected.length >= 3 && expected[0] <= budget);
    const visibleMain = () => page.state().lastSelection.filter(id => matching.has(id)).map(price);
    assert.deepEqual(visibleMain(), expected.slice(0, 3));
    await page.get('#more-button').emit('click');
    assert.deepEqual(visibleMain(), expected.slice(0, visibleMain().length));
  }
});

test('the unfiltered opening shows a product, an experience and a handmade gift, then shuffles to other gifts', async () => {
  const page = boot();
  const expected = page.finder().matchingIds;
  const first = page.state().lastSelection;
  assert.deepEqual(first, ['musiikki-4', 'elamykset-5', 'vaatteet-lisa-3', 'kahvi-lisa-0']);
  assert.deepEqual(first.slice(0, 3).map(id => page.idea(id).types[0]), ['esine', 'elamys', 'itse']);
  assert.equal(new Set(page.finder().merchants).size, first.length);
  assert.ok(first.every(id => page.idea(id).budgetCeiling <= 35));
  const seen = new Set();
  for (let click = 0; click < 3; click++) {
    const ids = page.state().lastSelection.slice(0, 3);
    assert.ok(ids.every(id => expected.includes(id)));
    const key = [...ids].sort().join('|');
    assert.ok(!seen.has(key), 'Shuffle must change the main gifts');
    seen.add(key);
    await page.get('#shuffle-button').emit('click');
  }
});

test('a missing optional quality file leaves filtering and saved gifts usable', async () => {
  const page = boot({withQuality: false, query: '?aihe=koti&budjetti=35&ideat=koti-2#suosikit'});
  assert.ok(page.state().lastSelection.length >= 3);
  assert.deepEqual(page.state().sharedIds, ['koti-2']);
  await page.save('koti-2');
  assert.deepEqual(page.state().savedIds, ['koti-2']);
});

test('history traversal replaces the shared list while keeping personal favorites', async () => {
  const store = new Map([[storageKey, '["ruoka-atlas"]']]);
  const page = boot({store, query: '?ideat=vaatteet-usva#suosikit'});
  await page.navigate('?ideat=kirjat-4,kirjat-4,unknown#suosikit');
  assert.deepEqual(page.state().sharedIds, ['kirjat-4']);
  assert.deepEqual(page.state().savedIds, ['ruoka-atlas']);
  assert.match(page.get('#favorites-list').innerHTML, /Lukuvalo kirjan kummallekin sivulle/);
  await page.navigate('/#suosikit');
  assert.deepEqual(page.state().sharedIds, []);
  assert.match(page.get('#favorites-list').innerHTML, /Marcato/);
});

test('two tabs preserve independent saves and synchronize additions, removals and clear', async () => {
  const store = new Map();
  const first = boot({store});
  const second = boot({store});
  const [one, two, three] = first.state().lastSelection;
  await first.save(one);
  await second.save(two);
  assert.deepEqual(JSON.parse(store.get(storageKey)), [one, two]);
  await first.storageEvent();
  assert.deepEqual(first.state().savedIds, [one, two]);
  assert.equal(first.get('#rail-count').textContent, '2');
  assert.equal(first.get('#idea-results').buttons.find(button => button.dataset.idea === two).getAttribute('aria-pressed'), 'true');
  await first.save(one);
  await second.save(three);
  assert.deepEqual(JSON.parse(store.get(storageKey)), [two, three]);
  store.clear();
  await first.storageEvent(null);
  assert.deepEqual(first.state().savedIds, []);
  assert.equal(first.get('#rail-count').textContent, '0');
});

test('failed writes retain pending in-memory changes and a later save persists all of them', async () => {
  const storage = {writeFails: true};
  const page = boot({storage});
  await page.save('ruoka-atlas');
  await page.save('vaatteet-usva');
  assert.deepEqual(page.state().savedIds, ['ruoka-atlas', 'vaatteet-usva']);
  assert.equal(page.state().canStore, false);
  storage.writeFails = false;
  await page.save('kirjat-4');
  assert.deepEqual(JSON.parse(page.store.get(storageKey)), ['ruoka-atlas', 'vaatteet-usva', 'kirjat-4']);
  assert.equal(page.state().canStore, true);
});

test('removing the last favorite focuses a visible heading, including the anchor-link path', async () => {
  for (const useAnchor of [false, true]) {
    const page = boot({store: new Map([[storageKey, '["ruoka-atlas"]']])});
    if (useAnchor) await page.navigate('#suosikit', 'hashchange');
    const button = page.get('#favorites-list').buttons[0];
    await page.get('#favorites-list').emit('click', {target: button});
    assert.equal(page.get('.finder-options').open, false);
    assert.equal(page.get('#suosikit').hidden, !useAnchor);
    assert.equal(page.document.activeElement, page.get(useAnchor ? '#favorites-title' : '#results-title'));
  }
});

test('favorites anchor keeps finder parameters and focuses the heading, including an empty list', async () => {
  const query = '?saaja=teini&budjetti=20&budjettimalli=max';
  const page = boot({query: query + '#tulokset'});
  assert.equal(page.get('#suosikit').hidden, true);
  await page.navigate('#suosikit', 'hashchange');
  assert.equal(page.document.activeElement, page.get('#favorites-title'));
  assert.equal(page.get('#suosikit').hidden, false);
  assert.equal(page.url, 'https://lahjaideaamo.fi/' + query + '#suosikit');
  await page.navigate('#tulokset');
  assert.equal(page.get('#suosikit').hidden, true);
  await page.save('ruoka-atlas');
  await page.navigate('#suosikit', 'hashchange');
  assert.equal(page.get('#suosikit').hidden, false);
  await page.navigate('#tulokset');
  assert.equal(page.get('#suosikit').hidden, false);
  assert.deepEqual(page.state().savedIds, ['ruoka-atlas']);
});

test('gift calculator divides cents exactly, clears stale shares and validates individual amounts', () => {
  const nodes = new Map();
  const get = id => {
    if (!nodes.has(id)) nodes.set(id, {
      id, value: '', checked: false, addEventListener(type, fn) { this[type] = fn; },
      setAttribute() {}, removeAttribute() {}, scrollIntoView() {}, focus() { focused = id; }
    });
    return nodes.get(id);
  };
  let focused;
  const form = get('#split-form');
  const separate = get('#separate-share');
  const fixed = get('#fixed-share');
  form.elements = {total: get('#total-price'), people: get('#group-size'), fixed};
  form.requestSubmit = () => form.submit({preventDefault() {}});
  const actions = [];
  vm.runInNewContext(readFileSync(new URL('../yhteislahjalaskuri/laskuri.js', import.meta.url), 'utf8'),
    {document: {querySelector: get}, URLSearchParams, location:{search:'?summa=99&maksajia=5'},
      window:{LahjaEvents:{track:name => actions.push(name)}}});
  const result = () => get('#split-output').textContent.replace(/\s/g, ' ');
  const submit = () => form.submit({preventDefault() {}});
  assert.equal(result(), '19,80 € henkilöltä. Yhteensä 99,00 €.');
  assert.deepEqual(actions, []);
  assert.ok(fixed.disabled && get('#fixed-fields').hidden);
  form.elements.total.value = '100';
  form.elements.people.value = '3';
  submit();
  assert.deepEqual(actions, ['split_result']);
  assert.equal(result(), '2 × 33,33 € ja 1 × 33,34 €. Yhteensä 100,00 €.');
  separate.checked = true;
  separate.change();
  assert.equal(result(), '');
  assert.ok(!fixed.disabled && !get('#fixed-fields').hidden);
  form.elements.total.value = '120';
  form.elements.people.value = '4';
  fixed.value = '15,00';
  submit();
  assert.equal(result(), 'Sovittu osuus 15,00 €. Loput 3 × 35,00 €. Yhteensä 120,00 €.');
  fixed.value = '15.01';
  submit();
  assert.equal(result(), 'Sovittu osuus 15,01 €. Loput 1 × 34,99 € ja 2 × 35,00 €. Yhteensä 120,00 €.');
  for (const invalid of ['', '0', '-1', '4.001', '119,99', '120', '201']) {
    fixed.value = invalid;
    focused = '';
    submit();
    assert.equal(focused, '#fixed-share');
    assert.equal(result(), '');
    assert.equal(get('#split-error').hidden, false);
  }
  separate.checked = false;
  separate.change();
  submit();
  assert.equal(result(), '30,00 € henkilöltä. Yhteensä 120,00 €.');
  assert.equal(get('#split-error').hidden, true);
});

test('a missing optional trade catalog leaves the teenage finder usable', () => {
  const page = boot({withOffers: false, query: '?saaja=teini&budjetti=35'});
  assert.equal(page.get('#gift-form').hidden, false);
  assert.equal(page.get('#tulokset').hidden, false);
  assert.equal(page.state().selection.recipient, 'teini');
  assert.ok(page.state().lastSelection.length >= 3);
});

test('invalid URL values fall back safely and zero results offer a recovery action', () => {
  const page = boot({query: '?aihe=constructor&budjetti=Infinity&saaja=__proto__&tyyppi=__proto__&tanaan=true&vaihto=-1&maara=NaN'});
  assert.deepEqual(page.state().selection, {interest: 'yllata', budget: 35, budgetMode: 'band', recipient: '', type: '', today: false});
  const empty = boot({query: '?aihe=yllata&budjetti=35&tyyppi=aineeton&tanaan=1&saaja=lapsi'});
  assert.equal(empty.state().lastSelection.length, 0);
  assert.equal(empty.get('#result-empty').hidden, false);
  assert.equal(empty.get('#copy-button').hidden, true);
  assert.equal(empty.get('#more-button').hidden, true);
  assert.match(empty.get('#recovery-actions').innerHTML, /data-option=/);
});

test('favorite sharing and denied-clipboard fallback preserve the exact selected IDs', async () => {
  const page = boot({clipboardFails: true, storage: {readFails: true, writeFails: true}});
  await page.save('ruoka-atlas');
  await page.save('kirjat-4');
  await page.get('#copy-favorites').emit('click');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(page.get('#favorites-fallback').hidden, false);
  const sharedUrl = new URL(page.get('#favorites-link').value);
  const recipient = boot({query: sharedUrl.search + sharedUrl.hash});
  assert.deepEqual(recipient.state().sharedIds, ['ruoka-atlas', 'kirjat-4']);
});

test('retired favorites and shared gifts keep their IDs with a catalogue status and no shopping action', () => {
  const retiredId = 'kahvi-siirapit';
  const activeId = 'kirjat-4';
  const ids = [retiredId, activeId];
  const catalogueStatus = 'Ei enää lahjavalitsimen valikoimassa';
  const walk = node => [node, ...(node.children || []).flatMap(walk)];
  const text = node => walk(node).filter(child => child.type === 'text').map(child => child.data).join('');

  for (const shared of [false, true]) {
    const page = boot(shared
      ? {query: '?ideat=' + ids.join(',') + '#suosikit'}
      : {query: '#suosikit', store: new Map([[storageKey, JSON.stringify(ids)]])});
    assert.deepEqual(page.state()[shared ? 'sharedIds' : 'savedIds'], ids);
    const cards = walk(parseDocument(page.get('#favorites-list').innerHTML)).filter(node => node.name === 'li');
    const cardFor = id => cards.find(card => walk(card).some(node => node.name === 'button' && node.attribs?.['data-idea'] === id));
    const retired = cardFor(retiredId);
    const active = cardFor(activeId);
    assert.ok(retired && active, 'Both stable gift identities remain present');
    assert.ok(text(retired).includes(catalogueStatus));
    assert.ok(!text(retired).includes(page.idea(retiredId).note), 'Internal notes stay hidden');
    assert.ok(!text(retired).includes(page.idea(retiredId).unavailableSince), 'Historical dates stay hidden');
    assert.equal(walk(retired).some(node => node.name === 'a'), false, 'A retired gift has no CTA or linked image');
    assert.ok(!text(active).includes(catalogueStatus));
    assert.ok(walk(active).some(node => node.name === 'a'), 'The active gift keeps its shopping action');
  }
});

test('untracked shop actions disappear while saved ideas and their images remain usable', () => {
  const ids = ['ruoka-atlas', 'puutarha-kasvatussetti', 'korut-sydan', 'pelaaminen-premium-1',
    'liikunta-boulderointi', 'liikunta-pyora', 'vaatteet-usva', 'lemmikit-muotokuva',
    'kalastus-rantavirveli', 'kalastus-ahven', 'kalastus-junior', 'kalastus-jigi',
    'kalastus-hyrrakela', 'kalastus-perhokurssi', 'kalastus-onkisetti'];
  const page = boot({store: new Map([[storageKey, JSON.stringify(ids)]]), withAdditions: false});
  assert.deepEqual(page.state().savedIds, ids);
  const html = page.get('#favorites-list').innerHTML;
  assert.equal((html.match(/<img\b/g) || []).length, ids.length);
  assert.equal((html.match(/data-idea=/g) || []).length, ids.length);
  assert.doesNotMatch(html, /<a\b|class="shopping-option"/);
  assert.match(html, /tuote-qa-helsieni/);
  assert.match(html, /tuote-qa-legandgo-3in1/);
});

test('supplies and category links retain original gift estimates and illustrations in results and shared lists', () => {
  const url = 'https://affiliate.example.test/materials?source=finder&item=paper';
  const affiliateAdditions = {
    'retkeily-0': {url, label: 'Tarvikkeet: eväsrasia', sponsored: true, checked: true, matchType: 'supplies', price: 999, image: '/incorrect.jpg', checkedOn: '9.12.2026'},
    'puutarha-kasvatussetti': {url, label: 'Kasvatustarvikkeiden valikoima', sponsored: true, checked: true, matchType: 'category', price: 1, image: '/different-kit.jpg', checkedOn: '9.12.2026'}
  };
  const page = boot({query: '?aihe=retkeily&budjetti=15&tyyppi=itse&ideat=puutarha-kasvatussetti#tulokset', affiliateAdditions});
  const html = page.get('#idea-results').innerHTML;
  assert.ok(page.state().lastSelection.includes('retkeily-0'));
  assert.match(html, /Tarvikkeita lahjaideaan/);
  assert.match(html, /Tarvikkeet: eväsrasia/);
  assert.match(html, /rel="sponsored"/);
  assert.doesNotMatch(html, /999,00|incorrect\.jpg|Tuotehinta tarkistettu 9\.12\.2026/);
  assert.match(page.get('#price-note').textContent, /Hinnat ovat arvioita/);
  assert.doesNotMatch(page.get('#price-note').textContent, /tarkistettu|tarkistettiin|\d{1,2}\.\d{1,2}\.\d{4}/i);
  const saved = page.get('#favorites-list').innerHTML;
  assert.match(saved, /tuote-qa-helsieni/);
  assert.match(saved, /Kasvatustarvikkeiden valikoima/);
  assert.match(saved, /Kuvituskuva/);
  assert.doesNotMatch(saved, /different-kit\.jpg|>1,00 €</);
  assert.deepEqual(page.state().sharedIds, ['puutarha-kasvatussetti']);
});

test('exact product enrichment uses the verified image and price without changing a saved idea', async () => {
  const affiliateAdditions = {
    'vaatteet-usva': {url: 'https://affiliate.example.test/usva', label: 'Usva-laukku: testikauppa', sponsored: true, checked: true, matchType: 'exact', price: 139, checkedOn: '9.12.2026', image: 'https://images.example.test/usva.jpg?size=600&format=jpg'}
  };
  const page = boot({store: new Map([[storageKey, '["vaatteet-usva"]']]), affiliateAdditions, clipboardFails: true});
  const html = page.get('#favorites-list').innerHTML;
  assert.match(html, /Globe Hopen Usva-olkalaukku/);
  assert.match(html, /139,00 €/);
  assert.doesNotMatch(html, /Tuotehinta tarkistettu|9\.12\.2026/);
  assert.match(html, /src="https:\/\/images\.example\.test\/usva\.jpg\?size=600&amp;format=jpg"/);
  assert.match(html, /card-photo--product/);
  assert.match(html, /Tuotekuva/);
  assert.doesNotMatch(html, /usva\.jpg[^" ]*\.webp/);
  await page.get('#copy-favorites').emit('click');
  await new Promise(resolve => setImmediate(resolve));
  const sharedUrl = new URL(page.get('#favorites-link').value);
  const recipient = boot({query: sharedUrl.search + sharedUrl.hash, affiliateAdditions});
  assert.deepEqual(recipient.state().sharedIds, ['vaatteet-usva']);
  assert.match(recipient.get('#favorites-list').innerHTML, /Usva-laukku: testikauppa/);
});

test('internal notes and price-check dates stay out of results, favorites, shared cards and copied gift text', async () => {
  const id = 'vaatteet-usva';
  const note = 'Sisäinen lisähuomio testilahjasta.';
  const checkedOn = '9.12.2026';
  const url = 'https://affiliate.example.test/usva?gift=bag&source=finder';
  const label = 'Usva-laukku: testikauppa';
  const affiliateAdditions = {
    [id]: {url, label, sponsored: true, checked: true, matchType: 'exact', price: 139,
      checkedOn, noteOverride: note, image: 'https://images.example.test/usva.jpg'}
  };
  const walk = node => [node, ...(node.children || []).flatMap(walk)];
  const text = node => walk(node).filter(child => child.type === 'text').map(child => child.data).join('');

  for (const clipboardFails of [false, true]) {
    const page = boot({query: '?aihe=vaatteet&budjetti=150&maara=50#tulokset', affiliateAdditions, clipboardFails});
    const idea = page.idea(id);
    const initialSelection = page.state().lastSelection;
    assert.ok(initialSelection.includes(id));
    assert.ok(idea.note.includes(note));
    assert.ok(idea.note.includes(checkedOn));
    assert.deepEqual(idea.quote, {price: 139, checked: checkedOn});

    const inspectPublicMarkup = html => {
      const document = parseDocument(html);
      const visibleText = text(document);
      for (const retained of [idea.title, idea.text, idea.price]) assert.ok(visibleText.includes(retained), retained);
      assert.ok(!html.includes(note));
      assert.doesNotMatch(html, /Tuotehinta tarkistettu|Palvelun hinta tarkistettu|9\.12\.2026/);
      const cta = walk(document).find(node => node.name === 'a' && node.attribs?.href === url && text(node).includes(label));
      assert.ok(cta, 'The same labelled affiliate destination stays available');
      assert.match(cta.attribs.rel, /\bsponsored\b/);
      assert.equal(cta.attribs['aria-label'], label + ' (mainoslinkki)');
    };

    inspectPublicMarkup(page.get('#idea-results').innerHTML);
    assert.match(page.get('#price-note').textContent, /Budjetti tarkoittaa tuotteen tai lahjan hintaa/);
    assert.doesNotMatch(page.get('#price-note').textContent, /tarkistettu|tarkistettiin|\d{1,2}\.\d{1,2}\.\d{4}/i);
    await page.save(id);
    inspectPublicMarkup(page.get('#favorites-list').innerHTML);
    assert.deepEqual(page.state().savedIds, [id]);

    await page.get('#copy-button').emit('click');
    await new Promise(resolve => setImmediate(resolve));
    const copied = clipboardFails ? page.get('#copy-text').value : page.copied.at(-1);
    for (const retained of [idea.title, idea.text, idea.price]) assert.ok(copied.includes(retained), retained);
    assert.ok(!copied.includes(note));
    assert.doesNotMatch(copied, /Tuotehinta tarkistettu|Palvelun hinta tarkistettu|9\.12\.2026/);
    assert.equal(new URL(copied.split('\n').at(-1)).hash, '#tulokset');

    await page.get('#copy-favorites').emit('click');
    await new Promise(resolve => setImmediate(resolve));
    const sharedUrl = new URL(clipboardFails ? page.get('#favorites-link').value : page.copied.at(-1));
    const recipient = boot({query: sharedUrl.search + sharedUrl.hash, affiliateAdditions});
    assert.deepEqual(recipient.state().sharedIds, [id]);
    inspectPublicMarkup(recipient.get('#favorites-list').innerHTML);
    assert.deepEqual(page.state().lastSelection, initialSelection);
    assert.deepEqual(page.idea(id), idea, 'Presentation and sharing do not change the underlying gift data');
    assert.deepEqual(recipient.idea(id), idea);
  }
});

test('Takeads keeps the approved origin referrer on product-image and CTA links in results, favorites and shared lists', async () => {
  const issuedLink = 'https://tatrck.com/h/0Hu30_ch0fye?model=cpa&s=lemmikit-3&url=https%3A%2F%2Fwww.yoursurprise.fi%2Fjuoma-astiat%2Fkuvamukit%2Fvalkoinen-muki';
  const walk = node => [node, ...(node.children || []).flatMap(walk)];
  const inspectLinks = (html, expectedCount) => {
    const nodes = walk(parseDocument(html));
    const links = nodes.filter(node => node.name === 'a' && node.attribs?.href === issuedLink);
    assert.equal(links.length, expectedCount);
    for (const link of links) {
      assert.equal(link.attribs.referrerpolicy, 'origin');
      assert.match(link.attribs.rel, /\bsponsored\b/);
      assert.doesNotMatch(link.attribs.rel, /\bnoreferrer\b/);
    }
    const photo = nodes.find(node => node.name === 'img' && node.attribs.src === '/tuote-yoursurprise-kuvamuki.webp');
    assert.ok(photo, 'The same verified mug image appears in every view');
    assert.match(photo.attribs.alt, /esimerkki lemmikin ja perheen kuvilla/);
    return {nodes, links};
  };

  const page = boot({query: '?aihe=lemmikit&budjetti=15&tyyppi=esine&maara=50#tulokset'});
  assert.ok(page.state().lastSelection.includes('lemmikit-3'));
  const result = inspectLinks(page.get('#idea-results').innerHTML, 2);
  assert.equal(result.links.filter(link => walk(link).some(node => node.name === 'img')).length, 1);
  await page.save('lemmikit-3');
  await page.save('kirjat-4');
  inspectLinks(page.get('#favorites-list').innerHTML, 1);
  await page.get('#copy-favorites').emit('click');
  await new Promise(resolve => setImmediate(resolve));
  const sharedUrl = new URL(page.copied.at(-1));
  const recipient = boot({query: sharedUrl.search + sharedUrl.hash});
  assert.deepEqual(recipient.state().sharedIds, ['lemmikit-3', 'kirjat-4']);
  const shared = inspectLinks(recipient.get('#favorites-list').innerHTML, 1);
  const unrelated = shared.nodes.filter(node => node.name === 'a' && /^https:\/\//.test(node.attribs.href) && node.attribs.href !== issuedLink);
  assert.ok(unrelated.length, 'The shared list also exercises an existing affiliate network');
  for (const link of unrelated) assert.equal(link.attribs.referrerpolicy, undefined);
});

test('a venue replaces generic service copy without changing the merchant, link or delivery conditions', () => {
  const page = boot({query: '?budjetti=20&budjettimalli=max#tulokset'});
  const results = page.get('#idea-results').innerHTML;
  const bloom = page.idea('puutarha-bloom');
  const label = '<strong>Helsinki tai Espoo</strong> · Elämyslahjat';
  assert.ok(results.includes(label));
  assert.ok(results.indexOf(label) < results.indexOf(bloom.text));
  assert.match(results, /<strong>Hyvinkää<\/strong> · Elämyslahjat/);
  assert.ok(results.includes(bloom.link.url.replaceAll('&', '&amp;')));
  assert.doesNotMatch(results, /delivery-tag/);
  const sameDay = boot({query: '?aihe=elamykset&budjetti=20&budjettimalli=max&tanaan=1&maara=50'});
  const cards = sameDay.get('#idea-results').innerHTML;
  assert.match(cards, /<strong>Hyvinkää<\/strong> · Elämyslahjat<span class="delivery-tag">eLahja sähköpostiin maksun jälkeen<\/span>/);
  assert.match(cards, /<strong>Helsinki<\/strong> · Elämyslahjat<span class="delivery-tag">Tarkista sähköinen toimitus<\/span>/);
});

test('a newly linked service displays its current merchant and price while keeping its note internal', () => {
  const affiliateAdditions = {
    'liikunta-boulderointi': {
      url: 'https://affiliate.example.test/bouldering', label: 'Boulderointi 1–4 hengelle – Testikauppa',
      shop: 'Testikauppa', sponsored: true, checked: true, matchType: 'service',
      priceScope: 'whole-gift', price: 25, checkedOn: '9.12.2026',
      noteOverride: 'Riihimäki, vuokrakengät sisältyvät.'
    }
  };
  const page = boot({query: '?aihe=liikunta&budjetti=35&ideat=liikunta-boulderointi#tulokset', affiliateAdditions});
  const results = page.get('#idea-results').innerHTML;
  const saved = page.get('#favorites-list').innerHTML;
  assert.match(results, /Testikauppa · Palvelu(?=<)/);
  assert.doesNotMatch(results, /KiipeilyAreena/);
  assert.match(saved, /25,00 €/);
  assert.doesNotMatch(results, /Riihimäki, vuokrakengät sisältyvät/);
  assert.doesNotMatch(saved, /Riihimäki, vuokrakengät sisältyvät/);
  assert.match(page.idea('liikunta-boulderointi').note, /Riihimäki, vuokrakengät sisältyvät/);
  assert.doesNotMatch(saved, /Kalasataman|36 €/);
});

test('a rent contribution stays explicitly partial in results and shared gift lists', () => {
  const page = boot({query: '?aihe=lautapelit&budjetti=150&maara=50&ideat=lautapelit-lisa-7#tulokset'});
  assert.ok(page.state().lastSelection.includes('lautapelit-lisa-7'));
  assert.match(page.get('#idea-results').innerHTML, /Elämyslahjat · Osuus lahjasta/);
  for (const selector of ['#idea-results', '#favorites-list']) {
    const html = page.get(selector).innerHTML;
    assert.match(html, /Osuus mökkivuokrasta 100,00 € \+ ruoat ja mahdollinen vuokran loppuosuus/);
    assert.match(html, /Laita satanen porukan yhteiseen mökkivuokraan Koivuniemen tilalla/);
    assert.match(html, /Osuus lahjasta: 100 € mökkivuokraan – Elämyslahjat/);
    assert.doesNotMatch(html, /lahjakortti käy osamaksuksi mökkivuokraan|Budjettiluokka on arvio itse koottavalle lahjalle/);
  }
  assert.match(page.idea('lautapelit-lisa-7').note, /lahjakortti käy osamaksuksi mökkivuokraan/);
});

test('a whole service renders its from-price and safely labelled photo in results and shared lists, then labels any fallback as illustration', async () => {
  const photo = 'https://images.example.test/bouldering.jpg';
  const imageAlt = 'Kiipeilijät "seinällä" & <kiipeilyhallissa>';
  const imageCaption = 'Kuva retkeltä: <GetYourGuide> & ystävät';
  const affiliateAdditions = {
    'liikunta-boulderointi': {
      url: 'https://affiliate.example.test/bouldering', label: 'Boulderointi – Testikauppa',
      sponsored: true, checked: true, matchType: 'service', priceScope: 'whole-gift',
      price: 25, priceFrom: true, checkedOn: '9.12.2026', image: photo, imageAlt, imageCaption
    }
  };
  const page = boot({query: '?aihe=liikunta&budjetti=35&maara=50&ideat=liikunta-boulderointi#tulokset', affiliateAdditions});
  const walk = node => [node, ...(node.children || []).flatMap(walk)];
  for (const selector of ['#idea-results', '#favorites-list']) {
    const html = page.get(selector).innerHTML;
    const nodes = walk(parseDocument(html));
    const img = nodes.find(node => node.name === 'img' && node.attribs.src === photo);
    assert.ok(img, selector);
    assert.equal(img.attribs.alt, imageAlt);
    assert.doesNotMatch(img.attribs.class, /card-photo--product/);
    const media = img.parent.name === 'a' ? img.parent.parent : img.parent;
    const caption = media.children.find(node => node.attribs?.class === 'photo-caption');
    assert.equal(caption.children.map(node => node.data || '').join(''), imageCaption);
    assert.equal(caption.children.length, 1, 'A supplied caption is text, never HTML');
    assert.match(html, /alkaen 25,00 €/);

    const liveCaption = {textContent: imageCaption};
    const liveImage = {alt: imageAlt, dataset: {fallbackSrc: img.attribs['data-fallback-src']},
      matches: name => name === 'img.card-photo',
      closest: () => ({querySelector: () => liveCaption}),
      removeAttribute() {}, classList: {remove() {}}};
    await page.get(selector).emit('error', {target: liveImage});
    assert.equal(liveImage.src, img.attribs['data-fallback-src']);
    assert.equal(liveImage.alt, '');
    assert.equal(liveCaption.textContent, 'Kuvituskuva');
  }
  const noPhoto = boot({query: '?ideat=liikunta-boulderointi#suosikit', affiliateAdditions: {
    'liikunta-boulderointi': {...affiliateAdditions['liikunta-boulderointi'], image: undefined}
  }}).get('#favorites-list').innerHTML;
  assert.match(noPhoto, /Kuvituskuva/);
  assert.doesNotMatch(noPhoto, /Kuva retkeltä|Kuva palvelusta/);
});

test('merchant image errors use a labelled local illustration once before hiding media in results and favorites', async () => {
  const merchantImage = 'https://images.example.test/usva-fallback.jpg';
  const affiliateAdditions = {
    'vaatteet-usva': {
      url: 'https://affiliate.example.test/usva', label: 'Usva-laukku: testikauppa',
      sponsored: true, checked: true, matchType: 'exact', price: 139,
      checkedOn: '9.12.2026', image: merchantImage
    }
  };
  const page = boot({
    query: '?aihe=vaatteet&budjetti=150&maara=100#tulokset',
    store: new Map([[storageKey, '["vaatteet-usva"]']]), affiliateAdditions
  });

  for (const [selector, wrapperSelector, textClass] of [
    ['#idea-results', '.result-card', 'result-card--text'],
    ['#favorites-list', 'li', 'saved-without-photo']
  ]) {
    const container = page.get(selector);
    const markup = [...container.innerHTML.matchAll(/<img\b[^>]*>/g)]
      .map(([tag]) => tag).find(tag => tag.includes('src="' + merchantImage + '"'));
    assert.ok(markup, selector + ' renders the merchant image');
    const fallback = markup.match(/\bdata-fallback-src="([^"]+)"/)?.[1];
    assert.equal(fallback, '/kortti-huivi.webp', selector + ' renders a local illustration fallback');

    const imageClasses = new Set(markup.match(/\bclass="([^"]+)"/)[1].split(/\s+/));
    assert.ok(imageClasses.has('card-photo--product'));
    const attributes = new Map([['srcset', merchantImage + ' 1x'], ['sizes', '66px']]);
    const wrapperClasses = new Set();
    const wrapper = {classList: {add: name => wrapperClasses.add(name)}};
    const caption = {textContent: 'Tuotekuva'};
    const media = {
      hidden: false,
      querySelector: name => name === '.photo-caption' ? caption : null,
      closest: name => name === wrapperSelector ? wrapper : null
    };
    const sourceAssignments = [];
    let source = merchantImage;
    const img = {
      alt: 'Verified merchant product photo',
      dataset: {fallbackSrc: fallback},
      matches: name => name === 'img.card-photo' && imageClasses.has('card-photo'),
      closest: name => name === '.card-media' ? media : null,
      removeAttribute: name => attributes.delete(name),
      classList: {remove: name => imageClasses.delete(name)},
      get src() { return source; },
      set src(value) { source = value; sourceAssignments.push(value); }
    };

    await container.emit('error', {target: img});
    assert.equal(img.src, fallback);
    assert.equal(img.alt, '', 'An illustration must not retain the failed product photo description');
    assert.equal(Object.hasOwn(img.dataset, 'fallbackSrc'), false);
    assert.equal(attributes.has('srcset'), false);
    assert.equal(attributes.has('sizes'), false);
    assert.equal(imageClasses.has('card-photo--product'), false);
    assert.equal(imageClasses.has('card-photo'), true);
    assert.equal(caption.textContent, 'Kuvituskuva');
    assert.equal(media.hidden, false);
    assert.equal(wrapperClasses.size, 0);

    await container.emit('error', {target: img});
    assert.equal(media.hidden, true);
    assert.deepEqual([...wrapperClasses], [textClass]);
    assert.deepEqual(sourceAssignments, [fallback], 'A failed local illustration must not trigger another image request');
  }
});

test('collapse restores the original results and clears the shared expansion', async () => {
  const page = boot({query:'?aihe=askartelu&saaja=lapsi&budjetti=35&budjettimalli=max#tulokset'});
  const original = page.state();
  await page.get('#more-button').emit('click');
  assert.ok(page.state().lastSelection.length > original.lastSelection.length);
  await page.get('#collapse-results').emit('click');
  assert.deepEqual(page.state(), original);
  assert.equal(new URL(page.url).searchParams.has('maara'), false);
});

test('filter reset retains both budget modes and clears hidden restrictions', async () => {
  for (const mode of ['band', 'max']) {
    const page = boot({query:'?aihe=kahvi&saaja=ystava&tyyppi=kortti&tanaan=1&budjetti=75&budjettimalli=' + mode});
    await page.get('#clear-filters').emit('click');
    assert.deepEqual(page.state().selection, {recipient:'', interest:'yllata', budget:75, budgetMode:mode, today:false, type:''});
    assert.equal(page.get('#clear-filters').hidden, true);
  }
});

test('capped music picks preserve three distinct 100 euro ideas instead of a 5 euro filler', () => {
  const page = boot({query:'?aihe=musiikki&budjetti=100&budjettimalli=max&tanaan=1'});
  const top = page.state().lastSelection.slice(0, 3).map(id => page.idea(id));
  assert.deepEqual(top.map(item => item.budgetCeiling), [100, 100, 100]);
  assert.equal(new Set(top.map(item => item.link.shop)).size, 3);
  assert.equal(new Set(top.map(item => item.image)).size, 3);
  for (const {link} of top) {
    if (link.shop === 'Thomann' || link.shop === 'Spreadshirt') {
      assert.equal(link.sponsored, false);
      assert.equal(link.url, link.shop === 'Thomann' ? 'https://www.thomann.fi/basket_coupon.html' : 'https://www.spreadshirt.fi/suunnittele/lahjat/lahjakortteja');
    } else assert.equal(link.sponsored, true);
  }
});

test('gift type counts include cards unlocked by the filter and disable empty choices', async () => {
  for (const suffix of ['', '&tanaan=1']) {
    const query = '?aihe=musiikki&budjetti=100&budjettimalli=max' + suffix;
    const page = boot({query});
    const filters = page.get('.finder-options');
    filters.open = true;
    await filters.emit('toggle');
    for (const option of page.form.elements.type.options) {
      const match = boot({query:query + '&tyyppi=' + option.value}).finder().matchingIds.length;
      assert.ok(option.textContent.endsWith('(' + match + ')'));
      assert.equal(option.disabled, !match);
    }
  }
});

test('saved starter kit and workshop drum keep separate products, disclosures and networks', () => {
  const page = boot({query: '?ideat=korut-kivisetti,korut-rumpu#suosikit'});
  const walk = n => [n, ...(n.children || []).flatMap(walk)];
  const links = walk(parseDocument(page.get('#favorites-list').innerHTML)).filter(node => node.name === 'a');
  assert.equal(links.length, 2);
  assert.ok(links.every(link => link.attribs.rel === 'sponsored'));
  const urls = links.map(link => new URL(link.attribs.href));
  const discovery = urls.find(url => url.hostname === 'tatrck.com');
  assert.equal(discovery.searchParams.get('s'), 'valitsin-korut-kivisetti');
  assert.equal(new URL(discovery.searchParams.get('url')).hostname, 'www.shopping4net.fi');
  assert.equal(urls.find(url => url.hostname === 'c.trackmytarget.com').searchParams.get('ref1'), 'korut-rumpu');
});

test('the rock tumbler uses a single Circlewise product action in saved lists', () => {
  const page = boot({query: '?ideat=korut-rumpu#suosikit'});
  const walk = n => [n, ...(n.children || []).flatMap(walk)];
  const links = walk(parseDocument(page.get('#favorites-list').innerHTML)).filter(node => node.name === 'a');
  assert.equal(links.length, 1);
  assert.equal(links[0].attribs.rel, 'sponsored');
  const tracked = new URL(links[0].attribs.href);
  assert.equal(tracked.hostname, 'c.trackmytarget.com');
  assert.equal(tracked.searchParams.get('ref1'), 'korut-rumpu');
  assert.equal(new URL(tracked.searchParams.get('r')).searchParams.get('id'), '117946259');
});

test('storefront redirects keep a separate disclosed action and an exact primary destination in shared lists', () => {
  const walk = n => [n, ...(n.children || []).flatMap(walk)];
  for (const id of ['elamykset-1','elamykset-lisa-6','elamykset-premium-1','liikunta-lisa-7','kalastus-7','vaatteet-hersecret-20']) {
    const page = boot({query: '?ideat=' + id + '#suosikit'});
    const nodes = walk(parseDocument(page.get('#favorites-list').innerHTML));
    const links = nodes.filter(node => node.name === 'a');
    const tracker = links.find(n => n.attribs.rel === 'sponsored');
    const target = new URL(tracker.attribs.href);
    assert.equal(target.origin, 'https://tatrck.com', id);
    assert.equal(target.searchParams.get('s'), id.startsWith('vaatteet-') ? 'valitsin-hersecret' : id);
    assert.equal(tracker.attribs.referrerpolicy, 'origin');
    assert.match(tracker.children[0].data, /etusivu \(mainoslinkki\)/);
    assert.equal(links.length, 2, id);
    assert.equal(links[0].attribs.href, target.searchParams.get('url'), id);
    assert.equal(links[0].attribs.rel, undefined, id);
  }
});

test('personal invitations have the editor as the main action and no supply ad in saved or shared cards', () => {
  const page = boot({query:'?aihe=vaatteet&tyyppi=aineeton&budjetti=15&ideat=vaatteet-lisa-0#tulokset'});
  const saved = page.get('#favorites-list').innerHTML;
  assert.ok(page.idea('vaatteet-lisa-0').link.url.includes('partioaitta'));
  assert.match(saved, /kutsu=vaatteet-lisa-0#voucher-editor/);
  assert.doesNotMatch(saved, /partioaitta|19,95|sponsored|Mainoslinkki/i);
  assert.equal(page.get('#favorites-disclosure').hidden,true);
  const items = page.get('#idea-results').innerHTML.split('<article').filter(s=>s.includes('data-idea-id="vaatteet-lisa-0"'));
  assert.equal(items.length,1);
  assert.match(items[0],/Muokkaa lahjakorttia/);
  assert.doesNotMatch(items[0],/sponsored|Partioaitta|Tee kortti tälle lahjalle|19,95/);
});
