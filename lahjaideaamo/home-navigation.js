const homeMenu = document.getElementById('home-menu');
const homeNavigation = document.getElementById('home-navigation');
const compactNavigation = window.matchMedia('(max-width: 900px)');

function setHomeMenu(open) {
  homeMenu.setAttribute('aria-expanded', String(open));
  homeMenu.textContent = open ? 'Sulje valikko' : 'Valikko';
  homeNavigation.hidden = compactNavigation.matches && !open;
}

function sizeHomeMenu() {
  homeMenu.hidden = !compactNavigation.matches;
  setHomeMenu(false);
}

homeMenu.addEventListener('click', () => setHomeMenu(homeNavigation.hidden));
const finderForm = document.getElementById('gift-form');
const recipientGroup = document.getElementById('rail-recipients');
const interestGroup = document.getElementById('rail-interests');
function syncRail() {
  for (const button of homeNavigation.querySelectorAll('[data-filter]')) {
    button.setAttribute('aria-pressed', String(finderForm.elements[button.dataset.filter].value === button.value));
  }
}

// The deferred finder restores shared selections before DOMContentLoaded.
document.addEventListener('DOMContentLoaded', () => {
  if (!finderForm) {
    try {
      const saved = JSON.parse(localStorage.getItem('lahjaideaamo.suosikit.v1') || '[]');
      if (Array.isArray(saved)) document.querySelector('#rail-count').textContent = String(saved.length);
    } catch {}
    return;
  }
  if (finderForm.hidden) return;
  recipientGroup.hidden = interestGroup.hidden = false;
  syncRail();
});
finderForm?.addEventListener('change', syncRail);
homeNavigation.addEventListener('click', event => {
  const control = event.target.closest('a, button');
  if (!control) return;
  setHomeMenu(false);
  if (control.dataset.filter) {
    const select = finderForm.elements[control.dataset.filter];
    select.value = select.value === control.value ? select.options[0].value : control.value;
    select.dispatchEvent(new Event('change', {bubbles: true}));
    finderForm.requestSubmit();
  } else if (finderForm && control.matches('a[aria-current="page"]') && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    finderForm.elements.recipient.focus();
  }
});
document.addEventListener('click', event => {
  if (compactNavigation.matches && !homeNavigation.hidden && !event.target.closest('.site-header')) {
    setHomeMenu(false);
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && compactNavigation.matches && !homeNavigation.hidden) {
    setHomeMenu(false);
    homeMenu.focus();
  }
});
compactNavigation.addEventListener('change', sizeHomeMenu);
sizeHomeMenu();
