import { parseDocument } from 'htmlparser2';
import { findAll } from 'domutils';
import cardTexts from '../card-texts.js';

const html = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#39;');

// HTML source indentation is not a poem's line break. Preserve explicit <br>
// and paragraph breaks, and compare the same complete text that is copied.
export function snippetText(node) {
  const contents = element => {
    if (element.type === 'text') return element.data.replace(/\s+/gu, ' ');
    if (element.name === 'br') return '\n';
    return (element.children || []).map(contents).join('') + (element.name === 'p' ? '\n\n' : '');
  };
  return contents(node).replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

function actions(entry) {
  const id = html(entry.id), label = html(entry.label);
  const eligible = ['syntymapaiva', 'joulu', 'hetki'].includes(entry.template) && entry.text.length <= 240;
  const open = eligible ? '<a class="blog-text-open" data-card-open href="/tulostettava-lahjakortti/?teksti=' + id
    + '#voucher-editor" aria-label="Käytä korttipohjassa: ' + label + '">Käytä korttipohjassa</a>' : '';
  const limit = entry.text.length > 240 ? '<p class="blog-text-limit">Tämä teksti on korttipohjan 240 merkin rajaa pidempi. Voit kopioida sen kokonaan.</p>' : '';
  return '<div class="blog-text-actions"><button type="button" data-card-copy hidden aria-label="Kopioi teksti: ' + label + '">Kopioi teksti</button>'
    + open + '</div>' + limit
    + '<p class="blog-text-status" data-card-status role="status" aria-atomic="true"></p>'
    + '<div class="blog-text-fallback" data-card-fallback hidden><label for="copy-text-' + id + '">Kopioitava teksti: ' + label + '</label>'
    + '<textarea id="copy-text-' + id + '" data-card-field readonly rows="4"></textarea></div>';
}

export function enhanceCardTexts(body, article, featureFirst = false) {
  const entries = cardTexts.entries.filter(entry => entry.article === article);
  if (!entries.length) return {body, enabled: false};
  const document = parseDocument(body, {withStartIndices: true, withEndIndices: true});
  const candidates = findAll(node => node.type === 'tag' && ['blockquote', 'li'].includes(node.name), document.children);
  const replacements = [];
  let featured = '';
  for (const entry of entries) {
    const matches = candidates.filter(node => snippetText(node) === entry.text);
    // A changed article needs an explicit catalogue review. A stale public ID
    // must never copy different text from the example shown to the reader.
    if (matches.length !== 1) throw new Error('Public card text must match one complete example: ' + entry.id);
    const node = matches[0];
    const original = body.slice(node.startIndex, node.endIndex + 1);
    const attrs = ' data-card-text="' + html(entry.id) + '"';
    const itemAttributes = {...node.attribs, class: [node.attribs.class, 'blog-text-item'].filter(Boolean).join(' '), 'data-card-text': entry.id};
    const itemOpening = '<li' + Object.entries(itemAttributes).map(([name, value]) => ' ' + name + '="' + html(value) + '"').join('') + '>';
    const enhanced = node.name === 'li'
      ? original.replace(/^<li\b[^>]*>/, itemOpening).replace(/<\/li>$/, actions(entry) + '</li>')
      : '<div class="blog-text"' + attrs + '>' + original + actions(entry) + '</div>';
    if (featureFirst && !featured && node.name === 'blockquote') {
      featured = '<section class="blog-featured-text" id="ensimmainen-korttiteksti" aria-labelledby="featured-text-title">'
        + '<h2 id="featured-text-title">' + html(entry.label) + '</h2>' + enhanced + '</section>';
      replacements.push({
        start: node.startIndex, end: node.endIndex + 1,
        enhanced: '<p><a href="#ensimmainen-korttiteksti">' + html(entry.label) + ' – ensimmäinen korttiteksti</a></p>'
      });
    } else replacements.push({start: node.startIndex, end: node.endIndex + 1, enhanced});
  }
  for (const {start, end, enhanced} of replacements.sort((a, b) => b.start - a.start)) body = body.slice(0, start) + enhanced + body.slice(end);
  return {body, enabled: true, featured};
}
