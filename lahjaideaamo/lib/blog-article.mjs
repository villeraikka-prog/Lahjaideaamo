import sanitizeHtml from 'sanitize-html';
import { decodeHTML } from 'entities';
import { blogSlug } from './blog-slug.mjs';

export const siteOrigin = 'https://lahjaideaamo.fi';
export const siteHosts = new Set(['lahjaideaamo.fi', 'www.lahjaideaamo.fi']);

export function blogPath(slug) {
  return '/blog/' + encodeURIComponent(slug) + '/';
}

function textOf(html) {
  return decodeHTML(sanitizeHtml(String(html ?? ''), { allowedTags: [], allowedAttributes: {} }))
    .replace(/\s+/g, ' ').trim();
}

function linkUrl(raw, base, image = false) {
  if (typeof raw !== 'string' || !raw.trim() || raw.trimStart().startsWith('//')) return '';
  try {
    const url = new URL(raw, base);
    if (url.username || url.password) return '';
    if (!(image ? ['https:'] : ['https:', 'http:', 'mailto:']).includes(url.protocol)) return '';
    if (siteHosts.has(url.hostname)) {
      if (url.pathname.startsWith('//')) return '';
      return url.pathname + url.search + url.hash;
    }
    return url.href;
  } catch {
    return '';
  }
}

export function prepareArticle(article) {
  const slug = blogSlug(article.slug);
  const title = textOf(article.title);
  const base = siteOrigin + blogPath(slug);
  const image = linkUrl(article.hero_image_url, base, true);
  const imageAlt = textOf(article.hero_image_alt);
  const body = sanitizeHtml(article.content_html ?? '', {
    allowedTags: [
      'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'a', 'img', 'figure', 'figcaption',
      'blockquote', 'strong', 'b', 'em', 'i', 'small', 's', 'sup', 'sub', 'br', 'hr', 'table',
      'caption', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th', 'code', 'pre', 'dl', 'dt', 'dd'
    ],
    allowedAttributes: {
      a: ['href', 'title', 'rel'], img: ['src', 'alt', 'loading', 'decoding'],
      th: ['scope', 'colspan', 'rowspan'], td: ['colspan', 'rowspan'], ol: ['start'], '*': ['id']
    },
    allowedSchemes: ['https', 'http', 'mailto'],
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attrs) => ({ tagName, attribs: { ...attrs, href: linkUrl(attrs.href, base) } }),
      img: (tagName, attrs) => ({
        tagName,
        attribs: { src: linkUrl(attrs.src, base, true), alt: attrs.alt || '', loading: 'lazy', decoding: 'async' }
      })
    },
    exclusiveFilter: frame => frame.tag === 'img' && !frame.attribs.src
  }).trim()
    .replace(/^<h1\b[^>]*>([\s\S]*?)<\/h1>/i, (heading, contents) => textOf(contents) === title ? '' : heading)
    .replace(/<(\/?)h1\b/g, '<$1h2').trim();

  if (!title || !textOf(body) || !Number.isFinite(Date.parse(article.published_at))) {
    throw new Error('Article title, body or publish date is empty or invalid.');
  }
  const description = textOf(article.meta_description || article.excerpt) || textOf(body).slice(0, 160);
  return {
    slug, title, body, description, image, imageAlt,
    date: new Date(article.published_at).toISOString(),
    lang: /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(article.languageCode) ? article.languageCode : 'fi'
  };
}
