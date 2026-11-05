(() => {
  "use strict";

  const GOOGLE_TAG_ID = "GTM-PG48JM95";
  const CONSENT_STORAGE_KEY = "siteAnalyticsConsent";
  const deniedConsent = Object.freeze({
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied"
  });
  const acceptedConsent = Object.freeze({
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied"
  });

  window.dataLayer = Array.isArray(window.dataLayer) ? window.dataLayer : [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;

  // The default is queued locally. No Google script or request is made until consent is granted.
  window.gtag("consent", "default", deniedConsent);

  let googleTagStarted = false;
  let consentPanel;
  let settingsTrigger = null;
  let currentChoice = readStoredChoice();

  function readStoredChoice() {
    try {
      const choice = window.localStorage.getItem(CONSENT_STORAGE_KEY);
      return choice === "accepted" || choice === "rejected" ? choice : null;
    } catch {
      return null;
    }
  }

  function saveChoice(choice) {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
      return true;
    } catch {
      // Keep the current page usable when browser storage is unavailable.
      return false;
    }
  }

  function updateConsent(choice) {
    const consent = choice === "accepted" ? acceptedConsent : deniedConsent;
    window.gtag("consent", "update", consent);
  }

  function hasGoogleTagScript() {
    return Boolean(document.querySelector(`script[data-site-google-tag-id="${GOOGLE_TAG_ID}"]`));
  }

  function loadGoogleTag() {
    if (googleTagStarted) return;
    googleTagStarted = true;

    window.gtag("js", new Date());
    window.gtag("config", GOOGLE_TAG_ID);
    if (hasGoogleTagScript()) return;

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_TAG_ID}`;
    script.setAttribute("data-site-google-tag-id", GOOGLE_TAG_ID);
    (document.head || document.documentElement).appendChild(script);
  }

  function clearAnalyticsCookies() {
    const names = document.cookie
      .split(";")
      .map((cookie) => cookie.trim().split("=", 1)[0])
      .filter((name) => name === "_ga" || name.startsWith("_ga_"));
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    const host = window.location.hostname;
    const domains = ["", `; Domain=${host}`, `; Domain=.${host}`];

    for (const name of new Set(names)) {
      for (const domain of domains) {
        document.cookie = `${name}=; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/; SameSite=Lax${secure}${domain}`;
      }
    }
  }

  function closePanel() {
    if (!consentPanel) return;
    consentPanel.hidden = true;
    if (settingsTrigger?.isConnected) settingsTrigger.focus();
    settingsTrigger = null;
  }

  function choose(choice) {
    const accepted = choice === "accept";
    const nextChoice = accepted ? "accepted" : "rejected";
    const choiceSaved = saveChoice(nextChoice);
    currentChoice = choiceSaved ? nextChoice : "rejected";

    if (accepted) {
      if (!choiceSaved) {
        if (googleTagStarted) updateConsent("rejected");
        clearAnalyticsCookies();
        closePanel();
        return;
      }

      closePanel();
      window.location.reload();
      return;
    }

    // An already loaded Google tag receives revocation before this document reloads.
    if (googleTagStarted) updateConsent("rejected");
    clearAnalyticsCookies();
    closePanel();
    if (choiceSaved) window.location.reload();
  }

  function createPanel() {
    const panel = document.createElement("aside");
    panel.className = "site-analytics-consent";
    panel.id = "cookie-settings";
    panel.hidden = true;
    panel.setAttribute("role", "region");
    panel.setAttribute("aria-labelledby", "site-analytics-consent-title");
    panel.setAttribute("aria-live", "polite");
    panel.innerHTML = `
      <div class="site-analytics-consent-copy">
        <h2 id="site-analytics-consent-title">Evästevalinnat</h2>
        <p>Käytämme analytiikkaa sivuston käytön tilastointiin ja kehittämiseen. Voit valita, sallitko sen.</p>
      </div>
      <div class="site-analytics-consent-actions" aria-label="Valitse analytiikan käyttö">
        <button type="button" data-analytics-choice="accept">Salli analytiikka</button>
        <button type="button" data-analytics-choice="reject">Vain välttämättömät</button>
      </div>
      <details class="site-analytics-consent-details">
        <summary>Lisätietoja ja evästeasetukset</summary>
        <div class="site-analytics-consent-details-copy">
          <p>Käytössä on Google Analytics 4 (GA4). Se tilastoi sivuston käyttöä ja kävijäliikennettä, ja analytiikkatietoja käsitellään Googlen palveluissa. Analytiikka käynnistyy vasta, kun hyväksyt sen. Voit muuttaa valintaasi myöhemmin alatunnisteen Evästeasetukset-linkistä.</p>
          <ul>
            <li><code>_ga</code> auttaa erottamaan käyttäjiä. Oletuskesto on kaksi vuotta.</li>
            <li><code>_ga_&lt;container-id&gt;</code> säilyttää istunnon tilaa. Oletuskesto on kaksi vuotta.</li>
          </ul>
          <p>Selaimen rajoitukset ja Google Analyticsin asetukset voivat muuttaa evästeiden todellista kestoa. Mainonta- tai personointievästeitä ei oteta käyttöön tällä valinnalla.</p>
        </div>
      </details>`;

    panel.addEventListener("click", (event) => {
      const button = event.target.closest("[data-analytics-choice]");
      if (!button) return;
      choose(button.getAttribute("data-analytics-choice"));
    });
    panel.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closePanel();
    });
    document.body.appendChild(panel);
    return panel;
  }

  function showPanel(trigger = null) {
    settingsTrigger = trigger;
    consentPanel.hidden = false;
  }

  function initialize() {
    consentPanel = createPanel();
    document.querySelectorAll("[data-cookie-settings]").forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        showPanel(link);
      });
    });

    if (currentChoice === "accepted") {
      updateConsent("accepted");
      loadGoogleTag();
    } else if (currentChoice === "rejected") {
      clearAnalyticsCookies();
    } else {
      showPanel();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }
})();
