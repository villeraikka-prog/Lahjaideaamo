import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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
const expectedPartnerHrefs = new Map([
  ["ninjacasino", "https://record.ncepartners.com/_cqXVmqhwaATE2r385jyHGGNd7ZgqdRLk/1"],
  ["boostcasino", "https://record.ncepartners.com/_cqXVmqhwaASxlgijwzRoUWNd7ZgqdRLk/1"],
  ["ibet", "https://record.ibetaffiliates.com/_2lE-aFOTHrMYfmGufRNH9WNd7ZgqdRLk/1/"],
  ["bitkingz", "https://www.bitkingzmedia.com/amsnnfgzk"],
  ["luckywins", "https://playluckywins.com/jba908bb9"]
]);
const expectedSportsbookHref = "https://record.ibetaffiliates.com/_2lE-aFOTHrN8F8NfJ-N_DWNd7ZgqdRLk/1/";
const preservedHomepageCtas = new Set(["spinfever"]);
const partnerAttrs = (html) => [...html.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)]
  .filter((match) => /\bclass="[^"]*\bpartner-card\b/.test(match[1]));

function extractLegacyCtas(html, route) {
  const ctas = [];
  for (const card of html.matchAll(/<article class="casino-card" data-casino-id="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)) {
    for (const match of card[2].matchAll(/<a class="card-cta" href="([^"]+)"([^>]*)>([\s\S]*?)<\/a>/g)) {
      const attrs = match[2];
      ctas.push({ route, casinoId: card[1], href: match[1], label: match[3].replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(), target: /\btarget="([^"]*)"/.exec(attrs)?.[1] ?? null, rel: /\brel="([^"]*)"/.exec(attrs)?.[1] ?? null, markup: match[0] });
    }
  }
  return ctas;
}

function assertHomepageCtas(actual, context) {
  const expected = baseline.ctas.filter((cta) => cta.route === "/" && preservedHomepageCtas.has(cta.casinoId));
  assert.equal(actual.length, expected.length, `${context}: preserved homepage CTA count changed`);
  for (const source of expected) {
    const rendered = actual.find(({ casinoId }) => casinoId === source.casinoId);
    assert.ok(rendered, `${context}: ${source.casinoId} homepage CTA is missing`);
    for (const field of ["href", "target", "rel"]) assert.equal(rendered[field], source[field], `${context}: ${source.casinoId} CTA ${field} changed`);
    const casino = sourceData.casinos.find(({ id }) => id === source.casinoId);
    assert.equal(rendered.label, `Katso tarjous: ${casino.name} ↗`, `${context}: CTA must name the offer destination`);
  }
}

function comparisonCards(html) {
  return [...html.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)]
    .filter((match) => /\bclass="[^"]*\boffer-comparison-card\b/.test(match[1]))
    .map((match) => ({
      id: /\bdata-offer-id="([^"]+)"/.exec(match[1])?.[1],
      html: match[0],
      cta: /<a\b([^>]*\bclass="[^"]*\boffer-comparison-cta[^"]*"[^>]*)>([\s\S]*?)<\/a>/.exec(match[2])
    }));
}

function assertComparisonOffers(html, context) {
  const expected = sourceData.offerRecords.filter((offer) => ["main", "deposit-add-on"].includes(offer.placement)
    && ["no-deposit-free-spins", "deposit-linked-free-spins"].includes(offer.offerType));
  const cards = comparisonCards(html);
  assert.equal(cards.length, expected.length, `${context}: central comparison offer count changed`);
  for (const offer of expected) {
    const casino = sourceData.casinos.find(({ id }) => id === offer.casinoId);
    const card = cards.find(({ id }) => id === offer.id);
    assert.ok(card, `${context}: comparison card ${offer.id} is missing`);
    const destination = String(offer.affiliateDestinationPath).split(".").reduce((value, key) => value?.[key], casino);
    assert.ok(destination, `${offer.id}: central affiliate destination is unresolved`);
    assert.ok(card.cta, `${context}: ${offer.id} CTA is missing`);
    assert.equal(/\bhref="([^"]+)"/.exec(card.cta[1])?.[1], destination, `${offer.id}: comparison CTA destination changed`);
    assert.equal(/\btarget="([^"]+)"/.exec(card.cta[1])?.[1], "_blank");
    assert.equal(/\brel="([^"]+)"/.exec(card.cta[1])?.[1], "nofollow sponsored noopener noreferrer");
    assert.match(card.cta[1], /aria-label="Katso .+ saatavuus ja ehdot operaattorin sivulla"/);
    assert.match(card.cta[2], /Katso tarjous/);
    assert.match(card.html, new RegExp(`data-offer-group="${offer.depositRequiredForMainOffer === false ? "no-deposit-free-spins" : "deposit-linked-free-spins"}"`));
  }
}

function assertPartnerCtas(html, context) {
  const cards = partnerAttrs(html);
  assert.equal(cards.length, 5, `${context}: expected exactly five casino deposit partner cards`);
  assert.deepEqual(cards.map((match) => /\bdata-partner-id="([^"]+)"/.exec(match[1])?.[1]), ["ninjacasino", "boostcasino", "ibet", "bitkingz", "luckywins"], `${context}: partner card priority/order changed`);
  for (const card of cards) {
    const id = /\bdata-partner-id="([^"]+)"/.exec(card[1])?.[1];
    const links = [...card[2].matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a\s*>/gi)].filter((match) => /partner-card-cta/.test(match[1]));
    assert.equal(links.length, 1, `${context}: ${id} must have one CTA`);
    assert.equal(/\bhref="([^"]+)"/.exec(links[0][1])?.[1], expectedPartnerHrefs.get(id), `${context}: ${id} referral URL changed`);
    assert.match(links[0][1], /target="_blank"/);
    assert.match(links[0][1], /rel="nofollow sponsored noopener noreferrer"/);
    assert.ok(links[0][2].includes(id === "ibet" ? "Hyödynnä tarjous" : `Katso tarjous: ${sourceData.casinos.find((partner) => partner.id === id)?.name}`), `${context}: ${id} CTA must name its offer destination`);
  }
  assert.doesNotMatch(html, /Coolbet|OlyBet|data-casino-id="(?:spinokkio|pottila|bigwin|pelikaani|pelikioski)"/i, `${context}: old or no-deposit offers leaked onto the bonus page`);
  assert.doesNotMatch(html, /ibet-sportsbook-50-free-bet/, `${context}: sportsbook offer record must stay off the casino bonus page`);
  assert.ok(!html.includes(expectedSportsbookHref), `${context}: sportsbook affiliate URL must stay off the casino bonus page`);
}

function renderApp(pageType) {
  const legacyGrids = pageType === "home" ? new Map([
    ["#review-grid", { innerHTML: "", querySelector: () => null }]
  ]) : new Map();
  const partnerGrids = ["deposit-primary", "deposit-secondary"].map((partnerGroup) => ({ dataset: { partnerGroup }, innerHTML: "", querySelector: () => null }));
  const homeFeatures = { innerHTML: "", querySelector: () => null };
  const sportsbookOffers = { innerHTML: "", querySelector: () => null };
  const nodes = new Map([...legacyGrids, ["[data-no-deposit-count]", { textContent: "" }], ["[data-no-deposit-spin-count]", { textContent: "" }], ["[data-review-count]", { textContent: "" }], ...(pageType === "home" ? [['[data-home-partners="deposit-primary"]', homeFeatures], ["[data-home-sportsbook-offers]", sportsbookOffers]] : [])]);
  const document = {
    documentElement: { dataset: { pageType, assetPrefix: pageType === "bonus-landing" ? "../" : "" }, lang: "" },
    querySelector: (selector) => nodes.get(selector) ?? null,
    querySelectorAll: (selector) => selector === "[data-partner-group]" ? partnerGrids : []
  };
  const data = JSON.parse(JSON.stringify(sourceData));
  data.siteConfig.commercialLinksEnabled = false;
  vm.runInNewContext(read("app.js"), { window: { CASINO_DATA: data }, document, Intl, Event });
  return [...legacyGrids.values(), ...partnerGrids, homeFeatures, sportsbookOffers].map((element) => element.innerHTML).join("\n");
}

const staticHome = read("index.html");
assertHomepageCtas(extractLegacyCtas(staticHome, "/"), "current static HTML");
assertComparisonOffers(staticHome, "current static HTML");
assert.equal(extractLegacyCtas(read("kasinobonukset/index.html"), "/kasinobonukset/").length, 0, "Current bonus landing must not render old category CTAs");
assertPartnerCtas(read("kasinobonukset/index.html"), "current static HTML");
const centralMainNoDepositCount = sourceData.offerRecords.filter((offer) => offer.placement === "main"
  && offer.offerType === "no-deposit-free-spins"
  && offer.depositRequiredForMainOffer === false).length;
assert.equal(comparisonCards(staticHome).filter(({ id }) => sourceData.offerRecords.find((offer) => offer.id === id)?.placement === "main").length, centralMainNoDepositCount, "All central main no-deposit offers must remain in the homepage group");
assert.match(staticHome, /data-sportsbook-offer-id="ibet-sportsbook-50-free-bet"[\s\S]*?href="https:\/\/record\.ibetaffiliates\.com\/_2lE-aFOTHrN8F8NfJ-N_DWNd7ZgqdRLk\/1\/"/);
const staticSportsbookCard = [...staticHome.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)].find((match) => match[1].includes('data-sportsbook-offer-id="ibet-sportsbook-50-free-bet"'));
assert.ok(staticSportsbookCard?.[2].includes(expectedSportsbookHref), "Static sportsbook card must use its distinct central affiliate URL");
const staticPrimaryStart = staticHome.indexOf("<!-- HOME-PARTNERS:deposit-primary:START -->");
const staticPrimaryEnd = staticHome.indexOf("<!-- HOME-PARTNERS:deposit-primary:END -->");
assert.ok(staticHome.indexOf(staticSportsbookCard[0]) > staticPrimaryStart && staticHome.indexOf(staticSportsbookCard[0]) < staticPrimaryEnd, "Static sportsbook card must be inside the aligned first-view partner group");
assert.ok(staticHome.indexOf('<section class="home-offer-group home-partner-offer-group"') < staticPrimaryStart, "Partner group must start alongside the primary no-deposit group");
assert.ok(staticHome.indexOf(staticHome.match(/<details class="offer-addons-disclosure"/)[0]) > staticHome.indexOf(staticSportsbookCard[0]), "All partner offers must precede the secondary add-on details");
assert.match(staticSportsbookCard[2], /rel="nofollow sponsored noopener noreferrer"/);
assert.match(staticSportsbookCard[2], /aria-label="Hyödynnä iBetin vedonlyöntitarjousta kumppanin sivustolla"/);
assert.doesNotMatch(staticHome, /home-sportsbook-section|home-sportsbook-grid/, "Static homepage must not retain the duplicate sportsbook section");

const homeRuntime = renderApp("home");
assertHomepageCtas(extractLegacyCtas(homeRuntime, "/"), "app.js with a simulated commercialLinksEnabled=false flag");
assert.match(homeRuntime, /home-deposit-feature[\s\S]*ninjacasino[\s\S]*VEDONLYÖNTIBONUS[\s\S]*boostcasino[\s\S]*100 ilmaiskierrosta ensitalletuksella/);
assert.match(homeRuntime, /10 Superkierrosta[\s\S]*100 % bonus jopa 200/);
assert.match(homeRuntime, /data-sportsbook-offer-id="ibet-sportsbook-50-free-bet"[\s\S]*50 € ilmaisveto/);
assert.ok(homeRuntime.includes(expectedSportsbookHref), "Runtime sportsbook card must use its distinct central affiliate URL");
assert.doesNotMatch(homeRuntime, /home-sportsbook-section|home-sportsbook-grid/, "Runtime must not render a duplicate sportsbook section");
const bonusRuntime = renderApp("bonus-landing");
assertPartnerCtas(bonusRuntime, "app.js runtime");

const tempRoot = mkdtempSync(path.join(os.tmpdir(), "ilmaiskierrokset-affiliate-render-"));
try {
  for (const relative of ["index.html", "kasinobonukset/index.html", "scripts/render-offers.mjs", "data/casinos.js"]) {
    const destination = path.join(tempRoot, relative);
    mkdirSync(path.dirname(destination), { recursive: true });
    writeFileSync(destination, read(relative));
  }
  const dataFile = path.join(tempRoot, "data/casinos.js");
  const source = readFileSync(dataFile, "utf8");
  assert.equal((source.match(/privatePreview: true,/g) || []).length, 1, "Test fixture should have one site configuration block");
  writeFileSync(dataFile, source.replace("privatePreview: true,", "privatePreview: true,\n    commercialLinksEnabled: false,"), "utf8");
  execFileSync(process.execPath, [path.join(tempRoot, "scripts/render-offers.mjs")], { cwd: tempRoot, stdio: "ignore" });
  const generatedHome = readFileSync(path.join(tempRoot, "index.html"), "utf8");
  const generatedBonus = readFileSync(path.join(tempRoot, "kasinobonukset/index.html"), "utf8");
  assertHomepageCtas(extractLegacyCtas(generatedHome, "/"), "static renderer with a simulated commercialLinksEnabled=false flag");
  assertComparisonOffers(generatedHome, "static renderer");
  assertPartnerCtas(generatedBonus, "static renderer");
} finally {
  rmSync(tempRoot, { recursive: true, force: true });
}

const staticPartners = new Map(partnerAttrs(read("kasinobonukset/index.html")).map((match) => [
  /\bdata-partner-id="([^"]+)"/.exec(match[1])?.[1], match[0].replace(/\s+/g, " ").trim()
]));
const runtimePartners = new Map(partnerAttrs(bonusRuntime).map((match) => [
  /\bdata-partner-id="([^"]+)"/.exec(match[1])?.[1], match[0].replace(/\s+/g, " ").trim()
]));
assert.deepEqual([...runtimePartners.keys()], [...staticPartners.keys()], "Static and runtime partner sets must match");
for (const [id, card] of staticPartners) assert.equal(runtimePartners.get(id), card, `${id}: static and runtime partner render differ`);

console.log("Affiliate rendering passed: all 10 central free-spin offers retain their destinations; Ninja, Boost and both iBet offers render in the aligned homepage group; five bonus-page cards exclude the sportsbook free bet; static/runtime partner renderers match.");
