import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative) => readFileSync(path.join(root, relative), "utf8");
const baseline = JSON.parse(read("tests/fixtures/affiliate-url-baseline.json"));
const dataContext = { window: {} };
vm.runInNewContext(read("data/casinos.js"), dataContext);
const sourceData = dataContext.window.CASINO_DATA;
const expectedHostByCasino = {
  spinokkio: "4pk.me",
  pottila: "4pk.me",
  bigwin: "4pk.me",
  pelikaani: "4pk.me",
  pelikioski: "4pk.me",
  spinfever: "spinfever.live",
  olybet: "www.olybet.eu",
  coolbet: "coolbet.com"
};

function extractCtas(html, route) {
  const ctas = [];
  for (const card of html.matchAll(/<article class="casino-card" data-casino-id="([^"]+)">([\s\S]*?)<\/article>/g)) {
    for (const match of card[2].matchAll(/<a class="card-cta" href="([^"]+)"([^>]*)>([\s\S]*?)<\/a>/g)) {
      const attributes = match[2];
      const href = match[1];
      const casinoId = card[1];
      assert.equal(new URL(href).protocol, "https:", `${route} ${casinoId}: CTA must use HTTPS`);
      assert.equal(new URL(href).hostname, expectedHostByCasino[casinoId], `${route} ${casinoId}: wrong operator destination`);
      ctas.push({
        route,
        casinoId,
        href,
        label: match[3].replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(),
        target: /\btarget="([^"]*)"/.exec(attributes)?.[1] ?? null,
        rel: /\brel="([^"]*)"/.exec(attributes)?.[1] ?? null,
        markup: match[0]
      });
    }
  }
  assert.doesNotMatch(html, /<button\b[^>]*class="[^"]*card-cta-disabled/i, `${route}: no affiliate CTA may become disabled`);
  return ctas;
}

function extractCardMarkup(html) {
  return [...html.matchAll(/<article class="casino-card" data-casino-id="[^"]+">[\s\S]*?<\/article>/g)]
    .map((match) => match[0]).join("\n");
}

function renderAppWithLinksOff(pageType) {
  const grids = new Map([
    ["#no-deposit-grid", { innerHTML: "", querySelector: () => null }],
    ["#review-grid", { innerHTML: "", querySelector: () => null }],
    ["#deposit-grid", { innerHTML: "", querySelector: () => null }]
  ]);
  const nodes = new Map([
    ...grids,
    ["[data-no-deposit-count]", { textContent: "" }],
    ["[data-review-count]", { textContent: "" }]
  ]);
  const document = {
    documentElement: { dataset: { pageType, assetPrefix: "" }, lang: "" },
    querySelector: (selector) => nodes.get(selector) ?? null,
    querySelectorAll: () => []
  };
  const data = JSON.parse(JSON.stringify(sourceData));
  data.siteConfig.commercialLinksEnabled = false;
  vm.runInNewContext(read("app.js"), { window: { CASINO_DATA: data }, document, Intl, Event });
  return [...grids.values()].map(({ innerHTML }) => innerHTML).join("\n");
}

function assertMatchesBaseline(actual, route, context) {
  const sort = (ctas) => ctas.slice().sort((left, right) =>
    `${left.casinoId}|${left.label}`.localeCompare(`${right.casinoId}|${right.label}`));
  const expected = sort(baseline.ctas.filter((cta) => cta.route === route));
  const rendered = sort(actual);
  assert.equal(rendered.length, expected.length, `${context}: affiliate CTA count changed for ${route}`);
  for (let index = 0; index < expected.length; index += 1) {
    for (const field of ["casinoId", "href", "label", "target", "rel"]) {
      assert.equal(rendered[index][field], expected[index][field], `${context}: ${route} CTA ${index + 1} ${field} differs from baseline`);
    }
  }
}

for (const route of ["/", "/kasinobonukset/"]) {
  const pageType = route === "/" ? "home" : "bonus-landing";
  const html = renderAppWithLinksOff(pageType);
  assert.doesNotMatch(extractCardMarkup(html), /Ei kierrätysvaatimusta/i, `${route}: owner-supplied marketing copy must not be rendered as a verified condition`);
  assertMatchesBaseline(extractCtas(html, route), route, "app.js with commercialLinksEnabled=false");
}

const tempRoot = mkdtempSync(path.join(os.tmpdir(), "ilmaiskierrokset-affiliate-render-"));
try {
  for (const relative of ["index.html", "kasinobonukset/index.html", "scripts/render-offers.mjs", "data/casinos.js"]) {
    const destination = path.join(tempRoot, relative);
    mkdirSync(path.dirname(destination), { recursive: true });
    cpSync(path.join(root, relative), destination, { recursive: true });
  }
  const dataFile = path.join(tempRoot, "data/casinos.js");
  const source = readFileSync(dataFile, "utf8");
  assert.equal((source.match(/privatePreview: true,/g) || []).length, 1, "Test fixture should have one site configuration block");
  writeFileSync(dataFile, source.replace("privatePreview: true,", "privatePreview: true,\n    commercialLinksEnabled: false,"), "utf8");
  execFileSync(process.execPath, [path.join(tempRoot, "scripts/render-offers.mjs")], { cwd: tempRoot, stdio: "ignore" });
  assert.ok(existsSync(path.join(tempRoot, "index.html")));
  assert.ok(existsSync(path.join(tempRoot, "kasinobonukset/index.html")));
  for (const [relative, route] of [["index.html", "/"], ["kasinobonukset/index.html", "/kasinobonukset/"]]) {
    const html = readFileSync(path.join(tempRoot, relative), "utf8");
    assert.doesNotMatch(extractCardMarkup(html), /Ei kierrätysvaatimusta/i, `${route}: static rendering must not assert unverified wagering-free terms`);
    assertMatchesBaseline(extractCtas(html, route), route, "render-offers.mjs with commercialLinksEnabled=false");
  }
} finally {
  rmSync(tempRoot, { recursive: true, force: true });
}

console.log(`Affiliate rendering passed: ${baseline.ctas.length} original CTA destinations, labels, attributes, and anchor markup remain intact with the site-level flag off in both renderers.`);
