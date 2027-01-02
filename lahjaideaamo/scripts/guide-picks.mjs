import {childSelection, childExtras} from './child-picks.mjs';
import {teenSelection} from './teen-picks.mjs';
import {favoriteControl, pickFavoriteId} from './guide-favorites.mjs';
import {existsSync, readFileSync} from 'node:fs';
import {getElementsByTagName} from 'domutils';
import {parseDocument} from 'htmlparser2';
import catalog from '../idea-affiliate-links.js';
import tradeGifts from '../trade-gifts.js';
import {addrevenueGuideUrl, getPartnerGuideLink, taggedPartnerUrl} from './partner-offers.mjs';

const readJson = name => JSON.parse(readFileSync(new URL('../content/' + name + '.json', import.meta.url), 'utf8'));
const guides = readJson('guide-picks');
// The former campaign has no reliable FI sales tracking. Keep the actual gift card.
const directShirt = 'https://www.spreadshirt.fi/suunnittele/lahjat/lahjakortteja';
const descriptions = readJson('guide-descriptions');
const hobbies = readJson('hobby-picks');
const extras = readJson('guide-pick-extras');
const trade = new Map(tradeGifts.map(offer => [offer.key, offer]));
const sourceLinks = new Map();
const euros = new Intl.NumberFormat('fi-FI', {style: 'currency', currency: 'EUR'});
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const localImage = /^[\w-]+\.(?:webp|jpe?g|png|svg)$/i;
const partnerImageHosts = new Set(['cdn.coolstuff.com', 'cdn.shopify.com', 'images.matas.dk',
  'plytix-files.com', 'www.nordicnest.fi', 'www.proshop.fi', 'younameit.fi']);
const validKey = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const excludedSlugs = new Set(['lahjaoppaat', 'tarjoukset', 'tietoa', 'tietosuoja',
  'onnittelukortti', 'lahjakortin-teksti', 'ystavanpaivakortti', 'tulostettava-lahjakortti', 'valitse-yksi-kolmesta', 'yhteislahjalaskuri', 'secret-santa-arvonta']);

export function checkGuideCoverage(slugs) {
  const missing = slugs.filter(slug => !excludedSlugs.has(slug) && !Object.hasOwn(guides, slug));
  const unknown = Object.keys(guides).filter(slug => !slugs.includes(slug) || excludedSlugs.has(slug));
  if (missing.length || unknown.length) throw new Error('Guide selection coverage: missing ' + missing + '; unknown ' + unknown);
}

function imagePath(file) {
  if (file?.startsWith('https://')) {
    const url = new URL(file);
    if (!partnerImageHosts.has(url.host) || url.username || url.password) {
      throw new Error('Unapproved partner guide image: ' + file);
    }
    return url.href;
  }
  if (!localImage.test(file || '') || !existsSync(new URL('../' + file, import.meta.url))) {
    throw new Error('Missing local guide image: ' + file);
  }
  return '/' + file;
}

function sourceHref([slug, fragment]) {
  if (!sourceLinks.has(slug)) {
    const file = readFileSync(new URL('../' + slug + '/index.html', import.meta.url), 'utf8');
    const links = getElementsByTagName('a', parseDocument(file).children);
    sourceLinks.set(slug, links
      .filter(node => (node.attribs.rel || '').split(/\s+/).includes('sponsored'))
      .map(node => node.attribs.href));
  }
  const matches = [...new Set(sourceLinks.get(slug).filter(href => href?.includes(fragment)))];
  if (matches.length !== 1) throw new Error('Unresolved sponsored link in ' + slug + ': ' + fragment);
  return matches[0];
}

function catalogPick(key, overrides = {}) {
  const offer = Object.hasOwn(catalog, key) ? catalog[key] : null;
  const direct = key === 'musiikki-kiertue-15' && offer?.network === 'Direct' &&
    offer.sponsored === false && offer.url === directShirt && offer.sourceUrl === directShirt;
  if (!offer?.checked || (!offer.sponsored && !direct) || offer.unavailableSince || !['exact', 'service'].includes(offer.matchType) ||
      !offer.checkedOn || !Number.isFinite(offer.price) || !offer.label) {
    throw new Error('Unverified catalogue guide selection: ' + key);
  }
  const price = euros.format(offer.price) + (offer.participants === 2 ? ' / 2 henkilöä' : offer.participants === 1 ? ' / henkilö' : '');
  return {
    shop: offer.shop,
    title: offer.titleOverride || offer.productTitle,
    text: offer.textOverride,
    image: offer.image?.startsWith('/') ? offer.image.slice(1) : offer.image,
    imageAlt: offer.imageAlt,
    illustration: offer.imageCaption === 'Kuvituskuva',
    href: offer.guideHref || offer.url,
    sponsored: offer.sponsored,
    label: offer.label,
    price,
    priceDate: offer.checkedOn,
    ...overrides
  };
}

function tradePick(key) {
  const offer = trade.get(key);
  if (!offer || offer.unavailableSince) throw new Error('Unverified TradeTracker guide selection: ' + key);
  const label = (offer.shop === 'Lehtitukku' ? 'Katso lahjatilaus' : 'Katso lahja') + ' – ' + offer.shop;
  return {
    tradeId: offer.theme + '-' + key,
    shop: offer.shop, title: offer.title, text: offer.text, note: offer.note, image: 'tuote-tt-' + key + '.webp',
    label, price: (offer.fromPrice ? 'alkaen ' : '') + euros.format(offer.price),
    priceDate: offer.checkedOn || '3.12.2026', href: offer.guideHref
  };
}

function extraPick(key) {
  const config = Object.hasOwn(extras, key) ? extras[key] : null;
  if (!config) throw new Error('Unknown editorial guide selection: ' + key);
  if (config.catalog) return catalogPick(config.catalog, config);
  // Use the full issued URLs. A saved guide pick is a separate placement.
  const href = config.issuedLinks ? config.issuedLinks.suosikit
    : config.partner ? getPartnerGuideLink(config.partner).trackingUrl : sourceHref(config.source);
  return {...config, href, label: config.label || 'Katso lahja – ' + config.shop};
}

// Only replace references on known TradeTracker link formats for our own channel.
// The encoded destination and program/creative/channel IDs stay byte-for-byte intact.
export function tradeReference(href, slug, key) {
  const url = new URL(href);
  const query = url.searchParams;
  if (!validKey.test(slug) || !validKey.test(key)) throw Error('Invalid public reference');
  const ref = slug + '--' + key;
  if ((url.pathname === '/c' || url.origin === 'https://tc.tradetracker.net' && url.pathname === '/') &&
      query.get('a') === '525413' && query.has('u') &&
      /^(?:(?:opas|fi)-[a-z0-9-]+)?$/.test(query.get('r') ?? 'missing')) {
    return href.replace(/([?&]r=)[^&]*/, '$1' + ref);
  }
  if (url.hostname === 'www.virtasenkauppa.fi' && url.pathname === '/tradetracker/' &&
      /^25224_12_525413_(?:(?:opas|fi)-[a-z0-9-]+)?$/.test(query.get('tt')) && query.has('r')) {
    return href.replace(/([?&]tt=25224_12_525413_)[^&]*/, '$1' + ref);
  }
  return href;
}

export function resolveGuidePick(slug, reference) {
  const [kind, key] = reference.split(':');
  if (!validKey.test(key || '') || !['c', 't', 'x'].includes(kind)) {
    throw new Error('Invalid guide selection ' + reference + ' in ' + slug);
  }
  const pick = kind === 'c' ? catalogPick(key) : kind === 't' ? tradePick(key) : extraPick(key);
  if (!pick.title || !pick.text || !pick.label) throw new Error('Incomplete guide selection: ' + reference);
  if (slug === 'lahja-koiranomistajalle' && key === 'lemmikit-3') pick.href = sourceHref([slug, 's=opas-koira-muki&']);
  if (slug === 'kuvalahjat' && key === 'lemmikit-3') {
    pick.href = 'https://tatrck.com/h/0Hu30_ch0fye?url=https%3A%2F%2Fwww.yoursurprise.fi%2Fjuoma-astiat%2Fkuvamukit%2Fvalkoinen-muki&s=kuvalahjat-muki&model=CPA';
  }
  const url = new URL(pick.href);
  if (pick.sponsored === false ? key !== 'musiikki-kiertue-15' || pick.href !== directShirt
    : url.protocol !== 'https:' || !url.search) throw new Error('Invalid guide destination: ' + reference);
  if (pick.issuedLinks && !Object.hasOwn(pick.issuedLinks, slug)) throw Error('Missing issued link for ' + slug + '/' + key);
  const href = pick.issuedLinks ? pick.issuedLinks[slug]
    : url.origin === 'https://addrevenue.io' ? addrevenueGuideUrl(pick.href, slug, key)
    : url.pathname === '/t/t' && url.searchParams.has('as') ? taggedPartnerUrl(pick.href, slug, key)
    : tradeReference(pick.href, slug, key);
  return {...pick, key, reference, image: imagePath(pick.image), href, originalHref: pick.href};
}

export function guideSelection(slug) {
  const entry = Object.hasOwn(guides, slug) ? guides[slug] : null;
  if (!entry) return null;
  const [cover, ...references] = entry;
  if (references.length < 2 || references.length > 3 || new Set(references).size !== references.length) {
    throw new Error('Expected two or three different recommendations: ' + slug);
  }
  const picks = references.map(reference => resolveGuidePick(slug, reference));
  return {cover: imagePath(cover), picks};
}

// Reuse existing product records, including their original price evidence and images.
function hobbySelection(slug, picks) {
  const budget = slug === 'lahja-alle-20-euroa' || slug === 'lahja-alle-50-euroa';
  const {question, topics} = slug === 'lahja-alle-20-euroa' ? {
    question: 'Valitse hintaväli',
    topics: [
      ['Alle 10 €', 'Hinnat ilman toimituskuluja.', ['kirjat-kuvamerkki','kirjat-pakohuonekirja','pelaaminen-snes-muki']],
      ['10–14,99 €', 'Hinnat ilman toimituskuluja.', ['kahvi-kaakaotikut','lautapelit-1','pelaaminen-iq']],
      ['15–19,99 €', 'Hinnat ilman toimituskuluja.', ['askartelu-glow-kristallit','pelaaminen-3','kauneus-maskipaja']]
    ]
  } : hobbies[slug];
  const options = new Map(picks.map(item => [item.key, item]));
  for (const [, , keys] of topics) {
    for (const key of keys) {
      if (options.has(key)) continue;
      const prefix = Object.hasOwn(extras, key) ? 'x' : trade.has(key) ? 't' : 'c';
      options.set(key, resolveGuidePick(slug, prefix + ':' + key));
    }
  }
  const experiences = slug === 'elamyslahjat';
  const choices = experiences
    ? [...topics, ['Kaikki paikkakunnat', 'Elämykset edullisimmasta kalleimpaan.', [...options.keys()]]]
    : topics;
  const limits = experiences ? [15, 20, 30, 50, 100, 150, 210] : [20, 30, 50, 100];
  const groupControl = experiences
    ? '<div class="hobby-limits"><label class="hobby-price">Osallistujia<select name="party">' +
      '<option value="">Ei rajaa</option>' + Array.from({length:10}, (_, i) =>
        '<option value="' + (i+1) + '">' + (i+1) + '</option>').join('') + '</select></label>'
    : '';
  const controls = '<h2 id="lahjaehdotukset">Lahjaehdotukset</h2>' +
    (slug === 'lahja-pelaajalle' ? '<p>Ostatko peliä tai lahjakorttia? <a href="#alustat">Tarkista pelitili ja lahjakortti taulukosta</a>.</p>' : '') +
    '<form class="hobby-picker" hidden' + (budget ? ' data-budget' : '') + (slug === 'lahja-alle-20-euroa' ? ' data-bands' : '') + (experiences ? ' data-show-matches' : '') + '>' +
    '<fieldset><legend>' + escape(question) + '</legend>' +
    '<div class="hobby-options">' + choices.map(([label, hint, keys], i) =>
      '<label><input type="radio" name="topic" value="' + i + '" data-hint="' + escape(hint) +
      '"' + (slug === 'lahja-pelaajalle' ? ' data-platform="' + escape(label) + '"' : '') +
      ' data-keys="' + keys.join(' ') + '"><span>' + escape(label) + '</span></label>').join('') +
    '</div></fieldset>' + groupControl + '<label class="hobby-price">' + (experiences ? 'Budjetti yhteensä' : 'Enimmäishinta') + '<select name="limit">' +
    '<option value="">Ei rajaa</option>' + limits.map(n => '<option value="' + n + '">' + n + ' €</option>').join('') +
    '</select></label>' + (experiences ? '</div>' : '') + '<div class="hobby-summary"><output aria-live="polite"></output>' +
    (slug === 'lahja-pelaajalle' ? '<a href="#alustat" data-platform-link hidden></a>' : '') +
    '<button type="reset" disabled>Tyhjennä valinnat</button></div></form>' +
    '<script defer src="/hobby-picker.js"></script>';
  const items = [...options.values()].map((item, index) => {
    const cents = parsePrice(item.price);
    if (!cents || !item.priceDate) throw Error('Missing hobby price: ' + item.key);
    const filter = ' data-cents="' + cents + '"' + (index < picks.length ? ' data-default' : ' hidden');
    if (!experiences) return {...item, filter};
    const [min, max, rate = 'group'] = hobbies[slug].groups[item.key] ?? [];
    if (!min || min > max || !max || max > 10 || !['group','tickets','shoes'].includes(rate)) {
      throw Error('Missing or invalid group size: ' + item.key);
    }
    return {...item, filter: filter + ' data-min="' + min + '" data-max="' + max + '" data-rate="' + rate + '"'};
  });
  return {controls, items};
}

function parsePrice(price) {
  const number = /^(?:alkaen )?(\d+)(?:,(\d{2}))?\s*€/.exec(price);
  return number && Number(number[1]) * 100 + Number(number[2] || 0);
}

// The card title and shop label already identify the item. Keep the deciding detail.
const shortCopy = new Map([
  ['pelit', {text: 'Määräaikainen lahjatilaus pelaajalle, joka seuraa peliuutisia ja lukee arvosteluja.', note: null}],
  ['hevoshullu', {text: 'Kolmen kuukauden määräaikainen lahjatilaus hevosista ja sarjakuvista innostuneelle.', note: null}],
  ['pelaaminen-3', {text: 'Star Wars -fanille paikka puhelimelle tai peliohjaimelle pelien välissä.'}],
  ['koti-0', {text: 'Vihreä tunnelmavalo yöpöydälle tai hyllyyn. Varaa lampulle 34 cm korkeutta.'}],
  ['elamykset-4', {text: 'Ajovuoro yhdelle VM Karting Centerin sisäradalla Vantaalla. Opastus ja lainakypärä sisältyvät hintaan.'}],
  ['korut-perhoskaulakoru', {text: 'Siro violetti perhonen hopeaketjussa. Tarkista ketjun pituus ennen tilausta.'}],
  ['aksolotli', {text: 'Väriä vaihtava yövalo Minecraftin vedenalaisten maailmojen rakentajalle.'}],
  ['musiikki-3', {text: 'Puisen ukulelen voi koristella itse ennen ensimmäistä soittotuntia.'}],
  ['lautapelit-lisa-4', {text: 'Nopea kaksinpeli, jossa yritetään singota omat nappulat vastustajan puolelle.'}],
  ['kauneus-depend-crystal-nail-art', {text: 'Kynsien koristeluun lakka, päällyslakka, tarroja ja pieniä koristeita samassa paketissa.'}]
]);

function renderPick(pick, slug) {
  if (!pick.filter?.includes('data-topics') && shortCopy.has(pick.key)) pick = {...pick, ...shortCopy.get(pick.key)};
  const {key, title, image, imageAlt, href, label, price, priceDate, note, illustration} = pick;
  const text = descriptions[slug]?.[key] ?? pick.text;
  // Some affiliate redirects land on the storefront. Keep the exact item accessible as well.
  const productPage = pick.productPage;
  if (productPage && (new URL(href).searchParams.get('url') !== productPage || new URL(productPage).protocol !== 'https:')) {
    throw new Error('Unmatched product page: ' + key);
  }
  const direct = productPage ? ' <a href="' + escape(productPage) + '">Suoraan tuotteeseen</a>' : '';
  const action = pick.shop && (label.length > 35 || /^Katso (tuote|lahja) [–—]/.test(label) || pick.filter?.includes('data-cents'))
    ? 'Katso kaupasta · ' + pick.shop : label.replace('floristin kukkatuote', 'kukkakimppu');
  const commercial = pick.sponsored !== false;
  const attributes = commercial ? ' rel="sponsored" referrerpolicy="origin"' : '';
  const favorite = pickFavoriteId(pick);
  const favoriteAttr = favorite ? ' data-idea-id="' + escape(favorite) + '" data-favorite-id="' + escape(favorite) + '"' : '';
  const priceLabel = price && priceDate ? '<small>Hinta tarkistettu ' + escape(priceDate) + '.</small>' : '<small aria-hidden="true"></small>';
  return '<article class="guide-selection-card" id="lahjaehdotus-' + key + '" data-guide-selection="' + key +
    '" data-guide-offer="' + key + '"' + favoriteAttr + (pick.filter || '') + '>' +
    '<figure class="guide-selection-image"><img src="' + escape(image) +
    '" sizes="(max-width: 640px) 118px, (max-width: 1050px) 240px, 360px" loading="lazy" decoding="async" alt="' +
    escape(imageAlt || title) + '">' + (illustration ? '<figcaption>Kuvituskuva</figcaption>' : '') + '</figure>' +
    '<div class="guide-selection-copy"><div class="guide-selection-heading"><h3>' + escape(title) + '</h3>' +
    (price ? '<p class="guide-selection-price">' + escape(price) + '</p>' : '') + '</div>' +
    '<div class="guide-selection-details">' +
    (pick.badge ? '<strong class="shop-delivery">' + escape(pick.badge) + '</strong>' : '') + '<p>' + escape(text) + direct + '</p>' +
    (note ? '<p class="guide-selection-note">' + escape(note) + '</p>' : '') + '</div>' +
    '<div class="guide-selection-shop"><a href="' + escape(href) + '"' + attributes + ' aria-label="' +
    escape(action) + (commercial ? ' (mainoslinkki)' : '') + ', ' + escape(title) + '">' + escape(action) +
    (commercial ? ' <span>(mainoslinkki)</span>' : '') + '</a>' + priceLabel + '</div>' + (favorite ? favoriteControl(favorite, title) : '') + '</div></article>';
}

function withoutRepeatedCards(html, picks) {
  // Leave anchor targets, comparisons, favourites and time-limited offers in place.
  const cards = getElementsByTagName('div', parseDocument(html, {withStartIndices: true, withEndIndices: true}).children)
    .filter(node => (node.attribs.class || '').split(/\s+/).includes('guide-shop-offer') &&
      !node.attribs.id && !node.attribs['data-partner-offer'] && !node.attribs['data-favorite-id']);
  const replacements = [];
  for (const card of cards) {
    const shopping = getElementsByTagName('a', card.children);
    if (shopping.length !== 1 || !(shopping[0].attribs.rel || '').split(/\s+/).includes('sponsored') ||
        getElementsByTagName('button', card.children).length) continue;
    const key = card.attribs['data-guide-offer'];
    const link = shopping[0].attribs.href;
    const pick = picks.find(item => {
      if (item.originalHref !== link && item.href !== link) return false;
      return !key || key === item.key || key === item.sourceOfferKey;
    });
    if (!pick) continue;
    replacements.push({
      start: card.startIndex,
      end: card.endIndex + 1,
      text: '<p class="guide-selection-reference"><a href="#lahjaehdotus-' + pick.key + '">Katso lahjan tiedot – ' + escape(pick.title) + '</a></p>'
    });
  }
  for (const item of replacements.sort((a, b) => b.start - a.start)) {
    html = html.slice(0, item.start) + item.text + html.slice(item.end);
  }
  return html;
}

export function applyGuideSelection(html, slug, {cover, picks, controls}) {
  const picker = slug === 'lahja-teinille' ? teenSelection(slug, picks, resolveGuidePick, parsePrice)
    : Object.hasOwn(hobbies, slug) || slug === 'lahja-alle-20-euroa' ? hobbySelection(slug, picks) : childSelection(slug, picks, resolveGuidePick, parsePrice);
  html = withoutRepeatedCards(html, picker?.children ? picker.items : picks);
  const hero = /<header\b[^>]*class="[^"]*\bguide-hero\b[^"]*"[^>]*>([\s\S]*?)<\/header>/;
  const intro = html.match(/<meta name="description" content="([^"]+)">/)?.[1];
  if (!hero.test(html) || !intro || !html.includes('class="guide-content"')) {
    throw new Error('Missing guide layout landmark: ' + slug);
  }
  const contentTarget = html.replace('class="guide-content"', 'class="guide-content" id="oppaan-sisalto"');
  return contentTarget.replace(hero, (_, body) => {
    const copy = body.match(/^\s*<div>([\s\S]*)<\/div>\s*<img\b[^>]*>\s*$/)?.[1] || body;
    if (/<img\b/.test(copy)) throw new Error('Unexpected image structure in guide cover: ' + slug);
    const hasIntro = [...copy.matchAll(/<p\b[^>]*>/g)].some(([tag]) => !/guide-date|guide-kicker|commercial-note/.test(tag));
    const withIntro = hasIntro ? copy : copy.replace('</h1>', '</h1><p class="guide-intro">' + intro + '</p>');
    // The guide includes permanent picks even when a body offer expires.
    // Keep the notice in its original position, independent of individual shops.
    const notice = '<p class="guide-date commercial-note">Opas sisältää mainoslinkkejä. Jos ostat linkin kautta, Lahjaideaamo voi saada palkkion.</p>';
    const existing = /<p class="guide-date commercial-note"[^>]*>[^<]*<\/p>/;
    const disclosed = existing.test(withIntro) ? withIntro.replace(existing, notice) : withIntro + notice;
    const navigation = controls ? '<nav class="guide-edition-nav" aria-label="Siirry vertailuun"><a href="#vertaile">Vertaa lahjakortteja</a><a href="#vertailu">Tarkista toimitustapa</a></nav>' : copy.includes('class="guide-shortcuts"') ? '' :
      '<nav class="guide-edition-nav" aria-label="Siirry oppaassa">' +
      '<a href="#lahjaehdotukset">Katso lahjaehdotukset</a><a href="#oppaan-sisalto">Lue opas</a></nav>';
    return '<header class="guide-hero guide-edition-hero"><div>' + disclosed + navigation + '</div>' +
      '<img src="' + escape(cover) + '" sizes="(max-width: 640px) calc(100vw - 32px), (max-width: 1050px) 42vw, 520px" alt="" fetchpriority="high" decoding="async"></header>' +
      '<section class="guide-selection" aria-labelledby="lahjaehdotukset" data-guide-placement="quick-picks">' +
      (picker?.controls || controls || '<h2 id="lahjaehdotukset">Lahjaehdotukset</h2>') +
      '<div class="guide-selection-grid" data-count="' + picks.length + '">' +
      (picker?.items || picks).map(pick => renderPick(pick, slug)).join('\n') + '</div>' + (picker?.children ? childExtras : '') + '</section>';
  });
}
