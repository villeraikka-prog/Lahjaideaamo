import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import layoutApi from '../tulostettava-lahjakortti/lahjakortti-layout.js';
import cardTexts from '../card-texts.js';

const source = readFileSync(new URL('../tulostettava-lahjakortti/lahjakortti.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../tulostettava-lahjakortti/index.html', import.meta.url), 'utf8');
const examples = [...html.matchAll(/<dt([^>]*)>([^<]+)<\/dt><dd>([\s\S]*?)<\/dd>/g)]
  .map(match => {
    const [, attributes, title, description] = match;
    const start = html.lastIndexOf('<details', match.index);
    const group = html.slice(start, match.index).match(/<summary><span>([^<]+)<\/span>/)?.[1];
    return {
      group,
      preset: attributes.match(/data-malli="([^"]+)"/)?.[1],
      theme: attributes.match(/data-pohja="([^"]+)"/)?.[1],
      title,
      description
    };
  });
const notice = 'Rivinvaihtoja on tiivistetty, jotta viesti mahtuu korttiin.';

function element(id = '') {
  const classes = new Set(id === 'voucher-format-note' ? ['sr-only'] : []);
  return {
    id, value: '', textContent: '', hidden: true, disabled: false, dataset: {}, children: [], handlers: new Map(), attributes: new Map(),
    style: { setProperty() {} },
    classList: {
      toggle(name, on) { if (on) classes.add(name); else classes.delete(name); },
      contains(name) { return classes.has(name); }
    },
    addEventListener(type, handler) { this.handlers.set(type, handler); },
    setAttribute(name, value) { this.attributes.set(name, value); },
    getAttribute(name) { return this.attributes.get(name); },
    focus() { this.focused = true; },
    scrollIntoView(options) { this.scrollBlock = options.block; },
    append(child) { this.children.push(child); },
    remove() { this.removed = true; },
    add(option) { this.children.push(option); },
    dispatch(type) { return this.handlers.get(type)({ preventDefault() {} }); }
  };
}

function voucherPage(search = '', { decode, fontsReady, loadExporter, hash = '' } = {}) {
  const ids = ['voucher-current', 'voucher-clear', 'voucher-undo', 'voucher-revert', 'voucher-editor', 'voucher-example', 'voucher-print', 'voucher-gift', 'voucher-message',
    'voucher-to', 'voucher-from', 'preview-gift', 'preview-message', 'preview-to', 'preview-from',
    'preview-title', 'voucher-edit-link', 'voucher-format-note', 'voucher-preview', 'voucher-template',
    'voucher-template-status', 'voucher-paper-art', 'preview-occasion', 'voucher-message-count',
    'voucher-download-pdf', 'voucher-download-png', 'voucher-export-actions', 'voucher-export-status', 'voucher-preset-status'];
  const elements = Object.fromEntries(ids.map(id => [id, element(id)]));
  elements['voucher-revert'].querySelector = () => element();
  elements['voucher-paper-art'].decode = decode;
  const terms = examples.map(({ preset, theme, title, description, group }) => {
    const term = element();
    term.closest = selector => selector === 'details' && group
      ? { querySelector: name => name === 'summary span' ? { textContent: group } : null }
      : null;
    term.textContent = title;
    if (preset) term.dataset.malli = preset;
    if (theme) term.dataset.pohja = theme;
    term.nextElementSibling = element();
    term.nextElementSibling.textContent = description;
    return term;
  });
  const buttons = ['joulu', 'syntymapaiva', 'hetki', 'klassinen', 'illallinen', 'elamys', 'kahdelle', 'lapset'].map(theme => {
    const button = element();
    button.dataset.template = theme;
    return button;
  });
  const events = new Map();
  const downloads = [], loadCalls = [], measurements = [], timers = [], revoked = [];
  const measureContext = { font: '', measureText(text) {
    return { width: Array.from(text).length * Number(this.font.match(/ ([\d.]+)px /)?.[1] || 12) * 0.58 };
  } };
  let printCalls = 0;
  vm.runInNewContext(source.replace(/\bimport\(/g, '__loadVoucherExporter('), {
    document: {
      querySelector(selector) { return elements[selector.slice(1)]; },
      querySelectorAll(selector) {
        if (selector === '#voucher-examples dt') return terms;
        if (selector === '.voucher-template-select') return buttons;
        return [];
      },
      createElement(tag) {
        if (tag === 'canvas') return { getContext: () => measureContext };
        const node = element();
        if (tag === 'a') node.click = () => downloads.push({ href: node.href, filename: node.download });
        return node;
      },
      body: { append() {} },
      fonts: fontsReady ? { ready: fontsReady } : undefined
    },
    window: {
      LahjaVoucherLayout: layoutApi,
      LahjaCardTexts: cardTexts,
      LahjaEvents: { track(name, properties) { measurements.push({ name, properties }); } },
      addEventListener(type, handler) { events.set(type, handler); },
      print() { printCalls++; events.get('beforeprint')(); }
    },
    location: { search, hash }, URLSearchParams,
    getComputedStyle() { return { fontFamily: 'Manrope, sans-serif' }; },
    URL: {
      createObjectURL() { return 'blob:local-voucher-' + (downloads.length + 1); },
      revokeObjectURL(url) { revoked.push(url); }
    },
    setTimeout(callback, delay) { timers.push({ callback, delay }); },
    __loadVoucherExporter(url) {
      loadCalls.push(url);
      return loadExporter ? loadExporter(url) : Promise.resolve({
        async generateVoucher(snapshot, format) {
          return { blob: {}, filename: 'lahjakortti-' + snapshot.template + '.' + format };
        }
      });
    },
    Option: function (text, value) { this.text = text; this.value = value; }
  }, { filename: 'lahjakortti.js', timeout: 1000 });
  return { elements, buttons, terms, downloads, loadCalls, measurements, timers, revoked,
    beforeprint: () => events.get('beforeprint')(), printCalls: () => printCalls };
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
    assert.equal(preview.replace(/\s/gu, ''), (lines.slice(0, 8).join('\n') + ' ' + lines.slice(8).join(' ')).replace(/\s/gu, ''));
    assert.ok(preview.split('\n').length >= 8);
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
    assert.equal(page['preview-message'].textContent.replace(/\n/g, ''), message.replace(/\n/g, ''));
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
    assert.equal(page['voucher-current'].textContent, layoutApi.templates[theme].label);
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

test('the three steps share a single editor, preview and download group', () => {
  const steps = [...html.matchAll(/<h2 class="voucher-step" id="([^"]+)"[^>]*><span>(\d)<\/span>/g)];
  assert.deepEqual(steps.map(m => [m[1], m[2]]), [['voucher-first', '1'], ['editor-title', '2'], ['voucher-last', '3']]);
  for (const id of ['voucher-looks', 'voucher-editor', 'voucher-preview', 'voucher-export-actions']) {
    assert.equal(html.split('id="' + id + '"').length, 2);
  }
  assert.ok(html.indexOf('id="voucher-export-actions"') < html.indexOf('id="voucher-examples"'));
  const {elements} = voucherPage('?pohja=elamys');
  assert.equal(elements['voucher-current'].textContent, 'Elämyslippu');
  elements['voucher-template'].value = 'lapset';
  elements['voucher-template'].dispatch('change');
  assert.equal(elements['voucher-current'].textContent, 'Seikkailu');
});

test('all 21 examples appear once under matching headings in the page and the picker', () => {
  const { elements: page } = voucherPage();
  const groups = page['voucher-example'].children;
  assert.match(html, /id="voucher-examples">\s*<details open>/);
  assert.equal(examples.length, 21);
  assert.equal(new Set(examples.map(item => item.title)).size, 21);
  assert.equal(groups.length, 7);
  assert.deepEqual(groups.flatMap(group => group.children.map(option => [group.label, option.value])),
    examples.map(item => [item.group, item.title]));
  for (const {label, children} of groups) {
    assert.ok(label && children.length);
    assert.ok(html.includes('<span>' + label + '</span><small>' + children.length +
      (children.length === 1 ? ' teksti' : ' tekstiä') + '</small>'));
  }
  assert.match(html, /href="#voucher-preview">Esikatselu ja lataus/);
  assert.match(html, /id="voucher-preview" tabindex="-1"/);
});

test('every one-click example works without changing names or the selected appearance', () => {
  const { elements: page, terms } = voucherPage('?pohja=joulu');
  page['voucher-to'].value = 'Äiti';
  page['voucher-from'].value = 'Isä';
  for (const term of terms) {
    const [button, copy] = term.nextElementSibling.children[0].children;
    assert.equal(copy.textContent, 'Kopioi teksti');
    assert.equal(button.textContent, 'Käytä tätä kortissa');
    button.dispatch('click');
    assert.equal(page['voucher-gift'].value, term.textContent);
    assert.equal(page['voucher-message'].value, term.nextElementSibling.textContent.trim().replace(/^”|”$/g, ''));
    assert.equal(page['voucher-to'].value, 'Äiti');
    assert.equal(page['voucher-from'].value, 'Isä');
    assert.equal(page['voucher-preview'].dataset.template, 'joulu');
    assert.equal(page['preview-title'].focused, true);
    assert.equal(page['voucher-preview'].scrollBlock, 'start');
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
    assert.equal(page['preview-' + field].textContent.replace(/\n/g, ''), page['voucher-' + field].value);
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
  assert.equal(page['voucher-print'].getAttribute('aria-disabled'), 'true');
  assert.equal(printCalls(), 0);
  decoded();
  await Promise.resolve();
  assert.equal(printCalls(), 0);
  fontLoaded();
  await pending;
  assert.equal(printCalls(), 1);
  assert.equal(page['voucher-print'].getAttribute('aria-disabled'), 'false');
});

test('an artwork decode rejection still opens the native print dialog', async () => {
  const { elements: page, printCalls } = voucherPage('', { decode: () => Promise.reject(new Error('Decode unavailable')) });
  await page['voucher-print'].dispatch('click');
  assert.equal(printCalls(), 1);
  assert.equal(page['voucher-print'].getAttribute('aria-disabled'), 'false');
});

test('direct PDF links, previews, and editor artwork all point to shipped local assets', () => {
  assert.match(html, /href="lahjakorttipohja-a4\.pdf" download/);
  const links = [...html.matchAll(/(?:href|src)="((?:lahjakortti[^"]*\.pdf|esikatselu-[^"]*\.webp|pohja-[^"]*\.svg))"/g)];
  assert.equal(links.length, 27);
  assert.equal(new Set(links.map(([,file])=>file)).size, 18);
  for (const [, file] of links) {
    assert.ok(readFileSync(new URL('../tulostettava-lahjakortti/' + file, import.meta.url)).length > 0);
  }
});

test('public card-text handoffs fill only message and appearance and retain every character', () => {
  for (const id of ['50v-lammin', '80v-torikahvit', 'joulu-yhteinen-ilta']) {
    const item = cardTexts.get(id);
    const { elements: page } = voucherPage('?teksti=' + id, { hash: '#voucher-editor' });
    assert.equal(page['voucher-message'].value, item.text);
    assert.equal(page['preview-message'].textContent.replace(/\n/g, ''), item.text.replace(/\n/g, ''));
    assert.equal(page['voucher-preview'].dataset.template, item.template);
    for (const field of ['to', 'from', 'gift']) assert.equal(page['voucher-' + field].value, '');
    assert.equal(page['voucher-editor'].focused, true);
    assert.match(page['voucher-preset-status'].textContent, /Valmis korttiteksti/);
  }
  const { elements: page } = voucherPage('?teksti=joulu-yhteinen-ilta&pohja=syntymapaiva');
  assert.equal(page['voucher-preview'].dataset.template, 'syntymapaiva');
  assert.equal(page['voucher-message'].value, cardTexts.get('joulu-yhteinen-ilta').text);
});

test('unknown, prototype and copy-only long text IDs never inject or truncate URL content', () => {
  for (const id of ['unknown', '__proto__', 'constructor', '80v-maljapuhe', '80v-juhlapuhe-aidille', '<script>bad</script>', '']) {
    const { elements: page } = voucherPage('?teksti=' + encodeURIComponent(id) + '&message=private-name');
    assert.equal(page['voucher-message'].value, '');
    assert.equal(page['voucher-gift'].value, '');
    assert.match(page['voucher-preset-status'].textContent, /ei voi lisätä/);
  }
  assert.ok(cardTexts.get('80v-maljapuhe').text.length > 240);
});

test('export is lazy, captures click-time inputs, and measures only a successful download initiation', async () => {
  let resolveModule;
  const moduleReady = new Promise(resolve => { resolveModule = resolve; });
  const snapshots = [];
  const page = voucherPage('?pohja=joulu', { loadExporter: () => moduleReady });
  const el = page.elements;
  assert.equal(page.loadCalls.length, 0);
  el['voucher-to'].value = 'Yksityinen Ääni';
  el['voucher-message'].value = 'Ensimmäinen viesti.\nÄäkköset säilyvät 🎁';
  const pending = el['voucher-download-pdf'].dispatch('click');
  assert.equal(el['voucher-download-pdf'].getAttribute('aria-disabled'), 'true');
  assert.equal(el['voucher-download-png'].getAttribute('aria-disabled'), 'true');
  assert.equal(el['voucher-download-pdf'].disabled, false);
  assert.equal(el['voucher-export-actions'].getAttribute('aria-busy'), 'true');
  assert.equal(page.measurements.length, 0);
  el['voucher-message'].value = 'Painalluksen jälkeen muokattu viesti';
  el['voucher-template'].value = 'hetki';
  el['voucher-template'].dispatch('change');
  resolveModule({ async generateVoucher(snapshot, format) {
    snapshots.push(JSON.parse(JSON.stringify(snapshot)));
    return { blob: {}, filename: 'lahjakortti-' + snapshot.template + '.' + format };
  } });
  await pending;
  assert.equal(snapshots[0].inputs.message, 'Ensimmäinen viesti.\nÄäkköset säilyvät 🎁');
  assert.equal(snapshots[0].template, 'joulu');
  assert.equal(el['voucher-message'].value, 'Painalluksen jälkeen muokattu viesti');
  assert.equal(page.downloads[0].filename, 'lahjakortti-joulu.pdf');
  assert.deepEqual(JSON.parse(JSON.stringify(page.measurements)), [{
    name: 'voucher_export', properties: { surface: 'voucher', format: 'pdf', template: 'joulu' }
  }]);
  assert.equal(el['voucher-export-status'].textContent, 'PDF on valmis. Lataus käynnistetty.');
  assert.equal(el['voucher-download-pdf'].disabled, false);
  assert.equal(el['voucher-download-png'].disabled, false);
  assert.equal(page.revoked.length, 0);
  assert.equal(page.timers[0].delay, 60000);
  page.timers[0].callback();
  assert.equal(page.revoked[0], page.downloads[0].href);
  await el['voucher-download-png'].dispatch('click');
  assert.equal(page.loadCalls.length, 1);
  assert.equal(page.downloads[1].filename, 'lahjakortti-hetki.png');
  assert.equal(page.measurements[1].properties.format, 'png');
});

test('a failed lazy import restores controls and retries with a fresh module URL', async () => {
  let attempts = 0;
  const page = voucherPage('', { loadExporter: () => ++attempts === 1 ? Promise.reject(new Error('Offline')) :
    Promise.resolve({ async generateVoucher() { return { blob: {}, filename: 'lahjakortti-hetki.pdf' }; } }) });
  const el = page.elements;
  el['voucher-message'].value = 'Säilytä tämä teksti.';
  await el['voucher-download-pdf'].dispatch('click');
  assert.equal(el['voucher-message'].value, 'Säilytä tämä teksti.');
  assert.equal(el['voucher-download-pdf'].disabled, false);
  assert.equal(el['voucher-download-png'].disabled, false);
  assert.match(el['voucher-export-status'].textContent, /Kokeile uudelleen tai valitse Tulosta kortti/);
  assert.equal(page.downloads.length, 0);
  assert.equal(page.measurements.length, 0);
  await el['voucher-download-pdf'].dispatch('click');
  assert.notEqual(page.loadCalls[0], page.loadCalls[1]);
  assert.match(page.loadCalls[1], /^\.\/lahjakortti-export\.mjs\?retry=\d+$/);
  assert.equal(page.downloads.length, 1);
  assert.equal(page.measurements.length, 1);
});

test('a renderer failure leaves native print available and does not report an export', async () => {
  const page = voucherPage('', { loadExporter: () => Promise.resolve({
    async generateVoucher() { throw new Error('Artwork unavailable'); }
  }) });
  await page.elements['voucher-download-pdf'].dispatch('click');
  assert.equal(page.elements['voucher-export-status'].dataset.state, 'error');
  assert.equal(page.elements['voucher-print'].disabled, false);
  await page.elements['voucher-print'].dispatch('click');
  assert.equal(page.printCalls(), 1);
  assert.equal(page.measurements.length, 0);
});

test('guide links combine a template and a ready-made message', () => {
  const { elements } = voucherPage('?pohja=lapset&malli=retki', { hash: '#voucher-editor' });
  assert.equal(elements['voucher-paper-art'].src, 'pohja-lapset.svg');
  assert.ok(elements['voucher-message'].value);
  assert.equal(elements['voucher-message'].value, voucherPage('?malli=retki').elements['voucher-message'].value);
});

test('browsing examples and clearing a card preserve a recoverable draft and the chosen template', () => {
  const {elements: page} = voucherPage('?pohja=illallinen');
  page['voucher-to'].value = 'Äiti';
  page['voucher-message'].value = 'Oma viesti';
  page['voucher-gift'].value = 'Yhteinen retki';
  page['voucher-editor'].dispatch('input');
  for (const {title} of examples.slice(0, 2)) {
    page['voucher-example'].value = title;
    page['voucher-example'].dispatch('change');
  }
  page['voucher-clear'].dispatch('click');
  assert.equal(page['voucher-to'].value, '');
  page['voucher-undo'].dispatch('click');
  assert.equal(page['preview-message'].textContent, 'Oma viesti');
  assert.equal(page['preview-gift'].textContent, 'Yhteinen retki');
  assert.equal(page['preview-to'].textContent, 'Äiti');
  assert.equal(page['voucher-preview'].dataset.template, 'illallinen');
  assert.equal(page['voucher-revert'].hidden, true);
});

test('every printable template has one matching example and a distinct labelled gift link', async () => {
  const {toolPicks} = await import('./tool-picks.mjs');
  const content = toolPicks('tulostettava-lahjakortti');
  const templates = Array.from(html.matchAll(/<button type="button" data-template="([^"]+)"/g), m => m[1]);
  const pdfLinks = Array.from(html.matchAll(/class="voucher-template-select" data-template="([^"]+)"/g), m => m[1]);
  assert.deepEqual(pdfLinks.sort(), [...templates].sort());
  const cards = Array.from(content.matchAll(/<a hidden data-design="([^"]+)" data-example="([^"]+)"[^>]+href="([^"]+)" rel="sponsored"[^>]*>[\s\S]*?<img [^>]*src="([^"]+)"/g));
  assert.equal(templates.length, 8);
  assert.deepEqual(cards.map(m => m[1]).sort(), templates.sort());
  for (const index of [2,3,4]) assert.equal(new Set(cards.map(m => m[index])).size, templates.length);
  assert.match(content, /Mainoslinkki/);
});

test('personal invitations use only matching public wording and can be edited without losing the template', () => {
  const finder = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const ids = [...finder.match(/const invitationIds = new Set\(\[([\s\S]+?)\]\)/)[1].matchAll(/'([^']+)'/g)].map(m=>m[1]);
  assert.ok(ids.length >= 20);
  for (const id of ids) {
    const invitation = cardTexts.invitation(id);
    assert.ok(invitation?.text && invitation.text.length <= layoutApi.limits.message, id);
    assert.ok(invitation.gift && invitation.gift.length <= layoutApi.limits.gift);
    const {elements} = voucherPage('?kutsu='+id,{hash:'#voucher-editor'});
    assert.equal(elements['voucher-message'].value,invitation.text);
    assert.equal(elements['voucher-gift'].value,invitation.gift);
    assert.equal(elements['voucher-preview'].dataset.template,invitation.template);
    assert.equal(elements['voucher-editor'].dataset.invitation,'true');
  }
  for(const key of ['__proto__','foreign','constructor']) {
    assert.equal(voucherPage('?kutsu='+key).elements['voucher-message'].value,'');
  }
});

test('manual copy keeps the gift and message together and discards stale text', async () => {
  const page = readFileSync(new URL('../lahjakortin-teksti/index.html', import.meta.url), 'utf8');
  assert.match(page, /<textarea id="combined-text"[^>]+readonly/);
  const fields = Object.fromEntries([...page.matchAll(/ id="([^"]+)"/g)].map(([, id]) => [id, element(id)]));
  for (const id of ['who', 'what', 'tone']) fields[id].selectedIndex = 0;
  fields.what.value = 'Yhteinen illallinen';
  fields['combined-text'].select = function () { this.selected = this.value; };
  const nav = {};
  vm.runInNewContext(readFileSync(new URL('../lahjakortin-teksti/teksti.js', import.meta.url), 'utf8'), {
    window: {}, navigator: nav,
    document: { getElementById: id => fields[id], querySelector: () => element() },
    sessionStorage: { setItem() { throw new Error('Storage disabled'); } }
  });
  const expected = 'Yhteinen illallinen\n' + fields.message.value;
  await fields.copy.onclick();
  assert.equal(fields['combined-text'].selected, expected);
  assert.equal(fields['manual-copy'].hidden, false);
  fields.message.value = 'Tulen hakemaan sinut seitsemältä.';
  fields.message.dispatch('input');
  assert.equal(fields['manual-copy'].hidden, true);
  assert.equal(fields['combined-text'].value, '');
  fields.open.onclick();
  assert.equal(fields['combined-text'].selected, fields.promise.value + '\n' + fields.message.value);
  let copied;
  nav.clipboard = { async writeText(value) { copied = value; } };
  await fields.copy.onclick();
  assert.equal(copied, fields['combined-text'].selected);
  assert.equal(fields['manual-copy'].hidden, true);
});
