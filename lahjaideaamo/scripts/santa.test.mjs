import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../secret-santa-arvonta/arvonta.js', import.meta.url), 'utf8');

function drawPage() {
  const ids = ['draw-form', 'draw-names', 'draw-error', 'draw-round', 'draw-progress',
    'draw-turn', 'draw-reveal', 'draw-result', 'draw-recipient', 'draw-next', 'draw-end', 'draw-reset'];
  const elements = Object.fromEntries(ids.map(id => [id, {
    id, value: '', textContent: '', hidden: true, attributes: new Map(), handlers: new Map(),
    addEventListener(type, handler) { this.handlers.set(type, handler); },
    setAttribute(name, value) { this.attributes.set(name, value); },
    removeAttribute(name) { this.attributes.delete(name); },
    focus() {},
    dispatch(type) { this.handlers.get(type)({ preventDefault() {} }); }
  }]));
  const math = Object.create(Math);
  // A deterministic shuffle avoids retries while exercising the actual draw flow.
  math.random = () => 0;
  vm.runInNewContext(source, {
    document: { querySelector(selector) { return elements[selector.slice(1)]; } },
    Math: math
  }, { filename: 'arvonta.js', timeout: 1000 });
  return elements;
}

function submit(page, names) {
  page['draw-names'].value = names.join('\n');
  page['draw-form'].dispatch('submit');
}

test('invisible-only lines cannot satisfy the minimum participant count', () => {
  for (const invisible of ['\u200b', '\u200c', '\u200d', '\u2060', '\u00ad', '\u034f', '\ufe0f', '\u3164', ' \u200b\u2060 ']) {
    const page = drawPage();
    submit(page, ['Aino', 'Eeli', invisible]);
    assert.equal(page['draw-form'].hidden, false, JSON.stringify(invisible));
    assert.equal(page['draw-round'].hidden, true, JSON.stringify(invisible));
    assert.equal(page['draw-error'].hidden, false, JSON.stringify(invisible));
    assert.equal(page['draw-error'].textContent, 'Lisää 3–40 osallistujaa.');
  }
});

test('invisible blank lines do not count towards the maximum participant count', () => {
  const names = Array.from({ length: 40 }, (_, index) => 'Osallistuja ' + (index + 1));
  const page = drawPage();
  submit(page, [...names, '\u200b', '\u2060', '']);
  assert.equal(page['draw-form'].hidden, true);
  assert.equal(page['draw-round'].hidden, false);
  assert.equal(page['draw-progress'].textContent, '1 / 40');

  const tooMany = drawPage();
  submit(tooMany, [...names, 'Vielä yksi']);
  assert.equal(tooMany['draw-round'].hidden, true);
  assert.equal(tooMany['draw-error'].textContent, 'Lisää 3–40 osallistujaa.');
});

test('visible international names retain joiners and combining marks through the draw', () => {
  const names = ['Aino', 'فاطمه\u200cزهرا', 'क्\u200dषमा', 'Noe\u0308l', '李明'];
  const page = drawPage();
  submit(page, [...names, '\u200b']);
  const recipients = [];
  for (const name of names) {
    assert.equal(page['draw-turn'].textContent, 'Vuorossa: ' + name);
    page['draw-reveal'].dispatch('click');
    const recipient = page['draw-recipient'].textContent.replace('Hankit lahjan henkilölle: ', '');
    assert.ok(names.includes(recipient));
    assert.notEqual(recipient, name);
    recipients.push(recipient);
    page['draw-next'].dispatch('click');
    assert.equal(page['draw-recipient'].textContent, '');
  }
  assert.deepEqual([...recipients].sort(), [...names].sort());
  assert.equal(page['draw-turn'].textContent, 'Arvonta on valmis');
  assert.equal(page['draw-reset'].hidden, false);
  page['draw-reset'].dispatch('click');
  assert.equal(page['draw-form'].hidden, false);
  assert.equal(page['draw-round'].hidden, true);
});

test('case, whitespace and canonically equivalent duplicate names remain invalid', () => {
  for (const names of [['Aino', ' aInO ', 'Eeli'], ['Åsa', 'A\u030asa', 'Eeli']]) {
    const page = drawPage();
    submit(page, names);
    assert.equal(page['draw-round'].hidden, true);
    assert.equal(page['draw-error'].hidden, false);
    assert.equal(page['draw-error'].textContent,
      'Listassa on sama nimi kahdesti. Lisää tarvittaessa sukunimen alkukirjain.');
  }
});
