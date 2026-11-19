import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative) => readFileSync(path.join(root, relative), "utf8");
const context = { window: {} };
vm.runInNewContext(read("data/casinos.js"), context);
const { casinos, offerRecords } = context.window.CASINO_DATA;
const homepage = read("index.html");
const bonus = read("kasinobonukset/index.html");
const generator = read("scripts/render-offers.mjs");
const app = read("app.js");
const retired = /Pottila|Spinokkio|Pelikioski|Pelikaani|BigWin/i;
const decode = (value) => value.replace(/&amp;/g, "&");

function markedGroup(html, name) {
  const start = html.indexOf(`<!-- HOME-PARTNERS:${name}:START -->`);
  const end = html.indexOf(`<!-- HOME-PARTNERS:${name}:END -->`);
  assert.ok(start >= 0 && end > start, `${name}: homepage render markers are missing`);
  return html.slice(start, end);
}

function partnerIds(block) {
  return [...block.matchAll(/<article\b[^>]*\bdata-partner-id="([^"]+)"/g)].map((match) => match[1]);
}

function expectedFeatured(kind) {
  const grouped = new Map();
  for (const offer of offerRecords.filter((item) => item.placement === "partner-card"
    && item.offerType.startsWith("sportsbook-") === (kind === "sportsbook")
    && item.homepageFeature)) {
    if (!grouped.has(offer.casinoId)) grouped.set(offer.casinoId, offer);
  }
  return [...grouped.entries()].sort(([, a], [, b]) => (a.partnerDisplayOrder ?? casinos.find((c) => c.id === a.casinoId)?.depositOfferPriority ?? 999)
    - (b.partnerDisplayOrder ?? casinos.find((c) => c.id === b.casinoId)?.depositOfferPriority ?? 999)).map(([id]) => id);
}

const casinoGroup = markedGroup(homepage, "casino-offers");
const sportsbookGroup = markedGroup(homepage, "sportsbook-offers");
assert.deepEqual(partnerIds(casinoGroup), expectedFeatured("casino"));
assert.deepEqual(partnerIds(sportsbookGroup), expectedFeatured("sportsbook"));
assert.deepEqual(partnerIds(casinoGroup), ["casinofriday", "shotz", "pelipeto", "boostcasino", "ibet", "bitkingz", "luckywins", "douppi", "pribet", "zodiacbet"]);
assert.deepEqual(partnerIds(sportsbookGroup), ["ninjacasino", "ibet", "pribet", "zodiacbet"]);
assert.match(homepage, /id="casino-offers"[\s\S]*?<h1[^>]*>Kasinotarjoukset<\/h1>[\s\S]*?id="sportsbook-offers"[\s\S]*?<h2[^>]*>Vedonlyöntibonukset<\/h2>/);
assert.ok(homepage.indexOf('id="casino-offers"') < homepage.indexOf('id="sportsbook-offers"'), "Both offer groups should start in the same primary section");
assert.match(homepage, /class="home-offer-groups"/);
assert.match(homepage, /<a[^>]+href="\/kasinobonukset\/"/);
assert.doesNotMatch(homepage, /offer-addons-disclosure|offer-comparison-card|OFFER-COMPARISON:deposit-add-on/);
assert.doesNotMatch(homepage, retired);
assert.doesNotMatch(bonus, retired);
assert.doesNotMatch(generator, /function renderHomepageComparisonOffer\(/);
assert.match(generator, /function partnerOfferGroups\(kind\)/);
assert.match(generator, /function renderHomeFeatureGrid\(kind, prefix\)/);
assert.match(app, /function partnerOfferGroups\(kind\)/);
assert.match(app, /function renderHomeFeatureGrid\(kind\)/);
assert.match(app, /affiliateDestinationPath/);

for (const [kind, block] of [["casino", casinoGroup], ["sportsbook", sportsbookGroup]]) {
  for (const id of expectedFeatured(kind)) {
    const partner = casinos.find((item) => item.id === id);
    const offer = offerRecords.find((item) => item.casinoId === id && item.placement === "partner-card"
      && item.offerType.startsWith("sportsbook-") === (kind === "sportsbook") && item.homepageFeature);
    const destination = offer.affiliateDestinationPath.split(".").reduce((value, token) => value?.[token], partner);
    const card = [...block.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)].find((item) => item[1].includes(`data-partner-id="${id}"`));
    assert.ok(card, `${id}: featured homepage card is missing`);
    const href = decode(/\bhref="([^"]+)"/.exec(card[2])?.[1] ?? "");
    const action = [...card[2].matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)]
      .find((match) => /home-deposit-feature-ref/.test(match[1]));
    assert.ok(action, `${id}: affiliate action is missing`);
    assert.equal(decode(/\bhref="([^"]+)"/.exec(action[1])?.[1] ?? ""), destination, `${id}: homepage affiliate URL must exactly match centralized data`);
    assert.match(card[2], /rel="nofollow sponsored noopener noreferrer"/);
    assert.match(card[2], /Hyödynnä tarjous/);
  }
}

assert.equal((bonus.match(/class="partner-card partner-offer-card/g) || []).length, 14, "Bonus page must separate all casino and sportsbook offer groups into cards");
assert.match(read("styles.css"), /\.home-page \.home-offer-groups\s*\{[^}]*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
assert.match(homepage, /data-home-partners="casino-offers"/);
assert.match(homepage, /data-home-partners="sportsbook-offers"/);
assert.match(read("styles.css"), /@media\s*\(max-width:\s*980px\)[\s\S]*?\.home-offer-groups/);

console.log("Homepage offer validation passed: the new casino and sportsbook groups follow central data, all new legacy offer cards are absent, and the old comparison block is removed.");
