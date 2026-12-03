import sanitizeHtml from 'sanitize-html';
import { withoutCredit, withoutCreditMarkup } from './blog-credit.mjs';
import { withoutPromoMarkup } from './blog-promo.mjs';
import { decodeHTML } from 'entities';
import { blogPath, blogSlug, siteHosts, siteOrigin } from './blog-routing.mjs';

function textOf(html) {
  return decodeHTML(sanitizeHtml(String(html ?? ''), { allowedTags: [], allowedAttributes: {} }))
    .replace(/\s+/g, ' ').trim();
}

function linkUrl(raw, base, { image = false, canonicalPages } = {}) {
  if (typeof raw !== 'string' || !raw.trim() || raw.trimStart().startsWith('//')) return '';
  try {
    const url = new URL(raw, base);
    if (url.username || url.password) return '';
    if (!(image ? ['https:'] : ['https:', 'http:', 'mailto:']).includes(url.protocol)) return '';
    if (siteHosts.has(url.hostname) || url.hostname === 'lahjaideaamo.vercel.app') {
      if (url.pathname.startsWith('//')) return '';
      let path = url.pathname;
      if (canonicalPages && !image) {
        if (!canonicalPages.has(path)) path = path.replace(/\/index\.html$/, '/').replace(/\/?$/, '/');
        if (!canonicalPages.has(path)) return '';
      }
      if (!image && path === new URL(base).pathname && !url.search && url.hash) return url.hash;
      return path + url.search + url.hash;
    }
    return url.href;
  } catch {
    return '';
  }
}

export function prepareArticle(article, { canonicalPages } = {}) {
  const slug = blogSlug(article.slug);
  const title = textOf(article.title);
  const base = siteOrigin + blogPath(slug);
  const image = linkUrl(article.hero_image_url, base, { image: true });
  const imageAlt = textOf(article.hero_image_alt);
  const sanitized = sanitizeHtml(withoutPromoMarkup(withoutCreditMarkup(article.content_html ?? '')), {
    allowedTags: [
      'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'a', 'img', 'figure', 'figcaption',
      'blockquote', 'strong', 'b', 'em', 'i', 'small', 's', 'sup', 'sub', 'br', 'hr', 'table',
      'caption', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th', 'code', 'pre', 'dl', 'dt', 'dd', 'nav'
    ],
    allowedAttributes: {
      a: ['href', 'title', 'rel'], img: ['src', 'alt', 'loading', 'decoding'],
      th: ['scope', 'colspan', 'rowspan'], td: ['colspan', 'rowspan'], ol: ['start'], nav: ['aria-label'], '*': ['id']
    },
    allowedSchemes: ['https', 'http', 'mailto'],
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attrs) => ({ tagName, attribs: { ...attrs, href: linkUrl(attrs.href, base, { canonicalPages }) } }),
      img: (tagName, attrs) => ({
        tagName,
        attribs: { src: linkUrl(attrs.src, base, { image: true }), alt: attrs.alt || '', loading: 'lazy', decoding: 'async' }
      })
    },
    exclusiveFilter: ({ tag, attribs, text }) => {
      if (tag === 'a' && /^https?:\/\/(?:[a-z0-9-]+\.)*babylovegrowth\.ai(?::\d+)?(?:[/?#]|$)/i.test(attribs.href)) return true;
      if (tag === 'a' && !attribs.href) return 'excludeTag';
      return tag === 'img' && (!attribs.src || (article.showHero !== false && image === attribs.src));
    }
  });
  const body = withoutPromoMarkup(sanitized, { cleanLoose: true }).trim()
    .replace(/^<h1\b[^>]*>([\s\S]*?)<\/h1>/i, (heading, contents) => textOf(contents) === title ? '' : heading)
    .replace(/<(\/?)h1\b/g, '<$1h2').trim();

  if (!title || !textOf(body) || !Number.isFinite(Date.parse(article.published_at))) {
    throw new Error('Article title, body or publish date is empty or invalid.');
  }
  const cleanExcerpt = value => withoutCredit(textOf(withoutPromoMarkup(String(value ?? ''), { cleanLoose: true })));
  const description = cleanExcerpt(article.meta_description) || cleanExcerpt(article.excerpt) || textOf(body).slice(0, 160);
  return {
    slug, title, body, description, image, imageAlt, showHero: article.showHero !== false,
    modified: article.modified_at,
    date: new Date(article.published_at).toISOString(),
    lang: /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(article.languageCode) ? article.languageCode : 'fi'
  };
}
