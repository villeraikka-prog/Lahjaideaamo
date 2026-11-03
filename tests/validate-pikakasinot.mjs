import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import vm from "node:vm";

const root = resolve(import.meta.dirname, "..");
const read = (file) => readFileSync(resolve(root, file), "utf8");
const context = { window: {} };
vm.runInNewContext(read("data/affiliate-destinations.js"), context);

const entries = context.window.AFFILIATE_DESTINATIONS;
const expected = new Set(["ninjacasino:FI", "boostcasino:FI"]);
const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

assert(Array.isArray(entries), "Affiliate destinations must be an array");
assert(entries.length === expected.size, "Expected one FI destination per casino");
assert(new Set(entries.map(({ casinoId, market }) => `${casinoId}:${market}`)).size === entries.length, "Duplicate casino/market destination");

for (const entry of entries) {
  assert(expected.has(`${entry.casinoId}:${entry.market}`), `Unexpected destination ${entry.casinoId}:${entry.market}`);
  assert(entry.active === false, `${entry.casinoId} FI destination must remain inactive`);
  assert(entry.trackingUrl === null, `${entry.casinoId} FI URL must remain null`);
  assert(typeof entry.metadata === "object", `${entry.casinoId} metadata must be available`);
}

const pages = [
  ["pikakasinot/index.html", "https://ilmaiskierrokset.pages.dev/pikakasinot/", "Ninja Casino", "Boost Casino"],
  ["kasinot/ninjacasino/index.html", "https://ilmaiskierrokset.pages.dev/kasinot/ninjacasino/", "10 €", "30 €"],
  ["kasinot/boostcasino/index.html", "https://ilmaiskierrokset.pages.dev/kasinot/boostcasino/", "Razor Ways", "1 000 €"]
];
const sitemap = read("sitemap.xml");
const allowedInformationalLinks = new Set(["https://www.boostcasino.com/terms"]);
let ctaCount = 0;

for (const [file, canonical, ...requiredContent] of pages) {
  assert(existsSync(resolve(root, file)), `Page missing: ${file}`);
  const html = read(file);
  assert(html.includes(`<link rel="canonical" href="${canonical}">`), `Canonical missing or incorrect: ${file}`);
  assert((html.match(/<h1\b/gi) || []).length === 1, `Expected one H1: ${file}`);
  assert(/<title>[^<]+<\/title>/.test(html), `Title missing: ${file}`);
  assert(/<meta name="description" content="[^"]+">/.test(html), `Description missing: ${file}`);
  assert(sitemap.split(canonical).length === 2, `Sitemap must contain ${canonical} once`);
  for (const text of requiredContent) assert(html.includes(text), `Expected content “${text}” in ${file}`);
  assert(html.includes("/data/affiliate-destinations.js") && html.includes("/pikakasinot/affiliate-ctas.js"), `Affiliate configuration scripts missing: ${file}`);
  for (const match of html.matchAll(/<button\b[^>]*data-affiliate-cta[^>]*>/gi)) {
    ctaCount += 1;
    assert(/\bdisabled\b/.test(match[0]), `Inactive CTA must be disabled in ${file}`);
    assert(!/\bhref\s*=/.test(match[0]), `Inactive CTA must not have an href in ${file}`);
  }
  for (const match of html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/gi)) {
    assert(!/^https?:\/\//i.test(match[1]) || allowedInformationalLinks.has(match[1]), `Unexpected hardcoded external destination in ${file}`);
  }
}

assert(ctaCount === 4, `Expected four inactive CTAs across listing and profiles; found ${ctaCount}`);
const ctaScript = read("pikakasinot/affiliate-ctas.js");
assert(ctaScript.includes('"affiliate-click"'), "Affiliate click event hook missing");
assert(ctaScript.includes("casinoId: entry.casinoId") && ctaScript.includes("market: entry.market") && ctaScript.includes("placement:"), "Click event fields are incomplete");
assert(!ctaScript.includes("preventDefault"), "Click event hook must not block navigation");
assert(ctaScript.includes("new URL(value)") && ctaScript.includes('url.protocol === "https:"'), "Affiliate URLs must be valid HTTPS URLs");
assert(ctaScript.includes("!url.username && !url.password"), "Affiliate URLs must not contain embedded credentials");

assert(read("kasinot/ninjacasino/index.html").includes("1× (talletus + bonus)"), "Ninja wagering basis must be explicit");
assert(read("kasinot/ninjacasino/index.html").includes("5× (talletus + bonus)"), "Ninja wagering basis must be explicit");
assert(read("kasinot/ninjacasino/index.html").includes("10× (talletus + bonus)"), "Ninja wagering basis must be explicit");
assert(!read("kasinobonukset/index.html").includes('href="/pikakasinot/"'), "Published bonus page must not link to the unfinished Pikakasinot route");

console.log("Pikakasinot validation passed: 3 routes, 4 inactive CTAs, FI destinations disabled, sitemap and event hook verified.");
