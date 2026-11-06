import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { publishedRoutes } from "./published-routes.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relativePath) => readFileSync(path.join(root, relativePath), "utf8");
const source = read("analytics-consent.js");
const readme = read("README.md");
const measurementId = "G-TPTMFMGYHQ";
const disableFlag = `ga-disable-${measurementId}`;

assert.equal((source.match(/G-TPTMFMGYHQ/g) ?? []).length, 1, "Configure the GA4 measurement ID once");
assert.doesNotMatch(source, /GTM-[A-Z0-9]+|googletagmanager\.com\/gtm\.js|gtm\.start/i, "This implementation must not load or bootstrap GTM");
assert.doesNotMatch(source, /gtag\(["']consent|\banalytics_storage\b|\bad_storage\b|\bad_user_data\b|\bad_personalization\b/i, "Do not use Consent Mode in this direct GA4 implementation");
assert.doesNotMatch(source, /gtag\(["']event["']\s*,\s*["']page_view/i, "Do not send a manual duplicate page_view");
assert.equal((source.match(/function gtag\(\)/g) ?? []).length, 1, "Define one standard gtag queue function");
assert.match(source, /window\[ANALYTICS_DISABLE_FLAG\]\s*=\s*true/, "Analytics must be disabled before consent");
assert.match(source, /const ANALYTICS_DISABLE_FLAG\s*=\s*`ga-disable-\$\{MEASUREMENT_ID\}`/);
assert.match(source, /window\.dataLayer\s*=\s*Array\.isArray\(window\.dataLayer\)\s*\?\s*window\.dataLayer\s*:\s*\[\]/);
assert.match(source, /window\.dataLayer\.push\(arguments\)/, "Queue native gtag arguments");
assert.match(source, /function loadAnalytics\(\)[\s\S]*?window\[ANALYTICS_DISABLE_FLAG\]\s*=\s*false/);
assert.match(source, /window\.gtag\("js", new Date\(\)\);\s*window\.gtag\("config", MEASUREMENT_ID,\s*\{\s*allow_google_signals:\s*false,\s*allow_ad_personalization_signals:\s*false\s*\}\)/);
assert.match(source, /https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=\$\{MEASUREMENT_ID\}/);
assert.match(source, /if \(currentChoice === "accepted"\)\s*\{\s*loadAnalytics\(\);/);
assert.match(source, /window\[ANALYTICS_DISABLE_FLAG\]\s*=\s*true;[\s\S]*?clearAnalyticsCookies\(\)/, "Withdrawal must block further sends and clear visible GA cookies");
assert.match(source, /siteAnalyticsConsent/);
assert.match(source, /SESSION_REJECTION_KEY/);
assert.match(readme, /loaded directly with `gtag\.js` and measurement ID `G-TPTMFMGYHQ`/);
assert.doesNotMatch(readme, /GTM-PG48JM95|configure and publish a Google tag in the GTM container/i, "README must describe the direct GA4 setup");

for (const route of publishedRoutes) {
  const htmlPath = route === "/" ? "index.html" : path.join(route.slice(1), "index.html");
  const html = read(htmlPath);
  const head = /<head\b[^>]*>([\s\S]*?)<\/head\s*>/i.exec(html)?.[1] ?? "";
  const footerNav = /<nav\b(?=[^>]*\bclass="[^"]*\bfooter-links\b[^"]*")[^>]*>([\s\S]*?)<\/nav\s*>/i.exec(html)?.[1] ?? "";
  assert.equal((head.match(/<script\s+src="(?:\.\.\/)*\/?analytics-consent\.js"\s+defer><\/script>/g) ?? []).length, 1, `${route}: load the shared consent manager exactly once`);
  assert.match(footerNav, /<a\s+href="#cookie-settings"\s+data-cookie-settings>Evästeasetukset<\/a>/, `${route}: footer must contain the settings link`);
  assert.doesNotMatch(html, /googletagmanager\.com\/(?:gtm\.js|gtag\/js)|google-analytics\.com|gtag\s*\(/i, `${route}: do not embed a second Google installation in page HTML`);
  assert.match(html, /<script\s+src="(?:\.\.\/)*\/?app\.js"[^>]*><\/script>/, `${route}: shared app.js must remain available`);
}

class MockElement {
  constructor(tagName = "div") {
    this.tagName = tagName;
    this.attributes = {};
    this.listeners = {};
    this.children = [];
    this.hidden = false;
    this.isConnected = true;
    this.innerHTML = "";
    this.src = "";
    this.async = false;
  }

  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name] ?? null; }
  addEventListener(type, listener) { (this.listeners[type] ??= []).push(listener); }
  appendChild(child) { this.children.push(child); child.isConnected = true; return child; }
  focus() {}
}

function createEnvironment({ storage = new Map(), storageFailure = false, storageWriteFailure = false, sessionStorage = new Map(), sessionStorageFailure = false, initialCookies = "" } = {}) {
  const cookieWrites = [];
  let cookieJar = initialCookies;
  let reloadCount = 0;
  let queueAtScriptInsertion = null;
  const footerLink = new MockElement("a");
  const head = new MockElement("head");
  const body = new MockElement("body");
  const document = {
    readyState: "complete",
    head,
    body,
    documentElement: new MockElement("html"),
    createElement: (tagName) => new MockElement(tagName),
    querySelectorAll: (selector) => selector === "[data-cookie-settings]" ? [footerLink] : [],
    addEventListener() {}
  };
  Object.defineProperty(document, "cookie", {
    get: () => cookieJar,
    set: (value) => {
      cookieWrites.push(value);
      const [pair, ...attributes] = value.split(";");
      const name = pair.slice(0, pair.indexOf("="));
      const expires = attributes.some((attribute) => /max-age=0|expires=thu, 01 jan 1970/i.test(attribute.trim()));
      if (expires) cookieJar = cookieJar.split(";").map((cookie) => cookie.trim()).filter((cookie) => cookie.split("=", 1)[0] !== name).join("; ");
    }
  });
  const window = {
    localStorage: {
      getItem: (key) => { if (storageFailure) throw new Error("localStorage unavailable"); return storage.get(key) ?? null; },
      setItem: (key, value) => { if (storageFailure || storageWriteFailure) throw new Error("localStorage write unavailable"); storage.set(key, String(value)); },
      removeItem: (key) => { if (storageFailure) throw new Error("localStorage unavailable"); storage.delete(key); }
    },
    sessionStorage: {
      getItem: (key) => { if (sessionStorageFailure) throw new Error("sessionStorage unavailable"); return sessionStorage.get(key) ?? null; },
      setItem: (key, value) => { if (sessionStorageFailure) throw new Error("sessionStorage unavailable"); sessionStorage.set(key, String(value)); },
      removeItem: (key) => { if (sessionStorageFailure) throw new Error("sessionStorage unavailable"); sessionStorage.delete(key); }
    },
    location: { hostname: "127.0.0.1", protocol: "http:", reload: () => { reloadCount += 1; } }
  };
  const appendHeadChild = head.appendChild.bind(head);
  head.appendChild = (child) => {
    if (child.tagName === "script" && child.src.includes("googletagmanager.com/gtag/js")) {
      queueAtScriptInsertion = Array.from(window.dataLayer, (entry) => Array.from(entry));
    }
    return appendHeadChild(child);
  };

  vm.runInNewContext(source, { window, document }, { filename: "analytics-consent.js" });
  const panel = body.children.find((element) => element.id === "cookie-settings");
  assert.ok(panel, "Consent panel should be created");
  const clickChoice = (choice) => {
    const button = {
      getAttribute: (name) => name === "data-analytics-choice" ? choice : null,
      closest: (selector) => selector === "[data-analytics-choice]" ? button : null
    };
    panel.listeners.click[0]({ target: button });
  };
  return {
    window, document, storage, sessionStorage, footerLink, panel, head, cookieWrites, clickChoice,
    get queueAtScriptInsertion() { return queueAtScriptInsertion; },
    setCookieJar: (value) => { cookieJar = value; },
    get cookieJar() { return cookieJar; },
    get reloadCount() { return reloadCount; }
  };
}

function queuedCommands(environment) {
  assert.ok(Array.isArray(environment.window.dataLayer), "The accepted page must initialize a dataLayer array");
  const entries = environment.window.dataLayer;
  assert.ok(entries.every((entry) => !Array.isArray(entry)), "Queue gtag argument objects rather than ordinary arrays");
  assert.ok(entries.every((entry) => Object.prototype.toString.call(entry) === "[object Arguments]"), "Queue native Arguments objects");
  return Array.from(entries, (entry) => Array.from(entry));
}

const firstVisit = createEnvironment({ initialCookies: "_ga=old; _ga_G-TEST=state; unrelated=value" });
assert.equal(firstVisit.head.children.length, 0, "A fresh visitor must not request Google before consent");
assert.equal("dataLayer" in firstVisit.window, false, "Do not even create the tag queue before consent");
assert.equal(firstVisit.window[disableFlag], true, "Keep GA4 disabled before consent");
assert.equal(firstVisit.panel.hidden, false, "Show consent choices to a fresh visitor");
assert.match(firstVisit.panel.innerHTML, /Salli analytiikka/);
assert.match(firstVisit.panel.innerHTML, /Vain välttämättömät/);
assert.match(firstVisit.panel.innerHTML, /Lisätietoja ja evästeasetukset/);
assert.match(firstVisit.panel.innerHTML, /Käytämme analytiikkaa sivuston käytön tilastointiin ja kehittämiseen\. Voit valita, sallitko sen\./);
assert.match(firstVisit.panel.innerHTML, /Google Analytics 4 \(GA4\)/);

firstVisit.clickChoice("reject");
assert.equal(firstVisit.storage.get("siteAnalyticsConsent"), "rejected");
assert.equal(firstVisit.head.children.length, 0, "Rejecting must not load gtag.js");
assert.equal(firstVisit.window[disableFlag], true);
assert.equal(firstVisit.panel.hidden, true);
assert.equal(firstVisit.reloadCount, 1);
assert.ok(firstVisit.cookieWrites.some((value) => value.startsWith("_ga=; Max-Age=0")));
assert.ok(firstVisit.cookieWrites.some((value) => value.startsWith("_ga_G-TEST=; Max-Age=0")));
assert.match(firstVisit.cookieJar, /unrelated=value/, "Cookie cleanup must preserve unrelated cookies");

const rejectedReload = createEnvironment({ storage: firstVisit.storage });
assert.equal(rejectedReload.head.children.length, 0, "Persisted rejection must keep GA4 unloaded");
assert.equal(rejectedReload.window[disableFlag], true);
assert.equal(rejectedReload.panel.hidden, true);
let defaultPrevented = false;
rejectedReload.footerLink.listeners.click[0]({ preventDefault: () => { defaultPrevented = true; } });
assert.equal(defaultPrevented, true);
assert.equal(rejectedReload.panel.hidden, false, "Footer settings link should reopen the consent choices");
rejectedReload.clickChoice("accept");
assert.equal(rejectedReload.storage.get("siteAnalyticsConsent"), "accepted");
assert.equal(rejectedReload.head.children.length, 0, "Acceptance waits for the page reload before loading GA4");
assert.equal(rejectedReload.reloadCount, 1);

const acceptedReload = createEnvironment({ storage: rejectedReload.storage });
assert.equal(acceptedReload.head.children.length, 1, "Saved consent should load one gtag.js script");
assert.equal(acceptedReload.head.children[0].src, `https://www.googletagmanager.com/gtag/js?id=${measurementId}`);
assert.equal(acceptedReload.head.children[0].async, true);
assert.equal(acceptedReload.head.children[0].getAttribute("data-site-ga4-measurement-id"), measurementId);
assert.equal(acceptedReload.window[disableFlag], false);
assert.equal(acceptedReload.panel.hidden, true);
const acceptedCommands = queuedCommands(acceptedReload);
assert.deepEqual(acceptedCommands.map((command) => command[0]), ["js", "config"], "Use one standard config and no Consent Mode or manual page_view event");
assert.equal(acceptedCommands[1][1], measurementId);
assert.deepEqual(JSON.parse(JSON.stringify(acceptedCommands[1][2])), {
  allow_google_signals: false,
  allow_ad_personalization_signals: false
});
assert.deepEqual(acceptedReload.queueAtScriptInsertion.map((command) => command[0]), ["js", "config"], "Queue setup before requesting gtag.js");
assert.equal(acceptedReload.queueAtScriptInsertion[1][1], measurementId);

const nextRoute = createEnvironment({ storage: acceptedReload.storage });
assert.equal(nextRoute.head.children.length, 1, "Saved acceptance should initialize GA4 on each full page navigation");
assert.equal(queuedCommands(nextRoute).filter((command) => command[0] === "config").length, 1, "One config per document avoids duplicate automatic page views");
assert.equal(nextRoute.window[disableFlag], false);

acceptedReload.setCookieJar("_ga=again; _ga_G-TEST=again; other=keep");
let revokeDefaultPrevented = false;
acceptedReload.footerLink.listeners.click[0]({ preventDefault: () => { revokeDefaultPrevented = true; } });
assert.equal(revokeDefaultPrevented, true);
acceptedReload.clickChoice("reject");
assert.equal(acceptedReload.storage.get("siteAnalyticsConsent"), "rejected");
assert.equal(acceptedReload.window[disableFlag], true, "Withdrawal should immediately disable subsequent GA sends");
assert.equal(acceptedReload.reloadCount, 1);
assert.ok(acceptedReload.cookieWrites.some((value) => value.startsWith("_ga=; Max-Age=0")));
assert.equal(acceptedReload.head.children.length, 1, "Withdrawal does not inject a second Google script");

const revokedReload = createEnvironment({ storage: acceptedReload.storage });
assert.equal(revokedReload.head.children.length, 0, "Reload after withdrawal must not load GA4");
assert.equal(revokedReload.window[disableFlag], true);

const staleAcceptedStorage = new Map([["siteAnalyticsConsent", "accepted"]]);
const writeLockedRejection = createEnvironment({ storage: staleAcceptedStorage, storageWriteFailure: true });
assert.equal(writeLockedRejection.head.children.length, 1, "The setup starts from the existing saved acceptance");
writeLockedRejection.footerLink.listeners.click[0]({ preventDefault() {} });
writeLockedRejection.clickChoice("reject");
assert.equal(writeLockedRejection.window[disableFlag], true);
assert.equal(writeLockedRejection.storage.get("siteAnalyticsConsent"), "accepted", "Simulate a stale acceptance that could not be overwritten");
assert.equal(writeLockedRejection.sessionStorage.get("siteAnalyticsConsentSessionRejection"), "rejected");
assert.equal(writeLockedRejection.reloadCount, 1);
const writeLockedReload = createEnvironment({ storage: staleAcceptedStorage, sessionStorage: writeLockedRejection.sessionStorage, storageWriteFailure: true });
assert.equal(writeLockedReload.head.children.length, 0, "Session rejection must override a stale saved acceptance on the next route");
assert.equal(writeLockedReload.window[disableFlag], true);

const removeFallbackStorage = new Map([["siteAnalyticsConsent", "accepted"]]);
const removeFallbackRejection = createEnvironment({ storage: removeFallbackStorage, storageWriteFailure: true, sessionStorageFailure: true });
removeFallbackRejection.footerLink.listeners.click[0]({ preventDefault() {} });
removeFallbackRejection.clickChoice("reject");
assert.equal(removeFallbackStorage.has("siteAnalyticsConsent"), false, "If session storage also fails, remove the stale acceptance when possible");
const removeFallbackReload = createEnvironment({ storage: removeFallbackStorage, sessionStorageFailure: true });
assert.equal(removeFallbackReload.head.children.length, 0, "A cleared stale acceptance must not reinitialize GA4");

const storageFailure = createEnvironment({ storageFailure: true });
assert.equal(storageFailure.head.children.length, 0, "Unavailable storage must not start analytics");
assert.equal(storageFailure.window[disableFlag], true);
storageFailure.clickChoice("accept");
assert.equal(storageFailure.head.children.length, 0, "Do not start analytics if acceptance cannot be saved");
assert.equal(storageFailure.window[disableFlag], true);
assert.equal(storageFailure.panel.hidden, true);
assert.equal(storageFailure.reloadCount, 0);

console.log(`GA4 consent validation passed: ${publishedRoutes.length} routes, direct gtag.js, no pre-consent load, saved preferences, withdrawal with storage-failure fallback, one config per page, and storage-failure blocking.`);
