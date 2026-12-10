(() => {
  const cards = [...document.querySelectorAll('[data-partner-offer], .partner-offer-highlight')];
  let expiryTimer;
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
