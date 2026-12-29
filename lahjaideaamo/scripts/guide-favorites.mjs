import {readFileSync} from 'node:fs';
import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {parseDocument} from 'htmlparser2';
import {getText} from 'domutils';
import {taggedPartnerUrl} from './partner-offers.mjs';
import offers from '../trade-gifts.js';
import affiliateAdditions from '../idea-affiliate-links.js';

const config = JSON.parse(readFileSync(new URL('../content/guide-favorites.json', import.meta.url), 'utf8'));
export const guideFavoriteSlugs = new Set(['lahja-teinille', 'joululahja-teinille', 'lahja-teinipojalle', 'lahja-teinitytolle']);
export const guideFavoriteIdeas = config.ideas;
const byId = new Map(offers.map(offer => [offer.theme + '-' + offer.key, offer]));
const extraById = new Map(guideFavoriteIdeas.map(idea => [idea.id, idea]));
const hasClass = (node, name) => (node.attribs?.class || '').split(/\s+/).includes(name);
const walk = node => [node, ...(node.children || []).flatMap(walk)];
const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

// Match the product target, not a guide/finder placement's tracking parameter.
function productTarget(href) {
  const url = new URL(href);
  const target = url.searchParams.get('url') || url.searchParams.get('u') ||
    (/^https?:/.test(url.searchParams.get('r') || '') ? url.searchParams.get('r') : null);
  if (target) {
    if (/^https?:/.test(target)) return target.replace(/\/$/, '');
    return url.hostname + ':' + (url.searchParams.get('c') || '') + ':' + target.replace(/\/$/, '');
  }
  return url.href.replace(/\/$/, '');
}

function validateIdentity(card, id, key, slug) {
  const descendants = walk(card);
  const link = descendants.find(node => node.name === 'a' && (node.attribs.rel || '').split(/\s+/).includes('sponsored'));
  const expected = extraById.get(id)?.link || affiliateAdditions[id] || byId.get(id);
  if (!expected || !link || (link.attribs.href !== expected.guideHref &&
      productTarget(link.attribs.href) !== productTarget(expected.href || expected.url))) {
    throw new Error('Guide favourite product differs from its saved ID: ' + slug + '/' + key);
  }
  const cost = descendants.find(node => hasClass(node, 'teen-pick-price')) ||
    descendants.find(node => node.name === 'span' && hasClass(node.parent, 'guide-offer-price'));
  const amount = Number((getText(cost || {}).match(/\d+(?:[,.]\d+)?/)?.[0] || '').replace(',', '.'));
  const expectedPrice = extraById.get(id)?.maxPrice ?? affiliateAdditions[id]?.price ?? byId.get(id)?.price;
  if (!Number.isFinite(amount) || amount !== expectedPrice) {
    throw new Error('Guide favourite price or package differs from its saved ID: ' + slug + '/' + key);
  }
  if (card.attribs['data-idea-id'] && card.attribs['data-idea-id'] !== id) {
    throw new Error('Conflicting guide favourite ID: ' + slug + '/' + key);
  }
}

// A selection may represent a category or a different package. Only attach
// a save button when the saved product and price are the exact same.
const editorialIds = new Map();
export function pickFavoriteId(pick) {
  return matchingId(pick) || editorialIds.get(pick.key);
}

// Do not conflate an editorial selection with a different package in the finder.
export function prepareGuideFavorites(picks) {
  for (const pick of picks) {
    if (matchingId(pick) || editorialIds.has(pick.key)) continue;
    const id = 'guide-pick-' + pick.key;
    const card = /lahjakortti|antikvaari/.test(pick.key);
    const price = pick.price || 'Tarkista hinta kaupasta';
    const amount = Number(price.match(/\d+(?:,\d+)?/)?.[0]?.replace(',', '.'));
    const service = card || pick.key === 'urheiluhieronta';
    const category = pick.key === 'kukkalahetys-valikoima';
    editorialIds.set(pick.key, id);
    guideFavoriteIdeas.push({
      id, title: pick.title, text: pick.text, image: pick.image, imageAlt: pick.imageAlt || pick.title,
      imageCaption: pick.illustration ? 'Kuvituskuva' : 'Tuotekuva',
      types: [card ? 'kortti' : service ? 'elamys' : 'esine'], price,
      ...(Number.isFinite(amount) && !price.startsWith('alkaen') ? {maxPrice: amount} : {}),
      link: {url: new URL(pick.originalHref).pathname === '/t/t' ? taggedPartnerUrl(pick.originalHref, 'suosikit', pick.key) : pick.originalHref, label: pick.label, shop: pick.shop, sponsored: pick.sponsored !== false,
        ...(pick.productPage ? {productPage: pick.productPage} : {}),
        matchType: category ? 'category' : service ? 'service' : 'exact'}
    });
  }
}

function matchingId(pick) {
  const id = config.mappings[pick.key] || pick.catalog || pick.tradeId || pick.key;
  const item = extraById.get(id) || affiliateAdditions[id] || byId.get(id);
  const link = item?.link || item;
  const href = link?.href || link?.url;
  const price = item?.maxPrice ?? item?.price;
  if (!href || !pick.price || !Number.isFinite(price)) return null;
  const amount = Number(pick.price.match(/[0-9]+(?:[,.][0-9]+)?/)?.[0]?.replace(',', '.'));
  const sameItem = item.guideHref === pick.originalHref || productTarget(href) === productTarget(pick.originalHref);
  return amount === price && sameItem ? id : null;
}

export function favoriteControl(id, title) {
  return '\n<div class="guide-favorite-control" hidden><button type="button" class="guide-save-idea" data-favorite-id="' + escape(id) +
      '" data-favorite-title="' + escape(title) + '" aria-pressed="false" aria-label="Tallenna suosikkeihin – ' + escape(title) + '">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg>' +
      '<span class="guide-save-label">Tallenna</span></button><span class="guide-favorite-status" role="status" aria-live="polite" aria-atomic="true"></span></div>';
}

export function fillGuideFavorites(html, slug) {
  if (!guideFavoriteSlugs.has(slug)) return html;
  const tree = parseDocument(html, {withStartIndices: true, withEndIndices: true});
  const cards = walk(tree).filter(node => node.attribs?.['data-guide-offer'] &&
    (hasClass(node, 'teen-pick') || hasClass(node, 'guide-shop-offer')));
  const edits = [];
  for (const card of cards) {
    if (card.attribs['data-favorite-id']) continue;
    const key = card.attribs['data-guide-offer'];
    const id = config.mappings[key];
    if (!id) throw new Error('A stable favourite ID is needed for ' + slug + '/' + key);
    validateIdentity(card, id, key, slug);
    const descendants = walk(card);
    const heading = descendants.find(node => node.name === 'h3') ||
      descendants.find(node => node.name === 'strong' && hasClass(node.parent, 'guide-offer-price'));
    const title = getText(heading || {}).trim();
    const action = descendants.find(node => hasClass(node, 'teen-pick-action') || hasClass(node, 'guide-offer-action'));
    if (!title || !action || !Number.isInteger(action.endIndex)) throw new Error('Incomplete favourite card: ' + slug + '/' + key);
    const openingEnd = html.indexOf('>', card.startIndex);
    const attributes = ' data-favorite-id="' + escape(id) + '"' +
      (card.attribs['data-idea-id'] ? '' : ' data-idea-id="' + escape(id) + '"');
    edits.push({at: openingEnd, text: attributes});
    const control = favoriteControl(id, title);
    edits.push({at: action.endIndex + 1, text: control});
  }
  for (const edit of edits.sort((a, b) => b.at - a.at)) html = html.slice(0, edit.at) + edit.text + html.slice(edit.at);
  return html;
}

export async function writeGuideFavoritesCatalog(root) {
  if (guideFavoriteIdeas.some(idea => !/^guide-[a-z0-9-]+$/.test(idea.id))) throw new Error('Guide-only favourites require guide-prefixed IDs.');
  const text = '// Generated from content/guide-favorites.json. Existing finder IDs are never replaced.\n' +
    'const guideFavoriteIdeas = ' + JSON.stringify(guideFavoriteIdeas, null, 2) + ';\n' +
    "if (typeof window !== 'undefined') window.GUIDE_FAVORITE_IDEAS = guideFavoriteIdeas;\n" +
    "if (typeof module !== 'undefined') module.exports = guideFavoriteIdeas;\n";
  await writeFile(join(root, 'guide-favorites-catalog.js'), text);
}

export function favoriteAssets(html, slug) {
  if (slug === '') {
    const bundle = '<script src="/favorites-store.js" defer></script>\n  <script src="/guide-favorites-catalog.js" defer></script>\n  ';
    if (!html.includes('/favorites-store.js')) html = html.replace(/<script\b(?=[^>]*\bsrc=["']\/?app\.js["'])/, bundle + '<script');
  } else if ((guideFavoriteSlugs.has(slug) || html.includes('guide-favorite-control')) && !html.includes('/guide-favorites.js')) {
    html = html.replace('</head>', '<link rel="stylesheet" href="/guide-favorites.css">\n' +
      '<script defer src="/favorites-store.js"></script>\n<script defer src="/guide-favorites.js"></script>\n</head>');
  }
  return html;
}
