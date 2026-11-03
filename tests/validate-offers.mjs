import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import vm from "node:vm";

const root = resolve(import.meta.dirname, "..");
const context = { window: {} };
vm.runInNewContext(readFileSync(resolve(root, "data/casinos.js"), "utf8"), context);

const data = context.window.CASINO_DATA;
const expectedExistingUrls = new Map([
  ["Spinokkio", "https://4pk.me/s?ref=nrvgkh9"],
  ["Pottila", "https://4pk.me/o?ref=zxrbx2b"],
  ["BigWin", "https://4pk.me/b?ref=58a5dde"],
  ["Pelikaani", "https://4pk.me/e?ref=5rmy4cj"],
  ["Pelikioski", "https://4pk.me/p?ref=m0m0gjw"],
  ["SpinFever", "https://spinfever.live?ref_code=WGrcu890Ke"],
  ["OlyBet", "https://www.olybet.eu/register?ref=48d587c28a947467a47e69b28370fbadd6c10364"]
]);
const coolbetUrl = "https://coolbet.com/fi/refer?code=bjlMEC-L";

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

const offerCasinos = data.casinos.filter((casino) => casino.displayEnabled && casino.category);
assert(offerCasinos.length === 8, "Expected eight existing casino offer records");

for (const casino of offerCasinos.filter(({ id }) => id !== "coolbet")) {
  assert(casino.referralUrl === expectedExistingUrls.get(casino.name), `Referral URL changed: ${casino.name}`);
  if (casino.logo) assert(existsSync(resolve(root, casino.logo)), `Logo missing: ${casino.name}`);
}

const coolbet = data.casinos.find(({ id }) => id === "coolbet");
assert(coolbet, "Coolbet is missing");
assert(coolbet.category === "deposit-bonus", "Coolbet must be in deposit bonuses");
assert(coolbet.logo === null, "Coolbet must use the supplied-logo fallback");
assert(coolbet.pageTypes?.includes("bonus-landing"), "Coolbet must be scoped to the landing page");
assert(coolbet.depositOffers?.length === 2, "Coolbet must have two alternative offers");
assert(coolbet.depositOffers.every(({ referralUrl }) => referralUrl === coolbetUrl), "Coolbet CTA URLs must match");
assert(coolbet.depositOffers[0].display === "100 % talletusbonus jopa 200 € + 50 ilmaiskierrosta", "Coolbet option 1 changed");
assert(coolbet.depositOffers[1].display === "30 € pelirahaa 10 € talletuksella", "Coolbet option 2 changed");

const counts = offerCasinos.reduce((result, casino) => {
  result[casino.category] = (result[casino.category] || 0) + 1;
  return result;
}, {});
assert(counts["free-spins-no-deposit"] === 5, "No-deposit count changed");
assert(counts["free-spins-review"] === 1, "Review count changed");
assert(counts["deposit-bonus"] === 2, "Deposit bonus count changed");

console.log("Offer data validation passed.");
