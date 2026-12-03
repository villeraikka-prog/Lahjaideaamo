import { parseDocument } from 'htmlparser2';
import { findAll, getInnerHTML, removeElement, textContent } from 'domutils';
import { siteHosts, siteOrigin } from './blog-routing.mjs';

const visit = /^(?:vieraile(?: sivustolla)?|visit(?: (?:our )?(?:site|website))?)$/iu;
const gluedBrand = /^Lahjaideaamo(?=[A-ZÅÄÖ])/u;
const block = new Set(['p', 'div', 'aside', 'section', 'header', 'footer', 'figure', 'ul', 'ol', 'blockquote', 'table', 'article', 'h1', 'h2', 'h3', 'h4', 'nav']);
const compact = node => textContent(node).trim();

function isVisitLink(node) {
  if (node.name !== 'a' || !visit.test(compact(node)) || !node.attribs.href) return false;
  try {
    const url = new URL(node.attribs.href, siteOrigin);
    return siteHosts.has(url.hostname) && url.pathname === '/' && !url.hash;
  } catch {
    return false;
  }
}

// Only discard an entire wrapper when its first label is the site name and the
// visit button is its last content. Never consume a neighbouring article section.
function isPromoWrapper(node, link) {
  if (!['div', 'aside', 'section', 'p', 'span'].includes(node.name)) return false;
  if (findAll(el => el.name === 'a', node.children).length !== 1) return false;
  const text = compact(node);
  if (!text.endsWith(compact(link))) return false;
  let first = node;
  while (first.children) {
    first = first.children.find(child => compact(child));
    if (!first) return false;
  }
  return compact(first) === 'Lahjaideaamo' || gluedBrand.test(text);
}

function discardVisit(link, cleanLoose) {
  for (let parent = link.parent; parent?.type === 'tag'; parent = parent.parent) {
    if (isPromoWrapper(parent, link)) {
      removeElement(parent);
      return;
    }
    if (['p', 'article', 'main', 'body'].includes(parent.name) && compact(parent) !== compact(link)) break;
  }
  if (!cleanLoose) return;

  // Some deliveries already contain plain, concatenated text between paragraphs.
  let unit = link;
  while (['span', 'strong', 'div', 'p'].includes(unit.parent?.name) &&
      unit.parent.children.every(node => node === unit || (node.type === 'text' && !node.data.trim()))) unit = unit.parent;
  let start = unit;
  for (let prev = unit.prev; prev && prev.name !== 'a'; prev = prev.prev) {
    if (block.has(prev.name) && !(prev.name === 'div' && prev.children.every(node => node.type === 'text'))) break;
    if (gluedBrand.test(compact(prev)) || compact(prev) === 'Lahjaideaamo') {
      start = prev;
      break;
    }
    if (compact(prev) && prev.type === 'text' && /\n\s*\n/u.test(prev.data.trim())) break;
  }
  if (start !== unit) {
    for (let node = start; node !== unit;) {
      const next = node.next;
      removeElement(node);
      node = next;
    }
    removeElement(unit);
    return;
  }

  // A bare homepage button may survive without its card. Preserve links in prose.
  const adjacent = direction => {
    let node = unit[direction];
    while (node?.type === 'text' && !node.data.trim()) node = node[direction];
    return node && !block.has(node.name);
  };
  if (!adjacent('prev') && !adjacent('next')) removeElement(unit);
}

export function withoutPromoMarkup(html, { cleanLoose = false } = {}) {
  if (!/vieraile|visit|&#/iu.test(html)) return html;
  const document = parseDocument(html);
  for (const link of findAll(isVisitLink, document.children)) discardVisit(link, cleanLoose);
  return getInnerHTML(document, { encodeEntities: 'utf8' });
}
