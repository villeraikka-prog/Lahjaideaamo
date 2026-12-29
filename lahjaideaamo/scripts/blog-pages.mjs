import { editorialAssets, siteHeader, siteFooter } from './site-header.mjs';
import { blogPath, siteOrigin } from '../lib/blog-routing.mjs';
import { enhanceCardTexts } from './blog-texts.mjs';

const cover = siteOrigin + '/lahjahetki-jako.jpg';
const formatDate = new Intl.DateTimeFormat('fi-FI', { dateStyle: 'medium', timeZone: 'Europe/Helsinki' });
const html = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const dateLine = date => '<time datetime="' + html(date) + '">' + formatDate.format(new Date(date)) + '</time>';

function page({ title, path, description, content, article, cardTextActions = false }) {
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
  ${cardTextActions ? '<script defer src="/card-texts.js"></script>\n  <script defer src="/blog-texts.js"></script>' : ''}
  ${editorialAssets}
  <script defer src="/web-analytics.js"></script>
  <script type="application/ld+json">${JSON.stringify(breadcrumb).replaceAll('<', '\\u003c')}</script>
  ${schema ? '<script type="application/ld+json">' + JSON.stringify(schema).replaceAll('<', '\\u003c') + '</script>' : ''}
</head>
<body class="editorial-page">
  <a class="skip-link" href="#sisalto">Siirry sisältöön</a>
  ${siteHeader(path)}
  <main class="wrap guide-main" id="sisalto" tabindex="-1">
    ${content}
  </main>
  ${siteFooter}
</body>
</html>
`;
}

const separator = '<span aria-hidden="true">/</span>';
const trail = article => '<nav class="guide-trail" aria-label="Sijainti sivustolla"><a href="/">Etusivu</a>' + separator
  + (article ? '<a href="/blog/">Artikkelit</a>' + separator + '<span aria-current="page">' + html(article.title) + '</span>'
    : '<span aria-current="page">Artikkelit</span>') + '</nav>';

const categories = [
  ['juhlat', 'Onnittelut ja juhlat'],
  ['yhdessa', 'Yhteinen ilta'],
  ['kaytanto', 'Lahjan antaminen'],
  ['muut', 'Muut artikkelit']
];

// Photos introduce the stories on the index. The illustrated instructions stay inside each article.
const coverPhotos = new Map([
  ['mita-vieda-kylaan-kukkien-sijaan', '/artikkeli-tuliaisleipa.webp'],
  ['onnittelut-80-vuotiaalle-naiselle', '/artikkeli-syntymapaiva.webp'],
  ['50-v-kortti', '/artikkeli-korttiteksti.webp'],
  ['joululahjat-kahteen-osoitteeseen', '/artikkeli-joulupaketit.webp'],
  ['mita-korttiin-kun-lahja-myohastyy', '/artikkeli-kirjekuori.webp']
]);

// Intrinsic dimensions of the reviewed local article illustrations.
const heroImageSizes = new Map([
  ['/lehti-lahjabudjetti.webp', [1376, 768]],
  ['/lehti-kolme-toivetta.svg', [1200, 600]],
  ['/lehti-yllatyslippu.webp', [1138, 727]],
  ['/lehti-osuus.webp', [1200, 600]],
  ['/lehti-kutsu.webp', [1200, 600]],
  ['/lehti-ilta.webp', [1200, 600]],
  ['/lehti-rahatasku.webp', [1200, 600]],
  ['/lehti-puhe.webp', [1200, 600]],
  ['/lehti-kortti.webp', [1200, 600]],
  ['/lehti-joulukassit.webp', [1200, 600]],
  ['/lehti-joulun-vihjekortti.webp', [1200, 600]],
  ['/lehti-synttaribistro.webp', [1200, 600]],
  ['/lehti-kylakassi.webp', [1200, 600]]
]);

// Serve optimized copies in the page while keeping original sharing-image URLs.
function articleImageSource(src) {
  const optimized = typeof src === 'string' ? src.replace(/\.jpg$/, '.webp') : src;
  return heroImageSizes.has(optimized) ? optimized : src;
}

// Only these reviewed card images have smaller delivery copies.
const cardImageWidths = new Map([
  ['/lehti-lahjabudjetti.webp', 1376],
  ['/artikkeli-kirjekuori.webp', 867],
  ['/artikkeli-joulupaketit.webp', 1040],
  ['/lehti-synttaribistro.webp', 1200],
  ['/artikkeli-syntymapaiva.webp', 1040],
  ['/artikkeli-korttiteksti.webp', 1040],
  ['/lehti-yllatyslippu.webp', 1138],
  ['/lehti-joulun-vihjekortti.webp', 1200],
  ['/lehti-ilta.webp', 1200],
  ['/lehti-kutsu.webp', 1200],
  ['/lehti-osuus.webp', 1200],
  ['/lehti-rahatasku.webp', 1200]
]);

function cardImageAttributes(src) {
  const width = cardImageWidths.get(src);
  if (!width) return '';
  const base = src.slice(0, -5);
  const sources = `${base}-400.webp 400w, ${base}-720.webp 720w, ${src} ${width}w`;
  // Lazy auto-sizes follows the actual auto-fit grid, including short groups.
  return ` srcset="${html(sources)}" sizes="auto, (max-width: 583px) calc(100vw - 32px), (max-width: 907px) 50vw, 420px"`;
}

function articleCard(post) {
  const src = articleImageSource(coverPhotos.get(post.slug) ?? (post.showHero !== false && post.image));
  const image = src
    ? '<img src="' + html(src) + '" alt="" width="480" height="240" loading="lazy" decoding="async"' + cardImageAttributes(src) + '>' : '';
  return '<li><a href="' + blogPath(post.slug) + '" class="blog-card">' + image
    + '<div>' + dateLine(post.date) + '<h3>' + html(post.title) + '</h3><p>' + html(post.description) + '</p></div></a></li>';
}

function blogIndex(posts) {
  const feature = posts.find(post => post.slug === 'mita-vieda-kylaan-kukkien-sijaan');
  const featureCard = feature ? `<a class="blog-feature" href="${blogPath(feature.slug)}">
    <picture><img src="${coverPhotos.get(feature.slug)}" alt="" width="780" height="480" fetchpriority="high"></picture>
    <div><h2>${html(feature.title)}</h2><p>Vie illalliselle leipä seuraavaksi aamuksi tai piirrä uudelle naapurille kartta lempikävelyllesi.</p><span>Lue tuliaisvinkit <span aria-hidden="true">→</span></span></div></a>` : '';
  const groups = categories.map(([id, name]) => ({ id, name, posts: posts.filter(post => post !== feature && (post.category ?? 'muut') === id) }))
    .filter(group => group.posts.length);
  const links = groups.map(group => '<a href="#' + group.id + '">' + group.name + '</a>').join('');
  const sections = groups.map(group => '<section id="' + group.id + '" class="blog-section"><h2>' + group.name
    + '</h2><ul class="blog-list" role="list">' + group.posts.map(articleCard).join('') + '</ul></section>').join('');
  const description = 'Mitä korttiin kirjoittaisi? Miten porukalla kerätään lahjarahat? Täältä löydät sanoja juhliin ja ideoita yhteisiin iltoihin.';
  return page({ path: '/blog/', title: 'Artikkelit juhlista, lahjoista ja yhdessä tekemisestä', description,
    content: trail() + '<header class="hub-heading"><h1>Artikkelit</h1><p>' + description + '</p></header>'
      + (groups.length ? '<nav class="hub-nav" aria-label="Artikkelien aiheet">' + links + '</nav>' + featureCard + sections
        : featureCard || '<p><a href="/lahjaoppaat/">Selaa lahjaoppaita</a> tai kokeile <a href="/#valitsin">lahjavalitsinta</a>.</p>') });
}

// Two next steps chosen for the reader's task. Keep the article's original
// editorial links as well; future articles do not inherit arbitrary neighbours.
const nextSteps = new Map([
  ['lahja-budjetin-mukaan', [
    ['/lahja-alle-20-euroa/', 'Lahjaideoita alle 20 eurolla'],
    ['/viime-hetken-lahja/#tanaan', 'Viime hetken joululahjoja']
  ]],
  ['teini-ei-toivo-mitaan', [
    ['/valitse-yksi-kolmesta/', 'Tee oma kolmen lahjan kortti'],
    ['/lahja-teinille/', 'Katso ideat 13–17-vuotiaille']
  ]],
  ['keikkalippu-lahjaksi', [
    ['/musiikinystavalle/', 'Muut lahjat musiikinystävälle'],
    ['/tulostettava-lahjakortti/?pohja=elamys#voucher-editor', 'Tee keikkakutsu elämyslipulle']
  ]],
  ['yhteislahjan-jarjestaminen', [
    ['/yhteislahjalaskuri/', 'Laske yhteislahjan osuudet'],
    ['/tulostettava-lahjakortti/?pohja=klassinen#voucher-editor', 'Täytä yhteislahjan kortti']
  ]],
  ['kutsussa-ei-lahjoja', [
    ['/blog/50-v-kortti/#mita-50-vuotiskorttiin-kirjoitetaan', 'Muotoile henkilökohtainen onnittelu'],
    ['/blog/onnittelut-80-vuotiaalle-naiselle/#onnittelut-juhlapuheessa', 'Sano onnittelut lyhyessä puheessa']
  ]],
  ['avaa-kun-kirjeet-ystavalle', [
    ['/ystavanpaivakortti/', 'Tee kuoreen sopiva ystävänpäiväkortti'],
    ['/lahjakortin-teksti/', 'Löydä sanat yhteiselle lahjalle']
  ]],
  ['koti-ilta-lahjaksi', [
    ['/lahja-kahdelle/', 'Lisää lahjaideoita kahdelle'],
    ['/tulostettava-lahjakortti/?pohja=kahdelle#voucher-editor', 'Tee kutsu kahdelle']
  ]],
  ['hauska-rahalahja', [
    ['/yhteislahjalaskuri/', 'Laske rahalahjan osuudet'],
    ['/blog/yhteislahjan-jarjestaminen/', 'Sovi porukan rahankeruu']
  ]],
  ['onnittelut-80-vuotiaalle-naiselle', [
    ['/80-vuotislahja/', 'Valitse lahja 80-vuotiaalle'],
    ['/tulostettava-lahjakortti/?pohja=syntymapaiva#voucher-editor', 'Täytä syntymäpäivän korttipohja']
  ]],
  ['50-v-kortti', [
    ['/50-vuotislahja/', 'Valitse 50-vuotislahja'],
    ['/tulostettava-lahjakortti/?pohja=syntymapaiva#voucher-editor', 'Täytä syntymäpäivän korttipohja']
  ]],
  ['joululahjat-kahteen-osoitteeseen', [
    ['/blog/mita-korttiin-kun-lahja-myohastyy/', 'Kirjoita tervehdys matkalla olevasta lahjasta'],
    ['/joululahja-isovanhemmille/#kaukana', 'Lahja kaukana asuville isovanhemmille']
  ]],
  ['mita-korttiin-kun-lahja-myohastyy', [
    ['/tulostettava-lahjakortti/?pohja=joulu#voucher-editor', 'Kirjoita tervehdys joulupohjaan'],
    ['/viime-hetken-lahja/#tanaan', 'Lahja, jonka voit antaa tänään']
  ]],
  ['syntymapaiva-ystavalle-kympilla', [
    ['/tulostettava-lahjakortti/?pohja=illallinen#voucher-editor', 'Tee kutsu kotibistroon'],
    ['/lahja-alle-20-euroa/', 'Lisää lahjaideoita alle 20 eurolla']
  ]],
  ['mita-vieda-kylaan-kukkien-sijaan', [
    ['/tuliaiset-kylaan/', 'Valitse tuliainen vierailun mukaan'],
    ['/blog/kutsussa-ei-lahjoja/', 'Kun kutsussa toivotaan juhlia ilman lahjoja']
  ]],
  ['joulurunot-korttiin', [
    ['/tulostettava-lahjakortti/?pohja=joulu#voucher-editor', 'Täytä jouluinen korttipohja'],
    ['/joululahjaideat/', 'Valitse joululahja saajan mukaan']
  ]]
]);

function blogPost(article) {
  const group = categories.find(([id]) => id === (article.category ?? 'muut'));
  const related = (nextSteps.get(article.slug) || [])
    .map(([href, label]) => '<a href="' + html(href) + '">' + html(label) + '</a>').join('');
  const enhanced = enhanceCardTexts(article.body, article.slug, true);
  const imageSource = articleImageSource(article.image);
  const imageSize = heroImageSizes.get(imageSource);
  const sizeAttributes = imageSize ? ` width="${imageSize[0]}" height="${imageSize[1]}"` : '';
  const image = article.image && article.showHero !== false
    ? '<img class="blog-image" src="' + html(imageSource) + '"' + sizeAttributes + ' alt="' + html(article.imageAlt) + '"' + (enhanced.featured ? ' loading="lazy"' : ' fetchpriority="high"') + ' decoding="async">'
    : '';
  const lead = article.body.match(/^<p\b[^>]*>[\s\S]*?<\/p>/i)?.[0] ?? '';
  const body = enhanced.body.slice(lead.length).replace(
    /<h2 id="sisallysluettelo">Sisällysluettelo<\/h2>\s*(<ul>[\s\S]*?<\/ul>)/i,
    '<details class="blog-toc" id="sisallysluettelo"><summary>Sisällysluettelo</summary>$1</details>'
  );
  return page({
    path: blogPath(article.slug), title: article.title, description: article.description, article, cardTextActions: enhanced.enabled,
    content: `${trail(article)}
    <article class="blog-post">
      <header class="guide-hero"><h1>${html(article.title)}</h1><p class="guide-date"><a href="/blog/#${group[0]}">${group[1]}</a> · ${article.modified ? 'Päivitetty ' + dateLine(article.modified) : 'Julkaistu ' + dateLine(article.date)}</p></header>
      ${lead ? '<div class="blog-lead">' + lead + '</div>' : ''}
      ${enhanced.featured || ''}
      ${image}
      <div class="blog-prose">${body}</div>
    </article>
    <nav class="blog-post-links" aria-label="Seuraavaksi">${related}<a href="/blog/">Kaikki artikkelit</a></nav>`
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
