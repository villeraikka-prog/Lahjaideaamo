import test from 'node:test';
import assert from 'node:assert/strict';
import layout from '../tulostettava-lahjakortti/lahjakortti-layout.js';
import { jpegToPdf, rasterSize } from '../tulostettava-lahjakortti/lahjakortti-export.mjs';

const plain = text => text.replace(/\n/g, '');
const measure = (text, size) => layout.graphemes(text).reduce((sum, unit) => sum +
  (unit === ' ' ? 0.3 : unit === 'W' ? 0.99 : 0.7) * size, 0);

test('wrapping preserves every character, intentional paragraph, and Unicode cluster', () => {
  const cases = [
    'ÄäÖöÅå – hyvää juhlaa!\n\nYhteinen päivä.',
    'Hyvää juhlaa, 李明! 🎁\nكل عام وأنت بخير',
    '👨‍👩‍👧‍👦'.repeat(12), 'e\u0301'.repeat(30), '🇫🇮'.repeat(20),
    'W'.repeat(240), 'sanat  ja    välit\tsekä tabulaattori',
    'alku\n\n\nloppu'
  ];
  for (const text of cases) {
    const lines = layout.wrapText(text, 20, value => layout.graphemes(value).length * 2);
    assert.equal(lines.join(''), plain(text));
    for (const line of lines) assert.ok(layout.graphemes(line).length * 2 <= 20);
    assert.ok(lines.every(line => !line.startsWith('\u200d') && !line.startsWith('\u0301')));
  }
});

test('message formatting only compacts excessive whitespace, never words or emoji', () => {
  const text = 'Ää 🎁\n\n\n\n' + Array.from({ length: 15 }, (_, i) => 'Sana ' + i).join('\n');
  const formatted = layout.formatMessage(text);
  assert.equal(formatted.compacted, true);
  assert.equal(formatted.text.replace(/\s/gu, ''), text.replace(/\s/gu, ''));
  assert.ok(formatted.text.split('\n').length <= 8);
  assert.equal(layout.formatMessage('Hyvää juhlaa!\n\nTavataan pian.').compacted, false);
});

test('maximum legal inputs fit their physical regions without truncation', () => {
  const messages = ['W'.repeat(240), 'ÄäÖöÅå'.repeat(40),
    Array.from({ length: 8 }, () => 'W'.repeat(29)).join('\n'),
    'W'.repeat(225) + '\nA'.repeat(7),
    'W'.repeat(232) + '\nA'.repeat(4),
    'A' + '\n'.repeat(238) + 'B'];
  for (const message of messages) {
    const input = { to: 'W'.repeat(48), from: 'Ö'.repeat(48), gift: 'W'.repeat(64), message };
    const unchanged = JSON.stringify(input);
    layout.validateInputs(input);
    const card = layout.createLayout(input, measure);
    for (const [name, field] of Object.entries(card.fields)) {
      assert.equal(field.lines.join(''), plain(card.content[name]));
      assert.ok(field.lines.length * field.size * field.leading <= field.height + 0.001);
      assert.ok(field.lines.every(line => measure(line, field.size) <= field.width));
      assert.ok(field.size >= layout.pt(8) - 0.001);
      assert.ok(field.y + field.height <= 195);
    }
    assert.equal(JSON.stringify(input), unchanged);
  }
});

test('names get a measured smaller size before they can invade the message or footer', () => {
  const card = layout.createLayout({ to: 'W'.repeat(48), from: 'Aino', gift: 'Yhteinen päivä', message: 'Tavataan pian.' }, measure);
  assert.ok(card.fields.to.size < layout.pt(10.5));
  assert.equal(card.fields.from.size, layout.pt(10.5));
  assert.equal(card.fields.to.lines.join(''), 'W'.repeat(48));
});

test('empty fields stay empty and overlong input is rejected without modifying it', () => {
  const input = { to: '', from: '', gift: '', message: '' };
  const card = layout.createLayout(input, measure);
  for (const field of Object.values(card.fields)) assert.equal(field.text, '');
  for (const [key, maximum] of Object.entries(layout.limits)) {
    const tooLong = { ...input, [key]: 'Ä'.repeat(maximum + 1) };
    assert.throws(() => layout.validateInputs(tooLong), /enintään 48/);
    assert.equal(tooLong[key].length, maximum + 1);
  }
  assert.throws(() => layout.wrapText('🎁', 1, () => 2), /liian leveä/);
});

test('PDF offsets and byte lengths remain exact even with binary JPEG content', () => {
  const jpeg = new Uint8Array([0xff, 0xd8, 0x00, 0xff, 0xe0, ...new TextEncoder().encode('xref\nendstream\nÄä'), 0xff, 0xd9]);
  const pdf = jpegToPdf(jpeg);
  const source = Buffer.from(pdf).toString('latin1');
  assert.ok(source.startsWith('%PDF-1.4\n%'));
  assert.ok(source.endsWith('%%EOF\n'));
  const xrefOffset = Number(source.match(/startxref\n(\d+)\n%%EOF/)?.[1]);
  assert.equal(source.slice(xrefOffset, xrefOffset + 9), 'xref\n0 6\n');
  const rows = source.slice(xrefOffset).split('\n').slice(3, 8);
  rows.forEach((row, index) => {
    const offset = Number(row.slice(0, 10));
    assert.equal(source.slice(offset, offset + 7), `${index + 1} 0 obj`);
  });
  const imageObject = source.indexOf('4 0 obj\n');
  const imageStart = source.indexOf('stream\n', imageObject) + 7;
  const imageLength = Number(source.slice(imageObject, imageStart).match(/\/Length (\d+)/)?.[1]);
  assert.equal(imageLength, jpeg.length);
  assert.deepEqual(pdf.slice(imageStart, imageStart + imageLength), jpeg);
  assert.equal(source.slice(imageStart + imageLength, imageStart + imageLength + 10), '\nendstream');
  assert.match(source, /\/MediaBox \[0 0 595\.27559 841\.88976\]/);
  assert.match(source, /\/Count 1/);
  assert.match(source, /\/Width 1776 \/Height 2520 \/ColorSpace \/DeviceRGB/);
  assert.match(source, /\/Filter \/DCTDecode/);
  assert.ok(rasterSize.width * rasterSize.height < 5000000);
});

test('non-JPEG or invalid pixel dimensions cannot become a mislabeled PDF', () => {
  assert.throws(() => jpegToPdf(new Uint8Array([0x89, 0x50, 0x4e, 0x47])), /ei valmistunut/);
  assert.throws(() => jpegToPdf(new Uint8Array([0xff, 0xd8]), 0, 2520), /ei valmistunut/);
});
