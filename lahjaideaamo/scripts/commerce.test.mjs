import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import path from 'node:path';
import {parseDocument} from 'htmlparser2';

const root = fileURLToPath(new URL('../', import.meta.url));
const additions = createRequire(import.meta.url)('../idea-affiliate-links.js');
const verifiedCatalogLinks = new Set(Object.values(additions)
  .filter(offer => offer.checked === true && offer.sponsored === true && typeof offer.url === 'string')
  .map(offer => offer.url));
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
      const legacyTracking = /trackmytarget\.com|kaalimato\.com\/\?a=|[?&](?:tag|awinaffid)=|[?&]a=525413\b/;
      assert.ok(verifiedCatalogLinks.has(href) || legacyTracking.test(href), file + ': ' + href);
    }
  }
});

test('Takeads guide links retain the issued CPA destination and the approved site origin', () => {
  const issuedLinks = new Set(Object.values(additions).filter(offer => offer.network === 'Takeads').map(offer => offer.url));
  const issuedLink = 'https://tatrck.com/h/0Hu30_ch0fye?model=cpa&s=lemmikit-3&url=https%3A%2F%2Fwww.yoursurprise.fi%2Fjuoma-astiat%2Fkuvamukit%2Fvalkoinen-muki';
  const dogGuide = pages.find(page => page.file === 'lahja-koiranomistajalle/index.html');
  assert.ok(dogGuide.nodes.some(node => node.name === 'a' && node.attribs.href === issuedLink));
  assert.ok(dogGuide.nodes.some(node => node.name === 'img' && node.attribs.src === '/tuote-yoursurprise-kuvamuki.webp' && /esimerkki/.test(node.attribs.alt)));
  for (const {file, nodes} of pages) for (const link of nodes.filter(node => node.name === 'a' && /^https:\/\/tatrck\.com\//.test(node.attribs?.href || ''))) {
    assert.ok(issuedLinks.has(link.attribs.href), file);
    assert.equal(link.attribs.referrerpolicy, 'origin', file);
    assert.match(link.attribs.rel || '', /\bsponsored\b/, file);
    assert.doesNotMatch(link.attribs.rel || '', /\bnoreferrer\b/, file);
  }
  for (const [file, ids] of Object.entries({
    'aineeton-lahja/index.html': ['elamykset-1', 'elamykset-lisa-6'],
    'lahja-kalastajalle/index.html': ['kalastus-7'],
    'lahja-kahdelle/index.html': ['elamykset-premium-1'],
    'lahja-urheilijalle/index.html': ['liikunta-lisa-7']
  })) {
    const guide = pages.find(page => page.file === file);
    for (const id of ids) {
      assert.ok(guide.nodes.some(node => node.name === 'a' && node.attribs.href === additions[id].url), file + ': ' + id);
      assert.ok(guide.nodes.some(node => node.name === 'img' && node.attribs.src === additions[id].image && node.attribs.alt), file + ': ' + id);
      const offerCard = guide.nodes.find(node => node.attribs?.['data-idea-id'] === id);
      assert.ok(offerCard, file + ': ' + id);
      assert.match(text(offerCard), /Linkki avaa .+ etusivun\. Hae /, file + ': ' + id);
      const affiliateAction = walk(offerCard).find(node => node.name === 'a' && node.attribs.href === additions[id].url);
      assert.match(text(affiliateAction), /^Etsi /, file + ': ' + id);
    }
  }
});

test('the removed competitor shopping routes do not return in editorial guides', () => {
  const excluded = /^(?:https?:\/\/)?(?:www\.)?(?:verkkokauppa\.com\/fi\/product\/|kauppa\.cruzbroker\.fi\/|proshop\.fi\/Projektori\/|gigantti\.fi\/product\/|karkkainen\.com\/verkkokauppa\/|fotoforma\.fi\/product\/|robotime\.fi\/product\/|antikka\.net\/tuote\/|seksikauppa\.fi\/|lautapelit\.fi\/product\/)/i;
  for (const {file, nodes} of pages) for (const link of nodes.filter(node => node.name === 'a')) {
    assert.doesNotMatch(link.attribs?.href || '', excluded, file);
  }
});
