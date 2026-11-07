import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const dataContext = { window: {} };
vm.runInNewContext(read("data/casinos.js"), dataContext, { filename: "data/casinos.js" });
const { casinos, offerRecords } = dataContext.window.CASINO_DATA;
const html = read("index.html");
const generator = read("scripts/render-offers.mjs");
const app = read("app.js");
const mainOffers = offerRecords.filter((offer) => offer.placement === "main" && offer.offerType === "no-deposit-free-spins");
const addOnOffers = offerRecords.filter((offer) => offer.placement === "deposit-add-on" && offer.offerType === "deposit-linked-free-spins");
const resolvePath = (object, reference) => String(reference || "").split(".").reduce((value, key) => value?.[key], object);
const cards = [...html.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)]
  .filter((match) => /\bclass="[^"]*\boffer-comparison-card\b/.test(match[1]));

assert.equal(mainOffers.length, 5, "Homepage must use the five central no-deposit offers");
assert.equal(addOnOffers.length, 5, "Homepage must retain the five central deposit-linked add-ons");
assert.equal(new Set(offerRecords.map((offer) => offer.id)).size, offerRecords.length, "Offer record IDs must remain unique");
for (const offer of [...mainOffers, ...addOnOffers]) {
  const casino = casinos.find((item) => item.id === offer.casinoId);
  assert.ok(casino, `Missing casino for ${offer.id}`);
  assert.ok(generator.includes("renderHomepageComparisonOffer"), "Offer cards must be rendered by the central offer generator");
  assert.ok(generator.includes("affiliateDestinationPath"), "Offer data keeps its central affiliate destination mapping");
  const card = cards.find((match) => /\bdata-offer-id="([^"]+)"/.exec(match[1])?.[1] === offer.id);
  assert.ok(card, `Missing static offer card for ${offer.id}`);
  const cta = /<a\b([^>]*\bclass="[^"]*\boffer-comparison-cta[^"]*"[^>]*)>([\s\S]*?)<\/a>/.exec(card[2]);
  assert.ok(cta, `Missing offer CTA for ${offer.id}`);
  assert.equal(/\bhref="([^"]+)"/.exec(cta[1])?.[1], resolvePath(casino, offer.affiliateDestinationPath), `${offer.id}: card CTA must use its configured destination`);
  assert.equal(/\brel="([^"]+)"/.exec(cta[1])?.[1], "nofollow sponsored noopener noreferrer");
  assert.equal(/\btarget="([^"]+)"/.exec(cta[1])?.[1], "_blank");
}
assert.equal(cards.length, mainOffers.length + addOnOffers.length, "Only central main and add-on records should populate the offer cards");
assert.match(html, /data-offer-grid[^>]*data-offer-group="no-deposit-free-spins"/);
assert.match(html, /data-offer-grid[^>]*data-offer-group="deposit-linked-free-spins"/);
assert.match(html, /<h2 id="offer-comparison-title">20 ilmaiskierrosta ilman talletusta<\/h2>/);
assert.match(html, /<h2 id="home-partner-offers-title">Kasino- ja vedonlyöntitarjoukset<\/h2>/);
assert.match(html, /Kolme kumppania · neljä tarjousta/);
assert.doesNotMatch(html, /data-offer-comparison-controls|data-offer-search|data-offer-kind-filter|data-offer-sort|data-compare-selected|data-compare-offer|homepage-comparison\.js|offer-comparison-no-results|offer-compare-results/);
assert.doesNotMatch(html, /<input[^>]+type="checkbox"[^>]*data-compare-offer/);
assert.doesNotMatch(html, /home-secondary-offers-section/);
assert.match(html, /<div class="home-offer-groups">[\s\S]*?<section class="home-offer-group home-no-deposit-group"[\s\S]*?<section class="home-offer-group home-partner-offer-group"/);
assert.ok(html.indexOf('id="offer-spinokkio-no-deposit-spins"') < html.indexOf('id="offer-pottila-no-deposit-spins"'), "Primary no-deposit offers retain their data order");
assert.ok(html.indexOf('data-partner-id="ninjacasino"') < html.indexOf('data-partner-id="boostcasino"'), "Ninja and Boost appear first in the partner group");
assert.ok(html.indexOf('data-sportsbook-offer-id="ibet-sportsbook-50-free-bet"') < html.indexOf('<details class="offer-addons-disclosure"'), "iBet free bet appears in the initial offer group before secondary add-ons");
assert.match(html, /href="\/kasinobonukset\/"[^>]*>Katso talletusbonukset ja kumppanitarjoukset/);
assert.match(generator, /function renderHomepageComparisonOffer\(/);
assert.match(generator, /offer\.affiliateDestinationPath/);
assert.match(app, /function renderHomeDepositFeatures\(/);

console.log("Homepage offer layout validation passed: 5 main offers and 5 add-ons use central records; Ninja, Boost and both iBet offers share the aligned first-view group; redundant compare controls are absent.");
