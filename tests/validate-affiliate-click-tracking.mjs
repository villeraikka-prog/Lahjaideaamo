import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../analytics-consent.js", import.meta.url), "utf8");
const measurementId = "G-TPTMFMGYHQ";

function createStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key)
  };
}

function runWithChoice(choice, placement = "homepage_casino") {
  const documentListeners = new Map();
  const panel = { setAttribute() {}, addEventListener() {} };
  const appendedScripts = [];
  const document = {
    readyState: "complete",
    cookie: "",
    body: { appendChild() {} },
    head: { appendChild: (script) => appendedScripts.push(script) },
    documentElement: { appendChild: (script) => appendedScripts.push(script) },
    createElement: (tag) => tag === "aside" ? panel : { setAttribute() {} },
    addEventListener: (type, listener) => documentListeners.set(type, listener),
    querySelectorAll: () => []
  };
  const window = {
    localStorage: createStorage(choice ? { siteAnalyticsConsent: choice } : {}),
    sessionStorage: createStorage(),
    location: { protocol: "https:", hostname: "example.test", pathname: "/ilmaiskierrokset/" }
  };
  const context = { window, document, Date };
  vm.runInNewContext(source, context, { filename: "analytics-consent.js" });

  const card = { dataset: { partnerId: "shotz", offerId: "shotz-tiered-wager-free-spins" } };
  const sectionSelectorByPlacement = {
    homepage_casino: ".home-casino-offer-group",
    homepage_sportsbook: ".home-partner-offer-group",
    bonus_page_casino: "#casino-bonuses",
    bonus_page_sportsbook: "#sportsbook-bonuses",
    free_spins_no_deposit: "#no-deposit-grid",
    free_spins_deposit: "#kierrostarjoukset"
  };
  const link = {
    closest: (selector) => {
      if (selector === "[data-partner-id], [data-casino-id]") return card;
      if (selector === sectionSelectorByPlacement[placement]) return { id: placement };
      if (selector === ".home-deposit-feature") return card;
      return null;
    }
  };
  const event = { target: { closest: (selector) => selector === 'a[rel~="sponsored"]' ? link : null } };
  documentListeners.get("click")?.(event);

  return { window, appendedScripts, clickAffiliate: () => documentListeners.get("click")?.(event) };
}

const fresh = runWithChoice(null);
assert.equal(fresh.window["ga-disable-" + measurementId], true, "Fresh visitor remains analytics-disabled");
assert.equal(fresh.appendedScripts.length, 0, "Fresh visitor does not load Google scripts");
assert.equal(fresh.window.dataLayer, undefined, "Fresh visitor does not initialize the GA command queue");

const rejected = runWithChoice("rejected");
assert.equal(rejected.window["ga-disable-" + measurementId], true, "Rejected visitor remains analytics-disabled");
assert.equal(rejected.appendedScripts.length, 0, "Rejected visitor does not load Google scripts");

const accepted = runWithChoice("accepted");
assert.equal(accepted.window["ga-disable-" + measurementId], false, "Accepted visitor enables analytics");
assert.equal(accepted.appendedScripts.length, 1, "Accepted visitor loads exactly one Google script");
assert.match(accepted.appendedScripts[0].src, new RegExp(`gtag/js\\?id=${measurementId}`));
const queued = Array.from(accepted.window.dataLayer, (command) => Array.from(command));
assert.equal(JSON.stringify(queued.map((command) => command[0])), JSON.stringify(["js", "config", "event"]), "One affiliate event follows normal GA initialization");
assert.equal(queued[1][1], measurementId, "GA config uses the current measurement ID");
assert.equal(queued[2][1], "affiliate_cta_click", "Affiliate CTA clicks use the intended event name");
assert.equal(queued[2][2].partner_id, "shotz");
assert.equal(queued[2][2].offer_id, "shotz-tiered-wager-free-spins");
assert.equal(queued[2][2].link_placement, "homepage_casino");
assert.equal(queued[2][2].page_path, "/ilmaiskierrokset/");
assert.equal("link_url" in queued[2][2], false, "Affiliate destination URL is not sent to analytics");
accepted.window["ga-disable-" + measurementId] = true;
accepted.clickAffiliate();
assert.equal(accepted.window.dataLayer.length, 3, "The click listener must stop recording affiliate clicks after consent withdrawal");

for (const [placement, selector] of Object.entries({
  homepage_casino: ".home-casino-offer-group",
  homepage_sportsbook: ".home-partner-offer-group",
  bonus_page_casino: "#casino-bonuses",
  bonus_page_sportsbook: "#sportsbook-bonuses",
  free_spins_no_deposit: "#no-deposit-grid",
  free_spins_deposit: "#kierrostarjoukset"
})) {
  const tracked = runWithChoice("accepted", placement);
  const clickEvent = Array.from(tracked.window.dataLayer, (command) => Array.from(command)).find((command) => command[0] === "event");
  assert.equal(clickEvent[2].link_placement, placement, `Affiliate clicks should be attributed to ${selector}`);
}

console.log("Affiliate click tracking consent tests passed.");
