import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { webhookHandler } from '../api/blog-webhook.mjs';
import { nextDelivery } from '../lib/blog-deliveries.mjs';
import { prepareArticle } from '../lib/blog-article.mjs';
import { blogPages } from './blog-pages.mjs';

const secret = 'unit-test-only-token';
const env = {
  VERCEL_ENV: 'production',
  BABYLOVEGROWTH_WEBHOOK_SECRET_SHA256: createHash('sha256').update(secret).digest('hex'),
  BLOG_DEPLOY_HOOK: 'https://example.test/build'
};
const publication = {
  id: 10, title: 'Retki & eväät', slug: 'retki-kahdelle', published: true, status: 'published',
  content_html: '<h1>Retki &amp; eväät</h1><p>Katso <a href="https://lahjaideaamo.fi/lahja-kahdelle/">lahjat kahdelle</a>.</p>',
  metaDescription: 'Retkieväät kahdelle.', orgWebsite: 'https://lahjaideaamo.fi/', languageCode: 'fi'
};
const headers = { authorization: 'Bearer ' + secret, 'content-type': 'application/json' };

async function send(handler, options = {}) {
  const response = {
    headers: {},
    setHeader(key, value) { this.headers[key] = value; },
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; return this; }
  };
  await handler({ method: 'POST', body: publication, headers, ...options }, response);
  return response;
}

test('only accepts a published article for Lahjaideaamo with the scoped bearer token', async () => {
  let calls = 0;
  const handler = webhookHandler({ env, store: () => calls++, deploy: () => calls++ });
  assert.equal((await send(handler, { method: 'GET' })).code, 405);
  assert.equal((await send(handler, { headers: { ...headers, authorization: 'Bearer wrong' } })).code, 401);
  assert.equal((await send(handler, { headers: { ...headers, 'content-type': 'text/plain' } })).code, 415);
  assert.equal((await send(handler, { body: { ...publication, orgWebsite: 'https://heromatchup.com/' } })).code, 400);
  assert.equal((await send(handler, { body: { ...publication, published: false } })).code, 400);
  assert.equal((await send(handler, { body: { ...publication, slug: '../retki' } })).code, 400);
  assert.equal((await send(handler, { body: { ...publication, content_html: ' ' } })).code, 400);
  assert.equal(calls, 0);
});

test('a new unreviewed delivery loses the entire promo in the article, listing and metadata', async () => {
  const promo = '<aside><div><span>Lahjaideaamo</span><strong>Löydä lahja, joka sopii runoon</strong>'
    + '<p>Lahjaopas auttaa löytämään lahjan.</p></div><div><a href="https://www.lahjaideaamo.fi/?utm_source=blog"><b>Vieraile</b></a></div></aside>';
  const input = { ...publication, content_html: '<p>Ensin kutsu.</p>' + promo + '<p>Lopuksi kortti.</p>',
    metaDescription: '', excerpt: '<p>Retki eväineen.</p>' + promo };
  let stored;
  const handler = webhookHandler({ env, store: (id, article) => { stored = nextDelivery(id, article); }, deploy: () => {} });
  assert.equal((await send(handler, { body: input })).code, 200);
  const prepared = prepareArticle(stored.article);
  assert.equal(prepared.body, '<p>Ensin kutsu.</p><p>Lopuksi kortti.</p>');
  assert.equal(prepared.description, 'Retki eväineen.');
  for (const { body } of blogPages([prepared]).values()) assert.doesNotMatch(body, /Vieraile|Löydä lahja, joka sopii runoon|Lahjaopas auttaa/i);
});

test('strips flattened production cards and standalone homepage buttons, retaining ordinary links', () => {
  const before = '<p>Ennen.</p>';
  const after = '<p>Jälkeen.</p>';
  const bodyFor = middle => prepareArticle({ ...publication, published_at: '2026-12-03', content_html: before + middle + after }).body;
  for (const card of [
    'LahjaideaamoLöydä saajalle sopiva lahjaideaLahjavalitsin auttaa valinnassa.<a href="/">Vieraile</a>',
    'LahjaideaamoLöydä sopiva lahja merkkipäiväänKun kortti on valmis, etsi lahja.<a href="/">Vieraile</a>',
    '<div>Lahjaideaamo</div><div>Löydä lahja</div><a href="/">Vieraile</a>',
    '<p><a href="/">Vieraile</a></p>', '<a href="/">Vieraile</a>'
  ]) assert.equal(bodyFor(card), before + after);
  for (const editorial of [
    '<p><a href="/">Vieraile</a> lahjavalitsimessa.</p>',
    '<p>Varaa museokäynti. <a href="https://example.test/">Vieraile</a></p>',
    '<p>Lahjaideaamo suosittelee retkeä. <a href="/">Vieraile</a></p>'
  ]) assert.equal(bodyFor(editorial), before + editorial + after);
});

test('a changed delivery updates the article and index dates, an identical retry keeps them', () => {
  const first = nextDelivery(10, { ...publication, published_at: '2026-12-01T10:00:00Z' });
  const change = { ...first.article, title: 'Uudet retkieväät', published_at: '2026-12-02T10:00:00Z' };
  const updated = nextDelivery(10, change, first.article);
  const pages = blogPages([prepareArticle(updated.article)]);
  assert.equal(updated.article.published_at, first.article.published_at);
  assert.equal(pages.get('/blog/retki-kahdelle/').date, change.published_at);
  assert.equal(pages.get('/blog/').date, change.published_at);
  assert.equal(nextDelivery(10, { ...change, published_at: '2026-12-03T10:00:00Z' }, updated.article), null);
});

test('acknowledges a queued build and renders the delivered article as a static page', async () => {
  const saved = new Map();
  const events = [];
  const handler = webhookHandler({
    env,
    store: (id, article) => { saved.set(id, article); events.push('store'); },
    deploy: hook => { assert.equal(hook, env.BLOG_DEPLOY_HOOK); events.push('deploy'); },
    now: () => new Date('2026-11-30T10:00:00.000Z')
  });
  const original = await send(handler);
  assert.equal(original.code, 200);
  assert.deepEqual(original.body, { success: true });
  const retry = await send(handler, { headers: { 'x-api-key': secret, 'content-type': 'application/json' } });
  assert.equal(retry.code, 200);
  assert.deepEqual(events, ['store', 'deploy', 'store', 'deploy']);
  assert.equal(saved.size, 1);
  const pages = blogPages([...saved.values()].map(prepareArticle));
  assert.match(pages.get('/blog/').body, /href="\/blog\/retki-kahdelle\/"/);
  const article = pages.get('/blog/retki-kahdelle/');
  assert.match(article.body, /rel="canonical" href="https:\/\/lahjaideaamo\.fi\/blog\/retki-kahdelle\/"/);
  assert.match(article.body, /href="\/lahja-kahdelle\/"/);
  assert.match(article.body, /"@type":"BlogPosting"/);
  assert.equal((article.body.match(/<h1\b/g) ?? []).length, 1);
  assert.equal(article.date, '2026-11-30T10:00:00.000Z');
});

test('cleans provider HTML and ignores its own injected style, script and metadata', () => {
  const article = prepareArticle({
    ...publication, published_at: '2026-11-30T10:00:00.000Z',
    content_html: '<p onclick="bad()"><a href="javascript:bad()">Linkki</a> <img src="https://example.test/i.png" onerror="bad()"></p>'
      + '<script type="application/ld+json">bad()</script><style>body{display:none}</style><iframe src="https://example.test"></iframe>'
  });
  assert.doesNotMatch(article.body, /script|onerror|onclick|iframe|style|bad\(/);
  assert.match(article.body, /src="https:\/\/example\.test\/i\.png"/);
});

test('uses canonical internal links and removes broken links and duplicate cover images', () => {
  const cover = 'https://example.test/cover.jpg';
  const article = prepareArticle({
    ...publication, published_at: '2026-11-30T10:00:00.000Z', hero_image_url: cover,
    content_html: `<h2 id="eväät">Eväät</h2>
      <p><a href="https://www.lahjaideaamo.fi/lahja-kahdelle">Lahja kahdelle</a>
      <a href="https://lahjaideaamo.vercel.app/lahja-kahdelle/index.html#hinta">Hinta</a>
      <a href="#eväät">Ohje</a> <a href="/puuttuu">Tärkeä teksti</a>
      <a href="https://example.test/source">Lähde</a></p>
      <img src="${cover}"><img src="https://example.test/eväs.jpg">`
  }, { canonicalPages: new Set(['/lahja-kahdelle/', '/blog/retki-kahdelle/']) });
  assert.match(article.body, /href="\/lahja-kahdelle\/">Lahja kahdelle/);
  assert.match(article.body, /href="\/lahja-kahdelle\/#hinta">Hinta/);
  assert.match(article.body, /href="#ev%C3%A4%C3%A4t">Ohje/);
  assert.doesNotMatch(article.body, /puuttuu|cover\.jpg/);
  assert.match(article.body, /Tärkeä teksti\s+<a href="https:\/\/example\.test\/source">Lähde/);
  assert.match(article.body, /ev%C3%A4s\.jpg/);
});

test('asks the sender to retry when storage succeeded but the deploy hook failed', async () => {
  let stored = false;
  const handler = webhookHandler({
    env, store: () => { stored = true; }, deploy: () => { throw new Error('temporary failure'); }
  });
  assert.equal((await send(handler)).code, 503);
  assert.equal(stored, true);
});

test('removes provider signatures and preserves independent sources and editorial disclosure', () => {
  const article = prepareArticle({ ...publication, published_at: '2026-12-01',
    content_html: '<p><a href="https://www.babylovegrowth.ai/">Made using BabyLoveGrowth’s AI</a></p>'
      + '<p>Made with BabyLoveGrowth to get found on Google and AI search</p>'
      + '<p>Lue <a href="https://www.posti.fi/">Postin ohje</a>. Tekoälyä käytettiin luonnosteluun.</p>'
  });
  assert.doesNotMatch(article.body, /babylovegrowth|made using|made with/i);
  assert.match(article.body, /Postin ohje/);
  assert.match(article.body, /Tekoälyä käytettiin/);
});

test('drops the entire provider credit split across markup without dropping neighbouring editorial text', () => {
  const html = '<p>Varaa kaksi paikkaa. <a href="https://example.test/paikat">Tarkista ajat</a>.</p>'
    + '<footer><div>Powered by <a href="https://www.babylovegrowth.ai/"><strong>BabyLoveGrowth</strong></a></div></footer>'
    + '<p>Lopuksi allekirjoita kortti.<br>Made with <a href="https://babylovegrowth.ai/">BabyLoveGrowth</a> to get found on Google and AI search.</p>';
  const article = prepareArticle({ ...publication, published_at: '2026-12-02', content_html: html,
    meta_description: 'Kaksi paikkaa juhliin. Made using BabyLoveGrowth’s AI' });
  assert.doesNotMatch(article.body, /powered by|made with|babylovegrowth/i);
  assert.match(article.body, /Tarkista ajat/);
  assert.match(article.body, /Lopuksi allekirjoita kortti\./);
  assert.equal(article.description, 'Kaksi paikkaa juhliin.');
});

test('removes a Finnish promotional credit and a provider badge, preserving a factual disclosure', () => {
  const article = prepareArticle({ ...publication, published_at: '2026-12-02',
    content_html: '<p>Toimitus käytti BabyLoveGrowthia luonnosteluun ja tarkisti hinnat kaupasta.</p>'
      + '<div>Tämän artikkelin loi <em>BabyLoveGrowth AI</em>.</div>'
      + '<a href="https://app.babylovegrowth.ai/"><img src="https://example.test/badge.png" alt="Made with BabyLoveGrowth"></a>' });
  assert.equal(article.body, '<p>Toimitus käytti BabyLoveGrowthia luonnosteluun ja tarkisti hinnat kaupasta.</p>');
});


test('article navigation keeps the same destinations as the finder and marks the active section', async () => {
  const { siteHeader } = await import('./site-header.mjs');
  const links = header => [...header.matchAll(/<a href="([^"]+)"/g)].map(match => match[1]);
  const home = siteHeader('/');
  for (const path of ['/lahjaoppaat/', '/joululahja-lapselle/', '/blog/', '/blog/esimerkki/', '/tulostettava-lahjakortti/', '/tietoa/']) {
    assert.deepEqual(links(siteHeader(path)).slice(0, 4), links(home).slice(0, 4));
    if (path.startsWith('/blog/') || path === '/lahjaoppaat/' || path === '/joululahja-lapselle/') {
      assert.ok(links(siteHeader(path)).includes('/?aihe=retkeily#tulokset'));
      assert.ok(links(siteHeader(path)).includes('/?saaja=teini#tulokset'));
    }
  }
  assert.match(siteHeader('/blog/esimerkki/'), /href="\/blog\/" aria-current="location"/);
  assert.match(siteHeader('/lahjaoppaat/'), /href="\/lahjaoppaat\/" aria-current="page"/);
  assert.ok(blogPages([]).get('/blog/').body.includes(siteHeader('/blog/')));
});
