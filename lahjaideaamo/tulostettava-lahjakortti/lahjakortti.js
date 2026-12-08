(() => {
  const editor = document.querySelector('#voucher-editor');
  const example = document.querySelector('#voucher-example');
  const print = document.querySelector('#voucher-print');
  const fields = ['to', 'from', 'gift', 'message'].map((name) => ({
    input: document.querySelector('#voucher-' + name),
    preview: document.querySelector('#preview-' + name)
  }));
  const gift = document.querySelector('#voucher-gift');
  const message = document.querySelector('#voucher-message');
  const formatNote = document.querySelector('#voucher-format-note');
  const examples = new Map();
  const preset = new URLSearchParams(location.search).get('malli');
  for (const term of document.querySelectorAll('#voucher-examples dt')) {
    const description = term.nextElementSibling;
    const title = term.textContent.trim();
    const text = description.textContent.trim().replace(/^”|”$/g, '');
    examples.set(title, text);
    example.add(new Option(title, title));
    if (preset && term.dataset.malli === preset) example.value = title;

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
    const notice = formatted.compacted ? 'Rivinvaihtoja on tiivistetty, jotta viesti mahtuu korttiin.' : '';
    formatNote.classList.toggle('sr-only', !formatted.compacted);
    if (formatNote.textContent !== notice) formatNote.textContent = notice;
  }

  editor.addEventListener('input', updatePreview);
  editor.addEventListener('submit', (event) => event.preventDefault());

  function applyExample() {
    gift.value = example.value;
    message.value = examples.get(example.value) ?? '';
    updatePreview();
  }
  example.addEventListener('change', applyExample);

  print.addEventListener('click', () => window.print());
  window.addEventListener('beforeprint', updatePreview);
  if (example.value) applyExample();
  else updatePreview();
  editor.hidden = false;
  document.querySelector('#voucher-edit-link').hidden = false;
})();
