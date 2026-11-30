import { blogPath, siteOrigin } from '../lib/blog-routing.mjs';

const logo = '<span class="brand-stamp" aria-hidden="true">L!</span><span>LAHJA<span class="brand-ink">IDEAAMO</span></span>';
const cover = siteOrigin + '/ideaamo-kansi.jpg';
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
  <meta name="theme-color" content="#faf8f3">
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
  ${schema ? '<script type="application/ld+json">' + JSON.stringify(schema).replaceAll('<', '\\u003c') + '</script>' : ''}
</head>
<body>
  <a class="skip-link" href="#sisalto">Siirry sisältöön</a>
  <header class="topbar wrap">
    <a class="brand" href="/" aria-label="Lahjaideaamo, etusivu">${logo}</a>
    <nav aria-label="Päänavigaatio">${articlesLink}${finderLink}</nav>
  </header>
  <main class="wrap guide-main" id="sisalto" tabindex="-1">
    ${content}
  </main>
  <footer class="footer"><div class="wrap footer-inner"><a class="brand brand-footer" href="/">${logo}</a>${articlesLink}<a href="/tietoa/">Tietoa sivustosta</a></div></footer>
</body>
</html>
`;
}

const separator = '<span aria-hidden="true">/</span>';
const trail = article => '<nav class="guide-trail" aria-label="Sijainti sivustolla"><a href="/">Etusivu</a>' + separator
  + (article ? '<a href="/blog/">Blogi</a>' + separator + '<span aria-current="page">' + html(article.title) + '</span>'
    : '<span aria-current="page">Blogi</span>') + '</nav>';

function blogIndex(posts) {
  const cards = posts.map(post => `<li><a href="${blogPath(post.slug)}" class="blog-card">
      ${post.image ? '<img src="' + html(post.image) + '" alt="" width="480" height="252" loading="lazy" decoding="async">' : ''}
      <div>${dateLine(post.date)}<h2>${html(post.title)}</h2><p>${html(post.description)}</p></div>
    </a></li>`).join('');
  const description = 'Lahjaideaamon artikkelit lahjoista, yhdessä tekemisestä ja juhlista.';
  return page({
    path: '/blog/', title: 'Blogi', description,
    content: trail() + '<header class="guide-hero"><h1>Blogi</h1><p>' + description + '</p></header>'
      + (cards ? '<ul class="blog-list" role="list">' + cards + '</ul>'
        : '<p>Jos etsit lahjaa, aloita ' + '<a href="/lahjaoppaat/">lahjaoppaista</a> tai kokeile <a href="/#valitsin">lahjavalitsinta</a>.</p>')
  });
}

function blogPost(article) {
  const image = article.image && article.showHero !== false
    ? '<img class="blog-image" src="' + html(article.image) + '" alt="' + html(article.imageAlt) + '" fetchpriority="high" decoding="async">'
    : '';
  return page({
    path: blogPath(article.slug), title: article.title, description: article.description, article,
    content: `${trail(article)}
    <article class="blog-post">
      <header class="guide-hero"><h1>${html(article.title)}</h1><p class="guide-date">${article.modified ? 'Päivitetty ' + dateLine(article.modified) : 'Julkaistu ' + dateLine(article.date)}</p></header>
      ${image}
      <div class="blog-prose">${article.body}</div>
    </article>
    <nav class="blog-post-links" aria-label="Lisää luettavaa"><a href="/blog/">Kaikki artikkelit</a>${articlesLink}</nav>`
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
    pages.set(path, { body: blogPost(article), date: article.modified ?? article.date });
  }
  return pages;
}
