import {readFileSync} from 'node:fs';

const offers = JSON.parse(readFileSync(new URL('../content/partner-offers.json', import.meta.url), 'utf8'));
const byId = new Map(offers.map(offer => [offer.id, offer]));
const helsinkiDate = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Europe/Helsinki'});
const displayDate = new Intl.DateTimeFormat('fi-FI', {timeZone: 'Europe/Helsinki'});
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const validId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Each target is an approved channel link or a merchant deeplink using that same registered advertiser.
const guideLinks = {
  'interflora-kukkalahetys': {
    label: 'Selaa Interfloran kukkia',
    trackingUrl: 'https://in.interflora.fi/t/t?a=1099905546&as=2135692721&t=2&tk=1'
  },
  'interflora-avoin-kukkatuote': {
    label: 'Katso Interfloran avoin kukkatuote',
    trackingUrl: 'https://in.interflora.fi/t/t?a=1099905546&as=2135692721&t=2&tk=1&url=https%3A%2F%2Fshop.interflora.fi%2Ffi%2Ffi%2Fproduct%2F252'
  },
  'ruohonjuuri-suklaat': {
    label: 'Katso Ruohonjuuren suklaat',
    trackingUrl: 'https://to.ruohonjuuri.fi/t/t?a=1771797213&as=2135692721&t=2&tk=1&url=https%3A%2F%2Fwww.ruohonjuuri.fi%2Fcollections%2Fsuklaat-raakasuklaat-ja-raakakaakaot'
  },
  'partyking-makeiset': {
    label: 'Selaa Partykingin makeisia',
    trackingUrl: 'https://ion.partyking.fi/t/t?a=1954025329&as=2135692721&t=2&tk=1&url=https%3A%2F%2Fwww.partyking.fi%2Fmakeiset%2F'
  },
  'kahvikaveri-kahvit': {
    label: 'Selaa KahviKaverin kahveja',
    trackingUrl: 'https://on.kahvikaveri.fi/t/t?a=1893886427&as=2135692721&t=2&tk=1&url=https%3A%2F%2Fwww.kahvikaveri.fi%2Fc%2Fkahvi%2F'
  },
  'panda-tehtaanmyymala': {
    label: 'Selaa Pandan tehtaanmyymälää',
    trackingUrl: 'https://do.pandatehtaanmyymala.fi/t/t?a=1977150719&as=2135692721&t=2&tk=1'
  }
};

if (offers.length !== byId.size) throw new Error('Duplicate partner offer identifier.');
for (const offer of offers) {
  const startsAt = Date.parse(offer.startsAt);
  const expiresAt = Date.parse(offer.expiresAt);
  if (!validId.test(offer.id) || !Number.isFinite(startsAt) || !Number.isFinite(expiresAt) ||
      startsAt >= expiresAt || offer.lastDay !== helsinkiDate.format(expiresAt - 1)) {
    throw new Error('Invalid partner offer data for ' + offer.id);
  }
  if (offer.code && !/^[A-Z0-9-]+$/i.test(offer.code)) throw new Error('Invalid partner code for ' + offer.id);
}

export function getPartnerGuideLink(id) {
  if (!Object.hasOwn(guideLinks, id)) throw new Error('Unknown partner link: ' + id);
  return guideLinks[id];
}

export function addrevenueGuideUrl(href, slug, key) {
  const url = new URL(href);
  if (!slug || url.origin !== 'https://addrevenue.io' || url.pathname !== '/t' ||
      url.searchParams.get('c') !== '3473422' || url.searchParams.get('m') !== 'FI' ||
      url.searchParams.getAll('r').length !== 1 || !url.searchParams.get('r').startsWith('valitsin-')) return href;
  if (!validId.test(slug) || !validId.test(key)) throw new Error('Invalid Addrevenue guide reference');
  const ref = slug === 'kuvalahjat' && key === 'askartelu-omakuva' ? 'kuvalahjat-omakuva' : slug + '-' + key;
  return href.replace(/([?&]r=)[^&]*/, '$1' + ref);
}

export function taggedPartnerUrl(trackingUrl, placement, id, network = 'Adtraction') {
  if (network !== 'Adtraction') {
    // Network-issued URLs already include the placement. Never rebuild them as Adtraction links.
    const link = new URL(trackingUrl);
    const q = link.searchParams;
    const only = (key, value) => q.getAll(key).length === 1 && q.get(key) === value;
    if (network !== 'Awin' || link.origin !== 'https://www.awin1.com' || link.pathname !== '/cread.php' ||
        link.username || link.password || link.hash || !validId.test(id) || !validId.test(placement) ||
        !only('awinaffid', '3170904') || !only('clickref', placement) || !only('clickref2', id) ||
        !only('awinmid', '70572') || !only('ued', 'https://www.nettilamppu.fi/c/tarjoukset')) {
      throw new Error('Unverified partner offer link for ' + placement + '/' + id);
    }
    return trackingUrl;
  }
  const url = new URL(trackingUrl);
  const query = url.searchParams;
  if (url.protocol !== 'https:' || url.pathname !== '/t/t' || !/^\d+$/.test(query.get('a')) ||
      query.get('as') !== '2135692721' || query.get('t') !== '2' || query.get('tk') !== '1' ||
      !validId.test(placement) || !validId.test(id)) {
    throw new Error('Invalid Adtraction placement for ' + placement + '/' + id);
  }
  // Adtraction expects the destination to follow any EPI parameters.
  const destination = query.get('url');
  query.delete('url');
  query.set('epi', placement);
  query.set('epi2', id);
  if (destination) query.set('url', destination);
  return url.href;
}

function affiliateLink(trackingUrl, label, slug, id, className = '', network) {
  return `<a${className ? ' class="' + className + '"' : ''} href="${escape(taggedPartnerUrl(trackingUrl, slug, id, network))}" rel="sponsored" referrerpolicy="origin">${escape(label)} (mainoslinkki)</a>`;
}

// Decorative, local editorial images. Only a supplied campaign asset describes an actual offer.
const listingArt = new Map([
  ['elamyslahjat-joulukampanja', 'lahja-askartelu-paintparty'],
  ['ruohonjuuri-juuri-kolme', 'kortti-voide'],
  ['hemtex-joulutuotteet', 'artikkeli-joulupaketit-400'],
  ['kicks-joulukalenteri', 'kortti-paketti'],
  ['nordic-nest-joulukalenteri', 'kortti-valaisin'],
  ['kahvikaveri-caprisette-parallel', 'kortti-keittio'],
  ['femina-vuositilaus-tilauslahja', 'kortti-laukku'],
  ['kahvikaveri-jouluale', 'retkikahvit'],
  ['kahvikaveri-cfsale', 'kortti-kuppi']
]);

function listingImage(id, image, title) {
  const discount = title.match(/(?:jopa )?−\d+ %/i)?.[0];
  const benefit = discount ? discount.replace(/^jopa/, 'Jopa') :
    id === 'pop-kolme-kahdella' ? '3 kahden hinnalla' :
    id === 'nettilamppu-jouluale' ? 'Jopa −13 %' :
    title.includes('Päivän designlahja') ? 'Päivän tarjous' :
    title.startsWith('Femina-vuositilaukseen') ? 'Kaupan päälle' :
    title.startsWith('5 € alennusta') ? '−5 €' : '';
  const tag = benefit ? '<span class="offer-benefit" aria-hidden="true">' + escape(benefit) + '</span>' : '';
  const local = /^\/[a-zA-Z0-9_-]+\.(?:webp|png|jpe?g)$/.test(image?.src || '');
  const source = local ? image.src : '/' + (listingArt.get(id) || 'kortti-paketti') + '.webp';
  return '<div class="offer-art"><img src="' + escape(source) + '" loading="lazy" decoding="async" alt="' +
    (local ? escape(image.alt || '') : '') + '">' + tag + (local ? '' : '<span>Kuvituskuva</span>') + '</div>';
}

function offerCard(offer, slug, {listing = false, photo = false} = {}) {
  const {id, shop, label, title, description, price, action, code, image, startsAt, expiresAt, lastDay, trackingUrl} = {
    ...offer, ...offer.placements?.[slug]
  };
  const headline = `<h3>${escape(title)}${price ? ', ' + escape(price) : ''}</h3>`;
  const kind = listing ? `<p class="partner-offer-kind">${escape(shop)} <span>·</span> ${escape(label)}</p>` : '';
  const shownDate = displayDate.format(new Date(lastDay + 'T12:00:00+02:00'));
  const time = offer.listingWindowOnly ? `<p class="guide-campaign-date">Esillä <time datetime="${lastDay}">${shownDate}</time> asti. Tarkista saatavuus.</p>` : `<p class="guide-campaign-date">${price ? 'Tilaa viimeistään' : 'Voimassa'} <time datetime="${lastDay}">${shownDate}</time>${price ? '.' : ' asti.'}</p>`;
  const photoTag = photo && image ? `<img src="${image.src}" width="${image.width}" height="${image.height}" alt="${escape(image.alt)}" loading="lazy" decoding="async">` : '';
  const copy = code ? `<div class="partner-code"><p>Tarjouskoodi <code>${escape(code)}</code></p><button type="button" data-copy-partner-code hidden>Kopioi koodi</button><span class="partner-code-feedback" role="status"></span></div>` : '';
  const labelText = code ? action : action + ' – ' + shop;
  const link = affiliateLink(trackingUrl, labelText, slug, id, photoTag ? '' : 'guide-cta', offer.network);
  const body = `${listing ? listingImage(id, image, title) : ''}${kind}${headline}<p>${escape(description)}</p>${copy}${time}
    ${photoTag ? '<p class="guide-offer-action">' + link + '</p>' : link}`;
  return `<div${listing ? ' id="' + id + '"' : ''} class="${photoTag ? 'guide-shop-offer partner-offer-photo' : 'guide-campaign'} partner-offer-card" data-partner-offer="${id}" data-starts-at="${startsAt}" data-expires-at="${expiresAt}">
    ${photoTag ? photoTag + '<div>' + body + '</div>' : body}
  </div>`;
}

export function fillPartnerOffers(html, slug) {
  const filled = html
    .replace('<!-- partner-offer-list -->', () => offers.map(offer => offerCard(offer, slug, {listing: true})).join('\n'))
    .replace('<!-- partner-offer-highlights -->', () => offers
      .filter(({title, price, code}) => price || code || /\d\s*%/.test(title))
      .map(({id, shop, title, price, startsAt, expiresAt}) => {
        const label = (title + (price ? ', ' + price : '')).replace(/(\d)\s+([%€])/g, '$1\u00a0$2');
        return `<a class="partner-offer-highlight" href="#${id}" data-starts-at="${startsAt}" data-expires-at="${expiresAt}"><span><span class="partner-offer-highlight-shop">${escape(shop)}</span><strong>${escape(label)}</strong></span><span aria-hidden="true">↓</span></a>`;
      }).join(''))
    .replace(/<!-- partner-offer: ([\w-]+)( photo)? -->/g, (_, id, photo) => {
      const offer = byId.get(id);
      if (!offer) throw new Error('Unknown partner offer: ' + id);
      return offerCard(offer, slug, {photo: Boolean(photo)});
    })
    .replace(/<!-- partner-link: ([\w-]+) -->/g, (_, id) => {
      const link = getPartnerGuideLink(id);
      return affiliateLink(link.trackingUrl, link.label, slug, id, 'guide-cta partner-guide-link');
    });
  return filled.includes('data-partner-offer="')
    ? filled.replace('</head>', '  <script defer src="/partner-offers.js"></script>\n</head>') : filled;
}
