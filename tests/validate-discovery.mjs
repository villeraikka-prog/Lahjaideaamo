import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildIndexNowPayload, parseSitemapUrls } from "../scripts/submit-indexnow.mjs";
import { publishedRoutes, siteOrigin } from "./published-routes.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relativePath) => readFile(path.join(root, relativePath), "utf8");
const routeFile = (route) => route === "/" ? "index.html" : path.join(route.slice(1), "index.html");
const normalizePath = (value) => value.replace(/\/+$/, "") || "/";
const attrs = (source) => Object.fromEntries([...source.matchAll(/([\w:-]+)\s*=\s*(["'])(.*?)\2/g)].map((match) => [match[1].toLowerCase(), match[3]]));
const sitemapRoute = "/sivukartta/";
const sitemapHtml = await read("sivukartta/index.html");
const sitemapXml = await read("sitemap.xml");
const robots = await read("robots.txt");

assert.equal(publishedRoutes.length, 21, "The published inventory includes the free-spins hub and HTML sitemap routes");
assert.ok(publishedRoutes.includes(sitemapRoute));
assert.match(robots, /User-agent:\s*\*\s*Allow:\s*\//i, "Robots must allow public crawling");
assert.match(robots, new RegExp(`Sitemap:\\s*${siteOrigin.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\/sitemap\\.xml`, "i"), "Robots must declare the production XML sitemap");
assert.doesNotMatch(robots, /^Disallow:\s*\/$/im, "Robots must not block the whole site");
assert.deepEqual(robots.split(/\r?\n/).filter((line) => /^Sitemap:/i.test(line)), [
  `Sitemap: ${siteOrigin}/sitemap.xml`,
  "Sitemap: https://tienaanetissa.vercel.app/ilmaiskierrokset-sitemap.xml"
], "Keep the local sitemap and exactly one isolated external sitemap reference");

const intendedUrls = publishedRoutes.map((route) => `${siteOrigin}${route}`);
const xmlUrls = parseSitemapUrls(sitemapXml);
assert.deepEqual(new Set(xmlUrls), new Set(intendedUrls), "XML sitemap must contain every intended canonical URL exactly once");
assert.equal(xmlUrls.length, intendedUrls.length);

const canonicalLinks = [...sitemapHtml.matchAll(/<link\b([^>]*)>/gi)]
  .map((match) => attrs(match[1]))
  .filter((attributes) => attributes.rel?.toLowerCase().split(/\s+/).includes("canonical"));
assert.equal(canonicalLinks.length, 1, "HTML sitemap has one canonical");
assert.equal(canonicalLinks[0].href, `${siteOrigin}${sitemapRoute}`);
assert.match(sitemapHtml, /<title>[^<]+<\/title>/i);
assert.match(sitemapHtml, /<meta\s+name="description"\s+content="[^"]+"/i);
assert.equal([...sitemapHtml.matchAll(/<h1\b/gi)].length, 1, "HTML sitemap has one H1");
assert.doesNotMatch(sitemapHtml, /<meta\s+[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i);
for (const scriptPath of ["/data/casinos.js", "/analytics-consent.js", "/app.js"]) {
  assert.equal([...sitemapHtml.matchAll(new RegExp(`<script\\s+src=["']${scriptPath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']`, "g"))].length, 1, `HTML sitemap loads ${scriptPath} exactly once`);
}

function anchors(html) {
  return [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a\s*>/gi)].map((match) => ({
    attributes: attrs(match[1]),
    cookieSettingsAction: /\bdata-cookie-settings\b/i.test(match[1]),
    label: match[2].replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim()
  }));
}

const sitemapGroups = /<div\s+class="container sitemap-groups">([\s\S]*?)<\/div>\s*<\/section>/i.exec(sitemapHtml)?.[1];
assert.ok(sitemapGroups, "HTML sitemap groups are present in the static document");
const sitemapAnchors = anchors(sitemapGroups).filter(({ attributes }) => attributes.href);
const sitemapTargets = sitemapAnchors.map(({ attributes }) => new URL(attributes.href, `${siteOrigin}${sitemapRoute}`).href);
assert.deepEqual(new Set(sitemapTargets), new Set(intendedUrls), "HTML sitemap must link to every intended canonical URL, including itself");
assert.equal(sitemapTargets.length, intendedUrls.length, "HTML sitemap contains no duplicate or extra links");
for (const anchor of sitemapAnchors) {
  assert.ok(anchor.label.length >= 4, "Every HTML sitemap link has a descriptive visible label");
  assert.equal(new URL(anchor.attributes.href, `${siteOrigin}${sitemapRoute}`).origin, siteOrigin);
  assert.ok(!anchor.attributes.rel?.toLowerCase().split(/\s+/).includes("nofollow"), "Internal sitemap links must remain followable");
}

const routeSet = new Set(publishedRoutes.map(normalizePath));
const pageHtml = new Map();
const graph = new Map();
const canonicalDestinations = [];
let internalLinks = 0;
for (const route of publishedRoutes) {
  const relativePath = routeFile(route);
  const html = await read(relativePath);
  pageHtml.set(route, html);

  const canonicals = [...html.matchAll(/<link\b([^>]*)>/gi)].map((match) => attrs(match[1]))
    .filter((attributes) => attributes.rel?.toLowerCase().split(/\s+/).includes("canonical"));
  assert.equal(canonicals.length, 1, `${route}: exactly one canonical is required`);
  assert.equal(canonicals[0].href, `${siteOrigin}${route}`, `${route}: canonical must match its route`);
  canonicalDestinations.push(canonicals[0].href);

  const pageLinks = [];
  for (const anchor of anchors(html)) {
    const { href, rel = "" } = anchor.attributes;
    if (!href) continue;
    let target;
    try {
      target = new URL(href, `${siteOrigin}${route}`);
    } catch {
      assert.fail(`${route}: invalid link URL ${href}`);
    }
    if (target.origin !== siteOrigin) continue;
    internalLinks += 1;
    assert.ok(!rel.toLowerCase().split(/\s+/).includes("nofollow"), `${route}: internal link is marked nofollow: ${href}`);

    const targetRoute = normalizePath(target.pathname);
    const targetIsPage = routeSet.has(targetRoute);
    if (target.hash && target.hash !== "#" && !anchor.cookieSettingsAction) {
      assert.ok(targetIsPage, `${route}: fragment target is not a published route: ${href}`);
      const targetHtml = targetRoute === normalizePath(route) ? html : await read(routeFile(targetRoute));
      const fragmentId = decodeURIComponent(target.hash.slice(1));
      const escapedId = fragmentId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      assert.match(targetHtml, new RegExp(`\\bid=["']${escapedId}["']`), `${route}: broken internal fragment ${href}`);
    }
    if (targetIsPage) {
      pageLinks.push(targetRoute);
      continue;
    }

    if (target.hash && anchor.attributes["data-cookie-settings"] !== undefined) continue;
    const decodedPath = decodeURIComponent(target.pathname);
    const localFile = decodedPath.endsWith("/")
      ? path.join(root, decodedPath.slice(1), "index.html")
      : path.join(root, decodedPath.slice(1));
    assert.ok(await readFile(localFile).then(() => true, () => false), `${route}: broken internal resource or route ${href}`);
  }
  graph.set(normalizePath(route), pageLinks);

  const footerNav = [...html.matchAll(/<nav\b([^>]*)>([\s\S]*?)<\/nav\s*>/gi)]
    .filter((match) => attrs(match[1]).class?.split(/\s+/).includes("footer-links"));
  assert.equal(footerNav.length, 1, `${route}: exactly one footer link group is expected`);
  const footerSitemapLinks = anchors(footerNav[0][2]).filter(({ attributes }) => attributes.href === sitemapRoute);
  assert.equal(footerSitemapLinks.length, 1, `${route}: footer must link to the HTML sitemap once`);
}
assert.equal(new Set(canonicalDestinations).size, publishedRoutes.length, "Published pages must not share canonical destinations");

const notFoundHtml = await read("404.html");
const notFoundSitemapLink = anchors(notFoundHtml).filter(({ attributes }) => attributes.href === sitemapRoute);
assert.equal(notFoundSitemapLink.length, 1, "The custom 404 page footer also links to the HTML sitemap");

const depths = new Map([["/", 0]]);
const queue = ["/"];
while (queue.length) {
  const current = queue.shift();
  for (const linked of graph.get(current) ?? []) {
    if (routeSet.has(linked) && !depths.has(linked)) {
      depths.set(linked, depths.get(current) + 1);
      queue.push(linked);
    }
  }
}
for (const route of publishedRoutes) {
  assert.ok(depths.has(normalizePath(route)), `${route}: not reachable from homepage using HTML anchors`);
  assert.ok(depths.get(normalizePath(route)) <= 2, `${route}: requires more than two clicks from homepage`);
}

const demoCatalogue = pageHtml.get("/demopelit/");
const gameRoutes = publishedRoutes.filter((route) => route.startsWith("/demopelit/") && route !== "/demopelit/");
for (const route of gameRoutes) assert.ok(anchors(demoCatalogue).some(({ attributes }) => new URL(attributes.href, siteOrigin).pathname === route), `Demo catalogue is missing ${route}`);

const articleListing = pageHtml.get("/artikkelit/");
const articleRoutes = publishedRoutes.filter((route) => route.startsWith("/artikkelit/") && route !== "/artikkelit/");
for (const route of articleRoutes) assert.ok(anchors(articleListing).some(({ attributes }) => new URL(attributes.href, `${siteOrigin}/artikkelit/`).pathname === route), `Article hub is missing ${route}`);

const calculatorRoute = "/tyokalut/ilmaiskierroslaskuri/";
assert.ok(anchors(pageHtml.get("/")).some(({ attributes }) => new URL(attributes.href, siteOrigin).pathname === calculatorRoute), "Homepage must link to the calculator");
for (const guide of [
  "/artikkelit/mita-tarkoittaa-kierratysvaatimus/",
  "/artikkelit/miksi-100-ilmaiskierrosta-ei-ole-aina-parempi-kuin-20/",
  "/artikkelit/ilmaiskierrosten-voitot/"
]) {
  assert.ok(anchors(pageHtml.get(guide)).some(({ attributes }) => new URL(attributes.href, `${siteOrigin}${guide}`).pathname === calculatorRoute), `${guide}: contextually relevant calculator link is missing`);
}

const rootFiles = await readdir(root);
const keyNames = rootFiles.filter((name) => /^[A-Za-z0-9-]{8,128}\.txt$/.test(name));
assert.equal(keyNames.length, 1, "One IndexNow key verification file must exist at the site root");
const key = keyNames[0].slice(0, -4);
assert.equal((await read(keyNames[0])).trim(), key, "IndexNow key file name and content must match");
const payload = buildIndexNowPayload({ urls: xmlUrls, key });
assert.equal(payload.host, new URL(siteOrigin).host);
assert.equal(payload.key, key);
assert.equal(payload.keyLocation, `${siteOrigin}/${key}.txt`);
assert.deepEqual(payload.urlList, xmlUrls);

const readme = await read("README.md");
assert.match(readme, /node scripts\/submit-indexnow\.mjs/);
assert.match(readme, /does not notify Google/i);

console.log(`Discovery validation passed: ${publishedRoutes.length} unique canonical routes, robots access, ${internalLinks} ordinary internal links, max two clicks from homepage, all hubs/calculator links, footer sitemap links, and IndexNow key/payload format.`);
