import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative) => readFileSync(path.join(root, relative), "utf8");

function parseSemicolonCsv(text) {
  return text.trimEnd().split(/\r?\n/).map((line) => {
    const cells = [];
    let value = "";
    let quoted = false;
    for (let i = 0; i < line.length; i += 1) {
      const char = line[i];
      if (char === '"' && quoted && line[i + 1] === '"') {
        value += '"';
        i += 1;
      } else if (char === '"') {
        quoted = !quoted;
      } else if (char === ";" && !quoted) {
        cells.push(value);
        value = "";
      } else {
        value += char;
      }
    }
    cells.push(value);
    assert.equal(quoted, false, "CSV line has an unterminated quoted field");
    return cells;
  });
}

const offerCsv = parseSemicolonCsv(read("OFFER-DATA-INVENTORY.csv"));
assert.equal(offerCsv.length, 25, "Offer inventory has a header and 24 active offers");
assert.ok(offerCsv.every((row) => row.length === offerCsv[0].length), "Offer inventory rows have a consistent field count");
assert.equal(offerCsv[0][0], "Tarjous-ID");
assert.equal(new Set(offerCsv.slice(1).map((row) => row[0])).size, 24, "Offer inventory IDs are unique");

const casinoContext = { window: {} };
vm.runInNewContext(read("data/casinos.js"), casinoContext);
const casinoData = casinoContext.window.CASINO_DATA;
assert.equal(Object.hasOwn(casinoData.siteConfig, "commercialLinksEnabled"), false, "There is no page-level affiliate activation switch");
const casinosById = new Map(casinoData.casinos.map((casino) => [casino.id, casino]));
const getPath = (object, reference) => [...reference.matchAll(/([^.[\]]+)|\[(\d+)\]/g)]
  .map((match) => match[1] ?? Number(match[2]))
  .reduce((value, key) => value?.[key], object);
assert.equal(JSON.stringify(offerCsv.slice(1).map((row) => row[0])), JSON.stringify(casinoData.offerRecords.map((offer) => offer.id)), "Offer CSV IDs/order must mirror the normalized source model");
for (const [index, offer] of casinoData.offerRecords.entries()) {
  const row = offerCsv[index + 1];
  const casino = casinosById.get(offer.casinoId);
  const sourceCopy = getPath(casino, offer.sourceCopyPath);
  assert.equal(row[1], casino.name, `${offer.id}: inventory operator is stale`);
  assert.equal(row[2], sourceCopy.display || sourceCopy.raw, `${offer.id}: inventory copy differs from its referenced source`);
  assert.equal(row[3], offer.offerType, `${offer.id}: inventory type is stale`);
  assert.equal(row[4], offer.depositRequired === null ? "Tuntematon" : String(offer.depositRequired), `${offer.id}: inventory deposit flag is stale`);
  assert.equal(row[5], offer.freeSpins == null ? "Tuntematon" : String(offer.freeSpins), `${offer.id}: inventory spin count is stale`);
}

const gameCsv = parseSemicolonCsv(read("DEMO-GAME-CONTENT-MATRIX.csv"));
assert.equal(gameCsv.length, 7, "Game matrix has one header and six games");
assert.ok(gameCsv.every((row) => row.length === gameCsv[0].length), "Game matrix rows have a consistent field count");
assert.equal(new Set(gameCsv.slice(1).map((row) => row[0])).size, 6, "Game matrix covers six unique games");
const demoContext = { window: {} };
vm.runInNewContext(read("data/demo-games.js"), demoContext);
const demoGames = demoContext.window.DEMO_GAME_CONFIG.games;
assert.equal(gameCsv.length - 1, Object.keys(demoGames).length, "Demo matrix must cover all configured games");
for (const [gameId, game] of Object.entries(demoGames)) {
  const row = gameCsv.slice(1).find((candidate) => candidate[2] === `https://ilmaiskierrokset.pages.dev/demopelit/${gameId}/`);
  assert.ok(row, `${gameId}: current production route is missing from the game matrix`);
  assert.equal(row[0], game.name, `${gameId}: matrix game name is stale`);
  assert.equal(row[1], game.provider, `${gameId}: matrix provider is stale`);
  assert.equal(row[3], game.slug, `${gameId}: matrix SlotsReach slug is stale`);
  assert.ok(read(`demopelit/${gameId}/index.html`).includes(`data-demo-game-id="${gameId}"`), `${gameId}: page does not match its game config`);
}

const book = read("demopelit/book-of-dead/index.html");
assert.equal((book.match(/<h1\b/g) || []).length, 1);
assert.match(book, /<link rel="canonical" href="https:\/\/ilmaiskierrokset\.pages\.dev\/demopelit\/book-of-dead\/">/);
assert.match(book, /<title>Book of Dead demo ja säännöt \| Kasinotarjoukset<\/title>/);
assert.match(book, /<meta name="description" content="Pelaa Book of Dead -demoa virtuaalikrediiteillä\./);
assert.doesNotMatch(book, /<iframe\b/i, "Book of Dead iframe remains user-initiated");
assert.match(book, /data-play-demo/);
assert.match(book, /id="book-of-dead-guide-title"/);
assert.match(book, /5 kelaa, 3 riviä ja 10 voittolinjaa/);
assert.match(book, /Kolme Scatter-symbolia käynnistää 10 ilmaiskierrosta/);
assert.match(book, /href="https:\/\/www\.playngo\.com\/post\/book-of-dead-walkthrough" target="_blank" rel="noopener noreferrer"/);
assert.match(book, /href="\/artikkelit\/mita-rtp-palautusprosentti-tarkoittaa\/"/);
assert.match(book, /Upotetun version yksityiskohdat voivat poiketa kuvauksesta/);
assert.ok(book.indexOf('class="demo-player-panel"') < book.indexOf('class="demo-game-guide book-start-guide"'), "The playable demo stays ahead of the instructions");
assert.ok(book.indexOf('class="demo-game-guide book-start-guide"') < book.indexOf('class="demo-game-guide book-guide"'), "Launch instructions precede the feature guide");

const app = read("app.js");
assert.match(app, /function renderOfferTermsDisclosures\(\)/);
assert.match(app, /Operaattorin yleiset bonusehdot/);
assert.match(app, /eivät juuri tämän tarjouksen kampanjakohtaiset ehdot/);
assert.match(app, /link\.rel = "noopener noreferrer"/);
assert.match(app, /href="\$\{escapeHtml\(offer\.referralUrl\)\}"/);
assert.match(app, /rel="nofollow sponsored noopener noreferrer"/);
assert.doesNotMatch(app, /commercialLinksEnabled/, "The site-level affiliate toggle must not block current links");
assert.match(app, /officialCampaignTermsVerified === true/);
assert.match(app, /termsSource\?\.campaignSpecific === true/);
assert.doesNotMatch(app, /wagering-free\/i\.test\(casino\.(?:depositOffer|wageringTerms)/, "Marketing copy must not establish a confirmed wagering condition");
assert.match(app, /renderOfferTermsDisclosures\(\);/);
const offerRenderer = read("scripts/render-offers.mjs");
assert.doesNotMatch(offerRenderer, /commercialLinksEnabled/, "Static offer generation must not disable referral links");
assert.match(offerRenderer, /officialCampaignTermsVerified === true/);
assert.match(offerRenderer, /termsSource\?\.campaignSpecific === true/);

const homepage = read("index.html");
const bonusPage = read("kasinobonukset/index.html");
const article100 = read("artikkelit/miksi-100-ilmaiskierrosta-ei-ole-aina-parempi-kuin-20/index.html");
const articleDeposit = read("artikkelit/talletusbonus-miten-se-toimii-kaytannossa/index.html");
assert.match(homepage, /href="\/data\/casinos\.js"|src="data\/casinos\.js"/);
assert.match(bonusPage, /href="\/data\/casinos\.js"|src="\.\.\/data\/casinos\.js"|src="data\/casinos\.js"/);
const article100Main = /<main\b[^>]*>([\s\S]*?)<\/main>/.exec(article100)?.[1] || "";
assert.equal((article100Main.match(/href="\/ilmaiskierrokset\/"/g) || []).length, 1, "The article's contextual link to the free-spins hub remains singular; navigation is validated separately");
assert.equal((articleDeposit.match(/href="https:\/\/ilmaiskierrokset\.pages\.dev\/kasinobonukset\/"/g) || []).length, 1, "Bonus comparison link remains singular");

console.log("Beta product validation passed: inventories match both data models, Book of Dead pilot, terms UI, CTA renderer, and the two contextual article links.");
