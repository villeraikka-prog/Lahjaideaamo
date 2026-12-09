import {readFile, readdir, stat} from 'node:fs/promises';
import {join, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import imageVariants from '../responsive-images.js';
import affiliateAdditions from '../idea-affiliate-links.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = resolve(process.argv[2] || join(root, 'dist/site'));
const limit = 250_000;
const uses = new Map();

function addImage(src, context) {
  if (!src || /^(?:https?:|data:|\/\/)/i.test(src)) return;
  const url = new URL(src, 'https://local.test/' + context);
  if (url.origin !== 'https://local.test') return;
  const path = url.pathname;
  if (!uses.has(path)) uses.set(path, new Set());
  uses.get(path).add(context);
}

async function scan(dir) {
  for (const entry of await readdir(dir, {withFileTypes: true})) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await scan(path);
    else if (entry.name.endsWith('.html')) {
      const html = await readFile(path, 'utf8');
      const context = relative(output, path);
      for (const [tag] of html.matchAll(/<img\b[^>]*>/gi)) {
        addImage(tag.match(/\bsrc\s*=\s*(["'])(.*?)\1/i)?.[2], context);
      }
    }
  }
}

await scan(output);
for (const [id, offer] of Object.entries(affiliateAdditions)) {
  if (!offer.unavailableSince && offer.image) addImage(offer.image, 'finder/' + id);
}

const oversized = [];
for (const [source, contexts] of uses) {
  const delivered = imageVariants[source]?.src || source;
  let bytes;
  try { bytes = (await stat(join(output, delivered.slice(1)))).size; }
  catch { continue; } // Missing-file checks belong to the separate asset integrity gate.
  if (bytes > limit) oversized.push({source, delivered, bytes, contexts: [...contexts]});
}
oversized.sort((a, b) => b.bytes - a.bytes);
console.log(JSON.stringify({checkedImages: uses.size, thresholdBytes: limit, oversized}, null, 2));
// Surface growth in the delivery payload without rejecting a deliberate visual.
if (oversized.length) console.warn('Image delivery review: ' + oversized.length + ' rendered image sources exceed ' + limit + ' bytes.');
