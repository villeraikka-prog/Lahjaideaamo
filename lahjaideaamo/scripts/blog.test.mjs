import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { parseDocument } from 'htmlparser2';
import { findAll, getElementsByTagName } from 'domutils';
import { webhookHandler } from '../api/blog-webhook.mjs';
import { nextDelivery } from '../lib/blog-deliveries.mjs';
import { prepareArticle } from '../lib/blog-article.mjs';
import { blogPages } from './blog-pages.mjs';
import { enhanceCardTexts, snippetText } from './blog-texts.mjs';
import cardTexts from '../card-texts.js';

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
  const links = header => [...header.slice(header.indexOf('<nav ')).matchAll(/<a href="([^"]+)"/g)].map(match => match[1]);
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
  assert.match(home, /<\/details><a href="\/tarjoukset\/">Tarjoukset<\/a><\/nav>/);
  assert.equal(links(home).filter(href => href === '/tarjoukset/').length, 1);
  assert.match(siteHeader('/tarjoukset/'), /href="\/tarjoukset\/" aria-current="page"/);
  assert.ok(blogPages([]).get('/blog/').body.includes(siteHeader('/blog/')));
});

const editorialPosts = JSON.parse(readFileSync(new URL('../content/articles.json', import.meta.url), 'utf8'))
  .map(article => ({...prepareArticle({...article,
    content_html: readFileSync(new URL('../content/' + article.slug + '.html', import.meta.url), 'utf8')}), category: article.category}));
const editorialPages = blogPages(editorialPosts);
const nodesWith = (document, attribute) => findAll(node => node.type === 'tag' && Object.hasOwn(node.attribs, attribute), document.children);

test('reviewed public text IDs reject unknown and prototype keys and remain immutable', () => {
  assert.equal(cardTexts.entries.length, 40);
  assert.equal(new Set(cardTexts.entries.map(entry => entry.id)).size, 40);
  assert.ok(Object.isFrozen(cardTexts) && Object.isFrozen(cardTexts.entries));
  for (const id of ['', '__proto__', 'constructor', 'toString', 'unknown', null, undefined, {}, ['50v-lammin']]) assert.equal(cardTexts.get(id), null);
  for (const entry of cardTexts.entries) {
    assert.ok(Object.isFrozen(entry));
    assert.match(entry.id, /^[a-z0-9-]+$/);
    assert.equal(cardTexts.get(entry.id), entry);
  }
});

test('three articles render complete copy examples, safe handoff URLs and their original editorial links and anchors', () => {
  let copies = 0, handoffs = 0;
  for (const article of editorialPosts) {
    const body = editorialPages.get('/blog/' + article.slug + '/').body;
    const original = parseDocument(article.body), generated = parseDocument(body);
    for (const node of nodesWith(original, 'id')) assert.ok(nodesWith(generated, 'id').some(next => next.attribs.id === node.attribs.id));
    for (const node of getElementsByTagName('a', original, true)) {
      assert.ok(getElementsByTagName('a', generated, true).some(next => next.attribs.href === node.attribs.href), node.attribs.href);
    }
    const entries = cardTexts.entries.filter(entry => entry.article === article.slug);
    assert.equal(body.includes('src="/card-texts.js"'), entries.length > 0);
    assert.equal(body.includes('src="/blog-texts.js"'), entries.length > 0);
    const cards = nodesWith(generated, 'data-card-text');
    assert.equal(cards.length, entries.length);
    for (const card of cards) {
      const entry = cardTexts.get(card.attribs['data-card-text']);
      assert.equal(entry.article, article.slug);
      const quote = getElementsByTagName('blockquote', card, true)[0];
      const originalText = quote ? snippetText(quote) : snippetText({children: card.children.filter(node => node.type === 'text')});
      assert.equal(originalText, entry.text, entry.id);
      const buttons = nodesWith(card, 'data-card-copy');
      assert.equal(buttons.length, 1);
      assert.ok(Object.hasOwn(buttons[0].attribs, 'hidden'), 'A failed optional script must not leave a dead copy button');
      copies++;
      const open = nodesWith(card, 'data-card-open');
      assert.equal(open.length, entry.template && entry.text.length <= 240 ? 1 : 0);
      if (open.length) {
        const url = new URL(open[0].attribs.href, 'https://lahjaideaamo.fi');
        assert.equal(url.pathname, '/tulostettava-lahjakortti/');
        assert.equal(url.hash, '#voucher-editor');
        assert.deepEqual([...url.searchParams], [['teksti', entry.id]]);
        handoffs++;
      }
    }
  }
  assert.equal(copies, 40);
  assert.equal(handoffs, 38);
  assert.equal(cardTexts.get('80v-maljapuhe').text.length, 283);
  assert.match(editorialPages.get('/blog/onnittelut-80-vuotiaalle-naiselle/').body, /240 merkin rajaa pidempi/);
  assert.doesNotMatch(editorialPages.get('/blog/').body, /blog-texts\.js|card-texts\.js/);
});

test('a stale public example fails the build instead of copying text different from the visible article', () => {
  const article = editorialPosts.find(post => post.slug === '50-v-kortti');
  assert.throws(() => enhanceCardTexts(article.body.replace('Paljon onnea 50-vuotispäivänäsi!', 'Uusi teksti!'), article.slug), /50v-lammin/);
});

test('enhancing a list example retains its existing anchor and class without duplicate attributes', () => {
  const article = editorialPosts.find(post => post.slug === 'onnittelut-80-vuotiaalle-naiselle');
  const source = article.body.replace('<li>Onnea 80-vuotiaalle!', '<li class="existing" id="own-anchor">Onnea 80-vuotiaalle!');
  const enhanced = enhanceCardTexts(source, article.slug).body;
  const item = nodesWith(parseDocument(enhanced), 'data-card-text').find(node => node.attribs['data-card-text'] === '80v-torikahvit');
  assert.equal(item.attribs.id, 'own-anchor');
  assert.equal(item.attribs.class, 'existing blog-text-item');
  assert.match(enhanced, /<li class="existing blog-text-item" id="own-anchor" data-card-text="80v-torikahvit">/);
});

test('all twelve articles have two task-specific next steps whose local destinations exist', () => {
  const linksFor = slug => {
    const document = parseDocument(editorialPages.get('/blog/' + slug + '/').body);
    const navigation = findAll(node => node.name === 'nav' && node.attribs.class === 'blog-post-links', document.children)[0];
    return getElementsByTagName('a', navigation, true).map(node => node.attribs.href);
  };
  for (const article of editorialPosts) {
    const links = linksFor(article.slug);
    assert.equal(links.length, 3);
    assert.equal(links[2], '/blog/');
    assert.equal(new Set(links).size, 3);
    for (const href of links) {
      const path = new URL(href, 'https://lahjaideaamo.fi').pathname;
      assert.ok(editorialPages.has(path) || existsSync(new URL('..' + path + 'index.html', import.meta.url)), href);
    }
  }
  assert.ok(linksFor('50-v-kortti').includes('/50-vuotislahja/'));
  assert.ok(linksFor('onnittelut-80-vuotiaalle-naiselle').includes('/80-vuotislahja/'));
  assert.ok(linksFor('joulurunot-korttiin').includes('/joululahjaideat/'));
  assert.ok(linksFor('yhteislahjan-jarjestaminen').includes('/yhteislahjalaskuri/'));
  assert.ok(linksFor('koti-ilta-lahjaksi').includes('/lahja-kahdelle/'));
});

const copySource = readFileSync(new URL('../blog-texts.js', import.meta.url), 'utf8');
function copyHarness({id = 'joulu-yhteinen-ilta', clipboard = 'ok', path, measurementThrows = false} = {}) {
  const entry = cardTexts.get(id);
  const listeners = new Map(), writes = [], tracked = [];
  const status = {textContent: ''}, fallback = {hidden: true};
  let focused;
  const field = {value: '', selected: false, focus() {focused = field;}, select() {this.selected = true;}};
  const card = {dataset: {cardText: id}, querySelector: selector => ({
    '[data-card-status]': status, '[data-card-fallback]': fallback, '[data-card-field]': field
  })[selector]};
  const button = {hidden: true, attrs: {}, closest: selector => selector === '[data-card-text]' ? card : selector === '[data-card-copy]' ? button : null,
    setAttribute(name, value) {this.attrs[name] = value;}, removeAttribute(name) {delete this.attrs[name];}};
  const link = {href: '/tulostettava-lahjakortti/?teksti=' + id + '#voucher-editor',
    closest: selector => selector === '[data-card-text]' ? card : selector === 'a[data-card-open]' ? link : null,
    getAttribute(name) {return name === 'href' ? this.href : null;}};
  focused = button;
  const document = {querySelectorAll: selector => selector === '[data-card-copy]' ? [button] : [],
    addEventListener(type, handler) {if (!listeners.has(type)) listeners.set(type, []); listeners.get(type).push(handler);}};
  const navigator = clipboard === 'missing' ? {} : {clipboard: {async writeText(text) {
    if (clipboard === 'denied') throw new Error('NotAllowedError');
    writes.push(text);
  }}};
  const window = {LahjaCardTexts: cardTexts, LahjaEvents: {track(name, fields) {
    if (measurementThrows) throw new Error('Optional analytics failed');
    tracked.push(JSON.parse(JSON.stringify({name, fields})));
  }}};
  vm.runInNewContext(copySource, {window, document, navigator, location: {pathname: path || '/blog/' + (entry?.article || '50-v-kortti') + '/'}});
  return {button, link, status, fallback, field, writes, tracked, focused: () => focused,
    async fire(target, options = {}) {
      const event = {type: 'click', button: 0, defaultPrevented: false, target, ...options};
      for (const listener of listeners.get(event.type) || []) await listener(event);
    }};
}

test('copy keeps poem line breaks and the complete 283-character speech and reports only public IDs', async () => {
  for (const id of ['joulu-yhteinen-ilta', '80v-maljapuhe', '80v-juhlapuhe-aidille']) {
    const ui = copyHarness({id});
    assert.equal(ui.button.hidden, false);
    await ui.fire(ui.button);
    assert.deepEqual(ui.writes, [cardTexts.get(id).text]);
    assert.equal(ui.status.textContent, 'Teksti kopioitu leikepöydälle.');
    assert.equal(ui.focused(), ui.button);
    assert.equal(ui.fallback.hidden, true);
    assert.deepEqual(ui.tracked, [{name: 'card_text_copy', fields: {surface: 'article', snippet_id: id}}]);
  }
});

test('denied or unavailable clipboard exposes the full text for manual copy with focus and selection', async () => {
  for (const clipboard of ['denied', 'missing']) {
    const ui = copyHarness({id: '80v-maljapuhe', clipboard});
    await ui.fire(ui.button);
    assert.equal(ui.field.value, cardTexts.get('80v-maljapuhe').text);
    assert.equal(ui.field.value.length, 283);
    assert.equal(ui.fallback.hidden, false);
    assert.equal(ui.focused(), ui.field);
    assert.equal(ui.field.selected, true);
    assert.match(ui.status.textContent, /Teksti on valittu/);
    assert.deepEqual(ui.writes, []);
    assert.deepEqual(ui.tracked, []);
  }
});

test('unknown or cross-article IDs cannot enable copy and optional measurement failure cannot undo a successful copy', async () => {
  for (const options of [{id: '__proto__'}, {id: 'private words'}, {id: '50v-lammin', path: '/blog/joulurunot-korttiin/'}]) {
    const ui = copyHarness(options);
    assert.equal(ui.button.hidden, true);
    await ui.fire(ui.button);
    assert.deepEqual(ui.writes, []);
    assert.deepEqual(ui.tracked, []);
  }
  const ui = copyHarness({measurementThrows: true});
  await ui.fire(ui.button);
  assert.equal(ui.status.textContent, 'Teksti kopioitu leikepöydälle.');
  assert.equal(ui.fallback.hidden, true);
});

test('only an actual allowed handoff link click reports opening a card; rejected, long and tampered links do not', async () => {
  const ui = copyHarness();
  await ui.fire(ui.link, {defaultPrevented: true});
  await ui.fire(ui.link, {type: 'auxclick', button: 2});
  assert.deepEqual(ui.tracked, []);
  await ui.fire(ui.link);
  await ui.fire(ui.link, {type: 'auxclick', button: 1});
  assert.equal(ui.tracked.length, 2);
  assert.ok(ui.tracked.every(event => event.name === 'card_text_open' && event.fields.snippet_id === 'joulu-yhteinen-ilta'));
  ui.link.href += '&message=private';
  await ui.fire(ui.link);
  assert.equal(ui.tracked.length, 2);
  const long = copyHarness({id: '80v-maljapuhe'});
  await long.fire(long.link);
  assert.deepEqual(long.tracked, []);
});
