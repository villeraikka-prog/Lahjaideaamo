(() => {
  const cards = [...document.querySelectorAll('[data-partner-offer], .partner-offer-highlight')];
  let expiryTimer;
  const grid = document.querySelector('.partner-offer-grid');
  const filters = document.createElement('div');
  filters.className = 'offer-filters';
  filters.setAttribute('role', 'group');
  filters.setAttribute('aria-label', 'Rajaa tarjouksia');
  const week = 7 * 86400000;
  let selected = 0;
  const options = ['Kaikki', 'Tarjouskoodit', 'Päättyy viikon sisällä'];
  const buttons = options.map((label, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.addEventListener('click', () => {
      selected = index;
      refreshOffers();
    });
    filters.append(button);
    return button;
  });
  if (grid) {
    grid.before(filters);
    for (const link of document.querySelectorAll('.partner-offer-highlight')) {
      link.addEventListener('click', () => {
        if (document.getElementById(link.hash.slice(1))?.hidden) {
          selected = 0;
          refreshOffers();
        }
      });
    }
  }

  function showSelection(now) {
    const all = [...grid.querySelectorAll('[data-partner-offer]')];
    const groups = [all, all.filter(n => n.querySelector('code')),
      all.filter(n => Date.parse(n.dataset.expiresAt) <= now + week)];
    const useful = group => group.length > 0 && group.length < all.length;
    if (!useful(groups[selected])) selected = 0;
    filters.hidden = !groups.some(useful);
    buttons.forEach((button, i) => {
      button.hidden = i > 0 && !useful(groups[i]);
      button.textContent = options[i] + ' (' + groups[i].length + ')';
      button.setAttribute('aria-pressed', String(selected === i));
    });
    for (const card of all) card.hidden = !groups[selected].includes(card);
  }
  function refreshOffers() {
    clearTimeout(expiryTimer);
    const now = Date.now();
    let nextExpiry = Infinity;
    for (const card of cards) {
      if (!card.isConnected) continue;
      const expiresAt = Date.parse(card.dataset.expiresAt);
      if (!Number.isFinite(expiresAt) || expiresAt <= now) card.remove();
      else nextExpiry = Math.min(nextExpiry, expiresAt);
    }
    if (grid) {
      showSelection(now);
      for (const card of grid.querySelectorAll('[data-partner-offer]')) {
        const entersWeek = Date.parse(card.dataset.expiresAt) - week;
        if (entersWeek > now) nextExpiry = Math.min(nextExpiry, entersWeek);
      }
    }
    if (Number.isFinite(nextExpiry)) {
      expiryTimer = setTimeout(refreshOffers, Math.min(nextExpiry - now, 2_147_483_647));
    }
  }

  window.addEventListener('pageshow', refreshOffers);
  document.addEventListener('visibilitychange', refreshOffers);
  refreshOffers();

  for (const button of document.querySelectorAll('[data-copy-partner-code]')) {
    if (!navigator.clipboard?.writeText) continue;
    const code = button.parentElement.querySelector('code');
    const status = button.parentElement.querySelector('[role="status"]');
    button.hidden = false;
    button.addEventListener('click', async () => {
      refreshOffers();
      if (!button.isConnected) return;
      try {
        await navigator.clipboard.writeText(code.textContent);
        status.textContent = 'Koodi kopioitu.';
      } catch {
        status.textContent = 'Valitse koodi ja kopioi se käsin.';
      }
    });
  }
})();
