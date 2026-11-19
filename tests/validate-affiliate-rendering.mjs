import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative) => readFileSync(path.join(root, relative), "utf8");
const dataContext = { window: {} };
vm.runInNewContext(read("data/casinos.js"), dataContext);
const data = dataContext.window.CASINO_DATA;
const decode = (value) => value.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const resolve = (casino, reference) => [...String(reference).matchAll(/([^.[\]]+)|\[(\d+)\]/g)]
  .map((match) => match[1] ?? Number(match[2])).reduce((value, key) => value?.[key], casino);

function groupedOffers(kind, homepage = false, wageringOrder = false) {
  const selected = data.offerRecords.filter((offer) => offer.placement === "partner-card"
    && (kind === "sportsbook" ? offer.offerType.startsWith("sportsbook-") : !offer.offerType.startsWith("sportsbook-"))
    && (!homepage || offer.homepageFeature));
  const groups = new Map();
  for (const offer of selected) {
    if (!groups.has(offer.casinoId)) groups.set(offer.casinoId, []);
    groups.get(offer.casinoId).push(offer);
  }
  const wageringRank = (offers) => {
    const multipliers = offers.flatMap((offer) => [
      offer.wageringMultiplier,
      offer.freeSpinsWageringMultiplier,
      offer.bonusCashWageringMultiplier,
      ...(offer.exactDepositOptions || []).map((option) => option.wageringMultiplier),
      ...(offer.depositStages || []).map((stage) => stage.wageringMultiplier)
    ]).filter(Number.isFinite);
    const wageringFree = offers.some((offer) => offer.terms?.freeBetHasNoWageringRequirement
      || /ei\s+(?:ole\s+)?kierrätysvaatimusta/i.test(offer.wageringStatement || ""));
    return multipliers.length ? Math.max(...multipliers) : wageringFree ? 0 : Number.POSITIVE_INFINITY;
  };
  return [...groups.entries()].map(([casinoId, offers]) => ({ casinoId, offers }))
    .sort((a, b) => {
      if (wageringOrder) {
        const difference = wageringRank(a.offers) - wageringRank(b.offers);
        if (difference && !Number.isNaN(difference)) return difference;
      }
      return (a.offers[0].partnerDisplayOrder ?? data.casinos.find((x) => x.id === a.casinoId)?.depositOfferPriority ?? 999)
        - (b.offers[0].partnerDisplayOrder ?? data.casinos.find((x) => x.id === b.casinoId)?.depositOfferPriority ?? 999);
    });
}

function extractCards(html, cardClass, ctaClass) {
  return [...html.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)]
    .filter((match) => new RegExp(`\\b${cardClass}\\b`).test(/\bclass="([^"]*)"/.exec(match[1])?.[1] ?? ""))
    .map((match) => {
      const cta = [...match[2].matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a\s*>/g)]
        .find((link) => new RegExp(`\\b${ctaClass}\\b`).test(/\bclass="([^"]*)"/.exec(link[1])?.[1] ?? ""));
      return {
        id: /\bdata-partner-id="([^"]+)"/.exec(match[1])?.[1],
        offerId: /\bdata-offer-id="([^"]+)"/.exec(match[1])?.[1],
        cardId: /\bid="([^"]+)"/.exec(match[1])?.[1] ?? "",
        html: match[0],
        href: cta ? decode(/\bhref="([^"]+)"/.exec(cta[1])?.[1] ?? "") : null,
        target: cta ? /\btarget="([^"]+)"/.exec(cta[1])?.[1] ?? null : null,
        rel: cta ? /\brel="([^"]+)"/.exec(cta[1])?.[1] ?? null : null,
        label: cta?.[2].replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() ?? ""
      };
    });
}

function assertCards(html, { homepage = false, freeSpins = false, wageringOrder = false, kind, context }) {
  const cardClass = homepage ? "home-deposit-feature" : "partner-card";
  const ctaClass = homepage ? "home-deposit-feature-ref" : "partner-card-cta";
  const cards = extractCards(html, cardClass, ctaClass).filter((card) => homepage
    ? card.html.includes("home-sportsbook-feature") === (kind === "sportsbook")
    : card.cardId.endsWith("-sportsbook") === (kind === "sportsbook"));
  const expectedGroups = groupedOffers(kind, homepage, wageringOrder).filter(({ offers }) => !freeSpins
    || offers.some((offer) => offer.isFreeSpins && offer.depositRequiredForMainOffer === true));
  assert.equal(cards.length, expectedGroups.length, `${context}: rendered card count differs from the central offer groups`);
  assert.deepEqual(cards.map((card) => card.id), expectedGroups.map((group) => group.casinoId), `${context}: partner order/grouping differs from central data`);
  for (const [index, card] of cards.entries()) {
    const group = expectedGroups[index];
    const partner = data.casinos.find((casino) => casino.id === group.casinoId);
    const offer = group.offers[0];
    assert.ok(card.href, `${context}: ${group.casinoId} CTA is missing`);
    assert.equal(card.href, resolve(partner, offer.affiliateDestinationPath), `${context}: ${group.casinoId} CTA does not use its central destination`);
    assert.equal(card.target, "_blank", `${context}: ${group.casinoId} CTA target changed`);
    assert.equal(card.rel, "nofollow sponsored noopener noreferrer", `${context}: ${group.casinoId} CTA rel changed`);
    assert.match(card.label, /Hyödynnä tarjous/);
    if (card.offerId) assert.equal(card.offerId, offer.id, `${context}: ${group.casinoId} uses the wrong offer record`);
    if (group.casinoId === "ibet" && kind === "sportsbook") {
      assert.equal(card.href, resolve(partner, "sportsbookReferralUrl"), "iBet sportsbook card must use the distinct free-bet destination");
    }
  }
  return cards;
}

function renderRuntime(pageType) {
  const homeCasino = { innerHTML: "", querySelector: () => null };
  const homeSportsbook = { innerHTML: "", querySelector: () => null };
  const noDepositGrid = { innerHTML: "", querySelector: () => null };
  const partnerGroups = pageType === "bonus" ? ["casino-offers", "sportsbook-offers"].map((partnerGroup) => ({
    dataset: { partnerGroup }, innerHTML: "", querySelector: () => null
  })) : [];
  const nodes = new Map([
    ['[data-home-partners="casino-offers"]', homeCasino],
    ['[data-home-partners="sportsbook-offers"]', homeSportsbook],
    ["#no-deposit-grid", noDepositGrid]
  ]);
  const bodyClasses = new Set(pageType === "bonus" ? ["bonus-landing"] : pageType === "free-spins" ? ["free-spins-page", "bonus-landing"] : []);
  const document = {
    body: { classList: { contains: (className) => bodyClasses.has(className) } },
    documentElement: { dataset: { pageType: pageType === "home" ? "home" : pageType === "bonus" ? "bonus-landing" : "free-spins", assetPrefix: "" }, lang: "" },
    querySelector: (selector) => nodes.get(selector) ?? null,
    querySelectorAll: (selector) => selector === "[data-partner-group]" ? partnerGroups : []
  };
  vm.runInNewContext(read("app.js"), {
    window: { CASINO_DATA: JSON.parse(JSON.stringify(data)) }, document, Intl, Event
  });
  if (pageType === "home") return `${homeCasino.innerHTML}\n${homeSportsbook.innerHTML}`;
  if (pageType === "free-spins") return noDepositGrid.innerHTML;
  return partnerGroups.map((group) => group.innerHTML).join("\n");
}

const home = read("index.html");
const bonus = read("kasinobonukset/index.html");
const freeSpins = read("ilmaiskierrokset/index.html");
assertCards(freeSpins, { freeSpins: true, kind: "casino", context: "static free-spins hub" });
const noDepositRefs = {
  spinokkio: "https://4pk.me/s?ref=nrvgkh9",
  pottila: "https://4pk.me/o?ref=zxrbx2b",
  bigwin: "https://4pk.me/b?ref=58a5dde",
  pelikaani: "https://4pk.me/e?ref=5rmy4cj",
  pelikioski: "https://4pk.me/p?ref=m0m0gjw"
};
const extractNoDepositCards = (html) => [...html.matchAll(/<article class="casino-card" data-casino-id="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)]
  .filter((match) => Object.hasOwn(noDepositRefs, match[1]))
  .map((match) => {
    const cta = /<a class="card-cta" href="([^"]+)"([^>]*)>([\s\S]*?)<\/a>/.exec(match[2]);
    return {
      id: match[1],
      html: match[0],
      href: cta?.[1]?.replace(/&amp;/g, "&") ?? null,
      target: /\btarget="([^"]+)"/.exec(cta?.[2] ?? "")?.[1] ?? null,
      rel: /\brel="([^"]+)"/.exec(cta?.[2] ?? "")?.[1] ?? null,
      label: cta?.[3]?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() ?? ""
    };
  });
const staticNoDepositCards = extractNoDepositCards(freeSpins);
assert.deepEqual(staticNoDepositCards.map(({ id }) => id), ["spinokkio", "pottila", "bigwin", "pelikaani", "pelikioski"]);
for (const card of staticNoDepositCards) {
  assert.equal(card.href, noDepositRefs[card.id], `${card.id}: exact historic REF destination must be used`);
  assert.equal(card.target, "_blank", `${card.id}: CTA opens in a new tab`);
  assert.equal(card.rel, "nofollow sponsored noopener noreferrer", `${card.id}: sponsored-link attributes must be retained`);
  assert.equal(card.label, `Katso tarjous: ${data.casinos.find(({ id }) => id === card.id).name} ↗`);
  assert.match(card.html, /20 ilmaiskierrosta ilman talletusta/);
}
const runtimeNoDepositCards = extractNoDepositCards(renderRuntime("free-spins"));
assert.deepEqual(runtimeNoDepositCards.map(({ id }) => id), staticNoDepositCards.map(({ id }) => id), "Runtime should render the same five free-spins-only cards");
for (const card of runtimeNoDepositCards) assert.equal(card.href, noDepositRefs[card.id], `${card.id}: runtime CTA must retain its historic REF link`);
const staticFreeSpinsCards = /<!-- FREE-SPINS:deposit:START -->([\s\S]*?)<!-- FREE-SPINS:deposit:END -->/.exec(freeSpins)?.[1];
assert.ok(staticFreeSpinsCards, "The free-spins hub must have pre-rendered cards");
assertCards(home, { homepage: true, kind: "casino", context: "homepage casino group" });
assertCards(home, { homepage: true, kind: "sportsbook", context: "homepage sportsbook group" });
assertCards(bonus, { wageringOrder: true, kind: "casino", context: "bonus casino group" });
assertCards(bonus, { wageringOrder: true, kind: "sportsbook", context: "bonus sportsbook group" });
const runtimeHome = renderRuntime("home");
assertCards(runtimeHome, { homepage: true, kind: "casino", context: "runtime homepage casino group" });
assertCards(runtimeHome, { homepage: true, kind: "sportsbook", context: "runtime homepage sportsbook group" });
const runtimeBonus = renderRuntime("bonus");
assertCards(runtimeBonus, { wageringOrder: true, kind: "casino", context: "runtime bonus casino group" });
assertCards(runtimeBonus, { wageringOrder: true, kind: "sportsbook", context: "runtime bonus sportsbook group" });
assert.doesNotMatch(`${home}\n${bonus}`, /Pottila|Spinokkio|Pelikioski|Pelikaani|BigWin/i, "Free-spins-only casinos must not be rendered on the homepage or bonus page");
assert.doesNotMatch(`${home}\n${bonus}`, /commercialLinksEnabled/, "No dormant global affiliate switch should remain in rendered pages");

const tempRoot = mkdtempSync(path.join(os.tmpdir(), "ilmaiskierrokset-affiliate-render-"));
try {
  for (const relative of ["index.html", "kasinobonukset/index.html", "ilmaiskierrokset/index.html", "scripts/render-offers.mjs", "data/casinos.js"]) {
    const destination = path.join(tempRoot, relative);
    mkdirSync(path.dirname(destination), { recursive: true });
    writeFileSync(destination, read(relative));
  }
  execFileSync(process.execPath, [path.join(tempRoot, "scripts/render-offers.mjs")], { cwd: tempRoot, stdio: "ignore" });
  const generatedHome = readFileSync(path.join(tempRoot, "index.html"), "utf8");
  const generatedBonus = readFileSync(path.join(tempRoot, "kasinobonukset/index.html"), "utf8");
  const generatedFreeSpins = readFileSync(path.join(tempRoot, "ilmaiskierrokset/index.html"), "utf8");
  assert.equal(generatedFreeSpins, freeSpins, "Generating the free-spins hub must preserve its static content and cards");
  for (const [html, page] of [[generatedHome, "generated homepage"], [generatedBonus, "generated bonus page"]]) {
    assertCards(html, { homepage: page === "generated homepage", wageringOrder: page === "generated bonus page", kind: "casino", context: `${page} casino group` });
    assertCards(html, { homepage: page === "generated homepage", wageringOrder: page === "generated bonus page", kind: "sportsbook", context: `${page} sportsbook group` });
  }
} finally {
  rmSync(tempRoot, { recursive: true, force: true });
}

console.log("Affiliate rendering passed: static and generated casino/sportsbook cards use central offer destinations, distinct iBet links, and sponsored-link attributes.");
