/* Shared physical layout for the live preview, native print and local exports. */
((root) => {
  const pt = value => value * 25.4 / 72;
  const limits = Object.freeze({ to: 48, from: 48, gift: 64, message: 240 });
  const templates = Object.freeze({
    klassinen: Object.freeze({ label: 'Klassinen', occasion: 'Sinulle', artwork: 'pohja-klassinen.svg', illustratedHeading: true }),
    illallinen: Object.freeze({ label: 'Illallinen', occasion: 'Pöytä kahdelle', artwork: 'pohja-illallinen.svg', illustratedHeading: true }),
    elamys: Object.freeze({ label: 'Elämyslippu', occasion: 'Pääsylippu', artwork: 'pohja-elamys.svg', illustratedHeading: true }),
    kahdelle: Object.freeze({ label: 'Kahdelle', occasion: 'Meille kahdelle', artwork: 'pohja-kahdelle.svg', illustratedHeading: true }),
    lapset: Object.freeze({ label: 'Seikkailu', occasion: 'Seikkailu odottaa', artwork: 'pohja-lapset.svg', illustratedHeading: true }),
    joulu: Object.freeze({ label: 'Joulu', occasion: 'Jouluinen ajatus', artwork: 'pohja-joulu.svg' }),
    syntymapaiva: Object.freeze({ label: 'Syntymäpäivä', occasion: 'Onnea sinulle', artwork: 'pohja-syntymapaiva.svg' }),
    hetki: Object.freeze({ label: 'Yhteinen hetki', occasion: 'Aikaa yhdessä', artwork: 'pohja-hetki.svg' })
  });

  function formatMessage(value) {
    const original = String(value).trim().replace(/\r\n?|\u2028|\u2029/g, '\n');
    const lines = original.replace(/\n(?:[^\S\n]*\n){2,}/g, '\n\n').split('\n');
    const text = lines.slice(0, 8).join('\n') + (lines.length > 8 ? ' ' + lines.slice(8).join(' ') : '');
    return { text, compacted: text !== original };
  }

  function graphemes(text) {
    if (typeof Intl.Segmenter === 'function') {
      return [...new Intl.Segmenter('fi', { granularity: 'grapheme' }).segment(text)].map(part => part.segment);
    }
    // Keep common combining marks, emoji modifiers and ZWJ sequences together
    // in browsers predating Intl.Segmenter. Array.from preserves surrogate pairs.
    const groups = [];
    let regional = 0;
    for (const point of Array.from(text)) {
      const code = point.codePointAt(0);
      const isRegional = code >= 0x1f1e6 && code <= 0x1f1ff;
      const joins = /\p{Mark}/u.test(point) || point === '\u200d' ||
        (code >= 0xfe00 && code <= 0xfe0f) || (code >= 0x1f3fb && code <= 0x1f3ff) ||
        groups.at(-1)?.endsWith('\u200d') || (isRegional && regional % 2 === 1);
      if (groups.length && joins) groups[groups.length - 1] += point;
      else groups.push(point);
      regional = isRegional ? regional + 1 : 0;
    }
    return groups;
  }

  function wrapText(text, width, measure) {
    const output = [];
    for (const paragraph of String(text).split('\n')) {
      let line = '';
      for (const token of paragraph.match(/\S+|[^\S\n]+/gu) || []) {
        if (measure(line + token) <= width) { line += token; continue; }
        if (line) { output.push(line); line = ''; }
        if (measure(token) <= width) { line = token; continue; }
        for (const unit of graphemes(token)) {
          if (line && measure(line + unit) > width) { output.push(line); line = ''; }
          if (measure(unit) > width) throw new RangeError('Yksi merkki on liian leveä kortin tekstialueelle.');
          line += unit;
        }
      }
      output.push(line);
    }
    return output;
  }

  function fitText(text, box, measure) {
    const basePt = box.size / pt(1);
    const minPt = box.minimum / pt(1);
    for (let sizePt = basePt; sizePt >= minPt - 0.001; sizePt -= 0.25) {
      const size = pt(Math.max(sizePt, minPt));
      const lines = wrapText(text, box.width - 0.06, value => measure(value, size, box.weight));
      if (lines.length * size * box.leading <= box.height + 0.001) {
        return { ...box, text, lines, size };
      }
    }
    throw new RangeError('Teksti ei mahdu korttiin. Lyhennä viestiä tai nimikenttiä ennen lataamista.');
  }

  function createLayout(inputs, measure) {
    const message = formatMessage(inputs.message || '');
    const content = { to: String(inputs.to || '').trim(), from: String(inputs.from || '').trim(),
      gift: String(inputs.gift || '').trim(), message: message.text };
    const multiline = message.text.split('\n').length > 5;
    const compact = String(inputs.message || '').trim().length > 170 || multiline ||
      content.gift.length > 42 || content.to.length > 30 || content.from.length > 30;
    const labelHeight = pt(9) * 1.4;
    const boxes = {
      gift: { x: 16, y: 74 + labelHeight + 2, width: 116, height: 30 - labelHeight - 2,
        size: pt(compact ? 14 : 16), minimum: pt(11), weight: 700, leading: 1.25 },
      message: { x: 16, y: 104 + labelHeight + 3.1, width: 116, height: 66 - labelHeight - 3.1,
        size: pt(multiline ? 9 : compact ? 10.5 : 12), minimum: pt(8), weight: 400, leading: multiline ? 1.25 : 1.4 },
      to: { x: 16, y: 170 + labelHeight + 2, width: 52, height: 25 - labelHeight - 2,
        size: pt(compact ? 10.5 : 12), minimum: pt(8), weight: 400, leading: 1.4 },
      from: { x: 80, y: 170 + labelHeight + 2, width: 52, height: 25 - labelHeight - 2,
        size: pt(compact ? 10.5 : 12), minimum: pt(8), weight: 400, leading: 1.4 }
    };
    const fields = Object.fromEntries(Object.entries(boxes).map(([name, box]) =>
      [name, fitText(content[name], box, measure)]));
    return { width: 148, height: 210, compact, multiline, message, content, fields };
  }

  function validateInputs(inputs) {
    for (const [name, maximum] of Object.entries(limits)) {
      if (typeof inputs[name] !== 'string' || inputs[name].length > maximum) {
        throw new RangeError('Tarkista tekstien pituudet: nimet enintään 48, lahja 64 ja viesti 240 merkkiä.');
      }
    }
  }

  function canvasMeasure(context, family) {
    return (text, size, weight) => {
      context.font = weight + ' ' + (size * 10) + 'px ' + family;
      return context.measureText(text).width / 10;
    };
  }

  const api = Object.freeze({ pt, limits, templates, formatMessage, graphemes, wrapText, fitText,
    createLayout, validateInputs, canvasMeasure });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LahjaVoucherLayout = api;
})(typeof window !== 'undefined' ? window : globalThis);
