import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../tulostettava-lahjakortti/lahjakortti.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../tulostettava-lahjakortti/index.html', import.meta.url), 'utf8');
const examples = [...html.matchAll(/<dt([^>]*)>([^<]+)<\/dt><dd>([\s\S]*?)<\/dd>/g)]
  .map(([, attributes, title, description]) => ({
    preset: attributes.match(/data-malli="([^"]+)"/)?.[1],
    theme: attributes.match(/data-pohja="([^"]+)"/)?.[1], title, description
  }));
const notice = 'Rivinvaihtoja on tiivistetty, jotta viesti mahtuu korttiin.';

function element(id = '') {
  const classes = new Set(id === 'voucher-format-note' ? ['sr-only'] : []);
  return {
    id, value: '', textContent: '', hidden: true, disabled: false, dataset: {}, children: [], handlers: new Map(), attributes: new Map(),
    classList: {
      toggle(name, on) { if (on) classes.add(name); else classes.delete(name); },
      contains(name) { return classes.has(name); }
    },
    addEventListener(type, handler) { this.handlers.set(type, handler); },
    setAttribute(name, value) { this.attributes.set(name, value); },
    getAttribute(name) { return this.attributes.get(name); },
    focus() { this.focused = true; },
    append(child) { this.children.push(child); },
    add(option) { this.children.push(option); },
    dispatch(type) { return this.handlers.get(type)({ preventDefault() {} }); }
  };
}

function voucherPage(search = '', { decode, fontsReady } = {}) {
  const ids = ['voucher-editor', 'voucher-example', 'voucher-print', 'voucher-gift', 'voucher-message',
    'voucher-to', 'voucher-from', 'preview-gift', 'preview-message', 'preview-to', 'preview-from',
    'preview-title', 'voucher-edit-link', 'voucher-format-note', 'voucher-preview', 'voucher-template',
    'voucher-template-status', 'voucher-paper-art', 'preview-occasion', 'voucher-message-count'];
  const elements = Object.fromEntries(ids.map(id => [id, element(id)]));
  elements['voucher-paper-art'].decode = decode;
  const terms = examples.map(({ preset, theme, title, description }) => {
    const term = element();
    term.textContent = title;
    if (preset) term.dataset.malli = preset;
    if (theme) term.dataset.pohja = theme;
    term.nextElementSibling = element();
    term.nextElementSibling.textContent = description;
    return term;
  });
  const buttons = ['joulu', 'syntymapaiva', 'hetki'].map(theme => {
    const button = element();
    button.dataset.template = theme;
    return button;
  });
  const events = new Map();
  let printCalls = 0;
  vm.runInNewContext(source, {
    document: {
      querySelector(selector) { return elements[selector.slice(1)]; },
      querySelectorAll(selector) { return selector === '#voucher-examples dt' ? terms : buttons; },
      createElement() { return element(); },
      fonts: fontsReady ? { ready: fontsReady } : undefined
    },
    window: {
      addEventListener(type, handler) { events.set(type, handler); },
      print() { printCalls++; events.get('beforeprint')(); }
    },
    location: { search }, URLSearchParams,
    Option: function (text, value) { this.text = text; this.value = value; }
  }, { filename: 'lahjakortti.js', timeout: 1000 });
  return { elements, buttons, terms, beforeprint: () => events.get('beforeprint')(), printCalls: () => printCalls };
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

test('beforeprint and the print button use the same content-preserving preview formatting', async () => {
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
  await page['voucher-print'].dispatch('click');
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
    assert.equal(page['voucher-preview'].dataset.template, example.theme || 'hetki');
  }
  const { elements: page } = voucherPage('?malli=unknown-preset');
  assert.equal(page['voucher-gift'].value, '');
  assert.equal(page['preview-message'].textContent, '');
});

test('appearance changes retain every entered field and the chosen text preset', () => {
  const { elements: page, buttons } = voucherPage('?malli=retki');
  const input = { to: 'Äiti Åsa', from: 'Örjan ja ystävät', gift: 'Päivä saaristossa',
    message: '  Käydään yhdessä retkellä.\n\nPäivä sovitaan myöhemmin.  ' };
  for (const [field, value] of Object.entries(input)) page['voucher-' + field].value = value;
  page['voucher-editor'].dispatch('input');
  const preset = page['voucher-example'].value;
  for (const button of buttons) {
    button.dispatch('click');
    const theme = button.dataset.template;
    assert.equal(page['voucher-template'].value, theme);
    assert.equal(page['voucher-preview'].dataset.template, theme);
    assert.equal(page['voucher-paper-art'].src, 'pohja-' + theme + '.svg');
    assert.equal(page['voucher-example'].value, preset);
    assert.ok(page['voucher-template-status'].textContent.includes('Kirjoittamasi tekstit säilyvät.'));
    for (const [field, value] of Object.entries(input)) assert.equal(page['voucher-' + field].value, value);
    for (const candidate of buttons) {
      assert.equal(candidate.getAttribute('aria-pressed'), String(candidate === button));
      assert.equal(candidate.hidden, false);
    }
  }
  page['voucher-template'].value = 'syntymapaiva';
  page['voucher-template'].dispatch('change');
  assert.equal(page['preview-occasion'].textContent, 'Onnea sinulle');
  assert.equal(page['voucher-message'].value, input.message);
});

test('every one-click example works without changing names or the selected appearance', () => {
  const { elements: page, terms } = voucherPage('?pohja=joulu');
  page['voucher-to'].value = 'Äiti';
  page['voucher-from'].value = 'Isä';
  for (const term of terms) {
    const button = term.nextElementSibling.children[0];
    assert.equal(button.textContent, 'Käytä tätä kortissa');
    button.dispatch('click');
    assert.equal(page['voucher-gift'].value, term.textContent);
    assert.equal(page['voucher-message'].value, term.nextElementSibling.textContent.trim().replace(/^”|”$/g, ''));
    assert.equal(page['voucher-to'].value, 'Äiti');
    assert.equal(page['voucher-from'].value, 'Isä');
    assert.equal(page['voucher-preview'].dataset.template, 'joulu');
    assert.equal(page['preview-title'].focused, true);
  }
  const message = page['voucher-message'].value;
  const gift = page['voucher-gift'].value;
  page['voucher-example'].value = '';
  page['voucher-example'].dispatch('change');
  assert.equal(page['voucher-message'].value, message);
  assert.equal(page['voucher-gift'].value, gift);
});

test('maximum-length Finnish text remains intact and selects compact text sizing', () => {
  const { elements: page } = voucherPage();
  page['voucher-to'].value = 'Ä'.repeat(48);
  page['voucher-from'].value = 'Ö'.repeat(48);
  page['voucher-gift'].value = 'Å'.repeat(64);
  page['voucher-message'].value = 'ÄäÖöÅå'.repeat(40);
  page['voucher-editor'].dispatch('input');
  for (const field of ['to', 'from', 'gift', 'message']) {
    assert.equal(page['preview-' + field].textContent, page['voucher-' + field].value);
  }
  assert.equal(page['voucher-message-count'].textContent, '240 / 240');
  assert.equal(page['voucher-preview'].classList.contains('is-compact'), true);
  page['voucher-message'].value = Array.from({ length: 8 }, () => 'WWWWWWWWWWWWWWWWWWWWWWWWWWWWW').join('\n');
  assert.equal(page['voucher-message'].value.length, 239);
  page['voucher-editor'].dispatch('input');
  assert.equal(page['voucher-preview'].classList.contains('is-multiline'), true);
  assert.equal(page['preview-message'].textContent, page['voucher-message'].value);
  for (const field of ['to', 'from', 'gift', 'message']) page['voucher-' + field].value = '';
  page['voucher-editor'].dispatch('input');
  assert.equal(page['voucher-preview'].classList.contains('is-compact'), false);
  assert.equal(page['voucher-preview'].classList.contains('is-multiline'), false);
  assert.equal(page['voucher-message-count'].textContent, '0 / 240');
});

test('all guide slugs are supported and only known artwork paths can be selected', () => {
  for (const slug of ['retki', 'illallinen', 'haaillallinen', 'hotellilahja', 'haapaivaaamiainen',
    'leffa', 'keilaus', 'keikka', 'yhteislahja', 'joulu', 'syntymapaiva']) {
    assert.ok(examples.some(item => item.preset === slug), 'Missing public preset: ' + slug);
  }
  const { elements: page } = voucherPage('?malli=joulu&pohja=syntymapaiva');
  assert.equal(page['voucher-preview'].dataset.template, 'syntymapaiva');
  assert.equal(page['voucher-gift'].value, 'Joululomalle kaverin kanssa');
  for (const query of ['?pohja=__proto__', '?pohja=../../other', '?malli=__proto__']) {
    assert.equal(voucherPage(query).elements['voucher-paper-art'].src, 'pohja-hetki.svg');
  }
});

test('printing waits for the selected artwork and font and restores the print button', async () => {
  let decoded, fontLoaded;
  const artwork = new Promise(resolve => { decoded = resolve; });
  const fontsReady = new Promise(resolve => { fontLoaded = resolve; });
  const { elements: page, printCalls } = voucherPage('?pohja=joulu', { decode: () => artwork, fontsReady });
  const pending = page['voucher-print'].dispatch('click');
  assert.equal(page['voucher-print'].disabled, true);
  assert.equal(printCalls(), 0);
  decoded();
  await Promise.resolve();
  assert.equal(printCalls(), 0);
  fontLoaded();
  await pending;
  assert.equal(printCalls(), 1);
  assert.equal(page['voucher-print'].disabled, false);
});

test('an artwork decode rejection still opens the native print dialog', async () => {
  const { elements: page, printCalls } = voucherPage('', { decode: () => Promise.reject(new Error('Decode unavailable')) });
  await page['voucher-print'].dispatch('click');
  assert.equal(printCalls(), 1);
  assert.equal(page['voucher-print'].disabled, false);
});

test('direct PDF links, previews, and editor artwork all point to shipped local assets', () => {
  assert.match(html, /href="lahjakorttipohja-a4\.pdf" download/);
  const links = [...html.matchAll(/(?:href|src)="((?:lahjakortti[^"]*\.pdf|esikatselu-[^"]*\.webp|pohja-[^"]*\.svg))"/g)];
  assert.equal(links.length, 8);
  for (const [, file] of links) {
    assert.ok(readFileSync(new URL('../tulostettava-lahjakortti/' + file, import.meta.url)).length > 0);
  }
});
