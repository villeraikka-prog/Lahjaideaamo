import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative) => readFileSync(path.join(root, relative), "utf8");
const production = "https://ilmaiskierrokset.pages.dev";
const dataContext = { window: {} };
vm.runInNewContext(read("data/casinos.js"), dataContext, { filename: "data/casinos.js" });
const { casinos, offerRecords } = dataContext.window.CASINO_DATA;
const homepage = read("index.html");
const bonusPage = read("kasinobonukset/index.html");
const generator = read("scripts/render-offers.mjs");
const app = read("app.js");
const css = read("styles.css");
const resolvePath = (object, reference) => String(reference || "").split(".").reduce((value, key) => value?.[key], object);
const articles = [
  "artikkelit/bonusraha-ilmaiskierrokset-ja-kateinen/index.html",
  "artikkelit/mita-tarkoittaa-kierratysvaatimus/index.html",
  "artikkelit/miksi-100-ilmaiskierrosta-ei-ole-aina-parempi-kuin-20/index.html",
  "artikkelit/talletusbonus-miten-se-toimii-kaytannossa/index.html",
  "artikkelit/kasinobonuksen-maksimivoitto/index.html",
  "artikkelit/ilmaiskierrosten-voitot/index.html",
  "artikkelit/mita-rtp-palautusprosentti-tarkoittaa/index.html",
  "artikkelit/mita-volatiliteetti-tarkoittaa-kolikkopeleissa/index.html"
];

function cardsIn(html) {
  return [...html.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)]
    .filter((match) => /\bclass="[^"]*\boffer-comparison-card\b/.test(match[1]))
    .map((match) => ({ attributes: match[1], html: match[0], body: match[2], id: /\bdata-offer-id="([^"]+)"/.exec(match[1])?.[1] ?? "" }));
}

function metadata(html, route) {
  const title = /<title>([\s\S]*?)<\/title>/i.exec(html)?.[1]?.trim();
  const description = /<meta\s+name="description"\s+content="([^"]*)"/i.exec(html)?.[1];
  const canonical = /<link\s+rel="canonical"\s+href="([^"]+)"/i.exec(html)?.[1];
  const headings = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  assert.ok(title, `${route}: title is missing`);
  assert.ok(description, `${route}: meta description is missing`);
  assert.ok(canonical, `${route}: canonical is missing`);
  assert.equal(headings.length, 1, `${route}: expected exactly one H1`);
  assert.ok(headings[0][1].replace(/<[^>]+>/g, "").trim(), `${route}: H1 must have visible text`);
  assert.ok(!/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html), `${route}: page must remain indexable`);
  return { title, description, canonical, h1: headings[0][1].replace(/<[^>]+>/g, "").trim() };
}

const mainOffers = offerRecords.filter((offer) => offer.placement === "main" && offer.offerType === "no-deposit-free-spins");
const addOnOffers = offerRecords.filter((offer) => offer.placement === "deposit-add-on" && offer.offerType === "deposit-linked-free-spins");
const homepageCards = cardsIn(homepage);
assert.ok(mainOffers.length > 0, "Central data must contain a main no-deposit offer");
assert.ok(addOnOffers.length > 0, "Central data must contain a deposit-linked add-on");
assert.equal(homepageCards.length, mainOffers.length + addOnOffers.length, "Homepage offer cards must match central offer records");
assert.match(homepage, /<h1 id="no-deposit-offers-title">Ilmaiskierrokset ilman talletusta<\/h1>/);
assert.match(homepage, /<section class="comparison-section section-space offer-section" id="ilmaiskierrokset" aria-label="Tarjoukset">/);
assert.match(homepage, /<h2 id="home-partner-offers-title">Muut tarjoukset<\/h2>/);
assert.doesNotMatch(homepage, /<section class="hero"|hero-slot-machine|hero-offer-summary|hero-actions/);
assert.doesNotMatch(homepage, /\b(?:viisi|5) tarjousta|\b20 ilmaiskierroksen tarjousta|\b20 ilmaiskierrosta ilman talletusta<\/h[12]>/i);
assert.doesNotMatch(homepage, /"@type"\s*:\s*"ItemList"/);
assert.match(homepage, /data-offer-group="no-deposit-free-spins"/);
assert.match(homepage, /data-offer-group="deposit-linked-free-spins"/);
assert.match(homepage, /<div class="home-offer-groups">[\s\S]*?<section class="home-offer-group home-no-deposit-group"[\s\S]*?<section class="home-offer-group home-partner-offer-group"/);
assert.match(homepage, /Pääetu/);
assert.match(homepage, /Erillinen lisäetu/);
assert.match(homepage, /EI TALLETUSTA/);
assert.doesNotMatch(homepage, /data-compare-offer|data-compare-selected|offer-comparison-controls|homepage-comparison\.js/);
assert.doesNotMatch(homepage, /home-secondary-offers-section/);
assert.doesNotMatch(homepage, /Vertaile tarjouksia|Vertaa viittä tarjousta|Viisi tarjousta samalla pääedulla/);
assert.match(homepage, /href="\/tyokalut\/ilmaiskierroslaskuri\/"[^>]*>Laske kierrosten nimellisarvo ja kierrätysvaatimus/);
assert.match(homepage, /href="\/kasinobonukset\/"[^>]*>Katso talletusbonukset ja kumppanitarjoukset/);
assert.match(homepage, /Miten vertailemme ilmaiskierroksia/);
assert.match(homepage, /Sivustolla on kumppanuuslinkkejä/);
assert.doesNotMatch(homepage, /<input[^>]+type="checkbox"[^>]*data-compare-offer/);
assert.match(generator, /function renderHomepageComparisonOffer\(/);
assert.match(generator, /offer\.affiliateDestinationPath/);
assert.match(generator, /function homepageDepositPartners\(\)/);
assert.match(generator, /offer\.placement === "partner-card"[\s\S]*offer\.offerType === "sportsbook-deposit-bonus"[\s\S]*offer\.offerType === "deposit-required-free-spins"[\s\S]*offer\.presentationType === "ibet-casino-two-stage"/);
assert.match(app, /function homepageDepositPartners\(\)/);

for (const offer of [...mainOffers, ...addOnOffers]) {
  const casino = casinos.find((record) => record.id === offer.casinoId);
  const card = homepageCards.find((item) => item.id === offer.id);
  assert.ok(card, `${offer.id}: comparison card is missing`);
  assert.equal(card.attributes.includes(`data-offer-group="${offer.depositRequiredForMainOffer === false ? "no-deposit-free-spins" : "deposit-linked-free-spins"}"`), true, `${offer.id}: card is in the wrong comparison group`);
  assert.match(card.html, /<h3>[^<]+<\/h3>/, `${offer.id}: casino name is missing`);
  const cta = /<a\b([^>]*\bclass="[^"]*\boffer-comparison-cta[^"]*"[^>]*)>([\s\S]*?)<\/a>/.exec(card.body);
  assert.ok(cta, `${offer.id}: visible offer CTA is missing`);
  assert.equal(/\bhref="([^"]+)"/.exec(cta[1])?.[1], resolvePath(casino, offer.affiliateDestinationPath), `${offer.id}: CTA must use central affiliate destination mapping`);
  assert.equal(/\brel="([^"]+)"/.exec(cta[1])?.[1], "nofollow sponsored noopener noreferrer", `${offer.id}: CTA rel changed`);
  assert.equal(/\btarget="([^"]+)"/.exec(cta[1])?.[1], "_blank", `${offer.id}: CTA target changed`);
  if (offer.depositRequiredForMainOffer === false) {
    assert.match(card.html, /EI TALLETUSTA/);
    assert.match(card.html, /Pääetu/);
  } else {
    assert.match(card.html, /Erillinen lisäetu/);
    assert.match(card.html, /talletus/);
  }
}

const featuredPartnerRecords = offerRecords.filter((offer) => offer.placement === "partner-card"
  && (offer.offerType === "sportsbook-deposit-bonus"
    || offer.offerType === "deposit-required-free-spins"
    || offer.presentationType === "ibet-casino-two-stage"));
const partnerGroup = homepage.slice(homepage.indexOf('<section class="home-offer-group home-partner-offer-group"'), homepage.indexOf("<!-- HOME-PARTNERS:deposit-primary:END -->"));
for (const offer of featuredPartnerRecords) assert.ok(partnerGroup.includes(`data-partner-id="${offer.casinoId}"`), `${offer.id}: featured partner card must be selected from central offer data`);
assert.match(partnerGroup, /data-sportsbook-offer-id="ibet-sportsbook-50-free-bet"/);
assert.match(homepage, /href="https:\/\/record\.ibetaffiliates\.com\/_2lE-aFOTHrMYfmGufRNH9WNd7ZgqdRLk\/1\/"/);
assert.match(homepage, /href="https:\/\/record\.ibetaffiliates\.com\/_2lE-aFOTHrN8F8NfJ-N_DWNd7ZgqdRLk\/1\/"/);
assert.match(homepage, /data-casino-id="spinfever"/);
const primaryGroups = homepage.slice(homepage.indexOf('<div class="home-offer-groups">'), homepage.indexOf('<details class="offer-addons-disclosure"'));
assert.ok(primaryGroups.includes('data-partner-id="ninjacasino"') && primaryGroups.includes('data-sportsbook-offer-id="ibet-sportsbook-50-free-bet"'), "Partner offers must be inside the first aligned offer group");

const bonusMeta = metadata(bonusPage, "/kasinobonukset/");
assert.equal(bonusMeta.canonical, `${production}/kasinobonukset/`);
assert.match(bonusPage, /<title>[^<]*kasinobonukset[^<]*<\/title>/i);
assert.match(bonusPage, /<h1[^>]*>Kasinobonukset ja talletusedut<\/h1>/i);
for (const casinoId of ["ninjacasino", "boostcasino", "ibet", "bitkingz", "luckywins"]) assert.ok(bonusPage.includes(`data-partner-id="${casinoId}"`), `${casinoId}: bonus page partner card missing`);
assert.doesNotMatch(bonusPage, /Coolbet|OlyBet/);

const allPages = [
  ["/", "index.html"],
  ["/kasinobonukset/", "kasinobonukset/index.html"],
  ["/artikkelit/", "artikkelit/index.html"],
  ...articles.map((file) => [`/${file.replace(/\/index\.html$/, "/").replace(/^artikkelit\//, "artikkelit/")}`, file]),
  ["/demopelit/", "demopelit/index.html"],
  ...["book-of-dead", "gonzos-quest", "sweet-bonanza", "gates-of-olympus-2500", "big-bamboo-2", "money-train-5"].map((slug) => [`/demopelit/${slug}/`, `demopelit/${slug}/index.html`]),
  ["/tyokalut/ilmaiskierroslaskuri/", "tyokalut/ilmaiskierroslaskuri/index.html"]
];
const titles = new Set();
const descriptions = new Set();
for (const [route, file] of allPages) {
  const meta = metadata(read(file), route);
  assert.equal(meta.canonical, `${production}${route}`, `${route}: canonical must match its public route`);
  assert.ok(!titles.has(meta.title), `${route}: title must be unique`);
  assert.ok(!descriptions.has(meta.description), `${route}: description must be unique`);
  titles.add(meta.title);
  descriptions.add(meta.description);
}

for (const article of [
  "artikkelit/mita-tarkoittaa-kierratysvaatimus/index.html",
  "artikkelit/miksi-100-ilmaiskierrosta-ei-ole-aina-parempi-kuin-20/index.html",
  "artikkelit/ilmaiskierrosten-voitot/index.html"
]) {
  const content = read(article);
  assert.ok(content.includes("/tyokalut/ilmaiskierroslaskuri/"), `${article}: relevant article should contextually link the calculator`);
}
const calculator = read("tyokalut/ilmaiskierroslaskuri/index.html");
assert.match(calculator, /<form[^>]*data-free-spins-calculator/);
assert.match(calculator, /kierrosten määrä × yhden kierroksen ilmoitettu arvo/);
assert.match(calculator, /ehdoissa määritelty laskentapohja × kierrätyskerroin/);
assert.match(calculator, /ei ole ennuste voitoista/);
assert.match(calculator, /kuvitteellisia/);
assert.match(calculator, /<script src="\/tyokalut\/ilmaiskierroslaskuri\/calculator\.js" defer><\/script>/);
assert.match(css, /\.offer-comparison-grid/);
assert.match(css, /\.home-offer-groups\s*\{[^}]*grid-template-columns:minmax\(0,1\.58fr\) minmax\(0,1fr\)/);
assert.match(css, /\.home-no-deposit-grid\s*\{[^}]*grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
assert.match(css, /\.home-primary-partner-grid\s*\{[^}]*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
assert.match(css, /@media\s*\(max-width:\s*760px\)/);
assert.match(css, /@media\s*\(max-width:\s*560px\)/);
assert.doesNotMatch(homepage, /data-offer-headline="[^"]*odotettu voitto/i);

console.log("Content presentation passed: campaign-agnostic homepage headings, data-driven offer groups, central CTA mapping, distinct page metadata/canonicals, article-tool links, and calculator caveats.");
