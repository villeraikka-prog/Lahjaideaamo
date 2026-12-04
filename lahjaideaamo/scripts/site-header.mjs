import { finderOptions } from './finder-options.mjs';

const sections = [
  ['/#valitsin', 'Lahjavalitsin'],
  ['/lahjaoppaat/', 'Lahjaoppaat'],
  ['/tulostettava-lahjakortti/', 'Lahjakorttipohja <small>PDF</small>'],
  ['/blog/', 'Artikkelit']
];

const independentPages = new Set(['/tietoa/', '/tietosuoja/', '/secret-santa-arvonta/', '/yhteislahjalaskuri/']);

export function hasEditorialRail(path) {
  return path !== '/' && !independentPages.has(path) && path !== '/tulostettava-lahjakortti/';
}

export const editorialAssets = '<link rel="stylesheet" href="/kattaus.css">\n  <script defer src="/home-navigation.js"></script>';

function filterGroup(name, home) {
  const featured = new Set(['ruoka', 'retkeily', 'musiikki', 'lautapelit']);
  const primary = [], other = [];
  for (const [value, label] of finderOptions[name].slice(1)) {
    const target = name === 'interest' && !featured.has(value) ? other : primary;
    const param = name === 'interest' ? 'aihe' : 'saaja';
    target.push(home
      ? `<button type="button" data-filter="${name}" value="${value}">${label}</button>`
      : `<a href="/?${param}=${value}#tulokset">${label}</a>`);
  }
  return primary.join('') + (other.length ? '<details><summary>Muut kiinnostukset</summary>' + other.join('') + '</details>' : '');
}

export function siteHeader(path) {
  function current(href) {
    if (path === href || (href === '/#valitsin' && path === '/')) return 'page';
    if (path.startsWith('/blog/') && href === '/blog/') return 'location';
    if (!independentPages.has(path) && path !== '/' && !path.startsWith('/blog/') &&
        path !== '/tulostettava-lahjakortti/' && href === '/lahjaoppaat/') return 'location';
    return '';
  }
  const links = sections.map(([href, label]) => {
    const active = current(href);
    return `<a href="${href}"${active ? ` aria-current="${active}"` : ''}>${label}</a>`;
  }).join('\n        ');
  const home = path === '/';
  const rail = home || hasEditorialRail(path);
  const favoriteControl = home ? '<button type="button" id="rail-favorites" aria-controls="suosikit" hidden>Suosikit <span id="rail-count">0</span></button>'
    : '<a href="/#suosikit">Suosikit <span id="rail-count"></span></a>';
  const homeGroups = `<div class="rail-group"><span class="rail-heading">Työkalut</span>${links}
        ${favoriteControl}</div>
      <div class="rail-group" id="rail-recipients"${home ? ' hidden' : ''}><span class="rail-heading">Kenelle</span>${filterGroup('recipient', home)}</div>
      <div class="rail-group" id="rail-interests"${home ? ' hidden' : ''}><span class="rail-heading">Kiinnostukset</span>${filterGroup('interest', home)}</div>`;
  return `<header class="site-header"><div class="topbar wrap">
      <a class="home-wordmark" href="/" aria-label="Lahjaideaamo, etusivu">Lahjaideaamo</a>
      ${rail ? '<button id="home-menu" type="button" aria-expanded="false" aria-controls="home-navigation" hidden>Valikko</button>\n      ' : ''}<nav${rail ? ' id="home-navigation"' : ''} aria-label="Päänavigaatio">${rail ? homeGroups : links}</nav>
    </div></header>`;
}

export const siteFooter = `<footer class="footer"><div class="wrap footer-inner">
  <a class="brand brand-footer" href="/">Lahjaideaamo</a>
  <a href="/#valitsin">Lahjavalitsin</a><a href="/lahjaoppaat/">Lahjaoppaat</a><a href="/blog/">Artikkelit</a>
  <a href="/tietoa/">Tietoa sivustosta</a><a href="/tietosuoja/">Tietosuoja</a><small><a href="mailto:nettisaitit@gmail.com">nettisaitit@gmail.com</a></small>
</div></footer>`;
