import { blogPath, siteOrigin } from '../lib/blog-routing.mjs';

const cover = siteOrigin + '/lahjahetki-jako.jpg';
const formatDate = new Intl.DateTimeFormat('fi-FI', { dateStyle: 'medium', timeZone: 'Europe/Helsinki' });
const html = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const dateLine = date => '<time datetime="' + html(date) + '">' + formatDate.format(new Date(date)) + '</time>';
const articlesLink = '<a href="/lahjaoppaat/">Lahjaoppaat</a>';
const finderLink = '<a class="nav-pill" href="/#valitsin">Lahjavalitsin</a>';

function page({ title, path, description, content, article }) {
  const canonical = siteOrigin + path;
  const type = article ? 'article' : 'website';
  const image = article?.image ? new URL(article.image, siteOrigin).href : cover;
  const crumbs = [{ name: 'Etusivu', item: siteOrigin + '/' }, { name: 'Artikkelit', item: siteOrigin + '/blog/' }];
  if (article) crumbs.push({ name: title, item: canonical });
  const breadcrumb = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, i) => ({ '@type': 'ListItem', position: i + 1, ...crumb }))
  };
  const schema = article ? {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: title, description,
    mainEntityOfPage: canonical, inLanguage: article.lang, image, datePublished: article.date,
    ...(article.modified ? { dateModified: article.modified } : {}),
    author: { '@type': 'Organization', name: 'Lahjaideaamo', url: siteOrigin + '/tietoa/' }
  } : null;
  return `<!doctype html>
<html lang="${html(article?.lang ?? 'fi')}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f7f3ed">
  <title>${html(title)} | Lahjaideaamo</title>
  <meta name="description" content="${html(description)}">
  <link rel="canonical" href="${html(canonical)}">
  <meta property="og:type" content="${type}">
  <meta property="og:title" content="${html(title)}">
  <meta property="og:description" content="${html(description)}">
  <meta property="og:url" content="${html(canonical)}">
  <meta property="og:image" content="${html(image)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/ideaamo-merkki.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/blog.css">
  <script defer src="/web-analytics.js"></script>
  <script type="application/ld+json">${JSON.stringify(breadcrumb).replaceAll('<', '\\u003c')}</script>
  ${schema ? '<script type="application/ld+json">' + JSON.stringify(schema).replaceAll('<', '\\u003c') + '</script>' : ''}
</head>
<body>
  <a class="skip-link" href="#sisalto">Siirry sisältöön</a>
  <header class="topbar wrap">
    <a class="brand" href="/" aria-label="Lahjaideaamo, etusivu">Lahjaideaamo</a>
    <nav aria-label="Päänavigaatio">${articlesLink}${finderLink}</nav>
  </header>
  <main class="wrap guide-main" id="sisalto" tabindex="-1">
    ${content}
  </main>
  <footer class="footer"><div class="wrap footer-inner"><a class="brand" href="/">Lahjaideaamo</a>${articlesLink}<a href="/blog/">Artikkelit</a><a href="/tietoa/">Tietoa sivustosta</a></div></footer>
</body>
</html>
`;
}

const separator = '<span aria-hidden="true">/</span>';
const trail = article => '<nav class="guide-trail" aria-label="Sijainti sivustolla"><a href="/">Etusivu</a>' + separator
  + (article ? '<a href="/blog/">Artikkelit</a>' + separator + '<span aria-current="page">' + html(article.title) + '</span>'
    : '<span aria-current="page">Artikkelit</span>') + '</nav>';

const categories = [
  ['juhlat', 'Juhlat ja muistaminen'],
  ['yhdessa', 'Yhdessä tekeminen ja elämykset'],
  ['kaytanto', 'Käytännön vinkit ja sesongit'],
  ['muut', 'Muut artikkelit']
];

function articleCard(post) {
  const image = post.image && post.showHero !== false
    ? '<img src="' + html(post.image) + '" alt="" width="480" height="240" loading="lazy" decoding="async">' : '';
  return '<li><a href="' + blogPath(post.slug) + '" class="blog-card">' + image
    + '<div>' + dateLine(post.date) + '<h3>' + html(post.title) + '</h3><p>' + html(post.description) + '</p></div></a></li>';
}

function blogIndex(posts) {
  const groups = categories.map(([id, name]) => ({ id, name, posts: posts.filter(post => (post.category ?? 'muut') === id) }))
    .filter(group => group.posts.length);
  const links = groups.map(group => '<a href="#' + group.id + '">' + group.name + '</a>').join('');
  const sections = groups.map(group => '<section id="' + group.id + '" class="blog-section"><h2>' + group.name
    + '</h2><ul class="blog-list" role="list">' + group.posts.map(articleCard).join('') + '</ul></section>').join('');
  const description = 'Mitä kirjoittaa korttiin, miten järjestää yhteislahja ja mitä tehdä yhdessä? Lahjaideaamon ohjeet, valmiit kutsutekstit ja tulostettavat pohjat.';
  return page({ path: '/blog/', title: 'Artikkelit juhlista, lahjoista ja yhdessä tekemisestä', description,
    content: trail() + '<header class="guide-hero"><h1>Artikkelit</h1><p>' + description + '</p></header>'
      + (groups.length ? '<nav class="blog-categories" aria-label="Artikkelien aiheet">' + links + '</nav>' + sections
        : '<p><a href="/lahjaoppaat/">Selaa lahjaoppaita</a> tai kokeile <a href="/#valitsin">lahjavalitsinta</a>.</p>') });
}

function blogPost(article, others) {
  const group = categories.find(([id]) => id === (article.category ?? 'muut'));
  const related = others.filter(post => post.category === article.category && post.slug !== article.slug).slice(0, 2)
    .map(post => '<a href="' + blogPath(post.slug) + '">' + html(post.title) + '</a>').join('');
  const image = article.image && article.showHero !== false
    ? '<img class="blog-image" src="' + html(article.image) + '" alt="' + html(article.imageAlt) + '" fetchpriority="high" decoding="async">'
    : '';
  const lead = article.body.match(/^<p\b[^>]*>[\s\S]*?<\/p>/i)?.[0] ?? '';
  return page({
    path: blogPath(article.slug), title: article.title, description: article.description, article,
    content: `${trail(article)}
    <article class="blog-post">
      <header class="guide-hero"><h1>${html(article.title)}</h1><p class="guide-date"><a href="/blog/#${group[0]}">${group[1]}</a> · ${article.modified ? 'Päivitetty ' + dateLine(article.modified) : 'Julkaistu ' + dateLine(article.date)}</p></header>
      ${lead ? '<div class="blog-lead">' + lead + '</div>' : ''}
      ${image}
      <div class="blog-prose">${article.body.slice(lead.length)}</div>
    </article>
    <nav class="blog-post-links" aria-label="Lisää luettavaa">${related}<a href="/blog/">Kaikki artikkelit</a></nav>`
  });
}

export function blogPages(posts) {
  const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
  const lastChange = sorted.map(post => post.modified ?? post.date)
    .reduce((latest, date) => !latest || Date.parse(date) > Date.parse(latest) ? date : latest, undefined);
  const pages = new Map([['/blog/', { body: blogIndex(sorted), date: lastChange }]]);
  for (const article of sorted) {
    const path = blogPath(article.slug);
    if (pages.has(path)) throw new Error('Duplicate article URL: ' + path);
    pages.set(path, { body: blogPost(article, sorted), date: article.modified ?? article.date });
  }
  return pages;
}
