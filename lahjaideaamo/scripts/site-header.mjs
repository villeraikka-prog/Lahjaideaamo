import { finderOptions } from './finder-options.mjs';

const sections = [
  ['/#valitsin', 'Lahjavalitsin'],
  ['/lahjaoppaat/', 'Lahjaoppaat'],
  ['/tulostettava-lahjakortti/', 'Lahjakorttipohja'],
  ['/blog/', 'Artikkelit']
];

const independentPages = new Set(['/lahjakortin-teksti/', '/onnittelukortti/', '/ystavanpaivakortti/', '/valitse-yksi-kolmesta/', '/tietoa/', '/tietosuoja/', '/secret-santa-arvonta/', '/yhteislahjalaskuri/', '/tarjoukset/']);

export function hasEditorialRail(path) {
  return path !== '/' && !independentPages.has(path) && path !== '/tulostettava-lahjakortti/';
}

export const editorialAssets = '<link rel="stylesheet" href="/kattaus.css">\n  <script defer src="/home-navigation.js"></script>';

const ribbon = '<svg class="brand-symbol" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 14C8 14 4 11 6 6c2-5 10 0 10 8Zm0 0c8 0 12-3 10-8-2-5-10 0-10 8ZM5 15h22v6H5zM8 21v8h16v-8M16 15v14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const heart = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';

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
  const favoriteControl = home ? '<a href="#suosikit" id="rail-favorites" aria-controls="suosikit" hidden>' + heart + '<span class="favorites-label">Suosikit</span> <span id="rail-count">0</span></a>'
    : '<a href="/#suosikit">' + heart + '<span class="favorites-label">Suosikit</span> <span id="rail-count"></span></a>';
  const discovery = `<details class="nav-discover"><summary>Selaa ideoita <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" stroke-width="1.5"/></svg></summary><div class="nav-discover-panel">
      <div class="rail-group" id="rail-recipients"${home ? ' hidden' : ''}><span class="rail-heading">Kenelle lahja?</span>${filterGroup('recipient', home)}</div>
      <div class="rail-group" id="rail-interests"${home ? ' hidden' : ''}><span class="rail-heading">Mistä hän pitää?</span>${filterGroup('interest', home)}</div>
      <div class="rail-group nav-tools"><span class="rail-heading">Avuksi lahjahetkeen</span><a href="/ystavanpaivakortti/">Ystävänpäiväkortti</a><a href="/onnittelukortti/">Onnittelukortti</a><a href="/lahjakortin-teksti/">Lahjakortin teksti</a><a href="/valitse-yksi-kolmesta/">Valitse yksi kolmesta</a><a href="/yhteislahjalaskuri/">Yhteislahjalaskuri</a><a href="/secret-santa-arvonta/">Secret Santa -arvonta</a><a data-quick-gift href="/lahja-tanaan/">Lahja tänään</a></div>
    </div></details>`;
  const offers = `<a href="/tarjoukset/"${path === '/tarjoukset/' ? ' aria-current="page"' : ''}>Tarjoukset</a>`;
  return `<header class="site-header"><div class="topbar wrap">
      <a class="home-wordmark" href="/" aria-label="Lahjaideaamo, etusivu">${ribbon}<span>lahjaideaamo</span></a>
      <div class="nav-favorites">${favoriteControl}</div>
      <button id="home-menu" type="button" aria-expanded="false" aria-controls="home-navigation" hidden>Valikko</button>
      <nav id="home-navigation" aria-label="Päänavigaatio"><div class="nav-main">${links}</div>${discovery}${offers}</nav>
    </div></header>`;
}

export const siteFooter = `<footer class="footer"><div class="wrap footer-inner">
  <div class="footer-brand"><a class="brand brand-footer" href="/">${ribbon}<span>lahjaideaamo</span></a><p>Hyvä lahja alkaa ajatuksesta.</p><p class="footer-description">Ideoita pieniin muistamisiin, suuriin juhliin ja kaikkeen siltä väliltä.</p></div>
  <div class="footer-column"><h2>Löydä oma ideasi</h2><a href="/#valitsin">Lahjavalitsin</a><a href="/lahjaoppaat/">Lahjaoppaat</a><a href="/blog/">Artikkelit</a><a data-quick-gift href="/lahja-tanaan/">Lahja tänään</a></div>
  <div class="footer-column"><h2>Viimeistele lahja</h2><a href="/tulostettava-lahjakortti/">Tulostettava lahjakortti</a><a href="/ystavanpaivakortti/">Ystävänpäiväkortti</a><a href="/lahjakortin-teksti/">Lahjakortin teksti</a><a href="/valitse-yksi-kolmesta/">Valitse yksi kolmesta</a><a href="/yhteislahjalaskuri/">Yhteislahjalaskuri</a><a href="/secret-santa-arvonta/">Secret Santa -arvonta</a></div>
  <div class="footer-bottom"><span>Lahjaideaamo · Ajatuksella annettu.</span><a href="/tietoa/">Tietoa sivustosta</a><a href="/tietosuoja/">Tietosuoja</a><a href="mailto:nettisaitit@gmail.com">Ota yhteyttä</a></div>
</div></footer>`;
