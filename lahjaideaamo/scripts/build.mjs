import { toolPicks } from './tool-picks.mjs';
import { insertChoices } from './shop-choices.mjs';
import { comparison } from './card-comparison.mjs';
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, readdir, realpath, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getElementsByTagName, findAll } from 'domutils';
import { parseDocument } from 'htmlparser2';
import { readDeliveries } from '../lib/blog-deliveries.mjs';
import { prepareArticle } from '../lib/blog-article.mjs';
import { blogPath, siteOrigin } from '../lib/blog-routing.mjs';
import { finderOptions } from './finder-options.mjs';
import { editorialAssets, hasEditorialRail, siteHeader, siteFooter } from './site-header.mjs';
import { blogPages } from './blog-pages.mjs';
import { publicationPlan } from '../lib/blog-publication-gate.mjs';

import { fillGiftOffers } from './gift-offers.mjs';
import { applyGuideSelection, checkGuideCoverage, guideSelection } from './guide-picks.mjs';
import { fillHomeShelf } from './home-shelf.mjs';
import { fillPartnerOffers } from './partner-offers.mjs';
import { fillGuideBodyVisuals } from './guide-visuals.mjs';
import { guideModificationDates, fillGuideMetadata } from './guide-metadata.mjs';
import { markShopLinks, writeEventCatalog } from './event-catalog.mjs';
import { fillResponsiveImages } from './responsive-images.mjs';
import finderTitles from '../app.js';
import { prepareGuideFavorites, guideFavoriteIdeas, fillGuideFavorites, favoriteAssets, writeGuideFavoritesCatalog } from './guide-favorites.mjs';
import cardTexts from '../card-texts.js';

const root = await realpath(fileURLToPath(new URL('../', import.meta.url)));
const output = join(root, 'dist', 'site');
const faviconFile = 'ideaamo-merkki.png';
const faviconTag = '  <link rel="icon" href="/' + faviconFile + '" type="image/png" sizes="64x64">';
const faviconHash = '1b427fdde948f73cd33fdf5abba6c67109c1f85a496b8033796561cbd347f9cd';
// Keep the public favicon URL and pixels fixed across releases.
if (createHash('sha256').update(await readFile(join(root, faviconFile))).digest('hex') !== faviconHash) {
  throw new Error('The Lahjaideaamo favicon changed. Restore ' + faviconFile + ' before publishing.');
}
const legacyFavicon = /^[ \t]*<link rel="icon" href="(?:\.\.\/|\/)?ideaamo-merkki\.svg" type="image\/svg\+xml">[ \t]*\r?\n/gm;
const faviconRelations = /(?:^|\s)(?:icon|apple-touch-icon(?:-precomposed)?)(?=\s|$)/i;

const sitemap = await readFile(join(root, 'sitemap.xml'), 'utf8');
const origin = new URL(siteOrigin);
const guideDates = guideModificationDates(sitemap, origin.origin);
const guides = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, link]) => {
  const url = new URL(link);
  if (url.origin !== origin.origin || !/^(?:\/|\/[a-z0-9-]+\/)$/u.test(url.pathname)) {
    throw new Error('Unexpected URL in the static sitemap: ' + link);
  }
  return url.pathname.slice(1, -1);
}).filter(Boolean);
checkGuideCoverage(guides);

const production = process.env.VERCEL_ENV === 'production';
const cloudflare = process.argv.includes('--cloudflare');
// The Vercel analytics endpoint is not served by the static Cloudflare deployment.
const hostedHtml = html => cloudflare ? html.replace(/<script defer src="(?:[^"]*\/)?web-analytics\.js"><\/script>/g, '') : html;
const storageConfigured = process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN;
if (production && process.env.BABYLOVEGROWTH_WEBHOOK_SECRET_SHA256 && !storageConfigured) {
  throw new Error('The production blog needs its private Blob store.');
}
const deliveries = cloudflare
  ? JSON.parse(await readFile(join(root, 'content', 'cloudflare-publications.json'), 'utf8'))
  : production && storageConfigured ? await readDeliveries() : [];
const editorialIndex = JSON.parse(await readFile(join(root, 'content', 'articles.json'), 'utf8'));
const { articles, pendingDeliveries } = publicationPlan(editorialIndex, deliveries);
if (pendingDeliveries.length) console.log('Holding ' + pendingDeliveries.length + ' external blog deliveries for a separate publication decision.');
const canonicalPages = new Set([
  '/', '/blog/', '/ystavanpaivakortti/kuorietiketit.pdf', '/yhteislahjan-muistilista.svg', '/musiikinystavalle/yllatyslippu.pdf', ...guides.map(guide => '/' + guide + '/'),
  ...articles.map(article => blogPath(article.slug))
]);
const posts = [];
for (const article of articles) {
  const content_html = await readFile(join(root, 'content', article.slug + '.html'), 'utf8');
  posts.push({ ...prepareArticle({ ...article, content_html: fillGiftOffers(content_html, {article: true}) }, { canonicalPages }), category: article.category });
}
const generated = blogPages(posts);
const shopPages = new Map();

await mkdir(output, { recursive: true });
if (relative(root, output) !== join('dist', 'site') || await realpath(output) !== output) {
  throw new Error('Invalid build output path.');
}
await rm(output, { recursive: true });
await mkdir(output, { recursive: true });

prepareGuideFavorites(guides.map(guideSelection).filter(Boolean).flatMap(group => group.picks));
await writeGuideFavoritesCatalog(root);
const rootFiles = await readdir(root, { withFileTypes: true });
await Promise.all([
  ...rootFiles.filter(entry => entry.isFile() && /^[-\w]+\.(?:html|js|css|woff2|svg|jpg|png|webp|txt)$/.test(entry.name))
    .map(entry => cp(join(root, entry.name), join(output, entry.name))),
  ...guides.map(guide => cp(join(root, guide), join(output, guide), { recursive: true })),
  ...Array.from(generated, async ([path, { body }]) => {
    const file = join(output, decodeURIComponent(path), 'index.html');
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, hostedHtml(body));
  })
]);

// The card editor loads this small index only for visitors with saved ideas.
const choiceTitles = { ...finderTitles, ...Object.fromEntries(guideFavoriteIdeas.map(({id, title}) => [id, title])) };
await writeFile(join(output, 'valitse-yksi-kolmesta', 'suosikit.json'), JSON.stringify(choiceTitles));

for (const slug of ['', ...guides]) {
  const file = join(output, slug, 'index.html');
  let source = await readFile(file, 'utf8');
  if (slug && hasEditorialRail('/' + slug + '/')) {
    source = source.replace('</head>', editorialAssets + '\n</head>').replace('<body>', '<body class="editorial-page">');
  } else if (!slug) {
    source = fillHomeShelf(source);
    const month = Number(new Intl.DateTimeFormat('en', {month: 'numeric', timeZone: 'Europe/Helsinki'}).format());
    if (month >= 5 && month <= 9) {
      source = source.replace(/<!-- home-feature:start -->[\s\S]*?<!-- home-feature:end -->/, `
        <a class="home-feature" href="/retkeilijalle/">
          <img src="/kortti-rantapolku.webp" srcset="/kortti-rantapolku-small.webp 320w, /kortti-rantapolku.webp 506w" sizes="(max-width: 600px) 96px, (max-width: 980px) 32vw, 625px" width="506" height="506" alt="" fetchpriority="high" decoding="async">
          <div class="home-feature-copy">
            <h2>Retkipäivä eväineen</h2>
            <p>Valitse reitti, pakkaa eväät ja kutsu hänet yhteiselle retkelle.</p>
            <span class="home-feature-arrow" aria-hidden="true">→</span>
          </div>
        </a>`.trim());
    }
    for (const [name, options] of Object.entries(finderOptions)) {
      source = source.replace('<!-- ' + name + '-options -->', options.map(([value, label]) => `<option value="${value}">${label}</option>`).join(''));
    }
  }
  if (!source.includes('<!-- site-header -->') || !source.includes('<!-- site-footer -->')) throw new Error('Missing navigation placeholder in ' + file);
  const selection = comparison(slug, guideSelection(slug));
  source = fillGuideBodyVisuals(source, slug);
  source = fillPartnerOffers(fillGiftOffers(source, {slug}), slug);
  // Remove repeated recommendations before adding controls in the girls' guide.
  if (slug !== 'lahja-teinitytolle') source = fillGuideFavorites(source, slug);
  source = insertChoices(source, slug);
  if (selection) source = applyGuideSelection(source, slug, selection);
  if (slug === 'lahja-teinitytolle') source = fillGuideFavorites(source, slug);
  source = fillGuideMetadata(source, { lastModified: guideDates.get(slug), image: selection?.cover, origin: origin.origin });
  await writeFile(file, favoriteAssets(hostedHtml(source), slug).replace('<!-- site-header -->', siteHeader(slug ? '/' + slug + '/' : '/')).replace('<!-- site-footer -->', siteFooter));
}

const blogUrls = Array.from(generated, ([path, { date }]) => {
  const lastmod = date ? '<lastmod>' + date + '</lastmod>' : '';
  return '  <url><loc>' + siteOrigin + path + '</loc>' + lastmod + '</url>';
});
await writeFile(join(output, 'sitemap.xml'), sitemap.replace('</urlset>', blogUrls.join('\n') + '\n</urlset>'));
if (cloudflare) {
  await cp(join(root, '_redirects'), join(output, '_redirects'));
  await writeFile(join(output, '_headers'), 'https://lahjaideaamo.villeraikka.workers.dev/*\n  X-Robots-Tag: noindex\n');
}
// Every page shares the visual system; tool pages also receive the navigation assets.
{
  const anchors = new Map(), references = [];
  const stack = [output];
  while (stack.length) {
    const dir = stack.pop();
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) stack.push(path);
      else if (entry.name.endsWith('.html')) {
        let html = await readFile(path, 'utf8');
        if (!html.includes('</head>')) continue;
        html = html.replace(legacyFavicon, '');
        const links = getElementsByTagName('link', parseDocument(html).children);
        if (links.some(link => faviconRelations.test(link.attribs.rel || ''))) {
          throw new Error('Unexpected favicon link in ' + path + '. Use the shared Lahjaideaamo favicon.');
        }
        let assets = faviconTag + '\n';
        if (!html.includes('/kattaus.css')) assets += '  <link rel="stylesheet" href="/kattaus.css">\n';
        if (!html.includes('/home-navigation.js')) assets += '  <script defer src="/home-navigation.js"></script>\n';
        if (!html.includes('/ilme.css')) assets += '  <link rel="stylesheet" href="/ilme.css">\n';
        const route = '/' + relative(output, path).replaceAll('\\', '/').replace(/index\.html$/, '');
      if (canonicalPages.has(route)) {
        if (html.includes('<!-- tool-picks -->')) {
          html = html.replace('<!-- tool-picks -->', toolPicks(route.slice(1,-1)));
          assets += '  <link rel="stylesheet" href="/tool-picks.css">\n  <script defer src="/tool-picks.js"></script>\n';
        }
        html = markShopLinks(html);
        const shop = route === '/' || html.includes('data-guide-offer="');
        if (shop) shopPages.set(route, html);
        if (shop || ['/onnittelukortti/', '/ystavanpaivakortti/', '/lahjakortin-teksti/', '/tulostettava-lahjakortti/', '/valitse-yksi-kolmesta/'].includes(route) ||
            cardTexts.entries.some(entry => route === '/blog/' + entry.article + '/')) {
          const attr = shop ? ' data-shop-page="' + route + '"' : '';
          // The homepage already loads the tracker before app.js initializes the finder.
          if (!/<script\b[^>]*\bsrc=["']\/?site-events\.js["']/i.test(html)) {
            assets += '  <script defer src="/site-events.js"' + attr + '></script>\n';
          }
        }
      }
      // All pages use this single face resource; start it before the CSS dependency chain.
        if (!html.includes('href="/manrope-variable-latin.woff2"')) assets += '  <link rel="preload" href="/manrope-variable-latin.woff2" as="font" type="font/woff2" crossorigin>\n';
        if (path !== join(output, 'index.html') && !html.includes('/nordic-editorial.css')) assets += '  <link rel="stylesheet" href="/nordic-editorial.css">\n';
        if (html.includes('class="guide-selection"') || html.includes('class="shop-handoff"')) {
        assets += '  <link rel="stylesheet" href="/ostos.css">\n';
      }
      html = html.replace(/(<meta name="theme-color" content=")[^"]+("\s*\/?>)/, '$1#fafbf7$2');
        const document = parseDocument(html).children;
        anchors.set(route, new Set(findAll(node => Boolean(node.attribs.id), document).map(node => node.attribs.id).filter(Boolean)));
        for (const node of getElementsByTagName('a', document)) {
          const href = node.attribs.href;
          if (!href?.includes('#')) continue;
          const url = new URL(href, new URL(route, origin));
          if (url.origin === origin.origin && url.hash) references.push([route, url.pathname, decodeURIComponent(url.hash.slice(1))]);
        }
        if (route === '/' || html.includes('class="hub-index"') || html.includes('class="guide-ages"') || html.includes('class="voucher-workspace"')) {
          assets += '  <link rel="stylesheet" href="/browse.css">\n  <script defer src="/browse.js"></script>\n';
        }
        await writeFile(path, fillResponsiveImages(html.replace('</head>', assets + '</head>')));
      }
    }
  }
  for (const [from, to, id] of references) {
    if (anchors.has(to) && !anchors.get(to).has(id)) throw Error('Broken anchor ' + from + ' -> ' + to + '#' + id);
  }
}
await writeEventCatalog(root, shopPages, guideFavoriteIdeas);
if (cloudflare) {
  const {checkRelease} = await import('./release-check.mjs');
  await checkRelease();
}
console.log('Built ' + generated.size + ' blog pages and the existing Lahjaideaamo site.');
