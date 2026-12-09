import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {parseDocument} from 'htmlparser2';

const root = fileURLToPath(new URL('../', import.meta.url));
const files = ['index.html', ...readdirSync(root, {withFileTypes: true})
  .filter(entry => entry.isDirectory())
  .map(entry => entry.name + '/index.html')
  .filter(file => existsSync(path.join(root, file)))];
const walk = node => [node, ...(node.children || []).flatMap(walk)];
const text = node => ['script', 'style'].includes(node.name) ? '' : node.type === 'text'
  ? node.data : (node.children || []).map(text).join(' ');
const pages = files.map(file => ({file, nodes: walk(parseDocument(readFileSync(path.join(root, file), 'utf8')))}));

test('guide and article copy omits shipping charges from gift advice', () => {
  const shippingCosts = /toimituskulu|postikulu|postimaksu|kuljetusmaksu|noutomaksu|postitettuna|toimituksineen|toimituksesta\s+veloitetaan/iu;
  for (const {file, nodes} of pages) {
    const main = nodes.find(node => node.name === 'main');
    if (!main) continue;
    assert.doesNotMatch(text(main), shippingCosts, file);
  }
  for (const file of readdirSync(path.join(root, 'content')).filter(file => file.endsWith('.html'))) {
    const article = parseDocument(readFileSync(path.join(root, 'content', file), 'utf8'));
    assert.doesNotMatch(text(article), shippingCosts, 'content/' + file);
  }
});

test('shopping-option links use an affiliate route with a sponsored disclosure', () => {
  for (const {file, nodes} of pages) {
    const shopping = nodes.filter(node => (node.attribs?.class || '').split(/\s+/).includes('shopping-option'));
    for (const area of shopping) for (const link of walk(area).filter(node => node.name === 'a')) {
      const href = link.attribs?.href || '';
      if (!/^https?:/.test(href)) continue;
      assert.match(link.attribs.rel || '', /\bsponsored\b/, file + ': ' + href);
      assert.match(href, /trackmytarget\.com|kaalimato\.com\/\?a=|[?&](?:tag|awinaffid)=|[?&]a=525413\b/, file + ': ' + href);
    }
  }
});

test('the removed competitor shopping routes do not return in editorial guides', () => {
  const excluded = /^(?:https?:\/\/)?(?:www\.)?(?:verkkokauppa\.com\/fi\/product\/|kauppa\.cruzbroker\.fi\/|proshop\.fi\/Projektori\/|gigantti\.fi\/product\/|karkkainen\.com\/verkkokauppa\/|fotoforma\.fi\/product\/|robotime\.fi\/product\/|antikka\.net\/tuote\/|seksikauppa\.fi\/|lautapelit\.fi\/product\/)/i;
  for (const {file, nodes} of pages) for (const link of nodes.filter(node => node.name === 'a')) {
    assert.doesNotMatch(link.attribs?.href || '', excluded, file);
  }
});
