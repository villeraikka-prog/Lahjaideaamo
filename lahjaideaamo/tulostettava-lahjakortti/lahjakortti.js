(() => {
  const editor = document.querySelector('#voucher-editor');
  const example = document.querySelector('#voucher-example');
  const print = document.querySelector('#voucher-print');
  const previewCard = document.querySelector('#voucher-preview');
  const templatePicker = document.querySelector('#voucher-template');
  const blankDownload = document.querySelector('#voucher-blank');
  const currentName = document.querySelector('#voucher-current');
  const templateThumb = document.querySelector('#voucher-template-thumb');
  const templateThumbnails = {joulu: 'esikatselu-joulu.webp', syntymapaiva: 'esikatselu-syntymapaiva.webp', hetki: 'esikatselu-yhteinen-hetki.webp'};
  const templateStatus = document.querySelector('#voucher-template-status');
  const paperArt = document.querySelector('#voucher-paper-art');
  const occasion = document.querySelector('#preview-occasion');
  const messageCount = document.querySelector('#voucher-message-count');
  const templateButtons = document.querySelectorAll('.voucher-template-select');
  const layoutApi = window.LahjaVoucherLayout;
  const templates = new Map(Object.entries(layoutApi.templates));
  const measureContext = document.createElement('canvas').getContext('2d');
  const pdfDownload = document.querySelector('#voucher-download-pdf');
  const pngDownload = document.querySelector('#voucher-download-png');
  const exportActions = document.querySelector('#voucher-export-actions');
  const exportStatus = document.querySelector('#voucher-export-status');
  const presetStatus = document.querySelector('#voucher-preset-status');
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
  const selectedGift = (params.get('lahja') || '').trim().slice(0, 64);
  let presetTemplate = 'hetki';
  const looks = document.querySelector('#voucher-looks');
  const shortcuts = document.querySelector('#voucher-shortcuts');
  const share = document.querySelector('#voucher-share');
  let options;
  for (const term of document.querySelectorAll('#voucher-examples dt')) {
    const description = term.nextElementSibling;
    const title = term.textContent.trim();
    const text = description.textContent.trim().replace(/^”|”$/g, '');
    examples.set(title, text);
    if (term.dataset.malli && shortcuts) {
      const shortcut = shortcuts.querySelector('[data-example="' + term.dataset.malli + '"]');
      shortcut?.addEventListener('click', () => {
        example.value = title;
        applyExample();
        message.focus();
      });
    }
    // Keep the picker in the same order as the readable, no-script examples.
    const category = term.closest('details')?.querySelector('summary span')?.textContent.trim();
    if (category && options?.label !== category) {
      options = document.createElement('optgroup');
      options.label = category;
      example.append(options);
    }
    (category ? options : example).append(new Option(title, title));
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
      document.querySelector('#preview-title').focus({preventScroll: true});
      previewCard.scrollIntoView({block: 'start'});
    });
    const actions = document.createElement('div');
    actions.className = 'voucher-example-actions';
    actions.append(button);

    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'voucher-use-example voucher-copy-example';
    copy.textContent = 'Kopioi teksti';
    copy.setAttribute('aria-label', copy.textContent + ' – ' + title);
    copy.addEventListener('click', async () => {
      const status = document.querySelector('#voucher-copy-status');
      try {
        await navigator.clipboard.writeText(text);
        copy.textContent = 'Kopioitu';
        status.textContent = title + ' kopioitiin leikepöydälle.';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(description.firstChild);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
        copy.textContent = 'Kopioi valittu teksti';
        status.textContent = 'Kopioi valittu teksti selaimen kopiointitoiminnolla.';
      }
    });
    actions.append(copy);
    description.append(actions);
  }

  function readInputs() {
    return Object.fromEntries(['to', 'from', 'gift', 'message'].map(name =>
      [name, document.querySelector('#voucher-' + name).value]));
  }

  function updatePreview() {
    const inputs = readInputs();
    if (clear) clear.hidden = !Object.values(inputs).some(Boolean);
    const formatted = layoutApi.formatMessage(inputs.message);
    const family = getComputedStyle(previewCard).fontFamily;
    let layout;
    try {
      if (measureContext) layout = layoutApi.createLayout(inputs, layoutApi.canvasMeasure(measureContext, family));
    } catch { /* Keep the editable text visible; export explains a fit failure. */ }
    for (const { input, preview } of fields) {
      const name = input.id.replace('voucher-', '');
      const field = layout?.fields[name];
      preview.textContent = field ? field.lines.join('\n') : input === message ? formatted.text : input.value.trim();
      if (field) {
        preview.style.setProperty('--voucher-text-screen', (field.size / 148 * 100) + 'cqw');
        preview.style.setProperty('--voucher-text-print', field.size + 'mm');
        preview.style.setProperty('--voucher-text-leading', String(field.leading));
      }
    }
    const compact = message.value.trim().length > 170 || formatted.text.split('\n').length > 5 ||
      gift.value.trim().length > 42 || fields.slice(0, 2).some(({ input }) => input.value.trim().length > 30);
    previewCard.classList.toggle('is-compact', compact);
    previewCard.classList.toggle('is-multiline', formatted.text.split('\n').length > 5);
    previewCard.classList.toggle('has-fitted-text', Boolean(layout));
    messageCount.textContent = message.value.length + ' / 240';
    const notice = formatted.compacted ? 'Rivinvaihtoja on tiivistetty, jotta viesti mahtuu korttiin.' : '';
    formatNote.classList.toggle('sr-only', !formatted.compacted);
    if (formatNote.textContent !== notice) formatNote.textContent = notice;
    return { inputs, template: templates.has(templatePicker.value) ? templatePicker.value : 'hetki', fontFamily: family };
  }

  // Keep the draft in this editor only. Browsing several examples must not
  // replace the user's original draft with an intermediate example.
  const revert = document.querySelector('#voucher-revert');
  const clear = document.querySelector('#voucher-clear');
  const undo = document.querySelector('#voucher-undo');
  let draft = null;
  let lastExample = null;
  function rememberDraft(clearAll) {
    if (!revert) return;
    const values = readInputs();
    if (draft && lastExample && values.gift === lastExample.gift && values.message === lastExample.message) {
      if (clearAll) {
        draft.values.to = values.to;
        draft.values.from = values.from;
        draft.clearAll = true;
        revert.querySelector('span').textContent = 'Voit palauttaa oman tekstisi ja nimet.';
      }
      return;
    }
    if (!clearAll && !values.gift && !values.message) return;
    draft = {values, clearAll};
    revert.querySelector('span').textContent = clearAll ? 'Kortin tekstit tyhjennettiin.' : 'Valmis teksti korvasi aiemman tekstin.';
    revert.hidden = false;
  }
  clear?.addEventListener('click', () => {
    rememberDraft(true);
    lastExample = null;
    for (const {input} of fields) input.value = '';
    example.value = '';
    presetStatus.textContent = 'Tekstit tyhjennettiin. Korttipohja säilyi.';
    updatePreview();
    undo.focus();
  });
  undo?.addEventListener('click', () => {
    if (!draft) return;
    if (draft.clearAll) {
      fields[0].input.value = draft.values.to;
      fields[1].input.value = draft.values.from;
    }
    gift.value = draft.values.gift;
    message.value = draft.values.message;
    example.value = '';
    draft = lastExample = null;
    revert.hidden = true;
    presetStatus.textContent = 'Aiemmat tekstit palautettiin.';
    updatePreview();
    gift.focus();
  });

  editor.addEventListener('input', updatePreview);
  editor.addEventListener('submit', (event) => event.preventDefault());

  function applyExample() {
    // Choosing "Kirjoitan itse" does not erase a message already being edited.
    if (!example.value) return;
    presetStatus.textContent = '';
    rememberDraft(false);
    gift.value = example.value;
    message.value = examples.get(example.value) ?? '';
    lastExample = {gift: gift.value, message: message.value};
    updatePreview();
  }
  example.addEventListener('change', applyExample);

  function selectTemplate(value, announce = false) {
    const key = templates.has(value) ? value : 'hetki';
    const template = templates.get(key);
    templatePicker.value = key;
    if (currentName) currentName.textContent = template.label;
    if (blankDownload) {
      const current = Array.from(templateButtons).find(button => button.dataset.template === key);
      const pdf = current?.closest('.voucher-template')?.querySelector('a[download]');
      if (pdf) {
        blankDownload.href = pdf.href;
        blankDownload.setAttribute('aria-label', 'Lataa tyhjä PDF – ' + template.label);
      }
    }
    previewCard.dataset.template = key;
    paperArt.src = template.artwork;
    if (templateThumb) templateThumb.src = templateThumbnails[key] || 'esikatselu-' + key + '.webp';
    previewCard.classList.toggle('illustrated-heading', Boolean(template.illustratedHeading));
    occasion.textContent = template.occasion;
    for (const button of templateButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.template === key));
    }
    if (looks) for (const button of looks.children) {
      button.setAttribute('aria-pressed', String(button.dataset.template === key));
    }
    if (announce) templateStatus.textContent = 'Pohja vaihdettu: ' + template.label + '. Kirjoittamasi tekstit säilyvät.';
    // Appearance is deliberately separate from the example text and all inputs.
  }

  if (looks) {
    for (const button of looks.children) button.addEventListener('click', () => {
      selectTemplate(button.dataset.template, true);
    });
    looks.hidden = false;
  }
  templatePicker.addEventListener('change', () => selectTemplate(templatePicker.value, true));
  for (const button of templateButtons) {
    button.addEventListener('click', () => {
      selectTemplate(button.dataset.template, true);
      // Return from the PDF library without opening a second picker.
      const summary = document.querySelector('#voucher-change summary');
      (summary || templatePicker).focus({preventScroll: true});
      editor.scrollIntoView?.({block: 'start'});
    });
    button.hidden = false;
  }

  let exporterPromise;
  let exportAttempts = 0;
  let exporting = false;
  function loadExporter() {
    if (!exporterPromise) {
      // A rejected dynamic import can remain cached. Retry a failed load under
      // another static URL; neither this query nor the filename contains inputs.
      const suffix = exportAttempts++ ? '?retry=' + exportAttempts : '';
      exporterPromise = import('./lahjakortti-export.mjs' + suffix).catch(error => {
        exporterPromise = null;
        throw error;
      });
    }
    return exporterPromise;
  }

  async function downloadCard(format, sharing = false) {
    if (exporting) return;
    // Copy primitive values at the click, before module, image or font loading.
    const snapshot = updatePreview();
    exporting = true;
    pdfDownload.setAttribute('aria-disabled', 'true');
    pngDownload.setAttribute('aria-disabled', 'true');
    exportActions.setAttribute('aria-busy', 'true');
    exportStatus.dataset.state = 'busy';
    exportStatus.textContent = 'Valmistellaan ' + format.toUpperCase() + '-tiedostoa…';
    let objectUrl;
    let initiated = false;
    try {
      const exporter = await loadExporter();
      const result = await exporter.generateVoucher(snapshot, format);
      if (sharing) {
        const files = [new File([result.blob], result.filename, {type:'image/png'})];
        try {
          await navigator.share({files});
          exportStatus.dataset.state = 'success';
          exportStatus.textContent = 'Kortti jaettu.';
          return;
        } catch (error) {
          exportStatus.dataset.state = 'error';
          exportStatus.textContent = error.name === 'AbortError' ? 'Jakaminen peruttu.' : 'Jakaminen ei onnistunut. Lataa kortti kuvana ja lähetä se itse.';
          return;
        }
      }
      objectUrl = URL.createObjectURL(result.blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = result.filename;
      link.hidden = true;
      document.body.append(link);
      try { link.click(); initiated = true; }
      finally { link.remove(); }
      exportStatus.dataset.state = 'success';
      exportStatus.textContent = format.toUpperCase() + ' on valmis. Lataus käynnistetty.';
      try {
        window.LahjaEvents?.track('voucher_export', { surface: 'voucher', format, template: snapshot.template });
      } catch { /* Measurement must not change a successful download. */ }
    } catch (error) {
      exportStatus.dataset.state = 'error';
      exportStatus.textContent = (error instanceof RangeError ? error.message + ' ' : '') +
        format.toUpperCase() + '-tiedoston luonti ei onnistunut. Kokeile uudelleen tai valitse Tulosta kortti.';
    } finally {
      if (objectUrl) {
        // Browsers may consume the object URL after the click has returned.
        if (initiated) setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
        else URL.revokeObjectURL(objectUrl);
      }
      exporting = false;
      pdfDownload.setAttribute('aria-disabled', 'false');
      pngDownload.setAttribute('aria-disabled', 'false');
      exportActions.setAttribute('aria-busy', 'false');
    }
  }
  if (share && navigator.share && navigator.canShare?.({files:[new File(['x'], 'kortti.png', {type:'image/png'})]})) {
    share.hidden = false;
    share.addEventListener('click', () => downloadCard('png', true));
  }
  pdfDownload.addEventListener('click', () => downloadCard('pdf'));
  pngDownload.addEventListener('click', () => downloadCard('png'));

  let printing = false;
  print.addEventListener('click', async () => {
    if (printing) return;
    printing = true;
    updatePreview();
    print.setAttribute('aria-disabled', 'true');
    try {
      // Local artwork and the self-hosted typeface should be ready before print.
      if (paperArt.decode) await paperArt.decode().catch(() => {});
      if (document.fonts) await document.fonts.ready;
      window.print();
    } finally {
      printing = false;
      print.setAttribute('aria-disabled', 'false');
    }
  });
  window.addEventListener('beforeprint', updatePreview);
  const textId = params.get('teksti');
  const publicText = textId ? window.LahjaCardTexts?.get(textId) : null;
  const invitation = !textId && !preset && !selectedGift && window.LahjaCardTexts?.invitation?.(params.get('kutsu'));
  const usableText = publicText && typeof publicText.text === 'string' &&
    publicText.text.length <= layoutApi.limits.message && templates.has(publicText.template);
  selectTemplate(templates.has(params.get('pohja')) ? params.get('pohja') : usableText ? publicText.template : invitation?.template || presetTemplate);
  if (invitation) {
    editor.dataset.invitation = 'true';
    example.value = '';
    gift.value = invitation.gift;
    message.value = invitation.text;
    presetStatus.textContent = 'Lisäsimme lahjan ja viestiehdotuksen. Muokkaa ne omannäköisiksi.';
    updatePreview();
  } else if (usableText) {
    example.value = '';
    message.value = publicText.text;
    presetStatus.textContent = 'Valmis korttiteksti on lisätty viestiin. Voit muokata sitä ja lisätä oman lahjasi.';
    updatePreview();
  } else if (textId !== null) {
    example.value = '';
    presetStatus.textContent = 'Tätä valmista tekstiä ei voi lisätä korttiin. Kirjoita oma viesti tai valitse esimerkki alta.';
    updatePreview();
  } else if (example.value) applyExample();
  else {
    if (selectedGift) {
      gift.value = selectedGift;
      presetStatus.textContent = 'Valitsemasi lahja on lisätty korttiin.';
    }
    updatePreview();
  }
  if (params.get('siirto') === '1') {
    try {
      const transfer = JSON.parse(sessionStorage.getItem('lahja-siirto'));
      sessionStorage.removeItem('lahja-siirto');
      if (!transfer || !(transfer.expires > Date.now()) || !templates.has(transfer.template) ||
          typeof transfer.gift !== 'string' || typeof transfer.message !== 'string' ||
          transfer.gift.length > 64 || transfer.message.length > 240) throw Error();
      example.value = '';
      selectTemplate(transfer.template);
      gift.value = transfer.gift;
      message.value = transfer.message;
      updatePreview();
      presetStatus.textContent = 'Viesti on kortissa. Lisää halutessasi nimet.';
    } catch { presetStatus.textContent = 'Viestiä ei löytynyt. Voit palata kirjoitusapuun ja tuoda sen uudelleen.'; }
    history.replaceState(null, '', location.pathname + '#voucher-editor');
  }
  // Keep the text the visitor just picked in view, including on narrow screens.
  if ((gift.value || message.value) && example.parentElement === editor && shortcuts) {
    const otherTexts = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = 'Vaihda valmista tekstiä';
    otherTexts.className = 'voucher-other-texts';
    const exampleLabel = editor.querySelector('label[for="voucher-example"]');
    editor.insertBefore(otherTexts, exampleLabel);
    otherTexts.append(summary, exampleLabel, example, shortcuts);
    formatNote.after(editor.querySelector('.voucher-names'));
  }
  for (const step of document.querySelectorAll('.voucher-step[hidden]')) step.hidden = false;
  editor.hidden = false;
  const outputControls = document.querySelector('.voucher-output-controls');
  if (outputControls) outputControls.hidden = false;
  document.querySelector('#voucher-edit-link').hidden = false;
  if (location.hash === '#voucher-editor') {
    editor.focus({preventScroll: true});
    editor.scrollIntoView?.({block: 'start'});
  }
  if (document.fonts) document.fonts.ready.then(updatePreview).catch(() => {});
})();
