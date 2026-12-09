(() => {
  const editor = document.querySelector('#voucher-editor');
  const example = document.querySelector('#voucher-example');
  const print = document.querySelector('#voucher-print');
  const previewCard = document.querySelector('#voucher-preview');
  const templatePicker = document.querySelector('#voucher-template');
  const templateStatus = document.querySelector('#voucher-template-status');
  const paperArt = document.querySelector('#voucher-paper-art');
  const occasion = document.querySelector('#preview-occasion');
  const messageCount = document.querySelector('#voucher-message-count');
  const templateButtons = document.querySelectorAll('.voucher-template-select');
  const templates = new Map([
    ['joulu', { label: 'Joulu', occasion: 'Jouluinen ajatus', artwork: 'pohja-joulu.svg' }],
    ['syntymapaiva', { label: 'Syntymäpäivä', occasion: 'Onnea sinulle', artwork: 'pohja-syntymapaiva.svg' }],
    ['hetki', { label: 'Yhteinen hetki', occasion: 'Aikaa yhdessä', artwork: 'pohja-hetki.svg' }]
  ]);
  const fields = ['to', 'from', 'gift', 'message'].map((name) => ({
    input: document.querySelector('#voucher-' + name),
    preview: document.querySelector('#preview-' + name)
  }));
  const gift = document.querySelector('#voucher-gift');
  const message = document.querySelector('#voucher-message');
  const formatNote = document.querySelector('#voucher-format-note');
  const examples = new Map();
  const params = new URLSearchParams(location.search);
  const preset = params.get('malli');
  let presetTemplate = 'hetki';
  for (const term of document.querySelectorAll('#voucher-examples dt')) {
    const description = term.nextElementSibling;
    const title = term.textContent.trim();
    const text = description.textContent.trim().replace(/^”|”$/g, '');
    examples.set(title, text);
    example.add(new Option(title, title));
    if (preset && term.dataset.malli === preset) {
      example.value = title;
      if (templates.has(term.dataset.pohja)) presetTemplate = term.dataset.pohja;
    }

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'voucher-use-example';
    button.textContent = 'Käytä tätä kortissa';
    button.setAttribute('aria-label', button.textContent + ' – ' + title);
    button.addEventListener('click', () => {
      example.value = title;
      applyExample();
      document.querySelector('#preview-title').focus();
    });
    description.append(button);
  }

  function formatMessageForPreview(value) {
    const original = value.trim().replace(/\r\n?|\u2028|\u2029/g, '\n');
    // Keep every word while preventing blank lines from filling the printed card.
    const lines = original.replace(/\n(?:[^\S\n]*\n){2,}/g, '\n\n').split('\n');
    const text = lines.slice(0, 8).join('\n') + (lines.length > 8 ? ' ' + lines.slice(8).join(' ') : '');
    return { text, compacted: text !== original };
  }

  function updatePreview() {
    const formatted = formatMessageForPreview(message.value);
    for (const { input, preview } of fields) {
      preview.textContent = input === message ? formatted.text : input.value.trim();
    }
    const compact = message.value.trim().length > 170 || formatted.text.split('\n').length > 5 ||
      gift.value.trim().length > 42 || fields.slice(0, 2).some(({ input }) => input.value.trim().length > 30);
    previewCard.classList.toggle('is-compact', compact);
    previewCard.classList.toggle('is-multiline', formatted.text.split('\n').length > 5);
    messageCount.textContent = message.value.length + ' / 240';
    const notice = formatted.compacted ? 'Rivinvaihtoja on tiivistetty, jotta viesti mahtuu korttiin.' : '';
    formatNote.classList.toggle('sr-only', !formatted.compacted);
    if (formatNote.textContent !== notice) formatNote.textContent = notice;
  }

  editor.addEventListener('input', updatePreview);
  editor.addEventListener('submit', (event) => event.preventDefault());

  function applyExample() {
    // Choosing "Kirjoitan itse" does not erase a message already being edited.
    if (!example.value) return;
    gift.value = example.value;
    message.value = examples.get(example.value) ?? '';
    updatePreview();
  }
  example.addEventListener('change', applyExample);

  function selectTemplate(value, announce = false) {
    const key = templates.has(value) ? value : 'hetki';
    const template = templates.get(key);
    templatePicker.value = key;
    previewCard.dataset.template = key;
    paperArt.src = template.artwork;
    occasion.textContent = template.occasion;
    for (const button of templateButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.template === key));
    }
    if (announce) templateStatus.textContent = 'Pohja vaihdettu: ' + template.label + '. Kirjoittamasi tekstit säilyvät.';
    // Appearance is deliberately separate from the example text and all inputs.
  }

  templatePicker.addEventListener('change', () => selectTemplate(templatePicker.value, true));
  for (const button of templateButtons) {
    button.addEventListener('click', () => selectTemplate(button.dataset.template, true));
    button.hidden = false;
  }

  print.addEventListener('click', async () => {
    updatePreview();
    print.disabled = true;
    try {
      // Local artwork and the self-hosted typeface should be ready before print.
      if (paperArt.decode) await paperArt.decode().catch(() => {});
      if (document.fonts) await document.fonts.ready;
      window.print();
    } finally {
      print.disabled = false;
    }
  });
  window.addEventListener('beforeprint', updatePreview);
  selectTemplate(templates.has(params.get('pohja')) ? params.get('pohja') : presetTemplate);
  if (example.value) applyExample();
  else updatePreview();
  editor.hidden = false;
  document.querySelector('#voucher-edit-link').hidden = false;
})();
