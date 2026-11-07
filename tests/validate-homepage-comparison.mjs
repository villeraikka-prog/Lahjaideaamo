import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const dataContext = { window: {} };
vm.runInNewContext(read("data/casinos.js"), dataContext, { filename: "data/casinos.js" });
const { casinos, offerRecords } = dataContext.window.CASINO_DATA;
const html = read("index.html");
const generator = read("scripts/render-offers.mjs");
const runtime = read("homepage-comparison.js");
const mainOffers = offerRecords.filter((offer) => offer.placement === "main" && offer.offerType === "no-deposit-free-spins");
const addOnOffers = offerRecords.filter((offer) => offer.placement === "deposit-add-on" && offer.offerType === "deposit-linked-free-spins");
const resolvePath = (object, reference) => String(reference || "").split(".").reduce((value, key) => value?.[key], object);
const cards = [...html.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)]
  .filter((match) => /\bclass="[^"]*\boffer-comparison-card\b/.test(match[1]));

assert.equal(mainOffers.length, 5, "Homepage comparison must use the five central no-deposit offers");
assert.equal(addOnOffers.length, 5, "Homepage comparison must include the five central deposit-linked add-ons");
assert.equal(new Set(offerRecords.map((offer) => offer.id)).size, offerRecords.length, "Offer record IDs must remain unique");
for (const offer of [...mainOffers, ...addOnOffers]) {
  const casino = casinos.find((item) => item.id === offer.casinoId);
  assert.ok(casino, `Missing casino for ${offer.id}`);
  assert.ok(generator.includes("renderHomepageComparisonOffer"), "Comparison cards must be rendered by the central offer generator");
  assert.ok(generator.includes("affiliateDestinationPath"), "Offer data keeps its central affiliate destination mapping");
  const card = cards.find((match) => /\bdata-offer-id="([^"]+)"/.exec(match[1])?.[1] === offer.id);
  assert.ok(card, `Missing static comparison card for ${offer.id}`);
  const cta = /<a\b([^>]*\bclass="[^"]*\boffer-comparison-cta[^"]*"[^>]*)>([\s\S]*?)<\/a>/.exec(card[2]);
  assert.ok(cta, `Missing comparison CTA for ${offer.id}`);
  assert.equal(/\bhref="([^"]+)"/.exec(cta[1])?.[1], resolvePath(casino, offer.affiliateDestinationPath), `${offer.id}: card CTA must use its configured destination`);
  assert.equal(/\brel="([^"]+)"/.exec(cta[1])?.[1], "nofollow sponsored noopener noreferrer");
  assert.equal(/\btarget="([^"]+)"/.exec(cta[1])?.[1], "_blank");
}
assert.equal(cards.length, mainOffers.length + addOnOffers.length, "Only central main and add-on offer records should populate comparison cards");
assert.match(html, /data-offer-grid[^>]*data-offer-group="no-deposit-free-spins"/);
assert.match(html, /data-offer-grid[^>]*data-offer-group="deposit-linked-free-spins"/);
assert.match(html, /data-offer-search/);
assert.match(html, /data-offer-kind-filter/);
assert.match(html, /data-offer-sort/);
assert.match(html, /data-compare-selected/);
assert.match(html, /<script src="\/?homepage-comparison\.js" defer><\/script>/);
assert.match(runtime, /function applyFilters\(/);
assert.match(runtime, /function sortCards\(/);
assert.match(runtime, /selected\.length > 3/);
assert.match(runtime, /createElement\("article"\)/);
assert.match(html, /Vertaa viittä tarjousta/);
assert.match(html, /Kierroksen arvoa ja kohdepeliä ei ole ilmoitettu/);

function control(value = "") {
  return { value, textContent: "", hidden: false, disabled: false, listeners: {}, matches() { return false; }, addEventListener(type, listener) { this.listeners[type] = listener; } };
}
const listeners = {};
const search = control("");
const kind = control("no-deposit-free-spins");
const sort = control("name");
const resultCount = control("");
const compareButton = control("");
const noResults = control("");
const addOnDisclosure = { open: false };
const compareStatus = { hidden: true, children: [], replaceChildren() { this.children = []; }, append(...children) { this.children.push(...children); } };
const cardRecords = cards.map((match) => {
  const attrs = Object.fromEntries([...match[1].matchAll(/([\w-]+)="([^"]*)"/g)].map((item) => [item[1].replace(/^data-/, "").replace(/-([a-z])/g, (_, char) => char.toUpperCase()), item[2]]));
  const checkbox = { checked: false, value: attrs.offerId, matches(selector) { return selector === "[data-compare-offer]"; }, closest() { return card; } };
  const card = { dataset: attrs, hidden: false, checkbox, closest() { return this; } };
  return card;
});
const grids = ["no-deposit-free-spins", "deposit-linked-free-spins"].map((group) => ({
  cards: cardRecords.filter((card) => card.dataset.offerGroup === group),
  querySelectorAll(selector) { return selector === "[data-offer-comparison-card]" ? this.cards : []; },
  append(card) { this.cards = this.cards.filter((current) => current !== card); this.cards.push(card); }
}));
const root = {
  querySelector(selector) { return ({ "[data-offer-search]": search, "[data-offer-kind-filter]": kind, "[data-offer-sort]": sort, "[data-offer-result-count]": resultCount, "[data-compare-selected]": compareButton })[selector] ?? null; },
  addEventListener(type, listener) { listeners[type] = listener; }
};
const mockDocument = {
  querySelector(selector) { return ({ "[data-offer-comparison-controls]": root, "[data-offer-no-results]": noResults, "[data-offer-compare-results]": compareStatus, "[data-offer-addons]": addOnDisclosure })[selector] ?? null; },
  querySelectorAll(selector) {
    if (selector === "[data-offer-comparison-card]") return cardRecords;
    if (selector === "[data-offer-grid]") return grids;
    if (selector === "[data-compare-offer]:checked") return cardRecords.filter((card) => card.checkbox.checked).map((card) => card.checkbox);
    if (selector === "[data-compare-offer]") return cardRecords.map((card) => card.checkbox);
    return [];
  },
  createElement(tag) { return { tagName: tag, children: [], dataset: {}, append(...children) { this.children.push(...children); } }; }
};
vm.runInNewContext(runtime, { document: mockDocument, Intl, Array, String }, { filename: "homepage-comparison.js" });
assert.equal(cardRecords.filter((card) => !card.hidden).length, 5, "Initial filter shows only the five no-deposit offers");
assert.equal(resultCount.textContent, "Näytetään 5 talletuksetonta pääetua.");
search.value = "pelik";
listeners.input({ target: search });
assert.equal(cardRecords.filter((card) => !card.hidden).length, 2, "Accent-normalized name search narrows results");
kind.value = "deposit-linked-free-spins";
listeners.change({ target: kind });
assert.equal(cardRecords.filter((card) => !card.hidden).length, 2, "Search and group filters combine over add-on offers");
assert.equal(addOnDisclosure.open, true, "Add-on details expand when add-ons are selected");
search.value = "";
listeners.input({ target: search });
assert.equal(cardRecords.filter((card) => !card.hidden).length, 5, "Clearing search restores the selected offer group");
sort.value = "spins-desc";
listeners.change({ target: sort });
assert.deepEqual(grids[1].cards.map((card) => card.dataset.offerName), [...grids[1].cards.map((card) => card.dataset.offerName)].sort((a, b) => a.localeCompare(b, "fi", { sensitivity: "base" })), "Sorting keeps deterministic name order when spin counts tie");
for (const card of cardRecords.slice(5, 7)) {
  card.checkbox.checked = true;
  listeners.change({ target: card.checkbox });
}
assert.equal(compareButton.disabled, false, "Comparison enables when two offers are selected");
assert.equal(compareButton.textContent, "Vertaa valittuja (2/3)");
compareButton.listeners.click();
assert.equal(compareStatus.hidden, false, "Comparison results render after the action");
assert.match(compareStatus.children[1].children[0].children[0].textContent, /.+/);

console.log("Homepage comparison validation passed: 5+5 central offer cards and CTA mappings, functional search/group filters, sorting, comparison of up to three offers, and accessible controls.");
