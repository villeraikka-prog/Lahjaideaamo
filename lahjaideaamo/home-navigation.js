(() => {
  // The evergreen links remain usable without JavaScript and after Christmas.
  const quickLinks = document.querySelectorAll('[data-quick-gift]');
  const advent = document.querySelectorAll('[data-advent]');
  const ordinary = document.querySelectorAll('[data-ordinary]');
  const valentine = document.querySelectorAll('[data-valentine]');
  if (quickLinks.length || advent.length || valentine.length) {
    const start = Date.parse('2026-12-16T00:00:00+02:00');
    const end = Date.parse('2026-12-25T00:00:00+02:00');
    let timer;
    function refreshSeason() {
      const now = Date.now();
      const active = now >= start && now < end;
      for (const link of quickLinks) {
        link.href = active ? '/viime-hetken-lahja/' : '/lahja-tanaan/';
        link.textContent = active ? 'Viime hetken joululahjat' : 'Lahja tänään';
      }
      for (const item of advent) item.hidden = !active;
      for (const item of ordinary) item.hidden = active;
      // In Finland both boundaries are in standard time (UTC+2).
      const year = new Date(now + 7200000).getUTCFullYear();
      const until = Date.UTC(year, 1, 15, -2);
      for (const item of valentine) item.hidden = now >= until;
      const next = now < until ? until : Date.UTC(year + 1, 0, 1, -2);
      clearTimeout(timer);
      if (now < end || valentine.length) {
        const change = now < start ? start : active ? end : next;
        timer = setTimeout(refreshSeason, Math.min(86400000, change - now));
      }
    }
    refreshSeason();
    window.addEventListener('pageshow', refreshSeason);
    document.addEventListener('visibilitychange', refreshSeason);
  }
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

// Keep the return control in the header, clear of the guide and its actions.
(() => {
  const title = document.querySelectorAll('.guide-main .guide-hero h1')[0];
  if (!title || !document.querySelector('.guide-main .guide-selection, .guide-main .guide-shortcuts')) return;
  const up = document.createElement('button');
  up.type = 'button';
  up.className = 'guide-return';
  up.textContent = '↑';
  up.setAttribute('aria-label', 'Takaisin oppaan alkuun');
  up.hidden = true;
  const logo = document.querySelector('.site-header .home-wordmark');
  if (!logo) return;
  logo.after(up);
  function update() {
    const hidden = window.scrollY < window.innerHeight * 1.8;
    if (hidden !== up.hidden) up.hidden = hidden;
  }
  up.addEventListener('click', () => {
    title.tabIndex = -1;
    title.focus({preventScroll:true});
    window.scrollTo({top:0, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  });
  window.addEventListener('scroll', update, {passive:true});
  window.addEventListener('resize', update);
  update();
})();
