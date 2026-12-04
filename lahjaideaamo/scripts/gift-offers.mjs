import offers from '../trade-gifts.js';

const byKey = new Map(offers.map(offer => [offer.key, offer]));
const euros = new Intl.NumberFormat('fi-FI', {style: 'currency', currency: 'EUR'});
const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

export function fillGiftOffers(html, {article = false} = {}) {
  return html.replace(/<!-- gift-offer: ([\w-]+)(?: href=(https:\/\/[^\s]+))? -->/g, (_, key, placementUrl) => {
    const offer = byKey.get(key);
    if (!offer) throw new Error('Unknown gift offer: ' + key);
    if (offer.unavailableSince) return '';
    const href = escape(placementUrl || offer.guideHref);
    const link = '<a rel="sponsored" href="' + href + '">' + escape(offer.shop) + ' – ' +
      escape(offer.title) + ' (mainoslinkki)</a>';
    const magazine = offer.shop === 'Lehtitukku';
    const cost = (offer.fromPrice ? 'alkaen ' : '') + euros.format(offer.total) + (magazine ? '' : ' postitettuna');
    const action = magazine ? 'Katso lahjatilaus' : 'Katso tuote';
    if (article) return '<p>' + link + '. ' + escape(offer.note) + ' ' + cost + '. Hinta tarkistettu 3.12.2026.</p>';
    return '<div class="guide-shop-offer"><img src="/tuote-tt-' + key + '.webp" width="640" height="500" loading="lazy" alt="">' +
      '<div><p><strong>' + escape(offer.title) + '</strong> · ' + cost + '</p><p>' + escape(offer.text) + '</p>' +
      '<p>' + escape(offer.note) + '</p><p><a rel="sponsored" href="' + href + '">' +
      action + ' – ' + escape(offer.shop) + ' (mainoslinkki)</a></p><small>Hinta tarkistettu 3.12.2026.</small></div></div>';
  });
}

