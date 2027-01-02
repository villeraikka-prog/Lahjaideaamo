import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
import {Miniflare, convertV4MiniflareOptions, Response as RuntimeResponse} from 'miniflare';
import {collectEvent, validEvent} from '../worker/events.mjs';
import cardTexts from '../card-texts.js';
import savedIdeas from '../guide-favorites-catalog.js';

const origin = 'https://lahjaideaamo.fi';
const event = {version: 1, name: 'affiliate_click', page: '/lahja-teinille/',
  idea_id: 'askartelu-astro', surface: 'guide', placement: 'quick-picks'};
const request = (body = event, init = {}) => new Request(origin + '/api/events', {
  method: 'POST', headers: {origin, 'content-type': 'application/json', 'sec-fetch-site': 'same-origin'},
  body: JSON.stringify(body), ...init
});

test('saved guide gifts retain click tracking even after a guide changes', () => {
  const click = {...event, page: '/', surface: 'favorites', placement: 'favorites'};
  for (const {id} of savedIdeas) assert.ok(validEvent({...click, idea_id: id}), id);
  assert.equal(validEvent({...click, idea_id: 'guide-pick-unknown-gift'}), false);
});

test('guide filters and group gift tools count only the action on the matching page, never the entered data', () => {
  for (const [name, page] of [['kids_filter','/lahja-lapselle/'], ['kids_filter','/lahja-10-vuotiaalle/'],
    ['kids_filter','/lahja-7-vuotiaalle/'], ['experience_filter','/elamyslahjat/'], ['split_result','/yhteislahjalaskuri/']]) {
    const action = {version:1, name, page, viewport:'compact'};
    assert.ok(validEvent(action));
    for (const extra of [{page:'/'}, {budget:50}, {party:5}, {total:199}, {idea_id:'elamykset-2'}]) {
      assert.equal(validEvent({...action, ...extra}), false);
    }
    assert.ok(validEvent({...action, name:'page_view'}));
  }
  assert.ok(validEvent({...event, page:'/yhteislahjalaskuri/', idea_id:'elamykset-2'}));
});

test('collector records a known event and no request identifiers or free text', async () => {
  const logged = [];
  const response = await collectEvent(request(event, {headers: {origin, 'content-type': 'application/json',
    cookie: 'private=never-log', referer: origin + '/?nimi=private', 'cf-connecting-ip': '192.0.2.1'}}), row => logged.push(row));
  assert.equal(response.status, 204);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.deepEqual(logged, [{message: 'lahjaideaamo_event', ...event}]);
  assert.doesNotMatch(JSON.stringify(logged), /never-log|192\.0\.2\.1|nimi=/);
});

test('guide saves and maximum-budget searches use the same bounded production schema', async () => {
  const logged = [];
  const guideSave = {version: 1, name: 'gift_save', page: '/joululahja-teinille/',
    idea_id: 'guide-vm-karting-two', surface: 'guide'};
  assert.equal((await collectEvent(request(guideSave), row => logged.push(row))).status, 204);
  const open = {version: 1, name: 'guide_finder_open', page: '/joululahja-teinille/',
    surface: 'guide', recipient: 'teini', interest: 'pelaaminen', budget: 75, budget_mode: 'max'};
  assert.equal((await collectEvent(request(open), row => logged.push(row))).status, 204);
  assert.deepEqual(logged, [{message: 'lahjaideaamo_event', ...guideSave}, {message: 'lahjaideaamo_event', ...open}]);
  assert.equal(validEvent({...open, budget_mode: 'private text'}), false);
});

test('event schema rejects personal text, unknown IDs, query strings and invalid counts', () => {
  const results = {version: 1, name: 'finder_results', page: '/', surface: 'finder',
    recipient: 'teini', interest: 'pelaaminen', budget: 75, type: 'esine', today: false,
    matched_count: 7, shown_count: 4, reason: 'load', source_guide: 'lahja-teinille'};
  assert.equal(validEvent(results), true);
  assert.equal(validEvent({...results, budget_mode: 'max'}), true);
  assert.equal(validEvent({...results, budget_mode: 'band'}), true);
  for (const bad of [
    {...event, message: 'A personal message'}, {...event, name: 'purchase'},
    {...event, idea_id: 'visitor-name'}, {...event, page: '/?name=private'},
    {...event, source_guide: 'https://example.com/private'}, {...event, recipient: 'Jane'},
    {...results, matched_count: -1}, {...results, matched_count: 1001},
    {...results, shown_count: 1.5}, {...results, budget: 999},
    {...results, budget_mode: 'private text'},
    {...results, today: 'yes'}, {...results, type: 'unknown'}, {...results, reason: 'user text'},
    {...event, idea_id: undefined}, null, [], 'free text'
  ]) assert.equal(validEvent(bad), false, JSON.stringify(bad));
});

test('card events accept only reviewed public IDs and fixed export choices on their own pages', async () => {
  const snippet = cardTexts.entries[0];
  const copy = {version: 1, name: 'card_text_copy', page: '/blog/' + snippet.article + '/',
    surface: 'article', snippet_id: snippet.id};
  const exported = {version: 1, name: 'voucher_export', page: '/tulostettava-lahjakortti/',
    surface: 'voucher', format: 'pdf', template: 'joulu'};
  const logged = [];
  for (const body of [copy, {...copy, name: 'card_text_open'}, exported, {...exported, format: 'png'}]) {
    assert.equal((await collectEvent(request(body), row => logged.push(row))).status, 204);
  }
  assert.equal(logged.length, 4);
  assert.doesNotMatch(JSON.stringify(logged), new RegExp(snippet.text.slice(0, 20).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  for (const bad of [
    {...copy, snippet_id: 'Aino ja Åke'}, {...copy, snippet_id: '__proto__'},
    {...copy, snippet_id: [snippet.id]}, {...copy, page: '/'},
    {...copy, page: '/tulostettava-lahjakortti/'}, {...copy, text: snippet.text},
    {...copy, format: 'pdf'}, {...copy, source_guide: 'lahja-teinille'},
    {...exported, template: 'Hyvää syntymäpäivää'}, {...exported, format: 'jpg'},
    {...exported, page: '/'}, {...exported, surface: 'article'},
    {...exported, name: 'gift_save', idea_id: event.idea_id},
    {...exported, snippet_id: snippet.id}, {...event, format: 'pdf'},
    {...event, page: copy.page}, {...event, surface: 'voucher'}
  ]) assert.equal(validEvent(bad), false, JSON.stringify(bad));
});

test('loading the measurement script twice only counts one sponsored click', () => {
  const script = readFileSync(new URL('../site-events.js', import.meta.url), 'utf8');
  const handlers = [], sent = [];
  const context = {
    window:{}, location:{pathname:'/', hostname:'lahjaideaamo.fi', search:''}, navigator:{}, URLSearchParams,
    document:{querySelectorAll:() => [], addEventListener(name,fn) { if (name === 'click') handlers.push(fn); }},
    fetch(url,options) { sent.push(JSON.parse(options.body)); return Promise.resolve(); },
    setTimeout, clearTimeout
  };
  vm.runInNewContext(script,context);
  vm.runInNewContext(script,context);
  const card = {dataset:{comparisonItem:'',ideaId:event.idea_id}};
  const link = {closest:() => card};
  const target = {closest:selector => selector.includes('sponsored') ? link : null};
  for (const listener of handlers) listener({target,type:'click'});
  assert.equal(sent.filter(row => row.name === 'affiliate_click').length,1);
  assert.equal(sent.find(row => row.name === 'affiliate_click').placement,'favorite-compare');
});

function client({pathname = '/tulostettava-lahjakortti/', search = '?nimi=private&opas=lahja-teinille',
  hostname = 'lahjaideaamo.fi', privacy = {}} = {}) {
  const sent = [];
  const window = {LahjaCardTexts: cardTexts};
  vm.runInNewContext(readFileSync(new URL('../site-events.js', import.meta.url), 'utf8'), {
    window, navigator: privacy, location: {pathname, hostname, search}, URLSearchParams,
    document: {addEventListener() {}, querySelectorAll: () => []},
    fetch: (url, options) => { sent.push({url, options, event: JSON.parse(options.body)}); return Promise.resolve(); },
    setTimeout, clearTimeout
  });
  return {api: window.LahjaEvents, sent};
}

test('browser export measurement drops card text, full URLs and unrelated context before sending', () => {
  const {api, sent} = client();
  api.track('voucher_export', {surface: 'voucher', format: 'pdf', template: 'hetki',
    message: 'Aino, tämä on vain sinulle.', recipient: 'Aino', source_guide: 'lahja-teinille',
    filename: 'Ainon lahja.pdf', url: 'https://lahjaideaamo.fi/?nimi=private'});
  assert.deepEqual(sent[0].event, {version: 1, name: 'voucher_export', page: '/tulostettava-lahjakortti/',
    surface: 'voucher', format: 'pdf', template: 'hetki'});
  assert.equal(sent[0].url, '/api/events');
  assert.equal(sent[0].options.credentials, 'omit');
  assert.equal(sent[0].options.referrerPolicy, 'no-referrer');
  api.track('voucher_export', {format: 'pdf', template: 'Aino'});
  api.track('gift_save', {surface: 'favorites', idea_id: event.idea_id});
  assert.equal(sent.length, 1);
});

test('browser article measurement cannot substitute private text or a different article example', () => {
  const snippet = cardTexts.entries[0];
  const different = cardTexts.entries.find(entry => entry.article !== snippet.article);
  assert.ok(different);
  const {api, sent} = client({pathname: '/blog/' + snippet.article + '/'});
  api.track('card_text_copy', {surface: 'article', snippet_id: snippet.id, text: snippet.text});
  api.track('card_text_open', {snippet_id: snippet.id});
  assert.deepEqual(sent.map(row => row.event), ['card_text_copy', 'card_text_open'].map(name => ({
    version: 1, name, page: '/blog/' + snippet.article + '/', surface: 'article', snippet_id: snippet.id
  })));
  api.track('card_text_copy', {snippet_id: different.id});
  api.track('card_text_copy', {snippet_id: 'private message'});
  api.track('voucher_export', {format: 'png', template: 'joulu'});
  assert.equal(sent.length, 2);
});

test('card measurement respects privacy signals, page limits and production host', () => {
  for (const options of [{privacy: {globalPrivacyControl: true}}, {privacy: {doNotTrack: '1'}},
    {pathname: '/tietoa/'}, {hostname: 'preview.example.com'}]) {
    const result = client(options);
    assert.equal(result.api, undefined);
    assert.equal(result.sent.length, 0);
  }
  const {api, sent} = client({pathname: '/', search: '?opas=lahja-teinille&nimi=private'});
  api.track('gift_save', {surface: 'finder', idea_id: event.idea_id});
  assert.equal(sent[0].event.source_guide, 'lahja-teinille');
  assert.equal(sent[0].event.page, '/');
  assert.doesNotMatch(sent[0].options.body, /private|nimi/);
});

test('collector rejects cross-origin, wrong-method, malformed and oversized requests without logging', async () => {
  const logged = [];
  const log = row => logged.push(row);
  assert.equal((await collectEvent(new Request(origin + '/api/events'), log)).status, 405);
  assert.equal((await collectEvent(request(event, {headers: {origin: 'https://example.com', 'content-type': 'application/json'}}), log)).status, 403);
  assert.equal((await collectEvent(request(event, {headers: {origin, 'content-type': 'application/json', 'sec-fetch-site': 'cross-site'}}), log)).status, 403);
  assert.equal((await collectEvent(request(event, {headers: {'content-type': 'application/json'}}), log)).status, 403);
  assert.equal((await collectEvent(new Request(origin + '/api/events?private=data', {method: 'POST', headers: {origin}, body: '{}'}), log)).status, 403);
  assert.equal((await collectEvent(request(event, {headers: {origin, 'content-type': 'text/plain'}}), log)).status, 415);
  assert.equal((await collectEvent(request(null, {body: '{broken'}), log)).status, 400);
  assert.equal((await collectEvent(request(null, {body: 'x'.repeat(2049)}), log)).status, 413);
  const stream = new ReadableStream({start(controller) {
    controller.enqueue(new TextEncoder().encode('x'.repeat(2049))); controller.close();
  }});
  assert.equal((await collectEvent(request(null, {body: stream, duplex: 'half'}), log)).status, 413);
  assert.deepEqual(logged, []);
});

test('production Worker routes real POST requests to the collector and leaves static assets alone', async t => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const modules = ['index.mjs', 'events.mjs', 'event-catalog.mjs', 'daily-counts.mjs'].map(file => ({
    type: 'ESModule', path: path.join(root, 'worker', file),
    contents: readFileSync(path.join(root, 'worker', file), 'utf8')
  }));
  let assetCalls = 0;
  const runtime = new Miniflare(convertV4MiniflareOptions({rootPath: root, cf: false,
    telemetry: {enabled: false}, workers: [{name: 'event-test', compatibilityDate: '2026-12-03', modules,
      serviceBindings: {ASSETS: () => { assetCalls++; return new RuntimeResponse('static'); }}
    }]
  }));
  t.after(() => runtime.dispose());
  const worker = await runtime.getWorker('event-test');
  // Miniflare's local transport accepts local Origin values. The collector's
  // production-origin cases are exercised directly above without that proxy.
  const localOrigin = 'http://localhost';
  const response = await worker.fetch(localOrigin + '/api/events', {method: 'POST',
    headers: {origin: localOrigin, 'content-type': 'application/json'}, body: JSON.stringify(event)});
  assert.equal(response.status, 204);
  assert.equal(assetCalls, 0);
  assert.equal((await worker.fetch(origin + '/api/events')).status, 405);
  assert.equal(await (await worker.fetch(origin + '/lahja-teinille/')).text(), 'static');
  assert.equal(assetCalls, 1);
});

test('QA funnel events admit only bounded viewport and public tool context', () => {
  const valid = [
    {name: 'finder_start', page: '/', surface: 'finder'},
    {name: 'finder_first_result_view', page: '/', surface: 'finder', idea_id: event.idea_id, budget: 20},
    {name: 'guide_finder_open', page: '/lahja-alle-20-euroa/', surface: 'guide', recipient: '', interest: 'yllata', budget: 20},
    {name: 'voucher_preview', page: '/tulostettava-lahjakortti/', surface: 'voucher', template: 'hetki'}
  ];
  for (const context of valid) {
    const row = {version: 1, viewport: 'compact', ...context};
    assert.equal(validEvent(row), true);
    assert.equal(validEvent({...row, viewport: '390x844'}), false);
    assert.equal(validEvent({...row, text: 'private'}), false);
  }
  assert.equal(validEvent({version: 1, ...valid[3], format: 'png'}), false);
});

test('private daily counters group only public commerce dimensions and expire old days', async t => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const modules = ['index.mjs', 'events.mjs', 'event-catalog.mjs', 'daily-counts.mjs'].map(file => ({
    type: 'ESModule', path: path.join(root, 'worker', file),
    contents: readFileSync(path.join(root, 'worker', file), 'utf8')
  }));
  // Readback exists only inside this local test harness.
  modules.unshift({type: 'ESModule', path: path.join(root, 'scripts/__count-test.mjs'), contents: `
    import handler, {DailyCounts} from '../worker/index.mjs';
    export class TestCounts extends DailyCounts {
      async fetch(request) {
        if (request.method === 'POST') return super.fetch(request);
        this.sql.exec("INSERT INTO totals VALUES ('2001-01-01','/','page_view','','',1)");
        await this.alarm();
        if (new URL(request.url).pathname === '/qa/layout') {
          return Response.json(this.sql.exec("SELECT name,viewport,n FROM by_layout ORDER BY name,viewport").toArray());
        }
        return Response.json(this.sql.exec('SELECT * FROM totals ORDER BY name').toArray());
      }
    }
    export default {fetch(request, env, ctx) {
      if (['/qa','/qa/layout'].includes(new URL(request.url).pathname)) {
        return env.DAILY_COUNTS.get(env.DAILY_COUNTS.idFromName('commerce')).fetch(request);
      }
      return handler.fetch(request, env, ctx);
    }};`});
  const runtime = new Miniflare(convertV4MiniflareOptions({rootPath: root, cf: false,
    telemetry: {enabled: false}, workers: [{name: 'counter-test', compatibilityDate: '2026-12-03', modules,
      durableObjects: {DAILY_COUNTS: {className: 'TestCounts', useSQLite: true}}
    }]
  }));
  t.after(() => runtime.dispose());
  const worker = await runtime.getWorker('counter-test');
  const origin = 'http://localhost';
  const send = async payload => (await worker.fetch(origin + '/api/events', {method: 'POST',
    headers: {origin, 'content-type': 'application/json'}, body: JSON.stringify(payload)})).status;
  const click = {...event, page: '/lahja-pelaajalle/', placement: 'hobby-picker', idea_id: 'pelaaminen-1'};
  assert.equal(await send({...click, text: 'private'}), 400);
  assert.equal(await send({...click, viewport: 'compact'}), 204);
  assert.equal(await send({...click, viewport: 'wide'}), 204);
  assert.equal(await send({name: 'page_view', version: 1, page: click.page}), 204);
  assert.equal(await send({...click, name: 'gift_save'}), 204);
  const rows = await (await worker.fetch(origin + '/qa')).json();
  assert.equal(rows.length, 3);
  assert.deepEqual(rows[0], {day: new Date().toISOString().slice(0,10), page: click.page,
    name: click.name, placement: click.placement, idea_id: click.idea_id, n: 2});
  assert.equal(rows[1].name, 'gift_save');
  assert.equal(rows[1].n, 1);
  assert.equal(rows[2].name, 'page_view');
  assert.equal(rows[2].n, 1);
  const card = {version:1, page:'/ystavanpaivakortti/', name:'card_pdf', viewport:'compact'};
  const text = {...card, page:'/lahjakortin-teksti/', name:'text_transfer', viewport:'wide'};
  for (const payload of [card,text]) {
    assert.equal(await send({...payload, message:'oma teksti'}),400);
    assert.equal(await send({...payload, page:'/'}),400);
    assert.equal(await send(payload),204);
  }
  assert.equal(await send({...card, name:'text_transfer'}),400);
  const layouts = await (await worker.fetch(origin + '/qa/layout')).json();
  assert.deepEqual(layouts.filter(row => row.name === click.name).map(row => row.viewport), ['compact','wide']);
  assert.ok(layouts.some(row => row.name === card.name && row.viewport === 'compact' && row.n === 1));
  assert.ok(layouts.some(row => row.name === text.name && row.viewport === 'wide' && row.n === 1));
});

test('age shortcuts, picker results and favorites comparisons are limited to the intended surfaces', () => {
  const age = {version:1, page:'/lahja-teinille/', name:'teen_age', surface:'guide', placement:'teen-15'};
  const filter = {...age, name:'teen_results', interest:'pelaaminen', reason:'filter', matched_count:6, shown_count:3, budget:30};
  const compare = {version:1, page:'/', surface:'favorites', name:'favorite_compare', shown_count:2};
  for (const e of [age,filter,compare,{...compare,shown_count:3},{...filter,placement:'teen-any'}]) assert.ok(validEvent(e));
  for (const e of [{...age,placement:'teen-any'},{...age,placement:'teen-18'}, {...age,page:'/'},
    {...filter,matched_count:2},{...filter,shown_count:4},{...filter,budget:35},{...filter,interest:'free text'},{...filter,interest:'kalastus'},
    {...compare,shown_count:4},{...compare,surface:'guide'},{...compare,idea_id:'askartelu-astro'},
    {...event,placement:'favorite-compare'}]) assert.equal(validEvent(e), false);
});
