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

assert.ok(mainOffers.length > 0, "Homepage must use central no-deposit offers");
assert.ok(addOnOffers.length > 0, "Homepage must retain central deposit-linked add-ons");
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
assert.match(html, /<h1 id="no-deposit-offers-title">Ilmaiskierrokset ilman talletusta<\/h1>/);
assert.match(html, /<h2 id="home-partner-offers-title">Muut tarjoukset<\/h2>/);
assert.doesNotMatch(html, /<section class="hero"|hero-slot-machine|hero-offer-summary|hero-actions/);
assert.doesNotMatch(html, /Vertaile tarjouksia|Vertaa viittä tarjousta|Viisi tarjousta samalla pääedulla|\b5 tarjousta\b/);
assert.doesNotMatch(html, /data-offer-comparison-controls|data-offer-search|data-offer-kind-filter|data-offer-sort|data-compare-selected|data-compare-offer|homepage-comparison\.js|offer-comparison-no-results|offer-compare-results/);
assert.doesNotMatch(html, /<input[^>]+type="checkbox"[^>]*data-compare-offer/);
assert.doesNotMatch(html, /home-secondary-offers-section/);
assert.match(html, /<div class="home-offer-groups">[\s\S]*?<section class="home-offer-group home-no-deposit-group"[\s\S]*?<section class="home-offer-group home-partner-offer-group"/);
const noDepositGroup = html.slice(html.indexOf("<!-- OFFER-COMPARISON:no-deposit:START -->"), html.indexOf("<!-- OFFER-COMPARISON:no-deposit:END -->"));
assert.deepEqual([...noDepositGroup.matchAll(/data-offer-id="([^"]+)"/g)].map((match) => match[1]), [...mainOffers].map((offer) => offer.id), "No-deposit cards must follow central offer data");
const featuredRecords = offerRecords.filter((offer) => offer.placement === "partner-card"
  && (offer.offerType === "sportsbook-deposit-bonus"
    || offer.offerType === "deposit-required-free-spins"
    || offer.presentationType === "ibet-casino-two-stage"));
const featuredPartnerIds = [...new Set(featuredRecords.map((offer) => offer.casinoId))]
  .sort((a, b) => (casinos.find((casino) => casino.id === a)?.depositOfferPriority ?? Number.MAX_SAFE_INTEGER)
    - (casinos.find((casino) => casino.id === b)?.depositOfferPriority ?? Number.MAX_SAFE_INTEGER));
const partnerGroup = html.slice(html.indexOf("<!-- HOME-PARTNERS:deposit-primary:START -->"), html.indexOf("<!-- HOME-PARTNERS:deposit-primary:END -->"));
assert.deepEqual([...partnerGroup.matchAll(/data-partner-id="([^"]+)"/g)].map((match) => match[1]), featuredPartnerIds, "Partner offers must be selected by central offer type, not hard-coded casino names");
const sportsbookRecords = offerRecords.filter((offer) => offer.placement === "homepage-sportsbook");
assert.deepEqual([...partnerGroup.matchAll(/data-sportsbook-offer-id="([^"]+)"/g)].map((match) => match[1]), [...sportsbookRecords].map((offer) => offer.id), "Each homepage sportsbook offer record must render in the partner group");
assert.ok(html.indexOf("<!-- HOME-PARTNERS:deposit-primary:START -->") < html.indexOf("<!-- OFFER-COMPARISON:deposit-add-on:START -->"), "Both offer groups must precede secondary add-ons");
assert.match(html, /href="\/kasinobonukset\/"[^>]*>Katso talletusbonukset ja kumppanitarjoukset/);
assert.match(generator, /function renderHomepageComparisonOffer\(/);
assert.match(generator, /offer\.affiliateDestinationPath/);
assert.match(generator, /function homepageDepositPartners\(\)/);
assert.match(app, /function renderHomeDepositFeatures\(/);

console.log("Homepage offer layout validation passed: offer groups are data-driven, campaign-agnostic headings are used, no hero remains, and redundant comparison UI is absent.");
