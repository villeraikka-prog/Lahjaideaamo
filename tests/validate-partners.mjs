import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative) => readFileSync(path.join(root, relative), "utf8");
const baseline = JSON.parse(read("tests/fixtures/affiliate-url-baseline.json"));
const dataContext = { window: {} };
vm.runInNewContext(read("data/casinos.js"), dataContext);
const data = dataContext.window.CASINO_DATA;

const expected = {
  ninjacasino: {
    name: "Ninja Casino",
    group: "pikakasinot",
    priority: 1,
    href: "https://record.ncepartners.com/_cqXVmqhwaATE2r385jyHGGNd7ZgqdRLk/1",
    source: "partner-assets/incoming/ninja-casino/logo-transparent.png",
    width: 607,
    height: 181
  },
  boostcasino: {
    name: "Boost Casino",
    group: "pikakasinot",
    priority: 2,
    href: "https://record.ncepartners.com/_cqXVmqhwaASxlgijwzRoUWNd7ZgqdRLk/1",
    source: "partner-assets/incoming/boost-casino/logo-black.png",
    width: 1044,
    height: 371
  },
  ibet: {
    name: "iBet",
    group: "muut-nettikasinot",
    priority: 3,
    href: "https://record.ibetaffiliates.com/_2lE-aFOTHrMYfmGufRNH9WNd7ZgqdRLk/1/",
    sportsbookHref: "https://record.ibetaffiliates.com/_2lE-aFOTHrN8F8NfJ-N_DWNd7ZgqdRLk/1/",
    source: "assets/logos/partners/ibet.png",
    width: 399,
    height: 300,
    sha256: "DF957F4A3E1CCC276BE06CC83F692766A9CACEEC8AA54B1CA770180D919211FA"
  },
  bitkingz: {
    name: "BitKingz",
    group: "muut-nettikasinot",
    priority: 4,
    href: "https://www.bitkingzmedia.com/amsnnfgzk",
    source: "partner-assets/incoming/bitkingz/logo-on-light-background.png",
    width: 470,
    height: 163
  },
  luckywins: {
    name: "Lucky Wins!",
    group: "muut-nettikasinot",
    priority: 5,
    href: "https://playluckywins.com/jba908bb9",
    source: "partner-assets/incoming/lucky-wins/logo-black-on-white.png",
    width: 423,
    height: 300
  },
  luckyspins: {
    name: "Lucky Spins",
    group: "muut-nettikasinot",
    href: null,
    source: "partner-assets/incoming/lucky-spins/logo-dark-gray.png",
    width: 600,
    height: 101
  }
};

function extractPartnerCards(html) {
  return [...html.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)]
    .filter((match) => /\bclass="[^"]*\bpartner-card\b/.test(match[1]))
    .map((match) => ({
      className: /\bclass="([^"]*)"/.exec(match[1])?.[1] ?? "",
      id: /\bdata-partner-id="([^"]+)"/.exec(match[1])?.[1] ?? "",
      html: match[0],
      content: match[2]
    }));
}

function extractLegacyCtas(html, route) {
  const ctas = [];
  for (const card of html.matchAll(/<article class="casino-card" data-casino-id="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)) {
    for (const match of card[2].matchAll(/<a class="card-cta" href="([^"]+)"([^>]*)>([\s\S]*?)<\/a>/g)) {
      const attrs = match[2];
      ctas.push({
        route,
        casinoId: card[1],
        href: match[1],
        label: match[3].replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(),
        target: /\btarget="([^"]*)"/.exec(attrs)?.[1] ?? null,
        rel: /\brel="([^"]*)"/.exec(attrs)?.[1] ?? null,
        markup: match[0].replace(/\r\n/g, "\n")
      });
    }
  }
  return ctas;
}

function extractComparisonCards(html) {
  return [...html.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)]
    .filter((match) => /\bclass="[^"]*\boffer-comparison-card\b/.test(match[1]))
    .map((match) => ({ id: /\bdata-offer-id="([^"]+)"/.exec(match[1])?.[1] ?? "", html: match[0] }));
}

function assertOldCtasUnchanged(actual, route, allowedIds = null) {
  const expectedCtas = baseline.ctas.filter((cta) => cta.route === route && (!allowedIds || allowedIds.has(cta.casinoId)));
  assert.equal(actual.length, expectedCtas.length, `${route}: old CTA count changed`);
  for (const expectedCta of expectedCtas) {
    const rendered = actual.find((cta) => cta.casinoId === expectedCta.casinoId);
    assert.ok(rendered, `${route}: ${expectedCta.casinoId} CTA is missing`);
    for (const field of ["href", "target", "rel"]) {
      assert.equal(rendered[field], expectedCta[field], `${route}: ${expectedCta.casinoId} CTA ${field} changed`);
    }
    const casino = data.casinos.find(({ id }) => id === expectedCta.casinoId);
    assert.equal(rendered.label, `Katso tarjous: ${casino.name} ↗`, `${route}: ${expectedCta.casinoId} CTA must name its destination`);
  }
}

const partners = data.casinos.filter((record) => record.partnerGroup);
const campaignOffers = data.offerRecords.filter((record) => record.placement === "partner-card");
assert.equal(partners.length, 6, "Expected six partner profiles in the canonical casino records");
assert.equal(campaignOffers.length, 6, "Expected Ninja, Boost, iBet, BitKingz, and both Lucky Wins offers on partner cards");
assert.equal(campaignOffers.filter(({ casinoId }) => casinoId === "bitkingz").length, 1, "BitKingz has one structured campaign offer");
assert.equal(campaignOffers.filter(({ casinoId }) => casinoId === "luckywins").length, 2, "Lucky Wins has two structured alternative packages");
assert.equal(campaignOffers.filter(({ casinoId }) => casinoId === "luckyspins").length, 0, "Lucky Spins has no supplied offer");
assert.equal(campaignOffers.filter(({ casinoId }) => casinoId === "ibet").length, 1, "iBet casino offer is separate from its homepage sportsbook offer");
assert.equal(new Set(partners.map((record) => record.id)).size, 6, "Partner IDs must be unique");
assert.equal(Object.hasOwn(data.siteConfig, "commercialLinksEnabled"), false, "No site-level affiliate switch may exist");
for (const [id, values] of Object.entries(expected)) {
  const partner = partners.find((record) => record.id === id);
  assert.ok(partner, `${id}: partner record is missing`);
  assert.equal(partner.name, values.name);
  assert.equal(partner.partnerGroup, values.group);
  assert.equal(partner.depositOfferPriority, values.priority, `${id}: central deposit offer priority changed`);
  assert.equal(partner.referralUrl ?? null, values.href, `${id}: affiliate URL differs from supplied value`);
  assert.equal(partner.displayEnabled, false, `${id}: partner must not enter offer-card rendering`);
  for (const key of ["registrationOffer", "depositOffer", "depositOffers", "minimumDeposit"]) {
    assert.equal(Object.hasOwn(partner, key), false, `${id}: no unprovided offer field may be added`);
  }
  assert.ok(partner.logo && existsSync(path.join(root, partner.logo)), `${id}: selected logo file is missing`);
  assert.equal(partner.logoWidth, values.width, `${id}: source image width mismatch`);
  assert.equal(partner.logoHeight, values.height, `${id}: source image height mismatch`);
  const source = readFileSync(path.join(root, values.source));
  const copy = readFileSync(path.join(root, partner.logo));
  assert.deepEqual(copy, source, `${id}: selected usage logo must be an unchanged copy of its supplied source`);
  assert.equal(source.subarray(1, 4).toString("ascii"), "PNG", `${id}: supplied logo is not a PNG file`);
  assert.equal(source.readUInt32BE(16), values.width, `${id}: actual PNG width mismatch`);
  assert.equal(source.readUInt32BE(20), values.height, `${id}: actual PNG height mismatch`);
  if (values.sha256) assert.equal(createHash("sha256").update(source).digest("hex").toUpperCase(), values.sha256, `${id}: supplied logo bytes changed`);
  if (["ninjacasino", "boostcasino", "bitkingz"].includes(id)) {
    assert.ok(partner.campaignOfferCopy?.display && partner.campaignOfferCopy?.raw, `${id}: supplied campaign copy is missing`);
    assert.equal(data.offerRecords.filter((offer) => offer.casinoId === id).length, 1, `${id}: expected exactly one structured offer`);
  } else if (id === "luckywins") {
    assert.equal(partner.campaignOfferCopy.length, 2, "Lucky Wins must retain two source offer descriptions");
    assert.equal(data.offerRecords.filter((offer) => offer.casinoId === id).length, 2, `${id}: expected two structured alternative offers`);
  } else if (id === "ibet") {
    assert.ok(partner.campaignOfferCopy?.display && partner.campaignOfferCopy?.raw, "iBet casino campaign copy is missing");
    assert.ok(partner.sportsbookOfferCopy?.display && partner.sportsbookOfferCopy?.raw, "iBet sportsbook copy is missing");
    assert.equal(partner.sportsbookReferralUrl, values.sportsbookHref, "iBet sportsbook affiliate URL differs from supplied value");
    assert.equal(data.offerRecords.filter((offer) => offer.casinoId === id).length, 2, "iBet has separate casino and sportsbook offer records");
  } else {
    assert.equal(data.offerRecords.some((offer) => offer.casinoId === id), false, `${id}: no campaign offer was supplied in this task`);
  }
}

const homepageLegacyCtaIds = new Set(["spinfever"]);
assertOldCtasUnchanged(extractLegacyCtas(read("index.html"), "/"), "/", homepageLegacyCtaIds);
assert.equal(extractLegacyCtas(read("kasinobonukset/index.html"), "/kasinobonukset/").length, 0, "Bonus page must not render the legacy category casino cards");

const tempRoot = mkdtempSync(path.join(os.tmpdir(), "ilmaiskierrokset-partner-render-"));
try {
  for (const relative of ["index.html", "kasinobonukset/index.html", "scripts/render-offers.mjs", "data/casinos.js"]) {
    const destination = path.join(tempRoot, relative);
    mkdirSync(path.dirname(destination), { recursive: true });
    cpSync(path.join(root, relative), destination);
  }
  execFileSync(process.execPath, [path.join(tempRoot, "scripts/render-offers.mjs")], { cwd: tempRoot, stdio: "ignore" });
  assertOldCtasUnchanged(extractLegacyCtas(readFileSync(path.join(tempRoot, "index.html"), "utf8"), "/"), "/", homepageLegacyCtaIds);
  assert.equal(extractLegacyCtas(readFileSync(path.join(tempRoot, "kasinobonukset/index.html"), "utf8"), "/kasinobonukset/").length, 0, "Generated bonus page must not restore legacy category cards");
  const bonusHtml = readFileSync(path.join(tempRoot, "kasinobonukset/index.html"), "utf8");
  const cards = extractPartnerCards(bonusHtml);
  assert.equal(cards.length, 5, "Only the five partners with supplied casino affiliate links are public bonus cards");
  assert.deepEqual(cards.map(({ id }) => id), ["ninjacasino", "boostcasino", "ibet", "bitkingz", "luckywins"], "Deposit partner groups must render in priority order");
  assert.equal(cards.some(({ id }) => id === "luckyspins"), false, "Lucky Spins must remain hidden until a link is supplied");
  for (const card of cards) {
    const cardText = card.html.replace(/\u00a0/g, " ");
    const partner = partners.find((record) => record.id === card.id);
    const source = expected[card.id];
    assert.ok(partner && source, `${card.id}: generated card has no matching source record`);
    assert.match(card.html, new RegExp(`href="${source.href.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
    assert.match(card.html, /target="_blank" rel="nofollow sponsored noopener noreferrer"/);
    assert.match(card.html, /class="card-cta partner-card-cta"/);
    assert.match(card.html, /loading="lazy" decoding="async"/);
    assert.match(card.html, new RegExp(`alt="${partner.logoAlt}"`));
    assert.match(card.html, new RegExp(`width="${source.width}" height="${source.height}"`));
    assert.match(card.html, new RegExp(`<h4>${source.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</h4>`));
    assert.ok(card.html.includes(card.id === "ibet" ? `<span>Hyödynnä tarjous</span>` : `<span>Katso tarjous: ${partner.name}</span>`), `${card.id} CTA must name the casino offer`);
    if (card.id === "ninjacasino") {
      assert.match(card.html, /VEDONLYÖNTIBONUS/);
      assert.match(card.html, /Tervetuliaisbonus – jopa 200 %/);
      for (const exact of ["10 € bonus · 100 %", "30 € bonus · 150 %", "60 € bonus · 200 %", "Kierrätys 1x · kierrätettävä summa 20 €", "Kierrätys 5x · kierrätettävä summa 250 €", "Kierrätys 10x · kierrätettävä summa 900 €"]) {
        assert.ok(cardText.includes(exact), `Ninja card must show ${exact}`);
      }
      assert.match(card.html, /Vedonlyöntibonus – ei käytettävissä kasinopeleissä\./);
      assert.match(card.html, /Tarjouksen ehdot/);
      assert.match(card.html, /10\.1\.2027 klo 23:59/);
      assert.match(card.html, /30 päivän kuluessa/);
    } else if (card.id === "boostcasino") {
      for (const required of ["100 ilmaiskierrosta", "Razor Ways", "Minimitalletus", "30x voitoista", "Enimmäisnosto", "100 kierroksen laskennallinen yhteisarvo on 20 €", "Se ei ole taattu voitto", "Pelit, jotka eivät kerrytä kierrätystä"]) {
        assert.ok(cardText.includes(required), `Boost card or terms must show ${required}`);
      }
      assert.match(card.html, /30x kierrätys koskee ilmaiskierroksilla syntyneitä voittoja/);
      assert.doesNotMatch(card.html, /30\s*[×x]\s*20\s*€|600\s*€/);
      assert.match(card.html, /enimmäispanos/i);
      assert.match(card.html, /Razor Ways -pelin sivu/);
      assert.match(card.html, /Boost Casinon yleiset ehdot/);
      const excluded = [...card.html.matchAll(/<ul class="partner-excluded-games">([\s\S]*?)<\/ul>/g)];
      assert.equal(excluded.length, 1, "Boost terms must include the full excluded-games disclosure");
      assert.equal((excluded[0][1].match(/<li>/g) || []).length, 203, "Boost excluded-games disclosure must render the complete supplied list");
    } else if (card.id === "ibet") {
      for (const required of ["10 Superkierrosta", "100 % bonus jopa 200 €", "Ensimmäinen talletus · vähintään 10 €", "Toinen talletus · vähintään 20 €", "Gates of Olympus", "100 € talletus + 100 € bonus = 200 € pelattavaa", "40x kierrätystä", "2 000 €", "Neteller ja Skrill"]) {
        assert.ok(cardText.includes(required), `iBet casino card must show ${required}`);
      }
      assert.equal((card.html.match(/class="card-cta partner-card-cta"/g) || []).length, 1, "iBet casino card has one casino-only CTA");
      assert.match(card.html, /aria-label="Hyödynnä iBetin kasinotarjous kumppanin sivustolla"/);
      assert.doesNotMatch(card.html, /50 € ilmaisveto|ensimmäiselle 1 000 pelaajalle/, "iBet sportsbook offer must not appear on the casino bonus card");
    } else if (card.id === "bitkingz") {
      assert.match(card.html, /TALLETUSBONUS \+ ILMAISKIERROKSET/);
      assert.match(card.html, /150 % bonus \+ 100 ilmaiskierrosta/);
      for (const required of ["Minimitalletus", "20 €", "Maksimibonus", "1 000 €", "150 %", "100 ilmaiskierrosta", "Bonuskoodi", "BK1", "45x", "50 päivässä 2 päivän ajan", "John Hunter and the Mayan Gods", "Pragmatic Play"]) {
        assert.ok(cardText.includes(required), `BitKingz card or terms must show ${required}`);
      }
      for (const required of ["koskee vain ensimmäistä talletusta", "24 tunnin kuluessa", "voimassaoloaika on 7 päivää", "1 kuukausi", "toisessa tuetussa pelissä", "tuplauksen jälkeiset panokset"]) {
        assert.ok(cardText.includes(required), `BitKingz terms must show ${required}`);
      }
      assert.match(card.html, /<summary>Tarjouksen ehdot<\/summary>/);
      assert.equal((card.html.match(/class="card-cta partner-card-cta"/g) || []).length, 1, "BitKingz has one CTA");
    } else if (card.id === "luckywins") {
      assert.match(card.html, /Valitse palkintosi/);
      assert.equal((card.html.match(/class="partner-package-option"/g) || []).length, 2, "Lucky Wins shows two options inside one partner card");
      assert.equal((card.html.match(/class="card-cta partner-card-cta"/g) || []).length, 1, "Both packages share one Lucky Wins CTA");
      for (const required of ["Vaihtoehto A", "Vaihtoehto B", "100 % talletusbonus + 100 ilmaiskierrosta", "150 % talletusbonus + 100 ilmaiskierrosta + cashback", "20 €", "100 €", "100 %", "150 %", "1 000 €", "1 500 €", "100 × 0,10 €", "5 % päivässä", "7 päivää", "Bonuksen kierrätysvaatimus: 40x", "Voittokatto: 5x bonus", "bonus lisätään automaattisesti", "bonuskoodia tarvita", "Gold Rush with Johnny Cash", "Big Bass Splash", "peli määräytyy sijainnin mukaan"]) {
        assert.ok(cardText.includes(required), `Lucky Wins card must show ${required}`);
      }
      assert.doesNotMatch(card.html, /kierrätyksen laskentapohjaa ei ole ilmoitettu|erillisiä kierrätysehtoja ei ole ilmoitettu/i, "Do not expose missing-term placeholders");
      assert.match(card.html, /<summary>Tarjouksen ehdot<\/summary>/);
    } else {
      assert.doesNotMatch(card.content, /\d+\s*€|ilmaiskierro|talletusbonus|kierrätys|RTP|kampanja/i, `${card.id}: no unsupported offer claim should appear`);
    }
  }
  assert.doesNotMatch(bonusHtml, /Coolbet|OlyBet|data-casino-id="(?:spinokkio|pottila|bigwin|pelikaani|pelikioski)"/i, "Bonus landing must exclude legacy and no-deposit offers");
  const homepageHtml = readFileSync(path.join(tempRoot, "index.html"), "utf8");
  const homepageFeatures = [...homepageHtml.matchAll(/<article class="home-deposit-feature" data-partner-id="([^"]+)">([\s\S]*?)<\/article>/g)];
  const featuredHomepageRecords = data.offerRecords.filter((offer) => offer.placement === "partner-card"
    && (offer.offerType === "sportsbook-deposit-bonus"
      || offer.offerType === "deposit-required-free-spins"
      || offer.presentationType === "ibet-casino-two-stage"));
  const featuredHomepageIds = [...new Set(featuredHomepageRecords.map((offer) => offer.casinoId))]
    .sort((a, b) => (data.casinos.find((casino) => casino.id === a)?.depositOfferPriority ?? Number.MAX_SAFE_INTEGER)
      - (data.casinos.find((casino) => casino.id === b)?.depositOfferPriority ?? Number.MAX_SAFE_INTEGER));
  assert.deepEqual(homepageFeatures.map((match) => match[1]), featuredHomepageIds, "Homepage partner cards must follow supported offer types in central data");
  assert.match(homepageFeatures[0][2], /Jopa 200 % vedonlyöntibonus[\s\S]*10\s*€ talletus[\s\S]*10\s*€ bonus[\s\S]*20\s*€ talletus[\s\S]*30\s*€ bonus[\s\S]*30\s*€ talletus[\s\S]*60\s*€ bonus[\s\S]*urheiluvedonlyöntiin/i);
  assert.match(homepageFeatures[1][2], /100 ilmaiskierrosta ensitalletuksella[\s\S]*Razor Ways[\s\S]*Minimitalletus 30\s*€/i);
  assert.match(homepageFeatures[2][2], /10 Superkierrosta[\s\S]*100 % bonus jopa 200\s*€[\s\S]*Ensimmäinen talletus 10\s*€ talletus[\s\S]*Toinen talletus 20\s*€ talletus/);
  const sportsbookCard = /<article class="home-deposit-feature home-sportsbook-feature" data-sportsbook-offer-id="ibet-sportsbook-50-free-bet">[\s\S]*?<\/article>/.exec(homepageHtml)?.[0] ?? "";
  assert.ok(sportsbookCard, "Homepage must render the iBet sportsbook offer as a separate feature card");
  const primaryBlockStart = homepageHtml.indexOf("<!-- HOME-PARTNERS:deposit-primary:START -->");
  const primaryBlockEnd = homepageHtml.indexOf("<!-- HOME-PARTNERS:deposit-primary:END -->");
  assert.ok(homepageHtml.indexOf(sportsbookCard) > primaryBlockStart && homepageHtml.indexOf(sportsbookCard) < primaryBlockEnd, "Sportsbook card must be inside the first-view right-hand offer group");
  assert.ok(homepageHtml.indexOf('<section class="home-offer-group home-partner-offer-group"') < primaryBlockStart, "Right-hand offer group must begin alongside the no-deposit group");
  assert.match(sportsbookCard, /VEDONLYÖNTIBONUS – ILMAISVETO[\s\S]*50\s*€ ilmaisveto[\s\S]*Uusille asiakkaille 50\s*€ ilmaisveto vedonlyöntiin\.[\s\S]*Vähintään 25\s*€ talletus ja vähintään yksi vedonlyöntiveto\./);
  assert.match(sportsbookCard, /href="https:\/\/record\.ibetaffiliates\.com\/_2lE-aFOTHrN8F8NfJ-N_DWNd7ZgqdRLk\/1\/"[\s\S]*rel="nofollow sponsored noopener noreferrer"[\s\S]*aria-label="Hyödynnä iBetin vedonlyöntitarjousta kumppanin sivustolla"/);
  assert.doesNotMatch(homepageHtml, /home-sportsbook-section|home-sportsbook-grid|Vedonlyöntibonukset/);
  const expectedHomepageOffers = data.offerRecords.filter((offer) => ["main", "deposit-add-on"].includes(offer.placement)
    && ["no-deposit-free-spins", "deposit-linked-free-spins"].includes(offer.offerType));
  const homepageComparisonCards = extractComparisonCards(homepageHtml);
  assert.equal(homepageComparisonCards.length, expectedHomepageOffers.length, "Homepage comparison must render every central main/add-on offer");
  assert.deepEqual(
    homepageComparisonCards.filter(({ id }) => data.offerRecords.find((offer) => offer.id === id)?.placement === "main").map(({ id }) => id),
    [...expectedHomepageOffers].filter((offer) => offer.placement === "main").map((offer) => offer.id),
    "Homepage main offers must follow central data"
  );
  for (const offer of expectedHomepageOffers) {
    const card = homepageComparisonCards.find(({ id }) => id === offer.id);
    assert.ok(card, `${offer.id}: homepage comparison card missing`);
    assert.match(card.html, offer.depositRequiredForMainOffer === false ? /EI TALLETUSTA/ : /Erillinen lisäetu/);
  }
  assert.match(homepageHtml, /href="#ilmaiskierrokset"/);
  assert.match(homepageHtml, /href="\/tyokalut\/ilmaiskierroslaskuri\/"[^>]*>Laske kierrosten nimellisarvo ja kierrätysvaatimus/);
  assert.match(homepageHtml, /<h1 id="no-deposit-offers-title">Ilmaiskierrokset ilman talletusta<\/h1>/);
  assert.match(homepageHtml, /<h2 id="home-partner-offers-title">Muut tarjoukset<\/h2>/);
  assert.doesNotMatch(homepageHtml, /<section class="hero"|hero-slot-machine|Vertaile tarjouksia|Vertaa viittä tarjousta|Viisi tarjousta samalla pääedulla/);
  assert.match(homepageHtml, /href="\/kasinobonukset\/"[^>]*>Katso talletusbonukset ja kumppanitarjoukset/);
  assert.doesNotMatch(homepageHtml, /home-secondary-offers-section/, "Homepage must not repeat the same partner offers in a lower section");
  const stylesheet = read("styles.css");
  assert.match(stylesheet, /\.partner-card-logo img\s*\{[^}]*object-fit:\s*contain/s, "Partner logos must preserve aspect ratio");
  assert.match(stylesheet, /@media\s*\(max-width:\s*720px\)[\s\S]*?\.partner-grid\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/, "Partner grid must collapse to one mobile column");
  assert.doesNotMatch(bonusHtml, /commercialLinksEnabled/);

  const runtimeHtml = renderPartnersWithApp(data, read("app.js"));
  const normalize = (value) => value.replace(/\s+/g, " ").trim();
  const staticCards = new Map(cards.map(({ id, html }) => [id, normalize(html)]));
  const runtimeCards = new Map(extractPartnerCards(runtimeHtml).map(({ id, html }) => [id, normalize(html)]));
  assert.deepEqual([...runtimeCards.keys()].sort(), [...staticCards.keys()].sort(), "Static and runtime partner card sets must match");
  for (const [id, html] of staticCards) assert.equal(runtimeCards.get(id), html, `${id}: static generator and app.js markup differ`);
} finally {
  rmSync(tempRoot, { recursive: true, force: true });
}

function renderPartnersWithApp(casinoData, appSource) {
  const grids = ["deposit-primary", "deposit-secondary"].map((partnerGroup) => ({
    dataset: { partnerGroup },
    innerHTML: "",
    querySelector: () => null
  }));
  const document = {
    documentElement: { dataset: { pageType: "bonus-landing", assetPrefix: "../" }, lang: "" },
    querySelector: () => null,
    querySelectorAll: (selector) => selector === "[data-partner-group]" ? grids : []
  };
  vm.runInNewContext(appSource, { window: { CASINO_DATA: casinoData }, document });
  return grids.map((grid) => grid.innerHTML).join("\n");
}

console.log("Partner validation passed: five ordered bonus cards, aligned homepage partner offers, all 10 central homepage free-spin records, exact affiliate anchors, offer details, runtime/static parity, and preserved SpinFever CTA.");
