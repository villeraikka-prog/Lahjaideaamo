import {existsSync} from 'node:fs';
import catalog from '../idea-affiliate-links.js';
import offers from '../trade-gifts.js';
import {addrevenueGuideUrl, taggedPartnerUrl} from './partner-offers.mjs';

const byKey = new Map(offers.map(offer => [offer.key, offer]));
const euros = new Intl.NumberFormat('fi-FI', {style: 'currency', currency: 'EUR'});
const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

const marker = /<!-- (gift-offer|catalog-offer): ([\w-]+)(?: href=(https:\/\/[^\s]+))? -->/g;
const consecutiveMarkers = new RegExp(marker.source + '(?:\\s*' + marker.source + ')*', 'g');

function tradeOffer(key, placementUrl, article) {
  const offer = byKey.get(key);
  if (!offer) throw new Error('Unknown gift offer: ' + key);
  if (offer.unavailableSince) return '';
  const href = escape(placementUrl || offer.guideHref);
  const title = escape(offer.title);
  const shop = escape(offer.shop);
  const cost = (offer.fromPrice ? 'alkaen ' : '') + euros.format(offer.price);
  if (article) {
    return '<p><a rel="sponsored" href="' + href + '">' + shop + ' – ' + title + ' (mainoslinkki)</a>. ' +
      escape(offer.note) + ' ' + cost + '. Hinta tarkistettu ' + escape(offer.checkedOn || '3.12.2026') + '.</p>';
  }
  const action = offer.shop === 'Lehtitukku' ? 'Katso lahjatilaus' : 'Katso tuote';
  return '<div class="guide-shop-offer" data-guide-offer="' + key + '" data-idea-id="' + escape(offer.theme + '-' + key) + '">' +
    '<img src="/tuote-tt-' + key + '.webp" width="640" height="500" loading="lazy" decoding="async" alt="' + title + '">' +
    '<div><p class="guide-offer-price"><strong>' + title + '</strong> <span>' + cost + '</span></p><p>' + escape(offer.text) + '</p>' +
    '<p class="guide-offer-note">' + escape(offer.note) + '</p><p class="guide-offer-action"><a rel="sponsored" href="' + href + '">' +
    action + ' – ' + shop + ' (mainoslinkki)</a></p><small>Hinta tarkistettu ' + escape(offer.checkedOn || '3.12.2026') + '.</small></div></div>';
}

function catalogOffer(key, slug) {
  const offer = Object.hasOwn(catalog, key) ? catalog[key] : null;
  if (!slug || !offer?.checked || !offer.sponsored || !['exact', 'service'].includes(offer.matchType) ||
      !/^\/[\w-]+\.(?:webp|jpe?g|png)$/i.test(offer.image || '') || !Number.isFinite(offer.price) || !offer.checkedOn ||
      !offer.titleOverride || !offer.textOverride || !offer.label) {
    throw new Error('Incomplete guide recommendation: ' + key);
  }
  if (!existsSync(new URL('..' + offer.image, import.meta.url))) throw new Error('Missing product image: ' + key);
  const url = new URL(offer.url);
  if (url.protocol !== 'https:') throw new Error('Invalid affiliate destination: ' + key);
  const href = url.pathname === '/t/t' && url.searchParams.has('as')
    ? taggedPartnerUrl(offer.url, slug, key) : addrevenueGuideUrl(offer.url, slug, key);
  const title = escape(offer.titleOverride);
  const people = offer.participants === 2 ? ' / 2 henkilöä' : offer.participants === 1 ? ' / henkilö' : '';
  const cost = euros.format(offer.price) + people;
  return '<div class="guide-shop-offer" data-guide-offer="' + key + '" data-idea-id="' + key + '">' +
    '<img src="' + escape(offer.image) + '" loading="lazy" decoding="async" alt="' + escape(offer.imageAlt || offer.titleOverride) + '">' +
    '<div><p class="guide-offer-price"><strong>' + title + '</strong> <span>' + cost + '</span></p><p>' + escape(offer.textOverride) + '</p>' +
    '<p class="guide-offer-action"><a href="' + escape(href) + '" rel="sponsored" referrerpolicy="origin" aria-label="' +
    escape(offer.label) + ' (mainoslinkki), ' + title + '">' + escape(offer.label) + ' (mainoslinkki)</a></p>' +
    '<small>Hinta tarkistettu ' + escape(offer.checkedOn) + '.</small></div></div>';
}

export function fillGiftOffers(html, {article = false, slug} = {}) {
  return html.replace(consecutiveMarkers, group => {
    const cards = [...group.matchAll(marker)].map(([, type, key, placementUrl]) =>
      type === 'catalog-offer' ? catalogOffer(key, slug) : tradeOffer(key, placementUrl, article)
    ).filter(Boolean);
    return !article && cards.length > 1 ? '<div class="guide-offer-grid">' + cards.join('\n') + '</div>' : cards.join('\n');
  });
}
