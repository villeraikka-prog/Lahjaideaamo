import { readFile, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import titles from '../app.js';
import quality from '../gift-quality.js';

const origin = 'https://lahjaideaamo.fi';
const output = fileURLToPath(new URL('../dist/site/', import.meta.url));
const favorites = '/valitse-yksi-kolmesta/suosikit.json';
const protectedPaths = ['/kuvalahjat/', '/lahja-leipojalle/', '/kosmetiikkalahjat/', '/aineeton-lahja/', '/blog/avaa-kun-kirjeet-ystavalle/'];
const paths = xml => Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), m => {
  const url = new URL(m[1]);
  if (url.origin !== origin || !/^\/(?:[a-z0-9-]+\/)*$/.test(url.pathname)) throw Error('Invalid public path ' + url);
  return url.pathname;
});

export function compareRelease(next, previous) {
  const routes = new Set(next.routes);
  const missing = [...new Set([...protectedPaths, ...previous.routes])].filter(p => !routes.has(p));
  const gifts = new Set(next.ids);
  const lost = previous.ids.filter(id => !gifts.has(id));
  if (missing.length || lost.length || next.active < 574 || routes.size < 108) {
    throw Error('Release blocked. Missing pages: ' + missing.join(', ') +
      '. Missing saved IDs: ' + lost.join(', ') + '. Active gifts: ' + next.active + '. URLs: ' + routes.size);
  }
}

async function live(path) {
  const res = await fetch(origin + path + '?release-check=' + Date.now(), {
    redirect: 'error', signal: AbortSignal.timeout(20000), headers: {'cache-control':'no-cache'}
  });
  if (!res.ok) throw Error(path + ' verification failed: ' + res.status);
  return res.text();
}

export async function checkRelease(compareLive = false) {
  const routes = paths(await readFile(join(output,'sitemap.xml'),'utf8'));
  const published = JSON.parse(await readFile(join(output,favorites),'utf8'));
  const ids = Object.keys(titles);
  const next = {routes, ids:Object.keys(published), active:Object.keys(quality).length};
  compareRelease(next, {routes:[], ids:[...ids, ...Object.keys(quality)]});
  await Promise.all(routes.map(async path => {
    const file = join(output, path, 'index.html');
    if (!(await stat(file)).size) throw Error('Empty page ' + path);
  }));
  const hub = await readFile(join(output,'lahjaoppaat/index.html'),'utf8');
  for (const route of protectedPaths.slice(0,3)) {
    if (!hub.includes(route)) throw Error('Missing guide link ' + route);
  }
  if (!(await readFile(join(output,'aineeton-lahja/index.html'),'utf8')).includes('id="kolme-vaihtoehtoa"'))
    throw Error('Missing three-choice guide section');
  if (compareLive) {
    const [xml, json] = await Promise.all([live('/sitemap.xml'),live(favorites)]);
    const before = {routes:paths(xml), ids:Object.keys(JSON.parse(json))};
    if (!before.routes.length || !before.ids.length) throw Error('Empty production baseline');
    compareRelease(next,before);
  }
  console.log('Release checked:',routes.length,'URLs,',ids.length,'gift IDs,',next.active,'active.',compareLive ? 'Compared with production.' : '');
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await checkRelease(true);
