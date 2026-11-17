import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const context = { window: {} };
vm.runInNewContext(readFileSync(path.join(root, "data/casinos.js"), "utf8"), context);
const data = context.window.CASINO_DATA;
const partnerLinks = {
  ninjacasino: "https://record.ncepartners.com/_cqXVmqhwaATE2r385jyHGGNd7ZgqdRLk/1",
  boostcasino: "https://record.ncepartners.com/_cqXVmqhwaASxlgijwzRoUWNd7ZgqdRLk/1",
  ibet: "https://record.ibetaffiliates.com/_2lE-aFOTHrMYfmGufRNH9WNd7ZgqdRLk/1/",
  bitkingz: "https://www.bitkingzmedia.com/amsnnfgzk",
  luckywins: "https://playluckywins.com/jba908bb9",
  douppi: "https://go.fruitypartners.com/visit/?bta=35540&brand=douppi",
  pribet: "https://on.pribet100.com/promoRedirect?key=ej0xNDk2Njk4MiZsPTAmcD01NTc4NQ%3D%3D",
  zodiacbet: "https://on.zodiacbet100.com/promoRedirect?key=ej0xNDg1MjU3NyZsPTE0ODUyNTc1JnA9NTU3ODU%3D",
  casinofriday: "https://go.funnz.partners/visit/?bta=38600&brand=casinofriday",
  shotz: "https://go.funnz.partners/visit/?bta=38600&brand=shotz",
  pelipeto: "https://go.funnz.partners/visit/?bta=38600&brand=pelipeto"
};
const sportsbookLinks = {
  ibet: "https://record.ibetaffiliates.com/_2lE-aFOTHrN8F8NfJ-N_DWNd7ZgqdRLk/1/",
  pribet: "https://on.pribet100.com/promoRedirect?key=ej0xNTEwMzQxOSZsPTE1MTAxMjE3JnA9NTU3ODU%3D",
  zodiacbet: "https://on.zodiacbet100.com/promoRedirect?key=ej0xNDg1MzUzOCZsPTE0ODUyNDk0JnA9NTU3ODU%3D"
};
const removedIds = new Set(["pottila", "spinokkio", "pelikioski", "pelikaani", "bigwin"]);
const removedNames = /Pottila|Spinokkio|Pelikioski|Pelikaani|BigWin/i;
const assertReferral = (casinoId, field, expected) => {
  assert.equal(data.casinos.find((casino) => casino.id === casinoId)?.[field], expected, `${casinoId} ${field} changed`);
};

assert.equal(data.offerModelVersion, "1.4");
assert.equal(data.offerRecords.length, 19);
assert.ok(data.casinos.every((casino) => !removedIds.has(casino.id)), "Retired casino profiles must be removed from central data");
assert.ok(data.offerRecords.every((offer) => !removedIds.has(offer.casinoId)), "Retired casino offers must be removed from central data");
for (const [casinoId, href] of Object.entries(partnerLinks)) assertReferral(casinoId, "referralUrl", href);
for (const [casinoId, href] of Object.entries(sportsbookLinks)) assertReferral(casinoId, "sportsbookReferralUrl", href);
for (const casino of data.casinos.filter((item) => item.partnerGroup && partnerLinks[item.id])) {
  if (casino.logo) assert.ok(existsSync(path.resolve(root, casino.logo)), `${casino.id}: logo path is missing`);
}

const douppi = data.offerRecords.find((offer) => offer.id === "douppi-first-deposit-120-spins-cashback");
assert.equal(douppi.freeSpins, 120);
assert.equal(douppi.cashbackPercentage, 10);
assert.equal(douppi.minimumDeposit, 10);
assert.equal(douppi.freeSpinsWageringFree, true);
assert.equal(douppi.cashbackWageringFree, true);
assert.equal(douppi.bonusCashWageringMultiplier, 35);
assert.equal(douppi.officialCampaignTermsVerified, true);
assert.ok(douppi.missingInfo.some((item) => item.includes("35x")), "Supplied-only bonus-cash terms must remain disclosed as unverified");

const pribetCasino = data.offerRecords.find((offer) => offer.id === "pribet-casino-welcome-100-200-25-spins");
assert.equal(pribetCasino.bonusPercentage, 100);
assert.equal(pribetCasino.maxBonusAmount, 200);
assert.equal(pribetCasino.freeSpins, 25);
assert.equal(pribetCasino.bonusCode, "WELCOME200");
assert.equal(pribetCasino.minimumDeposit, 20);
assert.equal(pribetCasino.wageringMultiplier, 40);
assert.equal(pribetCasino.affiliateDestinationPath, "referralUrl");

const pribetSports = data.offerRecords.find((offer) => offer.id === "pribet-sportsbook-welcome-100-100");
assert.equal(pribetSports.bonusCode, "PRIBET100");
assert.equal(pribetSports.maximumCountedBetPercentageOfBonus, 50);
assert.deepEqual(JSON.parse(JSON.stringify(pribetSports.restrictedMarkets)), ["Kaikki NHL-markkinat", "NBA: kaksi tulosta ensimmäisenä", "NBA: kaksi tulosta viimeisenä", "NBA: joukkueen eniten pisteitä tehnyt erä", "NBA: kahden vaihtoehdon race to"]);

const zodiacCasino = data.offerRecords.find((offer) => offer.id === "zodiacbet-casino-welcome-package-125-125-25-spins");
assert.equal(zodiacCasino.depositStages.length, 4);
assert.deepEqual(JSON.parse(JSON.stringify(zodiacCasino.depositStages.map((stage) => stage.bonusCode))), ["ZBWEL125", "ZBWEL250", "ZBWEL400", "ZBWEL225"]);
assert.equal(zodiacCasino.wageringMultiplier, 40, "Use the verified operator campaign's 40x value and preserve the supplied 50x discrepancy in source notes");
assert.ok(zodiacCasino.termsSource.note.includes("50x"));

const zodiacSports = data.offerRecords.find((offer) => offer.id === "zodiacbet-sportsbook-welcome-100-200");
assert.equal(zodiacSports.bonusCode, "ZB200S");
assert.equal(zodiacSports.wageringMultiplier, 20);
assert.equal(zodiacSports.restrictionsProvided, false);
assert.ok(zodiacSports.missingInfo.some((item) => item.includes("vetokäytännöt")));

const visiblePartners = data.offerRecords.filter((offer) => offer.placement === "partner-card");
assert.equal(visiblePartners.length, 15);
for (const offer of visiblePartners) {
  const casino = data.casinos.find((item) => item.id === offer.casinoId);
  const destination = offer.affiliateDestinationPath.split(".").reduce((value, key) => value?.[key], casino);
  assert.ok(destination?.startsWith("https://"), `${offer.id}: affiliate destination is missing`);
}

const homepage = readFileSync(path.join(root, "index.html"), "utf8");
const bonusPage = readFileSync(path.join(root, "kasinobonukset/index.html"), "utf8");
for (const [name, html] of [["homepage", homepage], ["bonus page", bonusPage]]) assert.doesNotMatch(html, removedNames, `${name}: retired casino name remains visible`);
assert.doesNotMatch(homepage, /offer-addons-disclosure|offer-comparison-card/);
assert.doesNotMatch(bonusPage, /OlyBet|Coolbet/);

console.log("Offer data validation passed: retired casino records are absent; new casino and sportsbook affiliate destinations and terms are mapped; existing unrelated casino records remain.");
