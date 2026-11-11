import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative) => readFileSync(path.join(root, relative), "utf8");
const context = { window: {} };
vm.runInNewContext(read("data/casinos.js"), context);
const { casinos } = context.window.CASINO_DATA;
const removedAssets = [
  "assets/logos/BigWin-128.webp", "assets/logos/BigWin.jpg", "assets/logos/Pelikioski-128.webp",
  "assets/logos/Pottila.png", "assets/logos/pelikaani-128.webp", "assets/logos/pelikaani.jpg",
  "assets/logos/pelikioski.jpg", "assets/logos/spinokkio-128.webp", "assets/logos/spinokkio.png"
];

function assertLocalImagesExist(html, contextName, htmlFile) {
  const paths = new Set();
  for (const match of html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)) paths.add(match[1]);
  for (const match of html.matchAll(/<source\b[^>]*\bsrcset="([^"]+)"/g)) {
    for (const candidate of match[1].split(",")) paths.add(candidate.trim().split(/\s+/)[0]);
  }
  for (const source of paths) {
    if (/^(?:https?:|data:|\/\/)/i.test(source)) continue;
    assert.ok(existsSync(path.resolve(root, path.dirname(htmlFile), source)), `${contextName}: local image does not exist: ${source}`);
  }
}

const homepage = read("index.html");
const bonus = read("kasinobonukset/index.html");
const app = read("app.js");
assert.doesNotMatch(homepage, /<section\b[^>]*class="[^"]*\bhero\b|hero-slot-machine|hero-offer-summary|hero-actions/);
assertLocalImagesExist(homepage, "homepage", "index.html");
assertLocalImagesExist(bonus, "bonus page", "kasinobonukset/index.html");
for (const partner of casinos.filter((casino) => casino.partnerGroup && casino.logo)) {
  assert.ok(existsSync(path.join(root, partner.logo)), `${partner.id}: configured partner logo is missing`);
}
for (const asset of removedAssets) {
  assert.equal(existsSync(path.join(root, asset)), false, `Retired logo asset should be removed: ${asset}`);
  assert.doesNotMatch(`${homepage}\n${bonus}\n${app}`, new RegExp(asset.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), `Retired asset remains referenced: ${asset}`);
}
for (const id of ["douppi", "pribet", "zodiacbet"]) {
  assert.match(homepage, new RegExp(`data-partner-id="${id}"[\\s\\S]*?partner-brand-wordmark[^>]*>${id}`, "i"), `${id}: homepage wordmark is missing`);
  assert.match(bonus, new RegExp(`data-partner-id="${id}"[\\s\\S]*?partner-brand-wordmark[^>]*>${id}`, "i"), `${id}: bonus page wordmark is missing`);
}
assert.match(app, /partner-brand-wordmark/);
assert.match(read("scripts/render-offers.mjs"), /partner-brand-wordmark/);

console.log("Homepage image validation passed: active local images exist, retired casino logos are removed, new partners have visible wordmark fallbacks, and no oversized homepage hero was restored.");
