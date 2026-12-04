const homeMenu = document.getElementById('home-menu');
const homeNavigation = document.getElementById('home-navigation');
const compactNavigation = window.matchMedia('(max-width: 900px)');

function setHomeMenu(open) {
  homeMenu.setAttribute('aria-expanded', String(open));
  homeNavigation.hidden = compactNavigation.matches && !open;
}

function sizeHomeMenu() {
  homeMenu.hidden = !compactNavigation.matches;
  setHomeMenu(false);
}

homeMenu.addEventListener('click', () => setHomeMenu(homeNavigation.hidden));
homeNavigation.addEventListener('click', event => {
  if (event.target.closest('a')) setHomeMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && compactNavigation.matches && !homeNavigation.hidden) {
    setHomeMenu(false);
    homeMenu.focus();
  }
});
compactNavigation.addEventListener('change', sizeHomeMenu);
sizeHomeMenu();
