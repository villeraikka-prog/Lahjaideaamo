import {countDaily} from './daily-counts.mjs';
export {DailyCounts} from './daily-counts.mjs';
import {collectEvent} from './events.mjs';

const timedGuidePaths = new Set([
  '/aineeton-joululahja',
  '/joululahja-alle-50-euroa',
  '/joululahja-tyokaverille',
  '/joululahja-ystavalle',
  '/lahja-kahvin-ystavalle',
  '/herkkulahja-jouluksi',
  '/tarjoukset'
].flatMap(route => [route, `${route}/`, `${route}/index.html`]));

// The optional clock is for local runtime tests. Production always uses server time.
export async function serveTimedGuide(request, env, now = Date.now()) {
  const { pathname } = new URL(request.url);
  if (!timedGuidePaths.has(pathname) || !['GET', 'HEAD'].includes(request.method)) {
    return env.ASSETS.fetch(request);
  }

  // A static-asset 304 or partial response must not preserve yesterday's offer.
  const requestHeaders = new Headers(request.headers);
  for (const name of ['if-none-match', 'if-modified-since', 'if-range', 'range']) {
    requestHeaders.delete(name);
  }
  requestHeaders.set('accept-encoding', 'identity');
  const assetRequest = new Request(request, { method: 'GET', headers: requestHeaders });
  const asset = await env.ASSETS.fetch(assetRequest);
  if (asset.status !== 200 || !asset.headers.get('content-type')?.includes('text/html')) {
    if (request.method === 'HEAD') {
      await asset.body?.cancel();
      return new Response(null, asset);
    }
    return asset;
  }

  const headers = new Headers(asset.headers);
  headers.set('cache-control', 'no-store');
  headers.set('cdn-cache-control', 'no-store');
  headers.set('cloudflare-cdn-cache-control', 'no-store');
  for (const name of ['etag', 'last-modified', 'content-length']) headers.delete(name);
  if (request.method === 'HEAD') {
    await asset.body?.cancel();
    return new Response(null, { status: 200, headers });
  }

  return new HTMLRewriter().on('[data-expires-at]', {
    element(element) {
      const expiresAt = Date.parse(element.getAttribute('data-expires-at') || '');
      const starts = element.getAttribute('data-starts-at');
      const startsAt = starts === null ? -Infinity : Date.parse(starts);
      if (!Number.isFinite(expiresAt) || !Number.isFinite(now) || !(startsAt <= now && now < expiresAt)) {
        element.remove();
      }
    }
  }).transform(new Response(asset.body, { status: 200, headers }));
}

export default {
  fetch(request, env, ctx) {
    if (new URL(request.url).pathname === '/api/events') {
      return collectEvent(request, event => {
        console.log(event);
        countDaily(env, ctx, event);
      });
    }
    return serveTimedGuide(request, env);
  }
};
