const sections = [
  ['/#valitsin', 'Lahjavalitsin'],
  ['/lahjaoppaat/', 'Lahjaoppaat'],
  ['/tulostettava-lahjakortti/', 'Lahjakorttipohja <small>PDF</small>'],
  ['/blog/', 'Artikkelit']
];

const independentPages = new Set(['/tietoa/', '/tietosuoja/', '/secret-santa-arvonta/', '/yhteislahjalaskuri/']);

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
  return `<header class="site-header"><div class="topbar wrap">
      <a class="home-wordmark" href="/" aria-label="Lahjaideaamo, etusivu">Lahjaideaamo</a>
      ${path === '/' ? '<button id="home-menu" type="button" aria-expanded="false" aria-controls="home-navigation" hidden>Valikko</button>\n      ' : ''}<nav${path === '/' ? ' id="home-navigation"' : ''} aria-label="Päänavigaatio">${links}</nav>
    </div></header>`;
}

export const siteFooter = `<footer class="footer"><div class="wrap footer-inner">
  <a class="brand brand-footer" href="/">Lahjaideaamo</a>
  <a href="/#valitsin">Lahjavalitsin</a><a href="/lahjaoppaat/">Lahjaoppaat</a><a href="/blog/">Artikkelit</a>
  <a href="/tietoa/">Tietoa sivustosta</a><a href="/tietosuoja/">Tietosuoja</a><small><a href="mailto:nettisaitit@gmail.com">nettisaitit@gmail.com</a></small>
</div></footer>`;
