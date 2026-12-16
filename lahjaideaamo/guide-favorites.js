(() => {
  const store = window.LahjaFavorites;
  const controls = [...document.querySelectorAll('.guide-favorite-control')];
  if (!store || !controls.length) return;
  const buttons = controls.map(control => control.querySelector('button[data-favorite-id]')).filter(Boolean);
  const nav = document.querySelector('.nav-favorites a');
  const count = document.getElementById('rail-count');

  function update(state = store.get()) {
    const ids = new Set(state.ids);
    for (const button of buttons) {
      const saved = ids.has(button.dataset.favoriteId);
      button.setAttribute('aria-pressed', String(saved));
      button.querySelector('.guide-save-label').textContent = saved ? 'Tallennettu' : 'Tallenna';
      button.setAttribute('aria-label', (saved ? 'Poista suosikeista – ' : 'Tallenna suosikkeihin – ') + button.dataset.favoriteTitle);
    }
    if (count) count.textContent = String(ids.size);
    if (nav) {
      // When persistence is blocked, carry the in-memory list into the existing
      // shared-list view so navigation does not silently lose the visitor's work.
      const link = new URL('/', location.origin);
      if (!state.canStore && ids.size) link.searchParams.set('ideat', [...ids].join(','));
      link.hash = 'suosikit';
      nav.href = link.pathname + link.search + link.hash;
      nav.setAttribute('aria-label', 'Suosikit, ' + ids.size + ' tallennettua lahjaa');
    }
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const result = store.toggle(button.dataset.favoriteId);
      const status = button.closest('.guide-favorite-control').querySelector('.guide-favorite-status');
      for (const control of controls) control.querySelector('.guide-favorite-status').textContent = '';
      button.toggleAttribute('data-storage-blocked', !result.canStore);
      const title = button.dataset.favoriteTitle;
      const countMessage = result.ids.length ? ' Listalla ' + result.ids.length + (result.ids.length === 1 ? ' lahja.' : ' lahjaa.') : ' Lista on nyt tyhjä.';
      status.textContent = result.saved
        ? title + (result.canStore ? ' tallennettu suosikkeihin.' + countMessage : ' lisätty tämän sivun listaan.' + countMessage + ' Selain estää pysyvän tallennuksen. Avaa Suosikit ennen sivulta poistumista, niin lista kulkee linkissä mukana.')
        : title + (result.canStore ? ' poistettu suosikeista.' + countMessage : ' poistettu tämän sivun listasta.' + countMessage + ' Selain estää pysyvän tallennuksen.');
      // The measurement layer may observe this semantic action; no personal
      // text, full list or affiliate URL is included in the event.
      document.dispatchEvent(new CustomEvent('lahja:guide-favorite', {
        detail: {ideaId: result.id, saved: result.saved, canStore: result.canStore,
          placement: button.closest('[data-guide-placement]')?.dataset.guidePlacement || 'guide-body'}
      }));
    });
  }
  store.subscribe(update);
  update();
  for (const control of controls) control.hidden = false;
  // The navigation script's DOMContentLoaded handler also reads legacy storage.
  // Run after it so an unsaved in-memory list cannot acquire an outdated count.
  document.addEventListener('DOMContentLoaded', () => update());
})();
