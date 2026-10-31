import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const articles = JSON.parse(await readFile(path.join(projectRoot, "data/articles.json"), "utf8"));
const listingPath = path.join(projectRoot, "artikkelit/index.html");
let html = await readFile(listingPath, "utf8");

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDate(date) {
  return new Intl.DateTimeFormat("fi-FI", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC"
  }).format(new Date(`${date}T00:00:00Z`));
}

const groups = [
  {
    title: "Bonukset ja bonusehdot",
    slugs: [
      "bonusraha-ilmaiskierrokset-ja-kateinen",
      "mita-tarkoittaa-kierratysvaatimus",
      "talletusbonus-miten-se-toimii-kaytannossa",
      "kasinobonuksen-maksimivoitto"
    ]
  },
  {
    title: "Ilmaiskierrokset",
    slugs: [
      "miksi-100-ilmaiskierrosta-ei-ole-aina-parempi-kuin-20",
      "ilmaiskierrosten-voitot"
    ]
  },
  {
    title: "Kolikkopelien ominaisuudet",
    slugs: [
      "mita-rtp-palautusprosentti-tarkoittaa",
      "mita-volatiliteetti-tarkoittaa-kolikkopeleissa"
    ]
  }
];
const articlesBySlug = new Map(articles.map((article) => [article.slug, article]));
const orderedSlugs = groups.flatMap((group) => group.slugs);
if (orderedSlugs.length !== articles.length || new Set(orderedSlugs).size !== articles.length || orderedSlugs.some((slug) => !articlesBySlug.has(slug))) {
  throw new Error("Article groups must include every article exactly once");
}

const cards = groups.map((group) => `
      <h2 class="article-group-heading">${escapeHtml(group.title)}</h2>
${group.slugs.map((slug) => {
  const article = articlesBySlug.get(slug);
  return `      <article class="article-card">
        <a class="article-card-image" href="${escapeHtml(`${article.slug}/`)}" tabindex="-1" aria-hidden="true">
          <img src="${escapeHtml(`../${article.image}`)}" alt="" loading="lazy" decoding="async">
        </a>
        <div class="article-card-copy">
          <p class="article-card-category">${escapeHtml(article.category)}</p>
          <p class="article-meta"><time datetime="${escapeHtml(article.published)}">${escapeHtml(formatDate(article.published))}</time></p>
          <h3><a href="${escapeHtml(`${article.slug}/`)}">${escapeHtml(article.title)}</a></h3>
          <p>${escapeHtml(article.description)}</p>
          <a class="article-read-link" href="${escapeHtml(`${article.slug}/`)}">Lue artikkeli <span aria-hidden="true">→</span></a>
        </div>
      </article>`;
}).join("\n")}`).join("\n");

const startMarker = "<!-- ARTICLE-CARDS:START -->";
const endMarker = "<!-- ARTICLE-CARDS:END -->";
const start = html.indexOf(startMarker);
const end = html.indexOf(endMarker);
if (start < 0 || end < 0 || end < start) {
  throw new Error("Missing or invalid article-card markers in artikkelit/index.html");
}
html = `${html.slice(0, start + startMarker.length)}\n${cards}\n      ${html.slice(end)}`;
await writeFile(listingPath, html, "utf8");
console.log(`Rendered ${articles.length} article card(s).`);
