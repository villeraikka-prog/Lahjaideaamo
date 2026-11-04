import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative) => readFileSync(path.join(root, relative), "utf8");
const casinoContext = { window: {} };
vm.runInNewContext(read("data/casinos.js"), casinoContext, { filename: "data/casinos.js" });
const data = casinoContext.window.CASINO_DATA;
const home = read("index.html");
const bonus = read("kasinobonukset/index.html");
const css = read("styles.css");
const articleData = JSON.parse(read("data/articles.json"));
const articleListing = read("artikkelit/index.html");
const expectedNoDepositIds = ["spinokkio", "pottila", "bigwin", "pelikaani", "pelikioski"];
const expectedPartnerIds = ["ninjacasino", "boostcasino", "bitkingz", "luckywins"];
const unchangedHomePartnerBlockSha256 = "d8eea46d1f8aac3b5b11a1b4b8aab25ca6612af8382b005d3e2c6537febf26ee";
const expectedArticleGroups = [
  { title: "Bonukset ja bonusehdot", slugs: ["bonusraha-ilmaiskierrokset-ja-kateinen", "mita-tarkoittaa-kierratysvaatimus", "talletusbonus-miten-se-toimii-kaytannossa", "kasinobonuksen-maksimivoitto"] },
  { title: "Ilmaiskierrokset", slugs: ["miksi-100-ilmaiskierrosta-ei-ole-aina-parempi-kuin-20", "ilmaiskierrosten-voitot"] },
  { title: "Kolikkopelien ominaisuudet", slugs: ["mita-rtp-palautusprosentti-tarkoittaa", "mita-volatiliteetti-tarkoittaa-kolikkopeleissa"] }
];

function betweenMarkers(html, markerPrefix, group) {
  const startMarker = `<!-- ${markerPrefix}:${group}:START -->`;
  const endMarker = `<!-- ${markerPrefix}:${group}:END -->`;
  const start = html.indexOf(startMarker);
  const end = html.indexOf(endMarker);
  assert.ok(start >= 0 && end > start, `Missing ${markerPrefix} markers for ${group}`);
  return html.slice(start + startMarker.length, end);
}

function quickOffers(html) {
  return [...betweenMarkers(html, "HOME-OFFERS", "no-deposit").matchAll(
    /<li class="home-quick-offer" data-home-offer-id="([^"]+)">([\s\S]*?)<\/li>/g
  )].map((match) => ({ id: match[1], html: match[2] }));
}

function partnerCards(html) {
  return [...html.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)]
    .filter((match) => /\bclass="[^"]*\bpartner-card\b/.test(match[1]))
    .map((match) => ({
      id: /\bdata-partner-id="([^"]+)"/.exec(match[1])?.[1] ?? "",
      html: match[0]
    }));
}

function markedBlockHash(html, markerPrefix, group) {
  const start = html.indexOf(`<!-- ${markerPrefix}:${group}:START -->`);
  const end = html.indexOf(`<!-- ${markerPrefix}:${group}:END -->`);
  assert.ok(start >= 0 && end > start, `Missing ${markerPrefix} markers for ${group}`);
  return createHash("sha256").update(html.slice(start, end)).digest("hex");
}

function assertHomeDepositHeading(html, context) {
  assert.match(html, /<h2 id="home-deposit-title">Talletukseen liittyvät tarjoukset<\/h2>/, `${context}: deposit feature heading must describe both offer types`);
  assert.match(html, /<p class="eyebrow"><span class="eyebrow-line"><\/span>Talletusedut<\/p>/, `${context}: deposit eyebrow should not repeat the heading`);
  assert.doesNotMatch(html, /Parhaat talletusbonukset/, `${context}: the unsupported "best" claim must not appear`);
}

function assertQuickOffers(html, context) {
  const rows = quickOffers(html);
  assert.deepEqual(rows.map((row) => row.id), expectedNoDepositIds.map((id) => `${id}-no-deposit-spins`), `${context}: quick offers must follow the five-casino order`);
  for (const row of rows) {
    const offer = data.offerRecords.find((item) => item.id === row.id);
    const casino = data.casinos.find((item) => item.id === offer?.casinoId);
    assert.ok(offer && casino, `${context}: ${row.id} must resolve from central offer data`);
    assert.match(row.html, new RegExp(`<a class="home-quick-offer-link" href="#offer-${casino.id}">`), `${context}: ${casino.name} quick offer must link to its detailed card`);
    assert.equal(offer.placement, "main");
    assert.equal(offer.offerType, "no-deposit-free-spins");
    assert.equal(offer.depositRequiredForMainOffer, false);
    assert.match(row.html, new RegExp(`<strong>${casino.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}<\\/strong>`));
    assert.ok(row.html.includes(`${offer.freeSpins} ilmaiskierrosta`), `${context}: ${casino.name} spin count must come from offer data`);
    assert.ok(row.html.includes("EI TALLETUSTA"), `${context}: ${casino.name} must show the no-deposit requirement`);
    assert.match(row.html, new RegExp(`alt="${casino.logoAlt.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
    assert.ok(row.html.includes(casino.logo), `${context}: ${casino.name} must use its supplied logo fallback`);
    assert.ok(existsSync(path.join(root, casino.logo)), `${context}: ${casino.name} logo file must exist`);
    if (casino.logoWebp) assert.ok(row.html.includes(casino.logoWebp), `${context}: ${casino.name} WebP logo must be retained`);
  }
}

function assertOfferCardTargets(html, context) {
  const ids = [...html.matchAll(/<article\b([^>]*)>/g)]
    .map((match) => ({ attrs: match[1], id: /(?:^|\s)id="([^"]+)"/.exec(match[1])?.[1] }))
    .filter(({ attrs }) => /\bclass="[^"]*\bcasino-card\b/.test(attrs))
    .filter(({ attrs }) => /\bdata-casino-id="(?:spinokkio|pottila|bigwin|pelikaani|pelikioski)"/.test(attrs));
  assert.equal(ids.length, expectedNoDepositIds.length, `${context}: all five detailed no-deposit cards must exist`);
  for (const { attrs, id } of ids) {
    const casinoId = /\bdata-casino-id="([^"]+)"/.exec(attrs)?.[1];
    assert.equal(id, `offer-${casinoId}`, `${context}: ${casinoId} card must have its stable quick-link target`);
    assert.equal((html.match(new RegExp(`\\bid="offer-${casinoId}"`, "g")) || []).length, 1, `${context}: ${casinoId} target must be unique`);
    const card = new RegExp(`<article\\b[^>]*data-casino-id="${casinoId}"[^>]*>([\\s\\S]*?)<\\/article>`).exec(html)?.[1] ?? "";
    assert.match(card, /EI TALLETUSTA/);
    assert.doesNotMatch(card, /Talletusvaatimus/, `${context}: the no-deposit condition should not repeat the visible badge`);
  }
  for (const casinoId of expectedNoDepositIds) {
    assert.ok(html.includes(`href="#offer-${casinoId}"`), `${context}: quick link for ${casinoId} must have a destination`);
  }
}

assertQuickOffers(home, "static homepage");
assertOfferCardTargets(home, "static homepage");
assertHomeDepositHeading(home, "static homepage");
assert.ok(home.indexOf('class="affiliate-disclosure"') < home.indexOf("<!-- OFFER-CARDS:no-deposit:START -->"), "Homepage affiliate disclosure stays before its offer list");
assert.ok(bonus.indexOf('class="affiliate-disclosure"') < bonus.indexOf("<!-- PARTNER-CARDS:deposit-all:START -->"), "Bonus-page affiliate disclosure stays before its offer list");
assert.match(css, /\.home-page \.hero \.affiliate-disclosure, \.bonus-landing \.bonus-hero \.affiliate-disclosure\s*\{[^}]*color:\s*#56677e;[^}]*font-size:\s*12px/s, "Affiliate disclosures use readable contrast and type size");
assert.match(home, /Valitse kasino ja katso, mitä saat ilman talletusta\. Talletukseen sidotut lisäkierrokset on merkitty erikseen\./);
assert.match(home, /<h2>Usein kysyttyä<br><em>ilmaiskierroksista\.<\/em><\/h2>/);
assert.match(home, /Saanko 70 ilmaiskierrosta ilman talletusta\?/);
assert.match(home, /Talletuksettomassa tarjouksessa ilmoitetut 20 ilmaiskierrosta saa ilman talletusta\./);
assert.equal(data.offerRecords.filter((offer) => offer.placement === "main"
  && offer.offerType === "no-deposit-free-spins"
  && offer.depositRequiredForMainOffer === false).length, 5, "Central offer data must contain five qualifying main offers");
assert.equal((home.match(/<article class="casino-card" data-casino-id="(?:spinokkio|pottila|bigwin|pelikaani|pelikioski)"/g) || []).length, 5, "Full detailed no-deposit cards must remain below the quick summary");
assert.match(home, /href="\/#ilmaiskierrokset"[^>]*>Katso kaikki ilmaiskierrokset/);
assert.equal(markedBlockHash(home, "HOME-PARTNERS", "deposit-primary"), unchangedHomePartnerBlockSha256, "Approved Ninja/Boost homepage feature block must remain byte-for-byte unchanged");

const homePartnerBlock = betweenMarkers(home, "HOME-PARTNERS", "deposit-primary");
assert.match(homePartnerBlock, /data-partner-id="ninjacasino"[\s\S]*?VEDONLYÖNTIBONUS[\s\S]*?Jopa 200 % vedonlyöntibonus/);
assert.match(homePartnerBlock, /data-partner-id="boostcasino"[\s\S]*?100 ilmaiskierrosta ensitalletuksella[\s\S]*?Minimitalletus 30/);

assert.equal(partnerCards(bonus).length, 4, "Bonus page must have four partner cards");
assert.match(bonus, /Vertaa neljän kumppanin talletukseen liittyviä etuja ja ilmoitettuja vähimmäistalletuksia\./);
assert.deepEqual(partnerCards(bonus).map((card) => card.id), expectedPartnerIds, "Bonus page partners must retain their current order");
for (const card of partnerCards(bonus)) {
  const partner = data.casinos.find((item) => item.id === card.id);
  assert.ok(partner && card.html.includes(`<span>Katso tarjous: ${partner.name}</span>`), `${partner?.name ?? card.id}: CTA must name its destination`);
  assert.doesNotMatch(card.html, /KUMPPANITARJOUS/);
}
assert.equal((bonus.match(/data-partner-group="deposit-all"/g) || []).length, 1, "The four partner cards must be rendered in one grid");
assert.doesNotMatch(bonus, /Coolbet|OlyBet|data-casino-id="(?:spinokkio|pottila|bigwin|pelikaani|pelikioski)"/i, "Bonus page must exclude legacy and no-deposit offers");
assert.match(bonus, /<h1>Kasinobonukset ja talletusedut<\/h1>/);
assert.match(bonus, /<h2 id="deposit-primary-title">Talletusedut<\/h2>/);
assert.match(bonus, /<link rel="canonical" href="https:\/\/ilmaiskierrokset\.pages\.dev\/kasinobonukset\/">/);
assert.doesNotMatch(bonus, /Suositellut talletusedut|Ensisijaiset tarjoukset/);
assert.doesNotMatch(bonus, /class="hero-actions"|bonus-hero-panel/);
assert.ok(bonus.indexOf('data-partner-id="ninjacasino"') < bonus.indexOf('id="faq"'), "All partner cards must precede the FAQ");
const luckyCard = partnerCards(bonus).find((card) => card.id === "luckywins").html;
assert.equal((luckyCard.match(/class="partner-package-option"/g) || []).length, 2, "Lucky Wins must keep both alternatives");
assert.equal((luckyCard.match(/class="card-cta partner-card-cta"/g) || []).length, 1, "Lucky Wins alternatives must retain one shared CTA");
assert.match(partnerCards(bonus).find((card) => card.id === "ninjacasino").html, /VEDONLYÖNTIBONUS[\s\S]*Vedonlyöntibonus – ei käytettävissä kasinopeleissä/);
assert.match(partnerCards(bonus).find((card) => card.id === "boostcasino").html, /100 ilmaiskierrosta[\s\S]*Minimitalletus/);
assert.match(bonus, /href="\/#ilmaiskierrokset">Katso etusivun viiden ilmaiskierrostarjouksen vertailu/);
const bonusFaqStart = bonus.indexOf('<section class="faq-section bonus-faq');
const bonusFaqEnd = bonus.indexOf("</section>", bonusFaqStart);
assert.equal((bonus.slice(bonusFaqStart, bonusFaqEnd).match(/<details\b/g) || []).length, 2, "Bonus FAQ should keep the useful deposit definition and no-deposit cross-link");
assert.match(home, /href="artikkelit\/mita-rtp-palautusprosentti-tarkoittaa\/">RTP:stä ja palautusprosentista/);

assert.deepEqual([...articleListing.matchAll(/<h2 class="article-group-heading">([^<]+)<\/h2>/g)].map((match) => match[1]), expectedArticleGroups.map(({ title }) => title), "Article listing groups retain the intended order and names");
assert.equal(articleData.length, 8, "Article category cleanup must retain all eight articles");
for (const group of expectedArticleGroups) {
  for (const slug of group.slugs) {
    const article = articleData.find((item) => item.slug === slug);
    assert.ok(article, `${slug}: article metadata remains present`);
    assert.equal(article.category, group.title, `${slug}: card category must match its listing group`);
    const card = [...articleListing.matchAll(/<article class="article-card">([\s\S]*?)<\/article>/g)]
      .find((match) => match[1].includes(`href="${slug}/"`));
    assert.ok(card, `${slug}: article card remains in the listing`);
    assert.ok(card[1].includes(`<p class="article-card-category">${group.title}</p>`), `${slug}: rendered card category must match its group`);
  }
}
assert.doesNotMatch(home, /talletusvapaa/i, "Use natural no-deposit wording on the homepage FAQ");

function declarationBlock(selector, occurrence = -1) {
  const blocks = [...css.matchAll(new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{([^}]*)\\}`, "g"))];
  assert.ok(blocks.length, `Missing CSS rule ${selector}`);
  return blocks.at(occurrence)?.[1] ?? "";
}

const homeTokens = declarationBlock(".home-page");
const bonusTokens = declarationBlock(".bonus-landing");
for (const variable of ["--ink", "--ink-soft", "--muted", "--paper", "--paper-deep", "--line", "--line-strong", "--lime", "--lime-dark", "--orange", "--orange-soft"]) {
  const getValue = (block) => new RegExp(`${variable}:\\s*([^;]+)`).exec(block)?.[1]?.trim();
  assert.equal(getValue(bonusTokens), getValue(homeTokens), `${variable}: bonus page must share the homepage design tokens`);
}
assert.match(css, /\.home-quick-offer\s*\{[^}]*grid-template-columns:\s*42px minmax\(0, 1fr\) auto/s);
assert.match(css, /\.bonus-landing \.bonus-partner-grid\s*\{[^}]*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/s);
assert.match(css, /@media\s*\(max-width:\s*920px\)\s*\{[^}]*\.bonus-landing \.bonus-partner-grid\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\)/s);
assert.match(css, /\.bonus-landing \.bonus-partner-grid \.partner-card \.card-cta\s*\{[^}]*background:\s*#087a40/s);
assert.match(css, /\.home-page \.hero \.affiliate-disclosure\s*\{[^}]*font-size:\s*12px/s, "Homepage affiliate disclosure must remain readable on mobile");
assert.match(css, /\.bonus-landing \.bonus-hero \.affiliate-disclosure\s*\{[^}]*font-size:\s*12px/s, "Bonus-page affiliate disclosure must remain readable on mobile");
assert.match(css, /\.home-quick-offer-link:focus-visible\s*\{[^}]*outline:\s*3px/s, "Quick offer links need a visible keyboard focus style");
assert.match(css, /\.home-quick-offer-link\s*\{[^}]*grid-column:\s*1\s*\/\s*-1;[^}]*width:\s*100%/s, "The quick offer link must span the full clickable row");

function runApp(pageType) {
  const homeQuick = { innerHTML: "", querySelector: () => null };
  const homeDepositTitle = { textContent: /<h2 id="home-deposit-title">([^<]*)<\/h2>/.exec(home)?.[1] ?? "" };
  const partnerGrid = { dataset: { partnerGroup: "deposit-all" }, innerHTML: "", querySelector: () => null };
  const nodes = new Map([
    ["[data-home-no-deposit-offers]", homeQuick],
    ["#home-deposit-title", homeDepositTitle],
    ["[data-brand-name]", null]
  ]);
  const document = {
    documentElement: { dataset: { pageType, assetPrefix: pageType === "bonus-landing" ? "../" : "" }, lang: "" },
    querySelector: (selector) => nodes.get(selector) ?? null,
    querySelectorAll: (selector) => selector === "[data-partner-group]" && pageType === "bonus-landing" ? [partnerGrid] : []
  };
  vm.runInNewContext(read("app.js"), { window: { CASINO_DATA: JSON.parse(JSON.stringify(data)) }, document, Intl, Event });
  return { homeQuick, partnerGrid, homeDepositTitle };
}

const runtimeHomeResult = runApp("home");
assert.equal(runtimeHomeResult.homeDepositTitle.textContent, "Talletukseen liittyvät tarjoukset", "Runtime must retain the descriptive heading from the homepage template");
const runtimeHome = runtimeHomeResult.homeQuick.innerHTML;
const runtimeHomeEnvelope = `<!-- HOME-OFFERS:no-deposit:START -->${runtimeHome}<!-- HOME-OFFERS:no-deposit:END -->`;
assertQuickOffers(runtimeHomeEnvelope, "runtime homepage");
const runtimeBonus = runApp("bonus-landing").partnerGrid.innerHTML;
assert.deepEqual(partnerCards(runtimeBonus).map((card) => card.id), expectedPartnerIds, "Runtime bonus grid must render all four partners in order");

const tempRoot = mkdtempSync(path.join(os.tmpdir(), "ilmaiskierrokset-presentation-"));
try {
  for (const relative of ["index.html", "kasinobonukset/index.html", "scripts/render-offers.mjs", "data/casinos.js"]) {
    const destination = path.join(tempRoot, relative);
    mkdirSync(path.dirname(destination), { recursive: true });
    cpSync(path.join(root, relative), destination);
  }
  execFileSync(process.execPath, [path.join(tempRoot, "scripts/render-offers.mjs")], { cwd: tempRoot, stdio: "ignore" });
  const generatedHome = readFileSync(path.join(tempRoot, "index.html"), "utf8");
  const generatedBonus = readFileSync(path.join(tempRoot, "kasinobonukset/index.html"), "utf8");
  assertQuickOffers(generatedHome, "static generator homepage");
assertOfferCardTargets(generatedHome, "static generator homepage");
  assertHomeDepositHeading(generatedHome, "static generator homepage");
  assert.equal(markedBlockHash(generatedHome, "HOME-PARTNERS", "deposit-primary"), unchangedHomePartnerBlockSha256, "Static generator must preserve the approved Ninja/Boost feature block");
  assert.deepEqual(partnerCards(generatedBonus).map((card) => card.id), expectedPartnerIds, "Static generator must render the four unified bonus cards in order");
} finally {
  rmSync(tempRoot, { recursive: true, force: true });
}

console.log("Content presentation validation passed: five data-driven homepage summaries, descriptive deposit-offer heading in static/generator/runtime output, unchanged Ninja/Boost feature markup, compact unified bonus offers, shared design tokens, responsive grid rules, and static/runtime parity.");
