(() => {
  const catalog = window.LahjaCardTexts;
  if (!catalog?.get) return;
  const pending = new WeakSet();
  const track = (name, id) => {
    try { window.LahjaEvents?.track?.(name, {surface: 'article', snippet_id: id}); }
    catch { /* Optional measurement cannot affect copying or navigation. */ }
  };
  const entryFor = control => {
    const card = control.closest('[data-card-text]');
    const entry = catalog.get(card?.dataset.cardText);
    return entry && location.pathname === '/blog/' + entry.article + '/' ? {card, entry} : null;
  };
  for (const button of document.querySelectorAll('[data-card-copy]')) if (entryFor(button)) button.hidden = false;

  document.addEventListener('click', async event => {
    const button = event.target.closest?.('[data-card-copy]');
    if (!button || pending.has(button)) return;
    const selected = entryFor(button);
    if (!selected) return;
    const {card, entry} = selected;
    const status = card.querySelector('[data-card-status]');
    const fallback = card.querySelector('[data-card-fallback]');
    const field = card.querySelector('[data-card-field]');
    if (!status || !fallback || !field) return;
    pending.add(button);
    button.setAttribute('aria-busy', 'true');
    status.textContent = '';
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(entry.text);
      fallback.hidden = true;
      status.textContent = 'Teksti kopioitu leikepöydälle.';
      track('card_text_copy', entry.id);
    } catch {
      field.value = entry.text;
      fallback.hidden = false;
      status.textContent = 'Automaattinen kopiointi ei onnistunut. Teksti on valittu; kopioi se laitteesi kopiointitoiminnolla.';
      field.focus();
      field.select();
    } finally {
      pending.delete(button);
      button.removeAttribute('aria-busy');
    }
  });

  const trackOpen = event => {
    if (event.defaultPrevented || (event.type === 'auxclick' ? event.button !== 1 : event.button !== 0)) return;
    const link = event.target.closest?.('a[data-card-open]');
    if (!link) return;
    const selected = entryFor(link);
    if (!selected) return;
    const {entry} = selected;
    if (!['syntymapaiva', 'joulu', 'hetki'].includes(entry.template) || entry.text.length > 240 ||
      link.getAttribute('href') !== '/tulostettava-lahjakortti/?teksti=' + entry.id + '#voucher-editor') return;
    track('card_text_open', entry.id);
  };
  document.addEventListener('click', trackOpen);
  document.addEventListener('auxclick', trackOpen);
})();
