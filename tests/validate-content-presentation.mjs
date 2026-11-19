import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative) => readFileSync(path.join(root, relative), "utf8");
const origin = "https://ilmaiskierrokset.pages.dev";
const context = { window: {} };
vm.runInNewContext(read("data/casinos.js"), context);
const { offerRecords, casinos } = context.window.CASINO_DATA;
const homepage = read("index.html");
const bonus = read("kasinobonukset/index.html");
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

function pageMetadata(html, route) {
  const title = /<title>([\s\S]*?)<\/title>/i.exec(html)?.[1]?.trim();
  const description = /<meta\s+name="description"\s+content="([^"]*)"/i.exec(html)?.[1];
  const canonical = /<link\s+rel="canonical"\s+href="([^"]+)"/i.exec(html)?.[1];
  const h1 = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  assert.ok(title && description && canonical, `${route}: SEO metadata is incomplete`);
  assert.equal(canonical, `${origin}${route}`, `${route}: canonical mismatch`);
  assert.equal(h1.length, 1, `${route}: expected exactly one H1`);
  assert.ok(h1[0][1].replace(/<[^>]+>/g, "").trim(), `${route}: H1 must have visible text`);
  assert.doesNotMatch(html, /<meta\s+name="robots"\s+content="[^"]*noindex/i, `${route}: public page must remain indexable`);
  return { title, description };
}

assert.equal(new Set(offerRecords.map((offer) => offer.id)).size, offerRecords.length);
assert.match(homepage, /<section class="home-offer-group home-casino-offer-group" id="casino-offers"/);
assert.match(homepage, /<section class="home-offer-group home-partner-offer-group" id="sportsbook-offers"/);
assert.match(homepage, /<h1 id="casino-offers-title">Kasinotarjoukset<\/h1>/);
assert.match(homepage, /<h2 id="sportsbook-offers-title">Vedonlyöntibonukset<\/h2>/);
assert.match(homepage, /data-partner-id="douppi"[\s\S]*?120 ilmaiskierrosta/);
assert.match(homepage, /data-partner-id="pribet"[\s\S]*?WELCOME200/);
assert.match(homepage, /data-partner-id="zodiacbet"[\s\S]*?ZBWEL125/);
assert.match(homepage, /data-partner-id="ninjacasino"[\s\S]*?VEDONLYÖNTIBONUS/);
assert.match(homepage, /href="\/kasinobonukset\/"/);
assert.doesNotMatch(homepage, /offer-addons-disclosure|offer-comparison-card|Vertaile tarjouksia|Vertaa viittä tarjousta/);
assert.doesNotMatch(bonus, /Pottila|Spinokkio|Pelikioski|Pelikaani|BigWin|OlyBet|Coolbet/);
assert.match(bonus, /<h1>Kasinobonukset ja vedonlyöntibonukset<\/h1>/);
assert.match(bonus, /data-partner-id="douppi"[\s\S]*?cashback/);
assert.match(bonus, /data-partner-id="pribet"[\s\S]*?PRIBET100/);
assert.match(bonus, /data-partner-id="zodiacbet"[\s\S]*?ZB200S/);
assert.match(bonus, /<h2 id="bonus-quick-compare-title">Vertaa bonuksia nopeasti<\/h2>/);
const quickCompareCards = [...bonus.matchAll(/<article class="(bonus-quick-card bonus-quick-row)" data-partner-id="([^"]+)" data-offer-id="([^"]+)">([\s\S]*?)<\/article>/g)];
const expectedQuickCompareKeys = new Set(offerRecords
  .filter((offer) => offer.placement === "partner-card")
  .map((offer) => `${offer.casinoId}:${offer.offerType.startsWith("sportsbook-") ? "sportsbook" : "casino"}`));
assert.equal(quickCompareCards.length, expectedQuickCompareKeys.size, "Quick comparison includes each central casino and sportsbook offer group once");
const bonusIds = new Set([...bonus.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
for (const [, cardClass, partnerId, offerId, cardHtml] of quickCompareCards) {
  assert.equal(cardClass, "bonus-quick-card bonus-quick-row", `${partnerId}: quick comparison uses the compact row layout`);
  assert.match(cardHtml, /class="bonus-quick-offer-summary"><p class="bonus-quick-benefit">[\s\S]*?<\/p><p class="bonus-quick-profile">[\s\S]*?<\/p><\/div>/,
    `${partnerId}: keep the offer summary and customer note grouped together`);
  const partner = casinos.find((item) => item.id === partnerId);
  const kind = cardHtml.includes(">VEDONLYÖNTI</span>") ? "sportsbook" : "casino";
  assert.ok(expectedQuickCompareKeys.has(`${partnerId}:${kind}`), `${partnerId}: quick comparison uses the expected offer category`);
  assert.ok(offerRecords.some((offer) => offer.id === offerId && offer.casinoId === partnerId), `${partnerId}: quick comparison points to a central offer record`);
  if (partner?.logo) {
    assert.ok(cardHtml.includes(`src="../${partner.logo}"`), `${partnerId}: quick comparison uses its configured logo asset`);
    assert.ok(cardHtml.includes('class="bonus-quick-card-logo"><img') && cardHtml.includes('alt=""'), `${partnerId}: logo stays decorative beside the visible partner name`);
    assert.ok(cardHtml.includes(`width="${partner.logoWidth}" height="${partner.logoHeight}" loading="lazy"`), `${partnerId}: logo dimensions and deferred loading are present`);
  } else {
    assert.doesNotMatch(cardHtml, /class="bonus-quick-card-logo"/, `${partnerId}: do not fabricate a logo when no asset is configured`);
  }
  const targetId = /href="#([^"]+)"/.exec(cardHtml)?.[1];
  assert.ok(targetId && bonusIds.has(targetId), `${partnerId}: quick comparison link resolves to its full offer card`);
}

const pages = [
  ["/", "index.html"],
  ["/kasinobonukset/", "kasinobonukset/index.html"],
  ["/ilmaiskierrokset/", "ilmaiskierrokset/index.html"],
  ["/artikkelit/", "artikkelit/index.html"],
  ...articles.map((file) => [`/${file.replace(/\/index\.html$/, "")}/`, file]),
  ["/demopelit/", "demopelit/index.html"],
  ...["book-of-dead", "gonzos-quest", "sweet-bonanza", "gates-of-olympus-2500", "big-bamboo-2", "money-train-5"].map((id) => [`/demopelit/${id}/`, `demopelit/${id}/index.html`]),
  ["/tyokalut/ilmaiskierroslaskuri/", "tyokalut/ilmaiskierroslaskuri/index.html"]
];
const titles = new Set();
const descriptions = new Set();
for (const [route, file] of pages) {
  const meta = pageMetadata(read(file), route);
  assert.ok(!titles.has(meta.title), `${route}: title must be unique`);
  assert.ok(!descriptions.has(meta.description), `${route}: description must be unique`);
  titles.add(meta.title);
  descriptions.add(meta.description);
}

for (const article of [articles[1], articles[2], articles[5]]) assert.ok(read(article).includes("/tyokalut/ilmaiskierroslaskuri/"), `${article}: relevant calculator link missing`);
const calculator = read("tyokalut/ilmaiskierroslaskuri/index.html");
const freeSpinsHub = read("ilmaiskierrokset/index.html");
assert.doesNotMatch(freeSpinsHub, /free-spins-status|Sivuston ylläpitäjä|ylläpitäjän henkilökohtaisesti tarkist/i,
  "The free-spins page does not show the removed administrator verification banner or claims");
assert.equal((freeSpinsHub.match(/<article class="casino-card" data-casino-id="(?:spinokkio|pottila|bigwin|pelikaani|pelikioski)"/g) || []).length, 5,
  "The five historical no-deposit offers are listed on the free-spins hub");
assert.match(freeSpinsHub, /<title>Ilmaiskierrokset ilman talletusta – tarjoukset ja ehdot \| Kasinotarjoukset<\/title>/);
assert.match(freeSpinsHub, /name="description" content="Tutustu viiteen 20 ilmaiskierroksen tarjoukseen ilman talletusta/);
assert.match(freeSpinsHub, /<h1 id="free-spins-title">Ilmaiskierrokset ilman talletusta<\/h1>/);
assert.match(freeSpinsHub, /<section class="free-spins-intro"[\s\S]*?<\/section>\s*<section class="free-spins-offers" id="ilman-talletusta"/,
  "The offer cards follow immediately after the compact introduction");
assert.match(freeSpinsHub, /class="free-spins-lead">Kaikissa viidessä tarjouksessa on 20 kierrosta/);
assert.match(freeSpinsHub, /class="affiliate-disclosure">Sivu sisältää kumppanuuslinkkejä/);
assert.equal((freeSpinsHub.match(/class="free-spins-deposit-note"/g) || []).length,
  new Set(offerRecords.filter((offer) => offer.placement === "partner-card" && offer.isFreeSpins && offer.depositRequiredForMainOffer === true).map((offer) => offer.casinoId)).size,
  "Each relevant casino group needs a visible deposit disclosure");
assert.doesNotMatch(freeSpinsHub, /data-offer-id="[^"]*sportsbook/);
const spinFaq = /id="ilmaiskierrokset-ukk"([\s\S]*?)<\/section>/.exec(freeSpinsHub)?.[1] || "";
assert.equal((spinFaq.match(/<details>/g) || []).length, 6, "The hub provides six concise FAQ answers");
assert.match(spinFaq, /Voiko talletusbonus olla ilman kierrätystä\?/);
assert.match(spinFaq, /Mitä käteiskierrokset tarkoittavat\?/);
assert.match(spinFaq, /href="\/kasinobonukset\/">Katso talletusbonusten vertailu/);
for (const target of ["/tyokalut/ilmaiskierroslaskuri/", "/artikkelit/ilmaiskierrosten-voitot/", "/demopelit/"]) {
  assert.ok(freeSpinsHub.includes(`href="${target}"`), `Free-spins hub is missing ${target}`);
}
assert.match(read(articles[2]), /href="\/ilmaiskierrokset\/">nykyisiin ilmaiskierrostarjouksiin ja niiden talletusvaatimuksiin/);
assert.match(calculator, /href="\/ilmaiskierrokset\/">Tutustu ilmaiskierrostarjouksiin ja niiden ehtoihin/);
assert.doesNotMatch(`${read(articles[2])}\n${calculator}`, /nykyisiin ilmaiskierroksiin ilman talletusta|Vertaa viittä ilmaiskierrostarjousta ilman talletusta/);
assert.match(calculator, /<form[^>]*data-free-spins-calculator/);
assert.match(calculator, /ei ole ennuste voitoista/);
const css = read("styles.css");
const app = read("app.js");
assert.match(freeSpinsHub, /<dt>Talletus<\/dt><dd>20 € alkaen<\/dd>/, "Tiered offers show a concise starting-deposit summary");
assert.match(css, /\.home-offer-groups\s*\{[^}]*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
assert.match(css, /\.home-primary-partner-grid\s*\{[^}]*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
assert.match(css, /grid-template-rows:82px 52px 44px/);
assert.match(css, /\.offer-explorer-quick-filters button:focus-visible/);
assert.match(app, /data-quick-filter="no-deposit"/);
assert.match(app, /data-quick-filter="sportsbook"/);
assert.match(app, /data-max-wager/);
assert.match(app, /max-wager/);
assert.match(app, /maxWager && maxWager\.value !== "all" \? Number\(maxWager\.value\) : null/);
assert.match(app, /aria-pressed/);
assert.match(css, /@media\s*\(max-width:\s*980px\)/);
assert.match(css, /@media\s*\(max-width:\s*560px\)/);

console.log("Content presentation validation passed: homepage/bonus intent, partner logo assets, campaign separation, unique metadata/canonicals, and existing article/calculator content.");
