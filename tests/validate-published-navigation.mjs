import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { publishedRoutes, siteOrigin, unfinishedPikakasinotRoutes } from "./published-routes.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relativePath) => readFileSync(path.join(root, relativePath), "utf8");
const baseline = JSON.parse(read("tests/fixtures/published-navigation-baseline.json"));
const routeTargets = new Set(unfinishedPikakasinotRoutes.map(normalizePath));
const href = (attrs) => /\bhref\s*=\s*(["'])(.*?)\1/i.exec(attrs)?.[2] ?? null;
const attribute = (attrs, name) => new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`, "i").exec(attrs)?.[1] ?? null;

function normalizePath(pathname) {
  let decoded = pathname;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    // Leave invalid escape sequences unchanged; they cannot match a known route.
  }
  return decoded.replace(/\/+$/, "") || "/";
}

function unfinishedTargetForHref(value, pageRoute) {
  if (!value) return false;
  try {
    const resolved = new URL(value, `${siteOrigin}${pageRoute}`);
    return resolved.origin === siteOrigin && routeTargets.has(normalizePath(resolved.pathname));
  } catch {
    return false;
  }
}

function decodeText(value) {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function extractNavigation(html) {
  const groups = {};
  for (const nav of html.matchAll(/<nav\b([^>]*)>([\s\S]*?)<\/nav\s*>/gi)) {
    const classes = attribute(nav[1], "class")?.split(/\s+/) ?? [];
    const group = classes.find((name) => name === "site-nav" || name === "footer-links");
    if (!group) continue;
    groups[group] = [...nav[2].matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a\s*>/gi)].map((anchor) => ({
      href: href(anchor[1]),
      text: decodeText(anchor[2]),
      class: attribute(anchor[1], "class"),
      ariaCurrent: attribute(anchor[1], "aria-current")
    }));
  }
  return groups;
}

function pagePath(route) {
  return route === "/" ? "index.html" : path.join(route.slice(1), "index.html");
}

assert.equal(publishedRoutes.length, 20, "The shared route source must define all 20 published pages");
assert.equal(Object.keys(baseline).length, publishedRoutes.length, "Navigation baseline must cover every published page");

let scannedLinks = 0;
for (const route of publishedRoutes) {
  const html = read(pagePath(route));
  assert.ok(Object.hasOwn(baseline, route), `Navigation baseline is missing ${route}`);

  for (const anchor of html.matchAll(/<a\b([^>]*)>[\s\S]*?<\/a\s*>/gi)) {
    scannedLinks += 1;
    const value = href(anchor[1]);
    assert.ok(!unfinishedTargetForHref(value, route), `${route}: visible link still targets an unfinished Pikakasinot route: ${value}`);
  }

  const current = extractNavigation(html);
  const primaryLinks = current["site-nav"] ?? [];
  const depositLink = primaryLinks.find((link) => link.text === "Talletusbonukset");
  const freeLink = primaryLinks.find((link) => link.text === "Ilmaiskierrokset");
  assert.ok(depositLink, `${route}: Talletusbonukset navigation link is missing`);
  assert.equal(new URL(depositLink.href, `${siteOrigin}${route}`).pathname, "/kasinobonukset/", `${route}: Talletusbonukset must route to the deposit landing page`);
  assert.ok(freeLink, `${route}: Ilmaiskierrokset navigation link is missing`);
  assert.equal(new URL(freeLink.href, `${siteOrigin}${route}`).hash, "#ilmaiskierrokset", `${route}: Ilmaiskierrokset must route to the homepage listing`);
  if (route === "/kasinobonukset/") {
    assert.equal(depositLink.class, "nav-link nav-link-active", "Bonus page must show its navigation item as active");
    assert.equal(depositLink.ariaCurrent, "page", "Bonus page navigation must expose the current page semantically");
    assert.notEqual(freeLink.class, "nav-link nav-link-active", "Bonus page must not mark Ilmaiskierrokset as active");
  }
  const footer = current["footer-links"] ?? [];
  const sitemapLink = footer.find((link) => link.text === "Sivukartta");
  assert.ok(sitemapLink, `${route}: footer must link to the HTML sitemap`);
  assert.equal(sitemapLink.href, "/sivukartta/", `${route}: HTML sitemap footer target is incorrect`);
  const affiliateDisclosureLinks = footer.filter((link) => link.href === "/#affiliate-disclosure");
  assert.ok(affiliateDisclosureLinks.length <= 1, `${route}: footer must not duplicate the affiliate disclosure destination`);
  if (affiliateDisclosureLinks.length === 1) {
    assert.equal(affiliateDisclosureLinks[0].text, "Kumppanuuslinkit", `${route}: affiliate disclosure link must be named for its destination`);
  }
  const requiredFooterLinks = new Map([
    ["Ilmaiskierrokset", "/#ilmaiskierrokset"],
    ["Talletusbonukset", "/kasinobonukset/"],
    ["UKK", "/#faq"],
    ["Hyvä tietää", "/#good-to-know"],
    ["Artikkelit", "/artikkelit/"],
    ["Evästeasetukset", "#cookie-settings"]
  ]);
  for (const [label, target] of requiredFooterLinks) {
    const link = footer.find((item) => item.text === label);
    assert.ok(link, `${route}: footer link ${label} is missing`);
    assert.equal(link.href, target, `${route}: footer ${label} target is incorrect`);
  }
  const expected = Object.fromEntries(Object.entries(baseline[route]).map(([group, links]) => [
    group,
    links.filter((link) => !unfinishedTargetForHref(link.href, route))
  ]));
  assert.deepEqual(current, expected, `${route}: a published navigation/footer link changed beyond removing unfinished routes`);
}

// Cover route normalization cases even if the current HTML uses only root-relative links.
for (const variant of [
  "/pikakasinot/",
  "/pikakasinot?from=nav",
  `${siteOrigin}/pikakasinot/?from=footer`,
  `//ilmaiskierrokset.pages.dev/%70ikakasinot`,
  "../../pikakasinot/"
]) {
  assert.ok(unfinishedTargetForHref(variant, "/artikkelit/opas/"), `Expected to recognize unfinished route form: ${variant}`);
}
for (const external of [
  "https://record.ncepartners.com/_cqXVmqhwaATE2r385jyHGGNd7ZgqdRLk/1",
  "https://record.ncepartners.com/_cqXVmqhwaASxlgijwzRoUWNd7ZgqdRLk/1"
]) {
  assert.ok(!unfinishedTargetForHref(external, "/"), "External affiliate links must not be treated as local unfinished routes");
}

const bonusHtml = read("kasinobonukset/index.html");
const partnerCards = [...bonusHtml.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)]
  .filter((match) => /\bclass="[^"]*\bpartner-card\b/.test(match[1]))
  .map((match) => ({ attrs: match[1], content: match[2], id: /\bdata-partner-id="([^"]+)"/.exec(match[1])?.[1] ?? "" }));
const expectedPartnerCtas = new Map([
  ["ninjacasino", "https://record.ncepartners.com/_cqXVmqhwaATE2r385jyHGGNd7ZgqdRLk/1"],
  ["boostcasino", "https://record.ncepartners.com/_cqXVmqhwaASxlgijwzRoUWNd7ZgqdRLk/1"]
]);
for (const [casinoId, expectedHref] of expectedPartnerCtas) {
  const card = partnerCards.find((match) => match.id === casinoId);
  assert.ok(card, `Missing ${casinoId} partner card`);
  const cta = [...card.content.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a\s*>/gi)]
    .find((match) => attribute(match[1], "class")?.split(/\s+/).includes("partner-card-cta"));
  assert.ok(cta, `${casinoId} CTA must remain a normal anchor element`);
  assert.equal(href(cta[1]), expectedHref, `${casinoId} affiliate CTA href changed`);
}

for (const generatorFile of ["app.js", "scripts/render-offers.mjs"]) {
  const source = read(generatorFile);
  assert.doesNotMatch(
    source,
    /(?:href\s*=\s*|href\s*:\s*)["'`](?:https?:\/\/ilmaiskierrokset\.pages\.dev)?\/(?:pikakasinot|kasinot\/ninjacasino|kasinot\/boostcasino)(?:\/|[?#"'`])/i,
    `${generatorFile} must not regenerate a link to an unfinished local route`
  );
}

console.log(`Published navigation validation passed: ${publishedRoutes.length} pages and ${scannedLinks} visible anchors; no unfinished-route links, other nav/footer links match baseline, Ninja/Boost affiliate CTAs preserved.`);
