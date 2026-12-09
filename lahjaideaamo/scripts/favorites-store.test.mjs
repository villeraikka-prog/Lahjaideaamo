import test from 'node:test';
import assert from 'node:assert/strict';
import {createFavoritesStore} from '../favorites-store.js';

const key = 'lahjaideaamo.suosikit.v1';
function fixture(initial = '[]') {
  let value = initial;
  let denied = false;
  let writeDenied = false;
  const writes = [];
  const listeners = new Map();
  const storage = {
    getItem() { if (denied) throw new Error('Storage disabled'); return value; },
    setItem(name, next) { if (denied || writeDenied) throw new Error('Storage disabled'); value = next; writes.push([name, next]); }
  };
  const target = {addEventListener(name, callback) { if (!listeners.has(name)) listeners.set(name, []); listeners.get(name).push(callback); }};
  return {
    storage, writes,
    store: () => createFavoritesStore({getStorage: () => storage, eventTarget: target}),
    deny: (next = true) => { denied = next; },
    denyWrites: (next = true) => { writeDenied = next; },
    external: next => { value = JSON.stringify(next); },
    event: (name, args = {}) => { for (const callback of listeners.get(name) || []) callback({key, storageArea: storage, ...args}); },
    value: () => JSON.parse(value)
  };
}

test('legacy list format keeps stable finder, guide and future IDs without duplicates', () => {
  const source = fixture('["askartelu-astro","guide-vm-karting-two","future-gift","askartelu-astro",null,"<script>"]');
  const store = source.store();
  assert.deepEqual(store.get(), {ids: ['askartelu-astro', 'guide-vm-karting-two', 'future-gift'], canStore: true, pending: 0});
  const snapshot = store.get();
  snapshot.ids.length = 0;
  assert.equal(store.get().ids.length, 3, 'Callers cannot mutate store state through a snapshot');
  assert.equal(store.set('" invalid', true).invalid, true);
  assert.equal(source.writes.length, 0);
});

test('two pages merge current storage on each operation instead of overwriting unseen additions', () => {
  const source = fixture();
  const first = source.store();
  const second = source.store();
  first.set('askartelu-astro', true);
  second.set('guide-vm-karting-two', true);
  assert.deepEqual(source.value(), ['askartelu-astro', 'guide-vm-karting-two']);
  first.set('askartelu-astro', false);
  second.set('vaatteet-mangapinssit', true);
  assert.deepEqual(source.value(), ['guide-vm-karting-two', 'vaatteet-mangapinssit']);
});

test('toggle re-reads another page before deciding whether to save or remove', () => {
  const source = fixture();
  const store = source.store();
  source.external(['askartelu-astro']);
  const result = store.toggle('askartelu-astro');
  assert.equal(result.saved, false);
  assert.deepEqual(result.ids, []);
});

test('blocked storage keeps an explicit temporary list and recovers pending changes safely', () => {
  const source = fixture('["askartelu-astro"]');
  const store = source.store();
  source.denyWrites();
  assert.equal(store.set('guide-vm-karting-two', true).canStore, false);
  store.set('askartelu-astro', false);
  assert.deepEqual(store.get().ids, ['guide-vm-karting-two']);
  assert.equal(store.get().pending, 2);
  source.external(['askartelu-astro', 'kirjat-hevoshullu']);
  source.event('storage');
  assert.deepEqual(store.get().ids, ['kirjat-hevoshullu', 'guide-vm-karting-two']);
  assert.equal(store.get().canStore, false, 'A read alone must not claim failed writes persisted');
  source.denyWrites(false);
  store.set('vaatteet-mangapinssit', true);
  assert.deepEqual(source.value(), ['kirjat-hevoshullu', 'guide-vm-karting-two', 'vaatteet-mangapinssit']);
  assert.equal(store.get().canStore, true);
  assert.equal(store.get().pending, 0);
});

test('storage access denied at start remains usable without a persistence claim', () => {
  const source = fixture();
  source.deny();
  const store = source.store();
  assert.equal(store.get().canStore, false);
  assert.deepEqual(store.toggle('guide-vm-karting-two').ids, ['guide-vm-karting-two']);
  assert.equal(store.get().canStore, false);
  assert.deepEqual(store.toggle('guide-vm-karting-two').ids, []);
});

test('cross-tab and BFcache refresh read state and notify without writing over another tab', () => {
  const source = fixture();
  const store = source.store();
  const changes = [];
  store.subscribe(state => changes.push(state));
  source.external(['guide-vm-karting-two']);
  source.event('storage');
  assert.deepEqual(store.get().ids, ['guide-vm-karting-two']);
  source.external(['askartelu-astro']);
  source.event('pageshow', {persisted: true});
  assert.deepEqual(store.get().ids, ['askartelu-astro']);
  assert.deepEqual(changes.map(change => change.reason), ['storage', 'pageshow']);
  assert.equal(source.writes.length, 0);
  source.external([]);
  source.event('storage', {key: null});
  assert.deepEqual(store.get().ids, []);
});

test('unrelated storage events are ignored and malformed legacy storage can be replaced', () => {
  const source = fixture('not-json');
  const store = source.store();
  assert.deepEqual(store.get().ids, []);
  assert.equal(store.get().canStore, true);
  source.external(['askartelu-astro']);
  source.event('storage', {key: 'unrelated'});
  assert.deepEqual(store.get().ids, []);
  source.event('storage', {storageArea: {}});
  assert.deepEqual(store.get().ids, []);
  store.set('guide-vm-karting-two', true);
  assert.deepEqual(source.value(), ['askartelu-astro', 'guide-vm-karting-two']);
});
