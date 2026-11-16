import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { publishedRoutes, siteOrigin, unfinishedPikakasinotRoutes } from "./published-routes.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const xml = readFileSync(path.join(root, "sitemap.xml"), "utf8");

assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>\s*<urlset\b/);
const locCount = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].length;
const urlCount = [...xml.matchAll(/<url\b/g)].length;
const lastmodCount = [...xml.matchAll(/<lastmod\b/g)].length;
const entries = [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>\s*<\/url>/g)];
const urls = entries.map((match) => match[1]);
assert.equal(entries.length, locCount, "Every sitemap <loc> must be inside one well-formed <url> entry with a lastmod date");
assert.equal(entries.length, urlCount, "Every sitemap <url> must have exactly one loc and lastmod");
assert.equal(entries.length, lastmodCount, "Every sitemap entry must have exactly one lastmod");
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" }).format(new Date());
for (const [, url, lastmod] of entries) {
  const date = new Date(`${lastmod}T00:00:00.000Z`);
  assert.ok(Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === lastmod, `Invalid lastmod date for ${url}: ${lastmod}`);
  assert.ok(lastmod <= today, `Future lastmod date for ${url}: ${lastmod}`);
}
assert.equal(new Set(urls).size, urls.length, "Sitemap must not contain duplicate URLs");

const publishedUrls = publishedRoutes.map((route) => `${siteOrigin}${route}`);
const unfinishedUrls = unfinishedPikakasinotRoutes.map((route) => `${siteOrigin}${route}`);
assert.equal(publishedUrls.length, 21, "The expected published route set contains 21 URLs");
assert.equal(unfinishedUrls.length, 3, "The known unfinished Pikakasinot route set contains three URLs");

for (const value of urls) {
  const parsed = new URL(value);
  assert.equal(parsed.origin, siteOrigin, `Unexpected sitemap domain: ${value}`);
  assert.equal(parsed.protocol, "https:", `Sitemap URL must use HTTPS: ${value}`);
}

const expectedUrls = new Set(publishedUrls);
assert.equal(urls.length, expectedUrls.size, "Sitemap must contain exactly the 21 published routes");
for (const value of expectedUrls) assert.ok(urls.includes(value), "Sitemap is missing an expected URL: " + value);
for (const value of urls) assert.ok(expectedUrls.has(value), "Unexpected sitemap URL: " + value);
for (const value of unfinishedUrls) assert.ok(!urls.includes(value), "Sitemap must not publish an unfinished Pikakasinot route: " + value);

console.log("Sitemap validation passed: exactly 21 published routes with valid, non-future lastmod dates; no unfinished Pikakasinot routes, duplicates, or unexpected URLs.");
