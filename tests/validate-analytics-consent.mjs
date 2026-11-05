import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { publishedRoutes } from "./published-routes.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relativePath) => readFileSync(path.join(root, relativePath), "utf8");
const source = read("analytics-consent.js");
const googleTagId = "GTM-PG48JM95";

assert.equal((source.match(/GTM-PG48JM95/g) ?? []).length, 1, "The verified Google tag ID must be configured once");
assert.equal((source.match(/window\.dataLayer\s*=\s*/g) ?? []).length, 1, "Use one global dataLayer initialization");
assert.equal((source.match(/window\.gtag\s*=\s*/g) ?? []).length, 1, "Define the global gtag function once");
assert.match(source, /window\.dataLayer\s*=\s*Array\.isArray\(window\.dataLayer\)\s*\?\s*window\.dataLayer\s*:\s*\[\]/, "Preserve an existing global dataLayer array");
assert.match(source, /window\.dataLayer\.push\(arguments\)/, "Queue the native arguments object for every gtag call");
assert.doesNotMatch(source, /window\.dataLayer\.push\(\s*(?:args|\.\.\.args|\[)/, "Do not queue a normal argument array");
assert.doesNotMatch(source, /G-TPTMFMGYHQ|googletagmanager\.com\/gtm\.js|gtm\.start/i, "Do not use a GTM bootstrap or hard-code the GA4 destination ID");
assert.match(source, /function gtag\(\)\s*\{\s*window\.dataLayer\.push\(arguments\);\s*\}/, "Use Google's native arguments-based gtag queue");
assert.match(source, /https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=\$\{GOOGLE_TAG_ID\}/);
assert.match(source, /analytics_storage:\s*["']denied["']/);
assert.match(source, /ad_storage:\s*["']denied["']/);
assert.match(source, /ad_user_data:\s*["']denied["']/);
assert.match(source, /ad_personalization:\s*["']denied["']/);
assert.match(source, /window\.gtag\("consent", "default", deniedConsent\)/);
assert.match(source, /window\.gtag\("consent", "update", consent\)/);
assert.match(source, /function loadGoogleTag\(\)[\s\S]*?if \(googleTagStarted\) return/);
assert.match(source, /window\.gtag\("js", new Date\(\)\);\s*window\.gtag\("config", GOOGLE_TAG_ID\);[\s\S]*?googletagmanager\.com\/gtag\/js\?id=\$\{GOOGLE_TAG_ID\}/);
assert.match(source, /if \(currentChoice === "accepted"\)\s*\{\s*updateConsent\("accepted"\);\s*loadGoogleTag\(\);/);
assert.match(source, /function hasGoogleTagScript\(\)[\s\S]*?data-site-google-tag-id/);
assert.match(source, /function clearAnalyticsCookies\(\)[\s\S]*?name === "_ga" \|\| name\.startsWith\("_ga_"\)/);
assert.match(source, /siteAnalyticsConsent/);

for (const route of publishedRoutes) {
  const htmlPath = route === "/" ? "index.html" : path.join(route.slice(1), "index.html");
  const html = read(htmlPath);
  const head = /<head\b[^>]*>([\s\S]*?)<\/head\s*>/i.exec(html)?.[1] ?? "";
  const footerNav = /<nav\b(?=[^>]*\bclass="[^"]*\bfooter-links\b[^"]*")[^>]*>([\s\S]*?)<\/nav\s*>/i.exec(html)?.[1] ?? "";
  assert.equal((head.match(/<script\s+src="\/analytics-consent\.js"\s+defer><\/script>/g) ?? []).length, 1, `${route}: load the shared consent manager once in the head`);
  assert.match(footerNav, /<a\s+href="#cookie-settings"\s+data-cookie-settings>Evästeasetukset<\/a>/, `${route}: footer must contain the settings link`);
  assert.doesNotMatch(html, /googletagmanager\.com\/(?:gtm\.js|gtag\/js)|google-analytics\.com|gtag\s*\(\s*["']config["']/i, `${route}: no Google tag may load directly from page HTML`);
  assert.match(html, /<script\s+src="(?:\.\.\/)*\/?app\.js"[^>]*><\/script>/, `${route}: shared app.js must remain available`);
}

for (const generator of ["scripts/render-offers.mjs", "scripts/render-articles.mjs"]) {
  const generatorSource = read(generator);
  assert.match(generatorSource, /replaceGeneratedCards|ARTICLE-CARDS:START/);
}

class MockElement {
  constructor(tagName = "div") {
    this.tagName = tagName;
    this.attributes = {};
    this.listeners = {};
    this.children = [];
    this.dataset = {};
    this.hidden = false;
    this.isConnected = true;
    this.innerHTML = "";
    this.src = "";
  }

  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }

  getAttribute(name) {
    return this.attributes[name] ?? null;
  }

  addEventListener(type, listener) {
    this.listeners[type] ??= [];
    this.listeners[type].push(listener);
  }

  appendChild(child) {
    this.children.push(child);
    child.isConnected = true;
    return child;
  }

  focus() {}
}

function createEnvironment({ storage = new Map(), storageFailure = false, initialCookies = "", initialDataLayer = [] } = {}) {
  const cookieWrites = [];
  let cookieJar = initialCookies;
  let reloadCount = 0;
  const footerLink = new MockElement("a");
  const head = new MockElement("head");
  const body = new MockElement("body");
  let scriptLoadQueueSnapshot = null;
  const document = {
    readyState: "complete",
    head,
    body,
    documentElement: new MockElement("html"),
    createElement: (tagName) => new MockElement(tagName),
    querySelectorAll: (selector) => selector === "[data-cookie-settings]" ? [footerLink] : [],
    querySelector(selector) {
      const id = /data-site-google-tag-id="([^"]+)"/.exec(selector)?.[1];
      return id ? head.children.find((element) => element.getAttribute("data-site-google-tag-id") === id) ?? null : null;
    },
    addEventListener() {}
  };
  Object.defineProperty(document, "cookie", {
    get: () => cookieJar,
    set: (value) => {
      cookieWrites.push(value);
      const [pair, ...attributes] = value.split(";");
      const name = pair.slice(0, pair.indexOf("="));
      const expires = attributes.some((attribute) => /max-age=0|expires=thu, 01 jan 1970/i.test(attribute.trim()));
      if (expires) {
        cookieJar = cookieJar.split(";").map((cookie) => cookie.trim()).filter((cookie) => cookie.split("=", 1)[0] !== name).join("; ");
      }
    }
  });
  const window = {
    dataLayer: initialDataLayer,
    localStorage: {
      getItem: (key) => {
        if (storageFailure) throw new Error("localStorage unavailable");
        return storage.get(key) ?? null;
      },
      setItem: (key, value) => {
        if (storageFailure) throw new Error("localStorage unavailable");
        storage.set(key, String(value));
      }
    },
    location: { hostname: "127.0.0.1", protocol: "http:", reload: () => { reloadCount += 1; } },
    addEventListener() {}
  };
  const appendHeadChild = head.appendChild.bind(head);
  head.appendChild = (child) => {
    if (child.tagName === "script" && child.src.includes("googletagmanager.com/gtag/js")) {
      scriptLoadQueueSnapshot = window.dataLayer.map((entry) => Array.from(entry));
    }
    return appendHeadChild(child);
  };
  vm.runInNewContext(source, { window, document }, { filename: "analytics-consent.js" });
  const initialGtag = window.gtag;
  const panel = body.children.find((element) => element.id === "cookie-settings");
  assert.ok(panel, "Consent panel should be created");
  const clickChoice = (choice) => {
    const button = {
      getAttribute: (name) => name === "data-analytics-choice" ? choice : null,
      closest: (selector) => selector === "[data-analytics-choice]" ? button : null
    };
    panel.listeners.click[0]({ target: button });
  };
  return { window, document, storage, footerLink, panel, head, cookieWrites, initialDataLayer, initialGtag, clickChoice, scriptLoadQueueSnapshot, setCookieJar: (value) => { cookieJar = value; }, get cookieJar() { return cookieJar; }, get reloadCount() { return reloadCount; } };
}

function queuedEntries(environment) {
  return environment.window.dataLayer
    .filter((entry) => entry && typeof entry.length === "number" && typeof entry !== "string")
}

function queuedCommands(environment) {
  const entries = queuedEntries(environment);
  assert.ok(Array.isArray(environment.window.dataLayer), "The global dataLayer must remain an array");
  assert.equal(environment.window.dataLayer, environment.initialDataLayer, "Do not replace an existing global dataLayer");
  assert.equal(environment.window.gtag, environment.initialGtag, "Do not redefine the global gtag function");
  assert.ok(entries.every((entry) => !Array.isArray(entry)), "gtag commands must not be ordinary arrays");
  assert.ok(entries.every((entry) => Object.prototype.toString.call(entry) === "[object Arguments]"), "Queue native Arguments objects");
  return entries.map((entry) => Array.from(entry));
}

const firstDataLayer = [];
const firstVisit = createEnvironment({ initialCookies: "_ga=old; _ga_G-TEST=state; unrelated=value", initialDataLayer: firstDataLayer });
assert.equal(firstVisit.head.children.length, 0, "First visit must not request Google Analytics before consent");
assert.equal(firstVisit.panel.hidden, false, "First visit should show the undecided consent choices");
assert.match(firstVisit.panel.innerHTML, /Salli analytiikka/);
assert.match(firstVisit.panel.innerHTML, /Vain välttämättömät/);
assert.match(firstVisit.panel.innerHTML, /Lisätietoja ja evästeasetukset/);
assert.match(firstVisit.panel.innerHTML, /Käytämme analytiikkaa sivuston käytön tilastointiin ja kehittämiseen\. Voit valita, sallitko sen\./);
assert.ok(firstVisit.panel.innerHTML.indexOf("Salli analytiikka") < firstVisit.panel.innerHTML.indexOf("Lisätietoja ja evästeasetukset"), "Choice buttons should appear before the details link");
assert.match(firstVisit.panel.innerHTML, /Google Analytics 4 \(GA4\)/);
assert.match(firstVisit.panel.innerHTML, /kaksi vuotta/);
assert.match(firstVisit.panel.innerHTML, /selaimen rajoitukset/i);
const initialCommands = queuedCommands(firstVisit);
assert.deepEqual(initialCommands.map((command) => command[0]), ["consent"], "Only denied consent should be queued before a user choice");
assert.equal(initialCommands[0][1], "default");
const defaultState = queuedCommands(firstVisit)[0][2];
assert.deepEqual(JSON.parse(JSON.stringify(defaultState)), {
  analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied"
});

firstVisit.clickChoice("reject");
assert.equal(firstVisit.storage.get("siteAnalyticsConsent"), "rejected", "Rejection should persist locally");
assert.equal(firstVisit.head.children.length, 0, "Rejecting must not load Google Analytics");
assert.equal(firstVisit.panel.hidden, true);
assert.equal(firstVisit.reloadCount, 1, "A saved rejection should reload the document");
assert.ok(firstVisit.cookieWrites.some((value) => value.startsWith("_ga=; Max-Age=0")), "Rejection should clear the GA4 _ga cookie");
assert.ok(firstVisit.cookieWrites.some((value) => value.startsWith("_ga_G-TEST=; Max-Age=0")), "Rejection should clear GA4 session-state cookies");
assert.match(firstVisit.cookieJar, /unrelated=value/, "Cookie cleanup must preserve unrelated cookies");

const rejectedReload = createEnvironment({ storage: firstVisit.storage });
assert.equal(rejectedReload.head.children.length, 0, "A saved rejection must keep Google Analytics blocked on later pages");
assert.equal(rejectedReload.panel.hidden, true, "A saved choice should not show the initial banner again");
let defaultPrevented = false;
rejectedReload.footerLink.listeners.click[0]({ preventDefault: () => { defaultPrevented = true; } });
assert.equal(defaultPrevented, true, "Footer settings link should open the local settings panel rather than navigate");
assert.equal(rejectedReload.panel.hidden, false, "Footer settings link should reopen the choices");

rejectedReload.clickChoice("accept");
assert.equal(rejectedReload.storage.get("siteAnalyticsConsent"), "accepted");
assert.equal(rejectedReload.head.children.length, 0, "Acceptance must wait for a fresh document before loading GA4");
assert.equal(rejectedReload.reloadCount, 1, "A saved acceptance should reload the document");

const acceptedReload = createEnvironment({ storage: rejectedReload.storage });
assert.equal(acceptedReload.head.children.length, 1, "Saved acceptance should load one Google tag script on the next document");
assert.equal(acceptedReload.head.children[0].src, "https://www.googletagmanager.com/gtag/js?id=GTM-PG48JM95");
assert.equal(acceptedReload.head.children[0].async, true, "The Google tag script should load asynchronously");
assert.equal(acceptedReload.head.children[0].getAttribute("data-site-google-tag-id"), googleTagId);
const acceptCommands = queuedCommands(acceptedReload);
assert.deepEqual(acceptCommands.map((command) => command[0]), ["consent", "consent", "js", "config"]);
const acceptUpdateIndex = acceptCommands.findIndex((command) => command[0] === "consent" && command[1] === "update");
const jsIndex = acceptCommands.findIndex((command) => command[0] === "js");
const configIndex = acceptCommands.findIndex((command) => command[0] === "config");
assert.ok(acceptUpdateIndex >= 0 && jsIndex > acceptUpdateIndex && configIndex > jsIndex, "Consent update, js, and config commands must be queued in order before library loading");
assert.equal(acceptCommands[0][0], "consent");
assert.equal(acceptCommands[0][1], "default");
assert.equal(acceptCommands[acceptUpdateIndex][2].analytics_storage, "granted");
assert.equal(acceptCommands[acceptUpdateIndex][2].ad_storage, "denied");
assert.equal(acceptCommands[acceptUpdateIndex][2].ad_user_data, "denied");
assert.equal(acceptCommands[acceptUpdateIndex][2].ad_personalization, "denied");
assert.equal(acceptCommands[configIndex][1], googleTagId, "Configure the verified Google tag ID, not the GA4 destination ID");
assert.deepEqual(acceptedReload.scriptLoadQueueSnapshot.map((command) => command[0]), ["consent", "consent", "js", "config"], "Queue every required command before appending the external script");
assert.equal(acceptedReload.scriptLoadQueueSnapshot[3][1], googleTagId);
acceptedReload.setCookieJar("_ga=again; _ga_G-TEST=again; other=keep");
let revokeDefaultPrevented = false;
acceptedReload.footerLink.listeners.click[0]({ preventDefault: () => { revokeDefaultPrevented = true; } });
assert.equal(revokeDefaultPrevented, true, "Footer settings link should reopen the choices after acceptance");
assert.equal(acceptedReload.panel.hidden, false);
acceptedReload.clickChoice("reject");
assert.equal(acceptedReload.storage.get("siteAnalyticsConsent"), "rejected");
assert.equal(acceptedReload.reloadCount, 1, "A saved revocation should reload the document");
const revokedCommands = queuedCommands(acceptedReload).filter((command) => command[0] === "consent" && command[1] === "update");
assert.equal(revokedCommands.at(-1)[2].analytics_storage, "denied", "Withdrawal should update an already loaded tag to denied");
assert.equal(revokedCommands.at(-1)[2].ad_storage, "denied");
assert.ok(acceptedReload.cookieWrites.some((value) => value.startsWith("_ga=; Max-Age=0")), "Withdrawal should clear GA4 cookies");
assert.equal(acceptedReload.head.children.length, 1, "Revocation must not insert another GA4 script into the current document");

const revokedReload = createEnvironment({ storage: acceptedReload.storage });
assert.equal(revokedReload.head.children.length, 0, "The reloaded document must not load GA4 after revocation");
assert.equal(revokedReload.panel.hidden, true);

const acceptedStorage = new Map([["siteAnalyticsConsent", "accepted"]]);
const nextRoute = createEnvironment({ storage: acceptedStorage });
assert.equal(nextRoute.head.children.length, 1, "Saved acceptance should load GA4 on a subsequent page");
assert.equal(nextRoute.panel.hidden, true);
assert.equal(queuedCommands(nextRoute)[0][2].analytics_storage, "denied");
assert.equal(queuedCommands(nextRoute).find((command) => command[0] === "consent" && command[1] === "update")[2].analytics_storage, "granted");

const unavailableStorage = createEnvironment({ storageFailure: true });
assert.equal(unavailableStorage.panel.hidden, false, "Unavailable storage should leave consent choices available");
assert.equal(unavailableStorage.head.children.length, 0, "Unavailable storage must not start GTM by default");
unavailableStorage.clickChoice("accept");
assert.equal(unavailableStorage.head.children.length, 0, "Do not start analytics if explicit consent cannot be persisted");
assert.equal(unavailableStorage.panel.hidden, true, "The site remains usable after a storage error");
assert.equal(unavailableStorage.reloadCount, 0, "Do not reload if consent could not be saved");
assert.equal(queuedCommands(unavailableStorage).some((command) => command[0] === "consent" && command[1] === "update" && command[2].analytics_storage === "granted"), false, "Storage failure must not be treated as a grant");

console.log(`Analytics consent validation passed: ${publishedRoutes.length} routes, consent-gated Google tag loading, command order, accept/reject/revoke, persistence, cookie settings, and GA4 cookie cleanup.`);
