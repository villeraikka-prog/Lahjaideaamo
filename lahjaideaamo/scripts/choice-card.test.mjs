import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseDocument } from 'htmlparser2';
import { getElementsByTagName } from 'domutils';
import finderTitles from '../app.js';
import { guideFavoriteIdeas } from './guide-favorites.mjs';
import { suggestions, problemIndex } from '../valitse-yksi-kolmesta/ideat.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const page = parseDocument(read('valitse-yksi-kolmesta/index.html'));
const selects = getElementsByTagName('select', page.children);
const values = id => getElementsByTagName('option', selects.find(el => el.attribs.id === id).children)
  .map(el => el.attribs.value);
const recipients = values('saaja');
const budgets = values('summa');
const limit = Number(getElementsByTagName('textarea', page.children)[0].attribs.maxlength);

test('every recipient and budget yields three distinct promises within the card limit', () => {
  assert.equal(recipients.length, 10);
  assert.deepEqual(budgets, ['15', '30', '50']);
  for (const recipient of recipients) {
    for (const amount of budgets) {
      const ideas = suggestions(recipient, amount);
      assert.equal(ideas.length, 3);
      assert.equal(problemIndex(ideas), -1);
      assert.ok(ideas.every(text => text.length <= limit && !text.includes('SUMMA')));
      assert.ok(ideas.some(text => text.includes(amount + ' €')));
    }
  }
  assert.deepEqual(suggestions('constructor', '9999'), suggestions('15', '30'));
  assert.equal(problemIndex(['Kotona', '  ', 'Peli']), 1);
  assert.equal(problemIndex(['YÖ kylässä', 'Peli', ' yö  kylässä ']), 2);
});

test('both finder and guide-only favourites can be inserted without clipping', () => {
  assert.ok(Object.keys(finderTitles).length > 400);
  const titles = [...Object.values(finderTitles), ...guideFavoriteIdeas.map(idea => idea.title)];
  assert.ok(titles.every(title => title.trim().length && title.length <= limit));
});

test('the four guides and both stories link to supported presets and every guide preview exists', () => {
  for (const file of ['lahja-teinille/index.html', 'lahja-teinipojalle/index.html', 'lahja-teinitytolle/index.html',
    'joululahja-teinille/index.html', 'content/teini-ei-toivo-mitaan.html', 'content/hauska-rahalahja.html']) {
    const dom = parseDocument(read(file)).children;
    const links = getElementsByTagName('a', dom).filter(el => el.attribs.href?.startsWith('/valitse-yksi-kolmesta/?'));
    assert.ok(links.length, file);
    for (const link of links) {
      const { searchParams } = new URL(link.attribs.href, 'https://lahjaideaamo.fi');
      assert.ok(recipients.includes(searchParams.get('saaja')));
      if (searchParams.has('summa')) assert.ok(budgets.includes(searchParams.get('summa')));
      if (searchParams.has('ilme')) assert.ok(['juhla','retki','taivas'].includes(searchParams.get('ilme')));
    }
    if (!file.includes('index.html')) continue;
    const previews = getElementsByTagName('img', dom).filter(el => el.attribs.src?.startsWith('/valitse-yksi-kolmesta/'));
    assert.equal(previews.length, 1);
    assert.ok(readFileSync(new URL('..' + previews[0].attribs.src, import.meta.url)).toString('ascii', 0, 4) === 'RIFF');
  }
});
