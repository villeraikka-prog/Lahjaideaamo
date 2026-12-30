import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {Miniflare, convertV4MiniflareOptions, Response as RuntimeResponse} from 'miniflare';
import {fillPartnerOffers} from './partner-offers.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const workerPath = path.join(root, 'worker/index.mjs');
const workerSource = readFileSync(workerPath, 'utf8');
const eventModules = ['events.mjs', 'event-catalog.mjs', 'daily-counts.mjs'].map(file => ({
  type: 'ESModule', path: path.join(root, 'worker', file),
  contents: readFileSync(path.join(root, 'worker', file), 'utf8')
}));
const expiresAt = '2027-01-23T00:00:00+02:00';
const deadline = Date.parse(expiresAt);
const origin = 'https://lahjaideaamo.fi';
const guidePath = '/aineeton-joululahja/';
const offerHtml = expiry => `<!doctype html><html><body>
<h1>Aineeton joululahja</h1><p id="evergreen">Pysyvä lahjaidea.</p>
<p data-expires-at="${expiry}">Päivätyn tarjouksen mainosmerkintä.</p>
<div id="dated-offer" data-expires-at="${expiry}"><p>Risteilylahja</p><a rel="sponsored" href="https://merchant.example/dated-gift">Mainoslinkki</a></div>
<p id="after-offer">Alkuperäinen korttiteksti.</p></body></html>`;

test('dated guide responses expire in the real Workers HTMLRewriter runtime', async t => {
  const fixture = {};
  function reset(overrides = {}) {
    Object.assign(fixture, {
      now: deadline - 1,
      html: offerHtml(expiresAt),
      status: 200,
      contentType: 'text/html; charset=utf-8',
      conditionalAssets: false,
      requests: []
    }, overrides);
  }
  reset();

  const assets = async request => {
    fixture.requests.push({url: request.url, method: request.method, headers: Object.fromEntries(request.headers)});
    const headers = {
      'content-type': fixture.contentType,
      'cache-control': 'public, max-age=600',
      etag: '"original-asset"',
      'last-modified': 'Wed, 09 Dec 2026 12:00:00 GMT',
      'x-robots-tag': 'noindex',
      'x-asset-marker': 'preserve-me'
    };
    if (fixture.conditionalAssets && (request.headers.has('if-none-match') || request.headers.has('if-modified-since'))) {
      return new RuntimeResponse(null, {status: 304, headers});
    }
    if (fixture.conditionalAssets && request.headers.has('range')) {
      return new RuntimeResponse('partial stale offer', {status: 206, headers: {...headers, 'content-range': 'bytes 0-18/100'}});
    }
    if (fixture.status === 301) headers.location = origin + guidePath;
    headers['content-length'] = String(Buffer.byteLength(fixture.html));
    return new RuntimeResponse(fixture.html, {status: fixture.status, headers});
  };

  // Only this test entrypoint has an injectable clock. The production module is
  // also loaded as its own Worker, with no clock binding or header override.
  const runtime = new Miniflare(convertV4MiniflareOptions({
    rootPath: root,
    cf: false,
    telemetry: {enabled: false},
    workers: [
      {
        name: 'timed-guide-test',
        compatibilityDate: '2026-12-03',
        modules: [
          {type: 'ESModule', path: path.join(root, 'scripts/__timed-guide-test-entry.mjs'), contents: `
            import {serveTimedGuide} from '../worker/index.mjs';
            export default {async fetch(request, env) {
              const now = Number(await (await env.QA_CLOCK.fetch('https://clock.invalid/')).text());
              return serveTimedGuide(request, env, now);
            }};`},
          {type: 'ESModule', path: workerPath, contents: workerSource}, ...eventModules
        ],
        serviceBindings: {ASSETS: assets, QA_CLOCK: () => new RuntimeResponse(String(fixture.now))}
      },
      {
        name: 'timed-guide-production',
        compatibilityDate: '2026-12-03',
        modules: [{type: 'ESModule', path: workerPath, contents: workerSource}, ...eventModules],
        serviceBindings: {ASSETS: assets}
      }
    ]
  }));
  t.after(() => runtime.dispose());
  const clocked = await runtime.getWorker('timed-guide-test');
  const production = await runtime.getWorker('timed-guide-production');
  const fetchGuide = (suffix = guidePath, init = {}) => clocked.fetch(origin + suffix, {redirect: 'manual', ...init});
  const assertEvergreen = body => {
    assert.match(body, /<h1>Aineeton joululahja<\/h1>/);
    assert.match(body, /<p id="evergreen">Pysyvä lahjaidea\.<\/p>/);
    assert.match(body, /<p id="after-offer">Alkuperäinen korttiteksti\.<\/p>/);
  };
  const assertExpired = body => {
    assertEvergreen(body);
    assert.doesNotMatch(body, /dated-offer|merchant\.example|Risteilylahja|Päivätyn tarjouksen mainosmerkintä/);
  };
  const assertNoStore = response => {
    for (const header of ['cache-control', 'cdn-cache-control', 'cloudflare-cdn-cache-control']) {
      assert.equal(response.headers.get(header), 'no-store', header);
    }
    for (const header of ['etag', 'last-modified', 'content-length']) assert.equal(response.headers.get(header), null, header);
    assert.equal(response.headers.get('x-robots-tag'), 'noindex');
    assert.equal(response.headers.get('x-asset-marker'), 'preserve-me');
  };

  await t.test('the offer and its disclosure disappear at the exact Helsinki deadline in the HTML itself', async () => {
    assert.equal(new Date(deadline).toISOString(), '2027-01-22T22:00:00.000Z');
    for (const now of [deadline - 1, deadline, deadline + 1]) {
      reset({now});
      const response = await fetchGuide();
      assert.equal(response.status, 200);
      assertNoStore(response);
      const body = await response.text();
      assertEvergreen(body);
      assert.doesNotMatch(body, /<script\b/i);
      if (now < deadline) {
        assert.match(body, /id="dated-offer"/);
        assert.match(body, /Päivätyn tarjouksen mainosmerkintä/);
        assert.match(body, /href="https:\/\/merchant\.example\/dated-gift"/);
      } else assertExpired(body);
    }
  });

  await t.test('canonical, bare and index.html paths cannot bypass expiry, including query strings', async () => {
    for (const suffix of ['/aineeton-joululahja', '/aineeton-joululahja/index.html', guidePath + '?source=shared']) {
      reset({now: deadline});
      const response = await fetchGuide(suffix);
      assert.equal(response.status, 200);
      assertExpired(await response.text());
    }
  });

  await t.test('every page with a timed link passes through the expiry filter', async () => {
    const {assets} = JSON.parse(readFileSync(path.join(root, 'wrangler.jsonc'), 'utf8'));
    for (const dir of readdirSync(root, {withFileTypes: true})) {
      if (!dir.isDirectory() || !/^[a-z0-9-]+$/.test(dir.name)) continue;
      const file = path.join(root, dir.name, 'index.html');
      if (!existsSync(file)) continue;
      const page = fillPartnerOffers(readFileSync(file, 'utf8'), dir.name);
      if (!page.includes('data-expires-at=')) continue;
      const route = '/' + dir.name;
      assert.ok(assets.run_worker_first.includes(route), route);
      assert.ok(assets.run_worker_first.includes(route + '/*'), route);
      reset({now: deadline, html: offerHtml(expiresAt)});
      const response = await fetchGuide(route + '/');
      assertNoStore(response);
      assertExpired(await response.text());
    }
  });

  await t.test('the same campaign window applies on every placement of a partner offer', async () => {
    const catalog = JSON.parse(readFileSync(path.join(root, 'content/partner-offers.json'), 'utf8'));
    const routes = {
      'lahja-kahvin-ystavalle': ['id="maistelu"', ['kahvikaveri-caprisette-parallel']],
      'joululahja-alle-50-euroa': ['id="alle-30"', ['panda-joulupaketti']],
      'joululahja-tyokaverille': ['id="tiimi"', ['panda-joulupaketti']],
      'joululahja-ystavalle': ['id="yhteinen"', ['labyrinth-pakopeli']],
      'herkkulahja-jouluksi': ['id="herkkukori"', ['panda-joulupaketti']],
      'tarjoukset': ['id="ajankohtaiset"', catalog.map(offer => offer.id)]
    };
    const config = JSON.parse(readFileSync(path.join(root, 'wrangler.jsonc'), 'utf8'));
    for (const [slug, [content, ids]] of Object.entries(routes)) {
      const canonical = '/' + slug + '/';
      const html = fillPartnerOffers(readFileSync(path.join(root, slug, 'index.html'), 'utf8'), slug);
      assert.ok(config.assets.run_worker_first.includes('/' + slug), canonical);
      assert.ok(config.assets.run_worker_first.includes(canonical + '*'), canonical);
      for (const id of ids) {
        const {startsAt, expiresAt, lastDay, title, price, code, network} = catalog.find(offer => offer.id === id);
        const start = Date.parse(startsAt);
        const end = Date.parse(expiresAt);
        const marker = 'data-partner-offer="' + id + '"';
        const highlight = 'class="partner-offer-highlight" href="#' + id + '"';
        const hasHighlight = slug === 'tarjoukset' && Boolean(price || code || /\d\s*%/.test(title));
        assert.ok(html.includes('datetime="' + lastDay + '"'));
        assert.ok(html.includes(marker));
        for (const suffix of [canonical, '/' + slug, canonical + 'index.html', canonical + '?source=shared']) {
          for (const [now, active] of [[start - 1, false], [start, true], [end - 1, true], [end, false]]) {
            reset({now, html, conditionalAssets: true});
            const response = await fetchGuide(suffix, {headers: {'if-none-match': '"original-asset"'}});
            assert.equal(response.status, 200, suffix);
            assertNoStore(response);
            const body = await response.text();
            assert.ok(body.includes(content), suffix);
            assert.equal(body.includes(marker), active, suffix + id);
            const ref = (network === 'Awin' ? 'clickref2=' : 'epi2=') + id;
            assert.equal(body.includes(ref + '"') || body.includes(ref + '&amp;'), active, suffix + id);
            if (code) assert.equal(body.includes('<code>' + code + '</code>'), active, suffix + id);
            assert.equal(body.includes(highlight), active && hasHighlight, suffix + id);
            if (slug === 'herkkulahja-jouluksi') {
              assert.ok(body.includes('epi2=panda-tehtaanmyymala"'));
            }
          }
        }
      }
      if (slug === 'tarjoukset') {
        reset({now: Date.parse('2028-01-01T00:00:00+02:00'), html});
        const empty = await (await fetchGuide(canonical)).text();
        assert.doesNotMatch(empty, /data-partner-offer=|CFSALE|epi2=|clickref2=/);
        assert.match(empty, /class="partner-offer-empty">Tällä hetkellä ei ole voimassa olevia etuja/);
      }
    }
  });

  await t.test('invalid expiry attributes and an invalid injected clock fail closed', async () => {
    reset({html: offerHtml('not-a-date') + '<div data-expires-at="">invalid-empty</div>' +
      '<div data-starts-at="bad" data-expires-at="2099-01-01T00:00:00Z">invalid-start</div>'});
    let response = await fetchGuide();
    let body = await response.text();
    assertExpired(body);
    assert.doesNotMatch(body, /invalid-empty|invalid-start/);
    reset({now: Number.NaN});
    response = await fetchGuide();
    assertExpired(await response.text());
  });

  await t.test('conditional and range requests cannot return 304/206 or retain stale validators', async () => {
    reset({now: deadline, conditionalAssets: true});
    const response = await fetchGuide(guidePath, {headers: {
      'if-none-match': '"original-asset"',
      'if-modified-since': 'Wed, 09 Dec 2026 12:00:00 GMT',
      'if-range': '"original-asset"', range: 'bytes=0-18',
      'accept-language': 'fi', 'accept-encoding': 'gzip'
    }});
    assert.equal(response.status, 200);
    assertNoStore(response);
    assertExpired(await response.text());
    const upstream = fixture.requests[0];
    for (const header of ['if-none-match', 'if-modified-since', 'if-range', 'range']) assert.equal(upstream.headers[header], undefined, header);
    assert.equal(upstream.headers['accept-encoding'], 'identity');
    assert.equal(upstream.headers['accept-language'], 'fi');
  });

  await t.test('HEAD returns no body and shares the non-cacheable HTML metadata before and after expiry', async () => {
    for (const now of [deadline - 1, deadline]) {
      reset({now, conditionalAssets: true});
      const response = await fetchGuide(guidePath, {method: 'HEAD', headers: {'if-none-match': '"original-asset"'}});
      assert.equal(response.status, 200);
      assertNoStore(response);
      assert.equal(await response.text(), '');
      assert.equal(fixture.requests[0].method, 'GET');
      assert.equal(fixture.requests[0].headers['if-none-match'], undefined);
    }
  });

  await t.test('unrelated paths and non-HTML assets keep their original response and cache headers', async () => {
    for (const [suffix, contentType] of [['/merkkipaivalahja/', 'text/html'], ['/aineeton-joululahja-other/', 'text/html'], [guidePath, 'application/json']]) {
      reset({now: deadline, contentType});
      const response = await fetchGuide(suffix);
      assert.equal(response.status, 200);
      assert.equal(await response.text(), fixture.html);
      assert.equal(response.headers.get('etag'), '"original-asset"');
      assert.equal(response.headers.get('cache-control'), 'public, max-age=600');
      assert.equal(response.headers.get('x-robots-tag'), 'noindex');
    }
  });

  await t.test('asset redirects and 404 responses preserve status and headers for GET and HEAD', async () => {
    for (const status of [301, 404]) for (const method of ['GET', 'HEAD']) {
      reset({now: deadline, status, html: status === 301 ? 'redirect' : '<p>Not found</p>'});
      const response = await fetchGuide(guidePath, {method});
      assert.equal(response.status, status);
      assert.equal(response.headers.get('location'), status === 301 ? origin + guidePath : null);
      assert.equal(response.headers.get('cache-control'), 'public, max-age=600');
      assert.equal(response.headers.get('x-asset-marker'), 'preserve-me');
      assert.equal(await response.text(), method === 'HEAD' ? '' : fixture.html);
    }
  });

  await t.test('the production entrypoint ignores request clock overrides and uses server time', async () => {
    reset({now: 0, html: offerHtml('1970-01-01T00:00:00Z')});
    const response = await production.fetch(origin + guidePath + '?now=0&test-now=0', {
      headers: {'x-test-now': '0', 'x-now': '0'}, redirect: 'manual'
    });
    assert.equal(response.status, 200);
    assertExpired(await response.text());
  });
});
