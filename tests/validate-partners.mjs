import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative) => readFileSync(path.join(root, relative), "utf8");
const context = { window: {} };
vm.runInNewContext(read("data/casinos.js"), context);
const data = context.window.CASINO_DATA;
const destinations = {
  ninjacasino: ["referralUrl", "https://record.ncepartners.com/_cqXVmqhwaATE2r385jyHGGNd7ZgqdRLk/1"],
  boostcasino: ["referralUrl", "https://record.ncepartners.com/_cqXVmqhwaASxlgijwzRoUWNd7ZgqdRLk/1"],
  ibet: ["referralUrl", "https://record.ibetaffiliates.com/_2lE-aFOTHrMYfmGufRNH9WNd7ZgqdRLk/1/"],
  bitkingz: ["referralUrl", "https://www.bitkingzmedia.com/amsnnfgzk"],
  luckywins: ["referralUrl", "https://playluckywins.com/jba908bb9"],
  douppi: ["referralUrl", "https://go.fruitypartners.com/visit/?bta=35540&brand=douppi"],
  pribet: ["referralUrl", "https://on.pribet100.com/promoRedirect?key=ej0xNDk2Njk4MiZsPTAmcD01NTc4NQ%3D%3D"],
  zodiacbet: ["referralUrl", "https://on.zodiacbet100.com/promoRedirect?key=ej0xNDg1MjU3NyZsPTE0ODUyNTc1JnA9NTU3ODU%3D"],
  casinofriday: ["referralUrl", "https://go.funnz.partners/visit/?bta=38600&brand=casinofriday"],
  shotz: ["referralUrl", "https://go.funnz.partners/visit/?bta=38600&brand=shotz"],
  pelipeto: ["referralUrl", "https://go.funnz.partners/visit/?bta=38600&brand=pelipeto"]
};
const sportsDestinations = {
  ibet: "https://record.ibetaffiliates.com/_2lE-aFOTHrN8F8NfJ-N_DWNd7ZgqdRLk/1/",
  pribet: "https://on.pribet100.com/promoRedirect?key=ej0xNTEwMzQxOSZsPTE1MTAxMjE3JnA9NTU3ODU%3D",
  zodiacbet: "https://on.zodiacbet100.com/promoRedirect?key=ej0xNDg1MzUzOCZsPTE0ODUyNDk0JnA9NTU3ODU%3D"
};
const restoredNoDepositIds = ["pottila", "spinokkio", "pelikioski", "pelikaani", "bigwin"];
const newPartnerAssets = {
  casinofriday: ["assets/logos/partners/casino-friday.avif", 500, 313, -3],
  shotz: ["assets/logos/partners/shotz.avif", 300, 241, -2],
  pelipeto: ["assets/logos/partners/pelipeto.jpg", 783, 391, -1]
};
assert.equal(data.offerModelVersion, "1.4");
assert.equal(data.casinos.length, 20, "Five free-spins-only profiles accompany the existing operators and partners");
assert.equal(data.offerRecords.length, 24, "Offer model should contain 24 records including five legacy no-deposit offers");
for (const id of restoredNoDepositIds) {
  const profile = data.casinos.find((casino) => casino.id === id);
  const offer = data.offerRecords.find((entry) => entry.casinoId === id);
  assert.ok(profile && offer, `${id}: restored no-deposit profile and offer are required`);
  assert.deepEqual(JSON.parse(JSON.stringify(profile.pageTypes)), ["free-spins"], `${id}: profile must render only on the free-spins page`);
  assert.equal(profile.partnerGroup, undefined, `${id}: do not add the legacy offer to partner listings`);
  assert.equal(offer.offerType, "no-deposit-free-spins");
  assert.equal(offer.freeSpins, 20);
}
assert.equal(Object.hasOwn(data.siteConfig, "commercialLinksEnabled"), false, "No site-wide affiliate toggle should be introduced");

const partners = data.casinos.filter((casino) => casino.partnerGroup);
assert.equal(partners.length, 12, "Eleven active casino/sports partners plus the retained unlinked Lucky Spins profile are configured");
for (const [id, [field, url]] of Object.entries(destinations)) {
  const partner = partners.find((casino) => casino.id === id);
  assert.ok(partner, `${id}: partner profile is missing`);
  assert.equal(partner[field], url, `${id}: casino affiliate destination changed`);
  assert.equal(partner.displayEnabled, false, `${id}: legacy renderer should not duplicate partner cards`);
}
assert.equal(data.casinos.some((casino) => casino.id === "betfriday"), false, "BetFriday must remain out until its campaign data and destination are supplied");
for (const [id, [logo, width, height, priority]] of Object.entries(newPartnerAssets)) {
  const partner = partners.find((casino) => casino.id === id);
  assert.equal(partner.logo, logo, `${id}: supplied logo path is expected`);
  assert.deepEqual([partner.logoWidth, partner.logoHeight, partner.depositOfferPriority], [width, height, priority]);
  const offer = data.offerRecords.find((entry) => entry.casinoId === id);
  assert.equal(offer.presentationType, "tiered-wager-free-spins");
  assert.equal(offer.officialTermsStatus, "user-supplied-only");
}
for (const [id, url] of Object.entries(sportsDestinations)) {
  assert.equal(partners.find((casino) => casino.id === id)?.sportsbookReferralUrl, url, `${id}: sportsbook destination changed`);
}
for (const id of ["douppi", "pribet", "zodiacbet"]) {
  const partner = partners.find((casino) => casino.id === id);
  assert.equal(partner.logo, null, `${id}: do not invent an unprovided official logo`);
  assert.ok(partner.logoAlt, `${id}: textual brand fallback needs an accessible name`);
}
for (const partner of partners.filter((casino) => casino.logo)) {
  assert.ok(existsSync(path.join(root, partner.logo)), `${partner.id}: configured logo file does not exist`);
}

const partnerCards = (html) => [...html.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)]
  .filter((match) => /\bclass="[^"]*\bpartner-card\b/.test(match[1]))
  .map((match) => ({ id: /\bdata-partner-id="([^"]+)"/.exec(match[1])?.[1], html: match[0] }));
const decode = (text) => text.replace(/&amp;/g, "&");
function verifyBonusPage(html, contextName) {
  const cards = partnerCards(html);
  assert.equal(cards.length, 14, `${contextName}: casino and sportsbook cards should be rendered separately`);
  const expectedIds = ["casinofriday", "shotz", "pelipeto", "boostcasino", "douppi", "ibet", "luckywins", "pribet", "zodiacbet", "bitkingz", "ibet", "ninjacasino", "pribet", "zodiacbet"];
  assert.deepEqual(cards.map((card) => card.id), expectedIds, `${contextName}: cards have unexpected partners or order`);
  for (const card of cards) {
    const links = [...card.html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a\s*>/g)].filter((link) => /\bpartner-card-cta\b/.test(link[1]));
    assert.equal(links.length, 1, `${contextName}: ${card.id} needs one CTA per card`);
    const href = decode(/\bhref="([^"]+)"/.exec(links[0][1])?.[1] ?? "");
    const offerId = /\bdata-offer-id="([^"]+)"/.exec(card.html)?.[1];
    const offer = offerId ? data.offerRecords.find((entry) => entry.id === offerId) : null;
    const kind = /-sportsbook"/.test(card.html) ? "sportsbook" : "casino";
    const applicable = data.offerRecords.filter((entry) => entry.casinoId === card.id && entry.placement === "partner-card"
      && (kind === "sportsbook" ? entry.offerType.startsWith("sportsbook-") : !entry.offerType.startsWith("sportsbook-")));
    const expectedOffer = offer ?? applicable[0];
    assert.ok(expectedOffer, `${contextName}: ${card.id} has no matching central offer`);
    const partner = partners.find((entry) => entry.id === card.id);
    const expectedHref = expectedOffer.affiliateDestinationPath.split(".").reduce((value, key) => value?.[key], partner);
    assert.equal(href, expectedHref, `${contextName}: ${card.id} CTA must use its central offer URL`);
    assert.match(links[0][1], /target="_blank"/);
    assert.match(links[0][1], /rel="nofollow sponsored noopener noreferrer"/);
    assert.match(links[0][2], /Hyödynnä tarjous/);
  }
  assert.doesNotMatch(html, /Pottila|Spinokkio|Pelikioski|Pelikaani|BigWin|OlyBet|Coolbet/i);
  for (const id of ["douppi", "pribet", "zodiacbet"]) {
    const card = cards.find((item) => item.id === id)?.html;
    assert.match(card ?? "", new RegExp(`partner-brand-wordmark[^>]*aria-hidden="true">${id}`, "i"), `${contextName}: ${id} wordmark fallback is missing`);
  }
}

const staticBonus = read("kasinobonukset/index.html");
verifyBonusPage(staticBonus, "static bonus page");
assert.equal(partnerCards(read("index.html")).length, 0, "Homepage uses compact feature cards, not bonus-page cards");
const homepageFeatures = [...read("index.html").matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)]
  .filter((match) => /\bclass="[^"]*\bhome-deposit-feature\b/.test(match[1]));
assert.equal(homepageFeatures.length, 14, "Homepage has the casino and sportsbook feature presentations");
const expectedCompactHeadlines = {
  casinofriday: "Jopa 200 ilmaiskierrosta",
  shotz: "Jopa 200 ilmaiskierrosta",
  pelipeto: "50 ilmaiskierrosta"
};
for (const [id, headline] of Object.entries(expectedCompactHeadlines)) {
  const feature = homepageFeatures.find((match) => new RegExp(`data-partner-id="${id}"`).test(match[1]))?.[0] ?? "";
  const detailCard = partnerCards(staticBonus).find((card) => card.id === id)?.html ?? "";
  const offer = data.offerRecords.find((entry) => entry.casinoId === id);
  const partner = partners.find((entry) => entry.id === id);
  assert.ok(feature, `${id}: homepage offer card is missing`);
  assert.ok(feature.includes(`class="home-deposit-feature-main">${headline}`), `${id}: homepage headline must not overstate the initial spin amount`);
  assert.ok(feature.includes(`src="${partner.logo}"`), `${id}: supplied logo should appear on homepage`);
  assert.ok(decode(feature).includes(`href="${partner.referralUrl}"`), `${id}: homepage CTA must retain the supplied affiliate URL`);
  assert.ok(detailCard.includes(`class="home-deposit-feature-main">${headline}`), `${id}: bonus page headline must match homepage wording`);
  assert.ok(offer, `${id}: central campaign record is missing`);
}
assert.match(read("styles.css"), /\.partner-brand-wordmark\s*\{/);
assert.match(read("styles.css"), /\.home-deposit-feature-logo \.partner-brand-wordmark/);
for (const id of Object.keys(newPartnerAssets)) {
  assert.match(read("styles.css"), new RegExp(`data-partner-id=\\"${id}\\"`), `${id}: partner-specific muted palette is missing`);
}
assert.match(read("styles.css"), /\.bonus-landing \.bonus-partner-grid \.partner-card\[data-partner-id=/, "New palettes should override the bonus page's positional accents");

const tempRoot = mkdtempSync(path.join(os.tmpdir(), "ilmaiskierrokset-partner-render-"));
try {
  for (const relative of ["index.html", "kasinobonukset/index.html", "ilmaiskierrokset/index.html", "scripts/render-offers.mjs", "data/casinos.js"]) {
    const destination = path.join(tempRoot, relative);
    mkdirSync(path.dirname(destination), { recursive: true });
    writeFileSync(destination, read(relative));
  }
  execFileSync(process.execPath, [path.join(tempRoot, "scripts/render-offers.mjs")], { cwd: tempRoot, stdio: "ignore" });
  verifyBonusPage(readFileSync(path.join(tempRoot, "kasinobonukset/index.html"), "utf8"), "generated bonus page");
} finally {
  rmSync(tempRoot, { recursive: true, force: true });
}

console.log("Partner validation passed: active partner records, supplied affiliate URLs, distinct casino/sportsbook cards, logo fallbacks and generated bonus page.");
