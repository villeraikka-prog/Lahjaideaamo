import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative) => readFileSync(path.join(root, relative), "utf8");
const dataContext = { window: {} };
vm.runInNewContext(read("data/casinos.js"), dataContext);
const data = dataContext.window.CASINO_DATA;

const expectedLogos = {
  spinokkio: { src: "assets/logos/spinokkio.png", width: 460, height: 270, webp: "assets/logos/spinokkio-128.webp" },
  pottila: { src: "assets/logos/Pottila.png", width: 250, height: 250 },
  bigwin: { src: "assets/logos/BigWin.jpg", width: 239, height: 112, webp: "assets/logos/BigWin-128.webp" },
  pelikaani: { src: "assets/logos/pelikaani.jpg", width: 447, height: 447, webp: "assets/logos/pelikaani-128.webp" },
  pelikioski: { src: "assets/logos/pelikioski.jpg", width: 1024, height: 1024, webp: "assets/logos/Pelikioski-128.webp" },
  spinfever: { src: "assets/logos/spinfever.jpg", width: 180, height: 180, loading: "lazy" }
};

function cardMarkup(html, id) {
  const card = [...html.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)]
    .find((match) => {
      if (id === "spinfever") return /\bclass="[^"]*\bcasino-card\b/.test(match[1]) && /\bdata-casino-id="spinfever"/.test(match[1]);
      const record = { spinokkio: "spinokkio-no-deposit-spins", pottila: "pottila-no-deposit-spins", bigwin: "bigwin-no-deposit-spins", pelikaani: "pelikaani-no-deposit-spins", pelikioski: "pelikioski-no-deposit-spins" }[id];
      return /\bclass="[^"]*\boffer-comparison-card\b/.test(match[1]) && new RegExp(`\\bdata-offer-id="${record}"`).test(match[1]);
    });
  assert.ok(card, `${id}: homepage casino card is missing`);
  return card[0];
}

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map((match) => [match[1], match[2]]));
}

function assertLogo(html, id, context) {
  const expected = expectedLogos[id];
  const card = cardMarkup(html, id);
  const imageTag = card.match(/<img\b[^>]*data-logo-image[^>]*>/)?.[0];
  assert.ok(imageTag, `${context}: ${id} logo image is missing`);
  const img = attributes(imageTag);
  assert.equal(img.src, expected.src, `${context}: ${id} fallback image changed`);
  assert.equal(img.width, String(expected.width), `${context}: ${id} width changed`);
  assert.equal(img.height, String(expected.height), `${context}: ${id} height changed`);
  assert.equal(img.alt, data.casinos.find((casino) => casino.id === id)?.logoAlt, `${context}: ${id} alt text changed`);
  assert.equal(img.loading ?? null, expected.loading ?? null, `${context}: ${id} loading policy changed`);

  const webp = card.match(/<source\b[^>]*type="image\/webp"[^>]*>/)?.[0];
  if (expected.webp) {
    assert.ok(webp, `${context}: ${id} WebP source is missing`);
    assert.equal(attributes(webp).srcset, expected.webp, `${context}: ${id} WebP path changed`);
    assert.match(card, /<picture>[\s\S]*?<source\b[\s\S]*?<img\b[\s\S]*?<\/picture>/, `${context}: ${id} must keep its picture fallback`);
  } else {
    assert.equal(webp, undefined, `${context}: ${id} should not have an unapproved WebP source`);
  }
}

function assertLocalImageFiles() {
  for (const [id, expected] of Object.entries(expectedLogos)) {
    assert.equal(data.casinos.find((casino) => casino.id === id)?.logo, expected.src, `${id}: central fallback path changed`);
    assert.equal(data.casinos.find((casino) => casino.id === id)?.logoWidth, expected.width, `${id}: central width changed`);
    assert.equal(data.casinos.find((casino) => casino.id === id)?.logoHeight, expected.height, `${id}: central height changed`);
    assert.ok(existsSync(path.join(root, expected.src)), `${id}: fallback image file is missing`);
    if (expected.webp) {
      assert.equal(data.casinos.find((casino) => casino.id === id)?.logoWebp, expected.webp, `${id}: central WebP path changed`);
      const webpPath = path.join(root, expected.webp);
      assert.ok(existsSync(webpPath), `${id}: WebP file is missing`);
      const header = readFileSync(webpPath).subarray(0, 12);
      assert.equal(header.toString("ascii", 0, 4), "RIFF", `${id}: WebP RIFF signature is invalid`);
      assert.equal(header.toString("ascii", 8, 12), "WEBP", `${id}: WebP signature is invalid`);
    }
    if (expected.loading) assert.equal(data.casinos.find((casino) => casino.id === id)?.logoLoading, expected.loading);
  }
}

function assertHeroLoadingPolicy(html, context) {
  const hero = html.match(/<div class="hero-visual">([\s\S]*?)<\/div>/)?.[1];
  assert.ok(hero, `${context}: hero image wrapper is missing`);
  assert.match(hero, /<source\b[^>]*srcset="assets\/hero-slot-machine-384\.webp 384w, assets\/hero-slot-machine-768\.webp 768w"/);
  assert.match(hero, /<img\b[^>]*src="assets\/hero-slot-machine\.png"[^>]*width="1536"[^>]*height="1024"[^>]*fetchpriority="high"[^>]*decoding="async"/);
  assert.doesNotMatch(hero, /loading="lazy"/, `${context}: LCP hero image must not be lazy-loaded`);
}

function assertHomepageImagePathsExist(html, context) {
  const paths = new Set();
  for (const match of html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)) paths.add(match[1]);
  for (const match of html.matchAll(/<source\b[^>]*\bsrcset="([^"]+)"/g)) {
    for (const candidate of match[1].split(",")) paths.add(candidate.trim().split(/\s+/)[0]);
  }
  for (const source of paths) {
    if (/^(?:https?:|data:|\/\/)/i.test(source)) continue;
    assert.ok(existsSync(path.join(root, source)), `${context}: local image path does not exist: ${source}`);
  }
}

function renderAtRuntime() {
  const grids = new Map([
    ["#no-deposit-grid", { innerHTML: "", querySelector: () => null }],
    ["#review-grid", { innerHTML: "", querySelector: () => null }],
    ["#deposit-grid", { innerHTML: "", querySelector: () => null }]
  ]);
  const document = {
    documentElement: { dataset: { pageType: "home", assetPrefix: "" }, lang: "" },
    querySelector: (selector) => grids.get(selector) ?? null,
    querySelectorAll: () => []
  };
  vm.runInNewContext(read("app.js"), {
    window: { CASINO_DATA: JSON.parse(JSON.stringify(data)) },
    document,
    Intl,
    Event
  });
  return [...grids.values()].map(({ innerHTML }) => innerHTML).join("\n");
}

const staticHome = read("index.html");
for (const id of Object.keys(expectedLogos)) assertLogo(staticHome, id, "static homepage");
assertHeroLoadingPolicy(staticHome, "static homepage");
assertHomepageImagePathsExist(staticHome, "static homepage");
assertLocalImageFiles();

const runtimeHome = renderAtRuntime();
assertLogo(runtimeHome, "spinfever", "app.js fallback runtime");

const tempRoot = mkdtempSync(path.join(os.tmpdir(), "homepage-image-render-"));
try {
  for (const relative of ["index.html", "kasinobonukset/index.html", "scripts/render-offers.mjs", "data/casinos.js"]) {
    const destination = path.join(tempRoot, relative);
    mkdirSync(path.dirname(destination), { recursive: true });
    writeFileSync(destination, read(relative), "utf8");
  }
  execFileSync(process.execPath, [path.join(tempRoot, "scripts/render-offers.mjs")], { cwd: tempRoot, stdio: "ignore" });
  const generatedHome = readFileSync(path.join(tempRoot, "index.html"), "utf8");
  for (const id of Object.keys(expectedLogos)) assertLogo(generatedHome, id, "static generator");
  assertHeroLoadingPolicy(generatedHome, "static generator");
  assertHomepageImagePathsExist(generatedHome, "static generator");
} finally {
  rmSync(tempRoot, { recursive: true, force: true });
}

console.log("Homepage image validation passed: four WebP sources, six historical dimensions, SpinFever lazy loading, eager high-priority hero, existing local assets, static generation, and app.js runtime rendering.");
