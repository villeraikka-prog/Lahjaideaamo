import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../tulostettava-lahjakortti/lahjakortti.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../tulostettava-lahjakortti/index.html', import.meta.url), 'utf8');
const examples = [...html.matchAll(/<dt(?: data-malli="([^"]+)")?>([^<]+)<\/dt><dd>([\s\S]*?)<\/dd>/g)]
  .map(([, preset, title, description]) => ({ preset, title, description }));
const notice = 'Rivinvaihtoja on tiivistetty, jotta viesti mahtuu korttiin.';

function element(id = '') {
  const classes = new Set(id === 'voucher-format-note' ? ['sr-only'] : []);
  return {
    id, value: '', textContent: '', hidden: true, dataset: {}, children: [], handlers: new Map(),
    classList: {
      toggle(name, on) { if (on) classes.add(name); else classes.delete(name); },
      contains(name) { return classes.has(name); }
    },
    addEventListener(type, handler) { this.handlers.set(type, handler); },
    setAttribute() {}, focus() {},
    append(child) { this.children.push(child); },
    add(option) { this.children.push(option); },
    dispatch(type) { this.handlers.get(type)({ preventDefault() {} }); }
  };
}

function voucherPage(search = '') {
  const ids = ['voucher-editor', 'voucher-example', 'voucher-print', 'voucher-gift', 'voucher-message',
    'voucher-to', 'voucher-from', 'preview-gift', 'preview-message', 'preview-to', 'preview-from',
    'preview-title', 'voucher-edit-link', 'voucher-format-note'];
  const elements = Object.fromEntries(ids.map(id => [id, element(id)]));
  const terms = examples.map(({ preset, title, description }) => {
    const term = element();
    term.textContent = title;
    if (preset) term.dataset.malli = preset;
    term.nextElementSibling = element();
    term.nextElementSibling.textContent = description;
    return term;
  });
  const events = new Map();
  vm.runInNewContext(source, {
    document: {
      querySelector(selector) { return elements[selector.slice(1)]; },
      querySelectorAll() { return terms; },
      createElement() { return element(); }
    },
    window: {
      addEventListener(type, handler) { events.set(type, handler); },
      print() { events.get('beforeprint')(); }
    },
    location: { search }, URLSearchParams,
    Option: function (text, value) { this.text = text; this.value = value; }
  }, { filename: 'lahjakortti.js', timeout: 1000 });
  return { elements, beforeprint: () => events.get('beforeprint')() };
}

test('ordinary messages and intentional paragraphs remain unchanged in the preview', () => {
  const { elements: page } = voucherPage();
  const values = ['', '  Paljon onnea!  ', 'Yhteinen retki.\n\nSovitaan päivä yhdessä.',
    'Hyvää juhlaa, 李明! 🎁\nكل عام وأنت بخير', Array.from({ length: 8 }, (_, i) => 'Rivi ' + (i + 1)).join('\n')];
  for (const value of values) {
    page['voucher-message'].value = value;
    page['voucher-editor'].dispatch('input');
    assert.equal(page['preview-message'].textContent, value.trim());
    assert.equal(page['voucher-message'].value, value);
    assert.equal(page['voucher-format-note'].textContent, '');
    assert.equal(page['voucher-format-note'].classList.contains('sr-only'), true);
  }
});

test('excess blank lines are compacted in the preview without changing the editable message', () => {
  const { elements: page } = voucherPage();
  const value = 'A' + '\n'.repeat(238) + 'B';
  assert.equal(value.length, 240);
  page['voucher-message'].value = value;
  page['voucher-editor'].dispatch('input');
  assert.equal(page['preview-message'].textContent, 'A\n\nB');
  assert.equal(page['voucher-message'].value, value);
  assert.equal(page['voucher-format-note'].textContent, notice);
  assert.equal(page['voucher-format-note'].classList.contains('sr-only'), false);

  page['voucher-message'].value = 'Yksi tavallinen viesti.';
  page['voucher-editor'].dispatch('input');
  assert.equal(page['voucher-format-note'].textContent, '');
  assert.equal(page['voucher-format-note'].classList.contains('sr-only'), true);
});

test('lines beyond eight become spaces while every word and character stays in order', () => {
  const { elements: page } = voucherPage();
  const lines = Array.from({ length: 18 }, (_, i) => 'Sana ' + (i + 1));
  for (const separator of ['\n', '\r\n', '\u2028', '\u2029']) {
    const value = lines.join(separator);
    assert.ok(value.length <= 240);
    page['voucher-message'].value = value;
    page['voucher-editor'].dispatch('input');
    const preview = page['preview-message'].textContent;
    assert.equal(preview, lines.slice(0, 8).join('\n') + ' ' + lines.slice(8).join(' '));
    assert.equal(preview.split('\n').length, 8);
    assert.equal(preview.replace(/\s/gu, ''), value.replace(/\s/gu, ''));
    assert.equal(page['voucher-message'].value, value);
    assert.equal(page['voucher-format-note'].textContent, notice);
  }
});

test('beforeprint and the print button use the same content-preserving preview formatting', () => {
  const { elements: page, beforeprint } = voucherPage();
  const value = 'Lahja\n\n\n\nPäivä\n1\n2\n3\n4\n5\n6\n7\n8';
  page['voucher-to'].value = '  Saaja  ';
  page['voucher-from'].value = '  Antaja  ';
  page['voucher-gift'].value = '  Yhteinen päivä  ';
  page['voucher-message'].value = value;
  beforeprint();
  const expected = 'Lahja\n\nPäivä\n1\n2\n3\n4\n5 6 7 8';
  assert.equal(page['preview-message'].textContent, expected);
  assert.equal(page['preview-to'].textContent, 'Saaja');
  assert.equal(page['preview-from'].textContent, 'Antaja');
  assert.equal(page['preview-gift'].textContent, 'Yhteinen päivä');
  page['voucher-print'].dispatch('click');
  assert.equal(page['preview-message'].textContent, expected);
  assert.equal(page['voucher-message'].value, value);
});

test('published URL presets still populate the card and unknown presets leave it blank', () => {
  for (const example of examples.filter(item => item.preset)) {
    const { elements: page } = voucherPage('?malli=' + encodeURIComponent(example.preset));
    const message = example.description.trim().replace(/^”|”$/g, '');
    assert.equal(page['voucher-gift'].value, example.title);
    assert.equal(page['voucher-message'].value, message);
    assert.equal(page['preview-gift'].textContent, example.title);
    assert.equal(page['preview-message'].textContent, message);
    assert.equal(page['voucher-format-note'].textContent, '');
  }
  const { elements: page } = voucherPage('?malli=unknown-preset');
  assert.equal(page['voucher-gift'].value, '');
  assert.equal(page['preview-message'].textContent, '');
});
