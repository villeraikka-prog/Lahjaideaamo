import { cp, mkdir, readFile, readdir, realpath, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDeliveries } from '../lib/blog-deliveries.mjs';
import { prepareArticle } from '../lib/blog-article.mjs';
import { blogPath, siteOrigin } from '../lib/blog-routing.mjs';
import { blogPages } from './blog-pages.mjs';

const root = await realpath(fileURLToPath(new URL('../', import.meta.url)));
const output = join(root, 'dist', 'site');
const sitemap = await readFile(join(root, 'sitemap.xml'), 'utf8');
const origin = new URL(siteOrigin);
const guides = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, link]) => {
  const url = new URL(link);
  if (url.origin !== origin.origin || !/^(?:\/|\/[a-z0-9-]+\/)$/u.test(url.pathname)) {
    throw new Error('Unexpected URL in the static sitemap: ' + link);
  }
  return url.pathname.slice(1, -1);
}).filter(Boolean);

const production = process.env.VERCEL_ENV === 'production';
const storageConfigured = process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN;
if (production && process.env.BABYLOVEGROWTH_WEBHOOK_SECRET_SHA256 && !storageConfigured) {
  throw new Error('The production blog needs its private Blob store.');
}
const deliveries = production && storageConfigured ? await readDeliveries() : [];
const reviewedCard = {
  slug: '50-v-kortti',
  title: '50-vuotiskortti – valmiit onnittelutekstit viisikymppiselle',
  meta_description: 'Mitä kirjoittaa 50-vuotiskorttiin? Valitse lyhyt, hauska tai lämmin onnitteluteksti ystävälle, puolisolle, vanhemmalle tai työkaverille.',
  content_html: await readFile(join(root, 'content', '50-v-kortti.html'), 'utf8'),
  published_at: '2026-11-30T08:54:21.970Z',
  modified_at: '2026-11-30T11:00:00+02:00',
  hero_image_url: 'https://media.ai-fast-cdn.com/blog-images/organization-71801/1796022981467_Syntymapaivakortti-ja-pieni-lahjapaketti-poydalla.jpeg',
  hero_image_alt: 'Syntymäpäiväkortti ja pieni lahjapaketti pöydällä',
  showHero: false,
  languageCode: 'fi'
};
// A reviewed article takes precedence over subsequent deliveries of the same slug.
const canonicalPages = new Set([
  '/', '/blog/', ...guides.map(guide => '/' + guide + '/'),
  blogPath(reviewedCard.slug), ...deliveries.map(({ article }) => blogPath(article.slug))
]);
const posts = [];
for (const { id, article } of deliveries) {
  if (article.slug === reviewedCard.slug) continue;
  try {
    posts.push(prepareArticle(article, { canonicalPages }));
  } catch {
    console.warn('Omitting an invalid blog delivery with ID ' + id + '.');
  }
}
posts.push(prepareArticle(reviewedCard, { canonicalPages }));
const generated = blogPages(posts);

await mkdir(output, { recursive: true });
if (relative(root, output) !== join('dist', 'site') || await realpath(output) !== output) {
  throw new Error('Invalid build output path.');
}
await rm(output, { recursive: true });
await mkdir(output, { recursive: true });

const rootFiles = await readdir(root, { withFileTypes: true });
await Promise.all([
  ...rootFiles.filter(entry => entry.isFile() && /^[-\w]+\.(?:html|js|css|woff2|svg|jpg|webp|txt)$/.test(entry.name))
    .map(entry => cp(join(root, entry.name), join(output, entry.name))),
  ...guides.map(guide => cp(join(root, guide), join(output, guide), { recursive: true })),
  ...Array.from(generated, async ([path, { body }]) => {
    const file = join(output, decodeURIComponent(path), 'index.html');
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, body);
  })
]);

const blogUrls = Array.from(generated, ([path, { date }]) => {
  const lastmod = date ? '<lastmod>' + date + '</lastmod>' : '';
  return '  <url><loc>' + siteOrigin + path + '</loc>' + lastmod + '</url>';
});
await writeFile(join(output, 'sitemap.xml'), sitemap.replace('</urlset>', blogUrls.join('\n') + '\n</urlset>'));
console.log('Built ' + generated.size + ' blog pages and the existing Lahjaideaamo site.');
