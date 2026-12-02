import { parseDocument } from 'htmlparser2';
import { getInnerHTML, removeElement, textContent } from 'domutils';

const english = '(?:this (?:article|post) was )?(?:made|created|generated|written|published|powered) (?:with|using|by)';
const finnish = '(?:tämän (?:artikkelin|tekstin) (?:loi|tuotti)|(?:artikkeli |teksti )?(?:luotu|tuotettu)(?: käyttäen)?)';
const brand = 'Baby\\s*Love\\s*Growth(?:\\.ai)?(?:(?:[’\']s)?\\s+AI|-tekoälyllä)?';
const credit = new RegExp('(?:^\\s*|(?<=[.!?])\\s+)(?:' + english + '|' + finnish + ')\\s+' + brand
  + '(?:\\s+to get found on Google and AI search)?[.!]?\\s*$', 'iu');
const inline = new Set(['a', 'b', 'em', 'i', 'small', 'span', 'strong']);

export function withoutCredit(text) {
  return text.replace(credit, '').trimEnd();
}

// Inspect a whole line before sanitization unwraps the provider link. A credit can be
// split over several inline elements, or follow a real sentence in the same paragraph.
function cleanLine(nodes) {
  const match = credit.exec(nodes.map(textContent).join(''));
  if (!match) return;
  let offset = 0;
  function trimText(node) {
    if (node.type === 'text') {
      const length = node.data.length;
      node.data = node.data.slice(0, Math.max(0, match.index - offset));
      offset += length;
    } else {
      for (const child of [...(node.children || [])]) trimText(child);
    }
    if (node.type === 'text' ? !node.data : inline.has(node.name) && !node.children.length) removeElement(node);
  }
  for (const node of nodes) trimText(node);
}

export function withoutCreditMarkup(html) {
  if (!/baby[\s\S]{0,20}love[\s\S]{0,20}growth/i.test(html)) return html;
  const document = parseDocument(html);
  function clean(parent) {
    let line = [];
    for (const node of [...parent.children]) {
      if (node.type === 'text' || inline.has(node.name)) {
        line.push(node);
      } else {
        cleanLine(line);
        line = [];
        if (node.type === 'tag') {
          clean(node);
          if (!node.children.length && ['p', 'div', 'footer'].includes(node.name)) removeElement(node);
        }
      }
    }
    cleanLine(line);
  }
  clean(document);
  return getInnerHTML(document);
}
