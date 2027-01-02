import {existsSync, readFileSync} from 'node:fs';
import {guideSelection} from './guide-picks.mjs';
import {responsiveImage} from './responsive-images.mjs';

const entries = JSON.parse(readFileSync(new URL('../content/home-shelf.json', import.meta.url), 'utf8'));
const tags = new Set(['elamys', 'alle-20', 'itse']);
const sizes = '(max-width: 600px) clamp(78px, 24vw, 110px), (max-width: 980px) calc((100vw - 104px) / 3), 400px';
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

export function fillHomeShelf(html) {
  const links = new Set();
  const cards = entries.map((entry) => {
    const pick = entry.pick && guideSelection(entry.guide)?.picks.find(item => item.key === entry.pick);
    const anchor = pick ? 'lahjaehdotus-' + pick.key : entry.anchor;
    const image = entry.image || pick?.image;
    const title = entry.title || pick?.title;
    if ((entry.pick && !pick) || !/^[a-z0-9-]+$/.test(entry.guide) || !/^[a-z0-9-]+$/.test(anchor || '') || !title || !entry.label ||
        !/^\/[\w-]+\.(?:webp|jpg|png)$/.test(image || '') ||
        !existsSync(new URL('..' + image, import.meta.url)) || !Array.isArray(entry.tags) || !entry.tags.every(tag => tags.has(tag))) {
      throw new Error('Invalid gift shelf idea: ' + entry.guide + '/' + (entry.pick || entry.anchor));
    }
    const href = '/' + entry.guide + '/#' + anchor;
    if (links.has(href)) throw new Error('Duplicate gift shelf idea: ' + href);
    links.add(href);
    const photo = responsiveImage(image, sizes);
    const price = pick?.price || entry.price;
    const seller = pick?.shop || entry.seller;
    const shopLine = seller ? '<small class="shelf-shop">' +
      '<strong>' + escape(price || 'Hinta kaupassa') + '</strong> · ' + escape(seller) + '</small>' : '';
    const variants = photo ? ' srcset="' + escape(photo.srcset) + '" sizes="' + escape(photo.sizes) + '"' +
      ' width="' + photo.width + '" height="' + photo.height + '"' : '';
    return '<article data-shelf-tags="' + escape(entry.tags.join(' ')) + '">\n' +
      '  <a class="home-shelf-card" href="' + escape(href) + '">\n' +
      '    <img' + (entry.contain ? ' class="home-shelf-product"' : '') + ' src="' + escape(photo?.src || image) + '"' +
      variants + ' alt="" decoding="async" loading="lazy">\n' +
      '    <div class="home-shelf-caption"><div><p>' + escape(entry.label) + '</p><h3>' + escape(title) +
      '</h3>' + shopLine + '</div><span aria-hidden="true">↗</span></div>\n' +
      '  </a>\n</article>';
  });
  for (const tag of tags) {
    if (!entries.some(entry => entry.tags.includes(tag))) throw new Error('Empty gift shelf filter: ' + tag);
  }
  return html.replace('<!-- home-shelf-first -->', cards.slice(0, 3).join('\n'))
    .replace('<!-- home-shelf-more -->', cards.slice(3).join('\n'));
}
