import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const origin = "https://ilmaiskierrokset.pages.dev";
const expectedGames = [
  { id: "book-of-dead", route: "/demopelit/book-of-dead/", slug: "book-of-dead-playn-go", title: "Book of Dead", h1: "Book of Dead demo – pelaa ilmaiseksi", provider: "Play’n GO", sourceHost: "playngo.com", marker: "Tomb toimii Wild- ja Scatter-symbolina" },
  { id: "gonzos-quest", route: "/demopelit/gonzos-quest/", slug: "gonzos-quest-netent", title: "Gonzo’s Quest", h1: "Gonzo’s Quest demo – kokeile Avalanchea", provider: "NetEnt", sourceHost: "games.evolution.com", marker: "Avalanche: yksi kierros voi jatkua" },
  { id: "sweet-bonanza", route: "/demopelit/sweet-bonanza/", slug: "sweet-bonanza-pragmatic-play", title: "Sweet Bonanza", h1: "Sweet Bonanza demo – kokeile peliä ilmaiseksi", provider: "Pragmatic Play", sourceHost: "pragmaticplay.com", marker: "Symbolit eivät vaadi tavallista voittolinjaa" },
  { id: "gates-of-olympus-2500", route: "/demopelit/gates-of-olympus-2500/", slug: "gates-of-olympus-2500-pragmatic-play", title: "Gates of Olympus 2500", h1: "Gates of Olympus 2500 demo – kokeile ilmaiseksi", provider: "Pragmatic Play", sourceHost: "pragmaticplay.com", marker: "Putoavat symbolit rakentavat kierroksen" },
  { id: "big-bamboo-2", route: "/demopelit/big-bamboo-2/", slug: "big-bamboo-2-push-gaming", title: "Big Bamboo 2", h1: "Big Bamboo 2 demo – tutustu pelin mekaniikkaan", provider: "Push Gaming", sourceHost: "pushgaming.com", marker: "Paljastuminen on mekaniikan ydin" },
  { id: "money-train-5", route: "/demopelit/money-train-5/", slug: "money-train-5-relax-gaming", title: "Money Train 5", h1: "Money Train 5 demo – kokeile virtuaalikrediiteillä", provider: "Relax Gaming", sourceHost: "relax-gaming.com", marker: "Hahmot tekevät ominaisuuksista tunnistettavia" }
];

const configPath = path.join(root, "data/demo-games.js");
const configSource = readFileSync(configPath, "utf8");
assert.equal((configSource.match(/sr_live_[A-Za-z0-9]+/g) || []).length, 1, "Keep the existing embed token in one central location");
const configContext = { window: {} };
vm.runInNewContext(configSource, configContext, { filename: "data/demo-games.js" });
const config = configContext.window.DEMO_GAME_CONFIG;
assert.equal(config.embedBaseUrl, "https://slotsreach.com/api/embed");
assert.match(config.embedToken, /^sr_live_[A-Za-z0-9]+$/);
assert.deepEqual(Object.keys(config.games).sort(), expectedGames.map(({ id }) => id).sort());

const gameScript = readFileSync(path.join(root, "demopelit/game.js"), "utf8");
const demoStyles = readFileSync(path.join(root, "demopelit/demo-games.css"), "utf8");
const listingPath = path.join(root, "demopelit/index.html");
const listing = readFileSync(listingPath, "utf8");
assert.match(listing, new RegExp(`<link rel="canonical" href="${origin.replaceAll(".", "\\.")}\/demopelit\/">`));
assert.match(listing, /<title>Ilmaiset kolikkopelit demotilassa – 6 peliä \| Kasinotarjoukset<\/title>/);
assert.match(listing, /<meta name="description" content="[^"]+">/);
assert.match(listing, /<h1>Ilmaiset kolikkopelit – kokeile kuutta demoa<\/h1>/);
assert.match(listing, /Kuusi demopeliä/);
assert.equal((listing.match(/data-demo-game-card\b/g) || []).length, 6, "Render six searchable game cards");
assert.equal((listing.match(/<img\b/g) || []).length, 0, "The listing has no decorative game images");
assert.equal((listing.match(/class="demo-game-cta"/g) || []).length, 6, "Each compact game card has a demo link");
for (const game of expectedGames) assert.match(listing, new RegExp(`href="${game.route.replaceAll("/", "\\/")}"`), `${game.title} is linked from the static catalogue`);
assert.match(listing, /type="search"[^>]*data-demo-search/);
assert.match(listing, /data-demo-provider/);
assert.match(listing, /data-demo-results role="status" aria-live="polite"/);
assert.match(listing, /Mitä kolikkopelien demotilassa voi kokeilla\?/);
assert.match(listing, /class="demo-faq-list"[\s\S]*?<details>/);
assert.match(listing, /href="\/artikkelit\/ilmaiskierrosten-voitot\/"/);
assert.doesNotMatch(listing, /assets\/demo-games\/|demo-game-card-image|demo-games-hero-visual/);
assert.doesNotMatch(listing, /<iframe\b/i, "The listing must not load game embeds");
assert.match(listing, /href="\/kasinobonukset\/"/);
assert.match(listing, /href="\/artikkelit\/mita-rtp-palautusprosentti-tarkoittaa\/"/);
assert.match(listing, /href="\/artikkelit\/mita-volatiliteetti-tarkoittaa-kolikkopeleissa\/"/);
assertLocalResources(listing, "Demo listing");
assert.match(demoStyles, /\.demo-games-hero-inner \{ display: block; \}/, "The listing hero is a single column");
assert.doesNotMatch(demoStyles, /demo-games-hero-visual|demo-game-card-image|demo-game-intro-visual/);
assert.match(demoStyles, /@media \(max-width: 720px\)[\s\S]*\.demo-player-launch \{ display: grid; width: 100%; grid-template-columns: 1fr;[\s\S]*\.demo-player-guide-arrow \{[^}]*transform: rotate\(90deg\); \}/, "Mobile guide stacks above Play Demo with a downward arrow");
assert.match(demoStyles, /@media \(max-width: 920px\)[\s\S]*\.demo-catalog-controls \{ grid-template-columns: 1fr;/, "Catalogue controls stack responsively");
assert.ok(!existsSync(path.join(root, "assets/demo-games")), "The removed custom game illustrations are no longer present");

function routeFile(route) {
  const relative = decodeURIComponent(route.replace(/^\//, ""));
  return path.join(root, relative, "index.html");
}

function localTarget(reference) {
  const url = new URL(reference, origin);
  assert.equal(url.origin, origin, `Unexpected external local asset: ${reference}`);
  const pathname = decodeURIComponent(url.pathname);
  return pathname.endsWith("/")
    ? path.join(root, pathname.replace(/^\//, ""), "index.html")
    : path.join(root, pathname.replace(/^\//, ""));
}

function assertLocalResources(html, label) {
  for (const match of html.matchAll(/\b(?:src|href)="(\/[^"#?]*)/g)) {
    const reference = match[1];
    assert.ok(existsSync(localTarget(reference)), `${label} has a missing local resource or route: ${reference}`);
  }
}

function createHarness(gameId, activateWith) {
  const handlers = { play: {}, center: {}, fullscreen: {}, frame: {} };
  let fullscreenRequested = false;
  const playButton = { disabled: false, textContent: "Pelaa demoa", addEventListener: (name, fn) => { handlers.play[name] = fn; } };
  const centeredPlayButton = { disabled: false, addEventListener: (name, fn) => { handlers.center[name] = fn; } };
  const fullscreenButton = { disabled: true, addEventListener: (name, fn) => { handlers.fullscreen[name] = fn; } };
  const status = { dataset: {}, textContent: "" };
  const playGuide = { hidden: false };
  const playerPanel = { dataset: {} };
  const stage = { child: null, replaceChildren: (child) => { stage.child = child; } };
  const document = {
    documentElement: { dataset: { demoGameId: gameId } },
    querySelector(selector) {
      return ({ "[data-play-demo]": playButton, "[data-play-demo-center]": centeredPlayButton, "[data-fullscreen]": fullscreenButton, "[data-game-stage]": stage, "[data-game-status]": status, "[data-play-guide]": playGuide, "[data-demo-player]": playerPanel })[selector] || null;
    },
    createElement(tag) {
      assert.equal(tag, "iframe");
      return {
        tagName: tag, attributes: {}, listeners: {}, className: "", title: "", src: "",
        setAttribute(name, value) { this.attributes[name] = value; },
        addEventListener(name, fn) { this.listeners[name] = fn; },
        requestFullscreen() { fullscreenRequested = true; return Promise.resolve(); }
      };
    }
  };
  const window = {
    DEMO_GAME_CONFIG: config,
    clearTimeout() {},
    setTimeout() { return 1; }
  };
  vm.runInNewContext(gameScript, { document, window }, { filename: "demopelit/game.js" });
  assert.equal(stage.child, null, `${gameId} iframe is not created before the button is pressed`);
  handlers[activateWith].click();
  assert.equal(stage.child?.tagName, "iframe");
  assert.equal(status.dataset.state, "loading");
  assert.equal(status.textContent, `Ladataan ${config.games[gameId].name} -demopeliä…`);
  assert.equal(playGuide.hidden, true, "The instruction disappears after the game starts loading");
  assert.equal(playerPanel.dataset.started, "true");
  assert.equal(playButton.disabled, true);
  return { frame: stage.child, playButton, centeredPlayButton, fullscreenButton, status, stage, handlers, fullscreenRequested: () => fullscreenRequested };
}

const uniqueTitles = new Set();
const uniqueDescriptions = new Set();
for (const expected of expectedGames) {
  const htmlPath = routeFile(expected.route);
  assert.ok(existsSync(htmlPath), `Missing page: ${expected.route}`);
  const html = readFileSync(htmlPath, "utf8");
  const canonical = `${origin}${expected.route}`;
  assert.match(html, new RegExp(`<html lang="fi"[^>]*data-page-canonical="${canonical.replaceAll("/", "\\/")}"`));
  assert.match(html, new RegExp(`<link rel="canonical" href="${canonical.replaceAll("/", "\\/")}">`));
  assert.match(html, new RegExp(`<meta property="og:url" content="${canonical.replaceAll("/", "\\/")}">`));
  const pageTitle = html.match(/<title>([^<]*)<\/title>/i)?.[1];
  const pageDescription = html.match(/<meta name="description" content="([^"]+)"/i)?.[1];
  assert.ok(pageTitle?.toLowerCase().includes("demo"), `${expected.title}: title targets demo intent`);
  assert.ok(pageDescription, `${expected.title}: meta description exists`);
  assert.ok(!uniqueTitles.has(pageTitle), `${expected.title}: title is unique`);
  assert.ok(!uniqueDescriptions.has(pageDescription), `${expected.title}: description is unique`);
  uniqueTitles.add(pageTitle);
  uniqueDescriptions.add(pageDescription);
  assert.match(html, /<meta property="og:title" content="[^"]+">/);
  assert.match(html, new RegExp(`data-demo-game-id="${expected.id}"`));
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${expected.title} has one H1`);
  assert.match(html, new RegExp(`<h1>${expected.h1.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}<\/h1>`));
  assert.doesNotMatch(html, /<iframe\b/i, `${expected.title} embed is lazy-loaded`);
  assert.doesNotMatch(html, /<meta\s+name="robots"[^>]*\bnoindex\b/i, `${expected.title} remains indexable`);
  assert.match(html, /class="nav-link nav-link-active" aria-current="page">Kokeile pelejä<\/a>/);
  assert.match(html, /data-play-demo/);
  assert.match(html, /data-play-demo-center/);
  assert.match(html, /data-play-guide/);
  assert.match(html, /<p class="eyebrow">Demopeli<\/p>/);
  assert.equal((html.match(/data-play-guide/g) || []).length, 1, `${expected.title}: keep one persistent launch instruction`);
  assert.match(html, /data-play-guide>Käynnistä peli painikkeesta<\/p>/);
  assert.match(html, /data-play-demo>Pelaa demoa<\/button>/);
  assert.match(html, /data-fullscreen disabled>Koko näyttö<\/button>/);
  assert.doesNotMatch(html, />\s*(?:Play Demo|Fullscreen|KLIKKAA PLAY DEMO[^<]*)\s*</i, `${expected.title}: visible project-owned controls must be Finnish without repeated launch instructions`);
  assert.match(html, /class="demo-player-status" data-game-status role="status" aria-live="polite"><\/p>/, `${expected.title}: status starts empty and is only populated dynamically`);
  assert.match(html, /Demotilassa käytetään virtuaalisia krediittejä/);
  assert.match(html, /Kyseessä on demoversio, ei oikean rahan pelaamista/);
  assert.match(html, /<table class="demo-game-facts">[\s\S]*?<caption>/, `${expected.title}: facts table`);
  assert.match(html, new RegExp(`<td>${expected.provider.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`));
  assert.match(html, /class="demo-game-faq"[\s\S]*?<details>/, `${expected.title}: game-specific FAQ`);
  assert.match(html, new RegExp(expected.marker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), `${expected.title}: unique game-specific content`);
  assert.match(html, /href="\/artikkelit\/mita-rtp-palautusprosentti-tarkoittaa\/"/);
  assert.match(html, /href="\/artikkelit\/mita-volatiliteetti-tarkoittaa-kolikkopeleissa\/"/);
  assert.match(html, new RegExp(`href="https://[^\"]*${expected.sourceHost.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`), `${expected.title}: official provider source link`);
  assert.match(html, /<svg class="demo-player-guide-arrow"[^>]+><path d="M2 14H42M33 5L42 14L33 23"\/><\/svg>/);
  assert.ok(html.indexOf('class="demo-player-guide"') < html.indexOf('class="demo-player-guide-arrow"'));
  assert.ok(html.indexOf('class="demo-player-guide-arrow"') < html.indexOf('data-play-demo>'));
  assert.match(html, /data-fullscreen disabled/);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /<meta property="og:image" content="https:\/\/ilmaiskierrokset\.pages\.dev\/assets\/og-kasinotarjoukset\.svg">/);
  assert.doesNotMatch(html, /<img\b|assets\/demo-games\/|demo-game-intro-visual/);
  assertLocalResources(html, expected.title);

  const game = config.games[expected.id];
  assert.equal(game.slug, expected.slug, `${expected.title} uses the supplied SlotsReach slug`);
  for (const activation of ["play", "center"]) {
    const harness = createHarness(expected.id, activation);
    const iframeUrl = new URL(harness.frame.src);
    assert.equal(iframeUrl.origin, config.embedBaseUrl.split("/api/")[0]);
    assert.equal(iframeUrl.pathname, `/api/embed/${expected.slug}`);
    assert.equal(iframeUrl.searchParams.get("token"), config.embedToken);
    assert.equal(harness.frame.attributes.allowfullscreen, "");
    assert.equal(harness.frame.attributes.allow, "fullscreen; autoplay");
    assert.equal(harness.frame.attributes.referrerpolicy, "no-referrer");
    assert.equal(harness.fullscreenButton.disabled, false);
    assert.equal(harness.stage.child, harness.frame, `${expected.title}: ${activation} activation uses the shared iframe`);
    harness.frame.listeners.load();
    assert.equal(harness.status.dataset.state, "loaded");
    assert.equal(harness.playButton.textContent, "Lataa demo uudelleen");
    assert.equal(harness.playButton.disabled, false);
    await harness.handlers.fullscreen.click();
    assert.equal(harness.fullscreenRequested(), true, `${expected.title}: fullscreen still targets the loaded iframe`);
  }
}

const redirects = readFileSync(path.join(root, "_redirects"), "utf8");
assert.match(redirects, /^\/demo-test\/?\s+\/demopelit\/\s+301/m);
assert.ok(!existsSync(path.join(root, "demo-test/index.html")), "Temporary test page is removed");

for (const article of ["mita-rtp-palautusprosentti-tarkoittaa", "mita-volatiliteetti-tarkoittaa-kolikkopeleissa"]) {
  assert.match(readFileSync(path.join(root, `artikkelit/${article}/index.html`), "utf8"), /href="\/demopelit\/"/);
}
assert.match(readFileSync(path.join(root, "index.html"), "utf8"), /href="\/demopelit\/"/);
assert.match(readFileSync(path.join(root, "kasinobonukset/index.html"), "utf8"), /href="\/demopelit\/"/);

assert.match(readFileSync(path.join(root, "artikkelit/ilmaiskierrosten-voitot/index.html"), "utf8"), /href="\/demopelit\/book-of-dead\/"[\s\S]*href="\/demopelit\/sweet-bonanza\/"/);
assert.match(readFileSync(path.join(root, "artikkelit/miksi-100-ilmaiskierrosta-ei-ole-aina-parempi-kuin-20/index.html"), "utf8"), /href="\/demopelit\/book-of-dead\/"[\s\S]*href="\/demopelit\/sweet-bonanza\/"/);
for (const article of ["ilmaiskierrosten-voitot", "miksi-100-ilmaiskierrosta-ei-ole-aina-parempi-kuin-20", "mita-rtp-palautusprosentti-tarkoittaa", "mita-volatiliteetti-tarkoittaa-kolikkopeleissa"]) {
  assertLocalResources(readFileSync(path.join(root, `artikkelit/${article}/index.html`), "utf8"), `Article ${article}`);
}

// Exercise the real catalogue filter logic using the static card metadata.
const catalogScript = readFileSync(path.join(root, "demopelit/catalog.js"), "utf8");
const fixtures = [...listing.matchAll(/<article class="demo-game-card"([^>]*)>([\s\S]*?)<\/article>/g)].map(([, attributes, body]) => {
  const demoProvider = attributes.match(/data-demo-provider="([^"]+)"/)?.[1];
  const demoSearch = attributes.match(/data-demo-search="([^"]+)"/)?.[1];
  assert.ok(demoProvider && demoSearch, "Every card has searchable metadata");
  return { dataset: { demoProvider, demoSearch }, textContent: body, hidden: false };
});
assert.equal(fixtures.length, 6);
const handlers = { search: {}, provider: {}, controls: {} };
const searchInput = { value: "", addEventListener: (name, fn) => { handlers.search[name] = fn; } };
const providerSelect = { value: "all", addEventListener: (name, fn) => { handlers.provider[name] = fn; } };
const countStatus = { textContent: "" };
const emptyStatus = { hidden: true };
const form = { addEventListener: (name, fn) => { handlers.controls[name] = fn; } };
const catalogDocument = {
  querySelector: (selector) => ({
    "[data-demo-search]": searchInput,
    "[data-demo-provider]": providerSelect,
    "[data-demo-catalog-controls]": form,
    "[data-demo-results]": countStatus,
    "[data-demo-empty]": emptyStatus
  })[selector] || null,
  querySelectorAll: (selector) => selector === "[data-demo-game-card]" ? fixtures : []
};
vm.runInNewContext(catalogScript, { document: catalogDocument }, { filename: "demopelit/catalog.js" });
searchInput.value = "gonzo’s quest";
handlers.search.input();
assert.equal(fixtures.filter((card) => !card.hidden).length, 1, "Search returns a matching card");
providerSelect.value = "pragmatic";
handlers.provider.change();
assert.equal(fixtures.filter((card) => !card.hidden).length, 0, "Search and provider filter combine");
assert.equal(emptyStatus.hidden, false, "Empty state appears when nothing matches");
let prevented = false;
handlers.controls.submit({ preventDefault() { prevented = true; } });
assert.equal(prevented, true, "Search form does not navigate/reload on submit");

function listFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === ".git" || entry.name === "node_modules") return [];
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? listFiles(fullPath) : [fullPath];
  });
}

const activeFiles = listFiles(root);
const credentialOccurrences = activeFiles.reduce((count, file) => {
  const content = readFileSync(file, "utf8");
  return count + (content.match(/sr_live_[A-Za-z0-9]+/g) || []).length;
}, 0);
assert.equal(credentialOccurrences, 1, "Keep the current embed token in the central configuration only");
const activeText = activeFiles.filter((file) => /\.(html|js|json|xml|txt|md|css)$/i.test(file)).map((file) => readFileSync(file, "utf8")).join("\n");
assert.doesNotMatch(activeText, /starburst/i, "Starburst is absent from active site files");

console.log(`Validated demo listing, ${expectedGames.length} pages, lazy iframe URLs, navigation, internal links and local resources.`);
