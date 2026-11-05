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
const expectedPartnerIds = ["ninjacasino", "boostcasino", "ibet", "bitkingz", "luckywins"];
const expectedIbetCasinoHref = "https://record.ibetaffiliates.com/_2lE-aFOTHrMYfmGufRNH9WNd7ZgqdRLk/1/";
const expectedIbetSportsbookHref = "https://record.ibetaffiliates.com/_2lE-aFOTHrN8F8NfJ-N_DWNd7ZgqdRLk/1/";
const expectedHomepageRefNames = {
  spinokkio: "Hyödynnä Spinokkion tarjous kumppanin sivustolla",
  pottila: "Hyödynnä Pottilan tarjous kumppanin sivustolla",
  bigwin: "Hyödynnä BigWinin tarjous kumppanin sivustolla",
  pelikaani: "Hyödynnä Pelikaanin tarjous kumppanin sivustolla",
  pelikioski: "Hyödynnä Pelikioskin tarjous kumppanin sivustolla",
  ninjacasino: "Hyödynnä Ninja Casinon tarjous kumppanin sivustolla",
  boostcasino: "Hyödynnä Boost Casinon tarjous kumppanin sivustolla",
  ibet: "Hyödynnä iBetin tarjous kumppanin sivustolla"
};
assert.equal(new Set(Object.values(expectedHomepageRefNames)).size, 8, "Every homepage casino CTA must have a casino-specific accessible name");
const ibetPartner = data.casinos.find((casino) => casino.id === "ibet");
assert.equal(ibetPartner?.referralUrl, expectedIbetCasinoHref, "Central iBet casino offer must use its designated casino affiliate URL");
assert.equal(ibetPartner?.sportsbookReferralUrl, expectedIbetSportsbookHref, "Central iBet free-bet offer must use its designated sportsbook affiliate URL");
const homePartnerOfferContentSha256 = "c946c8b5803eb7d69c5169209fe24dfc53b45be9040deea21a8ae582fb108320";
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

function sportsbookCards(html) {
  return [...html.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)]
    .filter((match) => /\bdata-sportsbook-offer-id=/.test(match[1]))
    .map((match) => ({ attrs: match[1], html: match[0] }));
}

function assertHomeDepositHeading(html, context) {
  assert.match(html, /<h2 id="home-deposit-title">Kasino- ja vedonlyöntitarjoukset<\/h2>/, `${context}: feature heading must cover casino and sportsbook offers`);
  assert.match(html, /<p class="eyebrow"><span class="eyebrow-line"><\/span>Talletusedut<\/p>/, `${context}: deposit eyebrow should not repeat the heading`);
  assert.doesNotMatch(html, /Parhaat talletusbonukset/, `${context}: the unsupported "best" claim must not appear`);
}

function assertNoNestedAnchors(markup, context) {
  let openAnchor = false;
  for (const tag of markup.match(/<\/?a\b[^>]*>/gi) || []) {
    if (/^<\//.test(tag)) {
      assert.equal(openAnchor, true, `${context}: closing anchor must have a matching opening anchor`);
      openAnchor = false;
    } else {
      assert.equal(openAnchor, false, `${context}: anchors must not be nested`);
      openAnchor = true;
    }
  }
  assert.equal(openAnchor, false, `${context}: all anchors must be closed`);
}

function assertRefLink(markup, className, casino, context) {
  const matches = [...markup.matchAll(new RegExp(`<a\\b([^>]*class="${className}"[^>]*)>([\\s\\S]*?)<\\/a\\s*>`, "gi"))];
  assert.equal(matches.length, 1, `${context}: ${casino.name} must have exactly one ${className} link`);
  const [, attrs, label] = matches[0];
  assert.equal(/\bhref="([^"]+)"/.exec(attrs)?.[1], casino.referralUrl, `${context}: ${casino.name} affiliate URL must match central casino data`);
  assert.equal(/\btarget="([^"]+)"/.exec(attrs)?.[1], "_blank", `${context}: ${casino.name} REF link must preserve new-tab behavior`);
  assert.equal(/\brel="([^"]+)"/.exec(attrs)?.[1], "nofollow sponsored noopener noreferrer", `${context}: ${casino.name} REF link must use commercial and safe rel values`);
  assert.equal(/\baria-label="([^"]+)"/.exec(attrs)?.[1], expectedHomepageRefNames[casino.id], `${context}: ${casino.name} link needs its casino-specific accessible name`);
  assert.equal(label.trim(), "Hyödynnä tarjous ↗", `${context}: ${casino.name} link must show the consumer-facing CTA`);
}

function assertHomepagePartnerFeatures(html, context) {
  const cards = [...html.matchAll(/<article class="home-deposit-feature" data-partner-id="([^"]+)">([\s\S]*?)<\/article>/g)];
  assert.deepEqual(cards.map((match) => match[1]), ["ninjacasino", "boostcasino", "ibet"], `${context}: homepage must show Ninja, Boost, and iBet casino cards in order`);
  for (const match of cards) {
    const partner = data.casinos.find((casino) => casino.id === match[1]);
    const card = match[0];
    assert.ok(partner, `${context}: partner ${match[1]} must exist in central casino data`);
    assertNoNestedAnchors(card, `${context}: ${partner.name} feature card`);
    assert.equal((card.match(/<a\b/g) || []).length, 2, `${context}: ${partner.name} card must have separate internal and affiliate links`);
    assert.match(card, new RegExp(`<a class="home-deposit-feature-brand" href="/kasinobonukset/#partner-${partner.id}"`), `${context}: ${partner.name} brand must still link to its detailed offer`);
    assertRefLink(card, "home-deposit-feature-ref", partner, context);
  }
  const sportsbook = sportsbookCards(html);
  assert.equal(sportsbook.length, 1, `${context}: homepage feature area must include one distinct iBet sportsbook card`);
  assert.match(sportsbook[0].attrs, /data-sportsbook-offer-id="ibet-sportsbook-50-free-bet"/);
  assert.match(sportsbook[0].html, /VEDONLYÖNTIBONUS – ILMAISVETO[\s\S]*50\s*€ ilmaisveto[\s\S]*Uusille asiakkaille 50\s*€ ilmaisveto vedonlyöntiin\.[\s\S]*Vähintään 25\s*€ talletus ja vähintään yksi vedonlyöntiveto\./);
  assert.ok(sportsbook[0].html.includes('src="assets/logos/partners/ibet.png"') || sportsbook[0].html.includes('src="../assets/logos/partners/ibet.png"'), `${context}: sportsbook card must use the supplied iBet logo`);
  assert.ok(sportsbook[0].html.includes(`href="${expectedIbetSportsbookHref}"`), `${context}: sportsbook card must use the separate free-bet URL`);
  assert.match(sportsbook[0].html, /rel="nofollow sponsored noopener noreferrer"/);
  assert.match(sportsbook[0].html, /aria-label="Hyödynnä iBetin vedonlyöntitarjousta kumppanin sivustolla"/);
  assert.ok(html.indexOf('data-partner-id="ibet"') < html.indexOf('data-sportsbook-offer-id="ibet-sportsbook-50-free-bet"'), `${context}: sportsbook card follows the casino deposit card`);
  assert.doesNotMatch(html, /home-sportsbook-section|home-sportsbook-grid/, `${context}: separate lower sportsbook section must not remain`);
  if (html.includes("Katso talletukseen liittyvät tarjoukset")) {
    assert.match(html, /href="\/kasinobonukset\/"[^>]*>Katso talletukseen liittyvät tarjoukset/, `${context}: shared CTA must continue to link to the bonus page`);
  }
}

function assertQuickOffers(html, context) {
  const rows = quickOffers(html);
  assert.deepEqual(rows.map((row) => row.id), expectedNoDepositIds.map((id) => `${id}-no-deposit-spins`), `${context}: quick offers must follow the five-casino order`);
  for (const row of rows) {
    const offer = data.offerRecords.find((item) => item.id === row.id);
    const casino = data.casinos.find((item) => item.id === offer?.casinoId);
    assert.ok(offer && casino, `${context}: ${row.id} must resolve from central offer data`);
    assert.match(row.html, new RegExp(`<a class="home-quick-offer-link" href="#offer-${casino.id}">`), `${context}: ${casino.name} quick offer must link to its detailed card`);
    assertNoNestedAnchors(row.html, `${context}: ${casino.name} quick offer row`);
    assert.equal((row.html.match(/<a\b/g) || []).length, 2, `${context}: ${casino.name} row must have separate internal and affiliate links`);
    assert.match(row.html, /<\/a><a class="home-quick-offer-ref"[^>]*>Hyödynnä tarjous ↗<\/a><span class="home-quick-offer-badge">EI TALLETUSTA<\/span>/, `${context}: ${casino.name} offer link must sit between its internal link and no-deposit badge`);
    assertRefLink(row.html, "home-quick-offer-ref", casino, context);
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
assert.equal([...home.matchAll(/<a\b[^>]*class="(?:home-quick-offer-ref|home-deposit-feature-ref)"/g)].length, 9, "Static homepage must render five quick-offer CTAs and four feature-card CTAs");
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
const homePartnerBlock = betweenMarkers(home, "HOME-PARTNERS", "deposit-primary");
const homePartnerBlockWithoutIbet = homePartnerBlock
  .replace(/<article class="home-deposit-feature" data-partner-id="ibet">[\s\S]*?<\/article>/, "")
  .replace(/<article class="home-deposit-feature home-sportsbook-feature" data-sportsbook-offer-id="ibet-sportsbook-50-free-bet">[\s\S]*?<\/article>/, "")
  .replace(/\n{2,}$/, "\n");
const legacyHomePartnerBlockWithoutRefLinks = homePartnerBlockWithoutIbet.replace(/<a class="home-deposit-feature-ref"[^>]*>[\s\S]*?<\/a>/g, "");
assert.equal(createHash("sha256").update(legacyHomePartnerBlockWithoutRefLinks).digest("hex"), homePartnerOfferContentSha256, "Existing Ninja/Boost offer content and markup must remain unchanged apart from their CTAs");

assertHomepagePartnerFeatures(home, "static homepage");
assert.match(homePartnerBlock, /data-partner-id="ninjacasino"[\s\S]*?VEDONLYÖNTIBONUS[\s\S]*?Jopa 200 % vedonlyöntibonus/);
assert.match(homePartnerBlock, /data-partner-id="boostcasino"[\s\S]*?100 ilmaiskierrosta ensitalletuksella[\s\S]*?Minimitalletus 30/);
assert.match(homePartnerBlock, /data-partner-id="ibet"[\s\S]*?10 Superkierrosta[\s\S]*?100 % bonus jopa 200/);
const staticSportsbook = sportsbookCards(home);
assert.equal(staticSportsbook.length, 1, "Homepage must show exactly one sportsbook offer");
assert.ok(homePartnerBlock.includes(staticSportsbook[0].html), "Sportsbook card must be inside the first deposit feature grid");
assert.match(staticSportsbook[0].attrs, /data-sportsbook-offer-id="ibet-sportsbook-50-free-bet"/);
assert.match(staticSportsbook[0].html, /50\s*€ ilmaisveto[\s\S]*ensimmäiselle 1\s*000 pelaajalle[\s\S]*25/);
assert.ok(staticSportsbook[0].html.includes(`href="${expectedIbetSportsbookHref}"`));
assert.match(staticSportsbook[0].html, /aria-label="Hyödynnä iBetin vedonlyöntitarjousta kumppanin sivustolla"/);
assert.match(staticSportsbook[0].html, /rel="nofollow sponsored noopener noreferrer"/);
assert.doesNotMatch(staticSportsbook[0].html, /_2lE-aFOTHrMYfmGufRNH9WNd7ZgqdRLk/, "Sportsbook CTA must not use the casino destination");

assert.equal(partnerCards(bonus).length, 5, "Bonus page must have five casino partner cards");
assert.match(bonus, /Vertaa viiden kumppanin talletukseen liittyviä etuja ja ilmoitettuja vähimmäistalletuksia\./);
assert.deepEqual(partnerCards(bonus).map((card) => card.id), expectedPartnerIds, "Bonus page partners must retain their current order");
for (const card of partnerCards(bonus)) {
  const partner = data.casinos.find((item) => item.id === card.id);
  assert.ok(partner && card.html.includes(card.id === "ibet" ? "<span>Hyödynnä tarjous</span>" : `<span>Katso tarjous: ${partner.name}</span>`), `${partner?.name ?? card.id}: CTA must name its destination`);
  assert.doesNotMatch(card.html, /KUMPPANITARJOUS/);
}
assert.equal((bonus.match(/data-partner-group="deposit-all"/g) || []).length, 1, "The five partner cards must be rendered in one grid");
assert.doesNotMatch(bonus, /Coolbet|OlyBet|data-casino-id="(?:spinokkio|pottila|bigwin|pelikaani|pelikioski)"/i, "Bonus page must exclude legacy and no-deposit offers");
assert.doesNotMatch(bonus, /ibet-sportsbook-50-free-bet|record\.ibetaffiliates\.com\/_2lE-aFOTHrN8F8NfJ-N_DWNd7ZgqdRLk/, "Bonus page must not include iBet's sportsbook free bet");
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
assert.match(css, /\.home-quick-offer\s*\{[^}]*grid-template-columns:\s*42px minmax\(0, 1fr\) auto auto/s);
assert.match(css, /\.bonus-landing \.bonus-partner-grid\s*\{[^}]*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/s);
assert.match(css, /@media\s*\(max-width:\s*920px\)\s*\{[^}]*\.bonus-landing \.bonus-partner-grid\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\)/s);
assert.match(css, /\.bonus-landing \.bonus-partner-grid \.partner-card \.card-cta\s*\{[^}]*background:\s*#087a40/s);
assert.match(css, /\.home-page \.hero \.affiliate-disclosure\s*\{[^}]*font-size:\s*12px/s, "Homepage affiliate disclosure must remain readable on mobile");
assert.match(css, /\.bonus-landing \.bonus-hero \.affiliate-disclosure\s*\{[^}]*font-size:\s*12px/s, "Bonus-page affiliate disclosure must remain readable on mobile");
assert.match(css, /\.home-quick-offer-link:focus-visible\s*\{[^}]*outline:\s*3px/s, "Quick offer links need a visible keyboard focus style");
assert.match(css, /\.home-quick-offer-link\s*\{[^}]*grid-column:\s*1\s*\/\s*3;[^}]*width:\s*100%/s, "The internal offer link must span only the logo and offer-summary columns");
assert.match(css, /\.home-quick-offer-ref\s*\{[^}]*min-width:\s*44px;[^}]*min-height:\s*44px;[^}]*color:\s*#fff;[^}]*background:\s*#087a40/s, "Quick offer buttons need a tap-sized green fill and white text");
assert.match(css, /\.home-quick-offer-ref:hover[^}]*background:\s*#066d38/s, "Quick offer buttons need a green hover state");
assert.match(css, /\.home-quick-offer-ref:focus-visible\s*\{[^}]*outline:\s*3px/s, "Quick offer buttons need a visible keyboard focus style");
assert.match(css, /\.home-deposit-feature-ref\s*\{[^}]*min-height:\s*44px;[^}]*color:\s*#fff;[^}]*background:\s*#087a40/s, "Partner offer buttons need a 44px target and matching green fill");
assert.match(css, /\.home-deposit-feature-ref:hover[^}]*background:\s*#066d38/s, "Partner offer buttons need a matching hover state");
const mobileLayoutCss = css.slice(css.lastIndexOf("@media (max-width: 720px)"));
assert.match(mobileLayoutCss, /\.home-quick-offer\s*\{[^}]*grid-template-columns:\s*34px minmax\(0, 1fr\) auto auto/s, "Mobile quick offer rows must reserve separate columns for REF and the badge");
assert.match(mobileLayoutCss, /\.home-deposit-feature-ref\s*\{[^}]*grid-column:\s*2;[^}]*justify-self:\s*start/s, "Mobile partner REF links must stay within and under their own card content");

function runApp(pageType) {
  const homeQuick = { innerHTML: "", querySelector: () => null };
  const homeFeatures = { innerHTML: "", querySelector: () => null };
  const homeSportsbook = { innerHTML: "", querySelector: () => null };
  const homeDepositTitle = { textContent: /<h2 id="home-deposit-title">([^<]*)<\/h2>/.exec(home)?.[1] ?? "" };
  const partnerGrid = { dataset: { partnerGroup: "deposit-all" }, innerHTML: "", querySelector: () => null };
  const nodes = new Map([
    ["[data-home-no-deposit-offers]", homeQuick],
    ['[data-home-partners="deposit-primary"]', homeFeatures],
    ["[data-home-sportsbook-offers]", homeSportsbook],
    ["#home-deposit-title", homeDepositTitle],
    ["[data-brand-name]", null]
  ]);
  const document = {
    documentElement: { dataset: { pageType, assetPrefix: pageType === "bonus-landing" ? "../" : "" }, lang: "" },
    querySelector: (selector) => nodes.get(selector) ?? null,
    querySelectorAll: (selector) => selector === "[data-partner-group]" && pageType === "bonus-landing" ? [partnerGrid] : []
  };
  vm.runInNewContext(read("app.js"), { window: { CASINO_DATA: JSON.parse(JSON.stringify(data)) }, document, Intl, Event });
  return { homeQuick, homeFeatures, homeSportsbook, partnerGrid, homeDepositTitle };
}

const runtimeHomeResult = runApp("home");
assert.equal(runtimeHomeResult.homeDepositTitle.textContent, "Kasino- ja vedonlyöntitarjoukset", "Runtime must retain the combined offer heading from the homepage template");
const runtimeHome = runtimeHomeResult.homeQuick.innerHTML;
const runtimeHomeEnvelope = `<!-- HOME-OFFERS:no-deposit:START -->${runtimeHome}<!-- HOME-OFFERS:no-deposit:END -->`;
assertQuickOffers(runtimeHomeEnvelope, "runtime homepage");
assertHomepagePartnerFeatures(runtimeHomeResult.homeFeatures.innerHTML, "runtime homepage");
assert.equal((runtimeHome.match(/class="home-quick-offer-ref"/g) || []).length + (runtimeHomeResult.homeFeatures.innerHTML.match(/class="home-deposit-feature-ref"/g) || []).length, 9, "Runtime homepage must render five quick-offer CTAs and four feature-card CTAs");
assert.equal(runtimeHomeResult.homeSportsbook.innerHTML, "", "Runtime must not render a duplicate sportsbook section");
const runtimeBonus = runApp("bonus-landing").partnerGrid.innerHTML;
assert.deepEqual(partnerCards(runtimeBonus).map((card) => card.id), expectedPartnerIds, "Runtime bonus grid must render all five casino partners in order");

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
  assert.equal([...generatedHome.matchAll(/<a\b[^>]*class="(?:home-quick-offer-ref|home-deposit-feature-ref)"/g)].length, 9, "Generated homepage must render five quick-offer CTAs and four feature-card CTAs");
  assertOfferCardTargets(generatedHome, "static generator homepage");
  assertHomeDepositHeading(generatedHome, "static generator homepage");
  const generatedPartnerBlock = betweenMarkers(generatedHome, "HOME-PARTNERS", "deposit-primary");
  assertHomepagePartnerFeatures(generatedHome, "static generator homepage");
  const generatedPartnerBlockWithoutIbet = generatedPartnerBlock
    .replace(/<article class="home-deposit-feature" data-partner-id="ibet">[\s\S]*?<\/article>/, "")
    .replace(/<article class="home-deposit-feature home-sportsbook-feature" data-sportsbook-offer-id="ibet-sportsbook-50-free-bet">[\s\S]*?<\/article>/, "")
    .replace(/\n{2,}$/, "\n");
  const generatedLegacyPartnerBlockWithoutRefLinks = generatedPartnerBlockWithoutIbet.replace(/<a class="home-deposit-feature-ref"[^>]*>[\s\S]*?<\/a>/g, "");
  assert.equal(createHash("sha256").update(generatedLegacyPartnerBlockWithoutRefLinks).digest("hex"), homePartnerOfferContentSha256, "Static generator must preserve existing Ninja/Boost content apart from their CTAs");
  assert.deepEqual(partnerCards(generatedBonus).map((card) => card.id), expectedPartnerIds, "Static generator must render the five unified casino bonus cards in order");
  assert.equal(sportsbookCards(generatedHome).length, 1, "Static generator must render the distinct sportsbook card");
  assert.ok(generatedPartnerBlock.includes(sportsbookCards(generatedHome)[0].html), "Static generator must put sportsbook inside the primary feature grid");
  assert.ok(sportsbookCards(generatedHome)[0].html.includes(`href="${expectedIbetSportsbookHref}"`));
  assert.doesNotMatch(generatedBonus, /_2lE-aFOTHrN8F8NfJ-N_DWNd7ZgqdRLk/, "Sportsbook destination must remain absent from the bonus page");
} finally {
  rmSync(tempRoot, { recursive: true, force: true });
}

console.log("Content presentation validation passed: five data-driven homepage rows with separate affiliate REF links, Ninja/Boost REF links in static/generator/runtime output, preserved offer content and internal targets, responsive tap-sized links, and static/runtime parity.");
