import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const sandbox = {
  document: {querySelector: () => ({})}, location: {search: ''}, URLSearchParams
};
// Exercise the same catalog and selection function as the browser, before DOM event wiring.
vm.runInNewContext(source.slice(0, source.indexOf('  function selectionUrl()')) +
  'globalThis.finder = {ideaPools, visiblePools, themedIdeas, budgetLabels, recipientLabels, ideasById}; })();', sandbox);
const {ideaPools, visiblePools, themedIdeas, budgetLabels, recipientLabels, ideasById} = sandbox.finder;
const recipients = ['', ...Object.keys(recipientLabels)];
const budgets = Object.keys(budgetLabels).map(Number);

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


test('advanced filters either match or explicitly show same-hobby alternatives', () => {
  for (const interest of ['yllata', ...Object.keys(themedIdeas)]) for (const recipient of recipients) {
    for (const budget of budgets) for (const today of [true, false]) {
      for (const type of ['', 'esine', 'kortti', 'elamys', 'itse', 'syotava', 'aineeton']) {
        const {targeted, other, relaxed} = visiblePools({interest, recipient, budget, today, type});
        const list = interest === 'yllata' ? other : targeted;
        assert.ok(list.length > 0);
        if (themedIdeas[interest]) assert.ok(list.every(item => themedIdeas[interest].includes(item)));
        if (!relaxed) assert.ok(list.every(item => (!today || item.mode) && (!type || item.types.includes(type))));
        if (budget === 50) assert.ok(list.every(item => item.maxPrice < 50));
      }
    }
  }
});
