import assert from 'node:assert/strict';
import { test } from 'node:test';
import { publicationPlan } from '../lib/blog-publication-gate.mjs';

test('a new provider publication remains pending and cannot select a public article', () => {
  const editorialIndex = [{ slug: 'retki-kahdelle', title: 'Paikallinen retkiopas' }];
  const delivery = {
    id: 11,
    article: { slug: 'uusi-lahjaopas', title: 'Automaattinen julkaisu', content_html: '<p>Uusi teksti.</p>' }
  };
  const plan = publicationPlan(editorialIndex, [delivery]);

  assert.strictEqual(plan.articles, editorialIndex);
  assert.deepEqual(plan.articles.map(article => article.slug), ['retki-kahdelle']);
  assert.deepEqual(plan.pendingDeliveries, [delivery]);
  assert.strictEqual(plan.pendingDeliveries[0], delivery);
});

test('a matching delivery never replaces local metadata or supplies its content', () => {
  const local = Object.freeze({
    slug: 'retki-kahdelle', title: 'Paikallinen otsikko',
    meta_description: 'Paikallinen kuvaus.', published_at: '2026-12-01T10:00:00Z'
  });
  const editorialIndex = Object.freeze([local]);
  const delivery = Object.freeze({
    id: 10,
    article: Object.freeze({
      slug: 'retki-kahdelle', title: 'Korvaava otsikko',
      meta_description: 'Korvaava kuvaus.', content_html: '<p>Korvaava sisältö.</p>',
      published_at: '2026-12-09T10:00:00Z'
    })
  });

  const plan = publicationPlan(editorialIndex, Object.freeze([delivery]));
  assert.strictEqual(plan.articles, editorialIndex);
  assert.strictEqual(plan.articles[0], local);
  assert.equal(plan.articles[0].title, 'Paikallinen otsikko');
  assert.equal(plan.articles[0].meta_description, 'Paikallinen kuvaus.');
  assert.equal(plan.articles[0].published_at, '2026-12-01T10:00:00Z');
  assert.equal(Object.hasOwn(plan.articles[0], 'content_html'), false);
  assert.deepEqual(plan.pendingDeliveries, []);
});

test('a local article needs no provider delivery to be selected', () => {
  const editorialIndex = [{ slug: 'oma-lahjaidea', title: 'Oma lahjaidea' }];
  const plan = publicationPlan(editorialIndex, []);
  assert.strictEqual(plan.articles, editorialIndex);
  assert.deepEqual(plan.pendingDeliveries, []);
});

test('duplicate local slugs fail instead of making the selected article ambiguous', () => {
  assert.throws(() => publicationPlan([
    { slug: 'retki-kahdelle', title: 'Ensimmäinen' },
    { slug: 'retki-kahdelle', title: 'Toinen' }
  ], []), /Duplicate editorial slug: retki-kahdelle/);
});

test('local slugs must be safe canonical strings before they select content files', () => {
  for (const slug of [undefined, 12, '', '../salainen', 'retki/kahdelle', 'con', 'RETKI', 'la\u0308hiretki']) {
    assert.throws(() => publicationPlan([{ slug }], []), /slug/i);
  }
  assert.throws(() => publicationPlan(null, []), /Editorial index must be an array/);
  assert.throws(() => publicationPlan([], null), /Deliveries must be an array/);
});

test('malformed or noncanonical remote slugs stay pending without changing the local selection', () => {
  const editorialIndex = [{ slug: 'retki', title: 'Paikallinen retki' }];
  const deliveries = [null, { id: 20 }, { article: { slug: '../retki' } }, { article: { slug: 'RETKI' } }];
  const plan = publicationPlan(editorialIndex, deliveries);
  assert.strictEqual(plan.articles, editorialIndex);
  assert.deepEqual(plan.pendingDeliveries, deliveries);
});
