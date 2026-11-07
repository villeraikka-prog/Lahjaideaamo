import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { publishedRoutes, siteOrigin, unfinishedPikakasinotRoutes } from "./published-routes.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const xml = readFileSync(path.join(root, "sitemap.xml"), "utf8");

assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>\s*<urlset\b/);
const locCount = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].length;
const urls = [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<\/url>/g)].map((match) => match[1]);
assert.equal(urls.length, locCount, "Every sitemap <loc> must be inside one well-formed <url> entry");
assert.equal(new Set(urls).size, urls.length, "Sitemap must not contain duplicate URLs");

const publishedUrls = publishedRoutes.map((route) => `${siteOrigin}${route}`);
const unfinishedUrls = unfinishedPikakasinotRoutes.map((route) => `${siteOrigin}${route}`);
assert.equal(publishedUrls.length, 19, "The expected published route set contains 19 URLs");
assert.equal(unfinishedUrls.length, 3, "The known unfinished Pikakasinot route set contains three URLs");

for (const value of urls) {
  const parsed = new URL(value);
  assert.equal(parsed.origin, siteOrigin, `Unexpected sitemap domain: ${value}`);
  assert.equal(parsed.protocol, "https:", `Sitemap URL must use HTTPS: ${value}`);
}

const expectedUrls = new Set(publishedUrls);
assert.equal(urls.length, expectedUrls.size, "Sitemap must contain exactly the 19 published routes");
for (const value of expectedUrls) assert.ok(urls.includes(value), "Sitemap is missing an expected URL: " + value);
for (const value of urls) assert.ok(expectedUrls.has(value), "Unexpected sitemap URL: " + value);
for (const value of unfinishedUrls) assert.ok(!urls.includes(value), "Sitemap must not publish an unfinished Pikakasinot route: " + value);

console.log("Sitemap validation passed: exactly 19 published routes; no unfinished Pikakasinot routes, duplicates, or unexpected URLs.");
