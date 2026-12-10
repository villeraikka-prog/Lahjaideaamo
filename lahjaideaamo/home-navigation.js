(() => {
  const homeMenu = document.getElementById('home-menu');
  const homeNavigation = document.getElementById('home-navigation');
  if (!homeMenu || !homeNavigation) return;
  const compactNavigation = window.matchMedia('(max-width: 1050px)');
  const discovery = homeNavigation.querySelector('.nav-discover');
  const finderForm = document.getElementById('gift-form');

  function closeDiscovery() { if (discovery) discovery.open = false; }
  function setHomeMenu(open) {
    homeMenu.setAttribute('aria-expanded', String(open));
    homeMenu.textContent = open ? 'Sulje' : 'Valikko';
    homeMenu.setAttribute('aria-label', open ? 'Sulje valikko' : 'Valikko');
    homeNavigation.hidden = compactNavigation.matches && !open;
    if (!open) closeDiscovery();
  }
  function sizeHomeMenu() {
    homeMenu.hidden = !compactNavigation.matches;
    setHomeMenu(false);
  }
  function syncFilters() {
    if (!finderForm) return;
    for (const button of document.querySelectorAll('[data-filter]')) {
      button.setAttribute('aria-pressed', String(finderForm.elements[button.dataset.filter]?.value === button.value));
    }
  }
  homeMenu.addEventListener('click', () => setHomeMenu(homeNavigation.hidden));
  document.addEventListener('DOMContentLoaded', () => {
    if (finderForm && !finderForm.hidden) {
      for (const id of ['rail-recipients', 'rail-interests']) {
        const group = document.getElementById(id);
        if (group) group.hidden = false;
      }
      syncFilters();
    } else {
      try {
        const saved = JSON.parse(localStorage.getItem('lahjaideaamo.suosikit.v1') || '[]');
        const count = document.getElementById('rail-count');
        if (Array.isArray(saved) && count) count.textContent = String(saved.length);
      } catch { /* Navigation remains usable when storage is disabled. */ }
    }
  });
  finderForm?.addEventListener('change', syncFilters);
  document.addEventListener('click', event => {
    const control = event.target.closest('a, button');
    if (control?.dataset.filter && finderForm) {
      const select = finderForm.elements[control.dataset.filter];
      if (!select) return;
      select.value = select.value === control.value ? select.options[0].value : control.value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      finderForm.requestSubmit();
    }
    if (control && homeNavigation.contains(control)) {
      setHomeMenu(false);
      if (finderForm && control.matches('a[aria-current="page"]') && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
        event.preventDefault();
        finderForm.elements.recipient.focus();
      }
    } else if (control?.closest('.nav-favorites')) {
      setHomeMenu(false);
    } else if (!event.target.closest('.site-header')) {
      if (compactNavigation.matches && !homeNavigation.hidden) setHomeMenu(false);
      closeDiscovery();
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (compactNavigation.matches && !homeNavigation.hidden) {
      setHomeMenu(false);
      homeMenu.focus();
    } else if (discovery?.open) {
      closeDiscovery();
      discovery.querySelector('summary').focus();
    }
  });
  homeNavigation.addEventListener('focusout', event => {
    if (event.relatedTarget && !homeNavigation.contains(event.relatedTarget)) {
      if (compactNavigation.matches) setHomeMenu(false);
      else closeDiscovery();
    }
  });
  compactNavigation.addEventListener('change', sizeHomeMenu);
  sizeHomeMenu();
})();
