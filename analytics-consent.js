(() => {
  "use strict";

  const MEASUREMENT_ID = "G-TPTMFMGYHQ";
  const CONSENT_STORAGE_KEY = "siteAnalyticsConsent";
  const SESSION_REJECTION_KEY = "siteAnalyticsConsentSessionRejection";
  const ANALYTICS_DISABLE_FLAG = `ga-disable-${MEASUREMENT_ID}`;
  window[ANALYTICS_DISABLE_FLAG] = true;

  let analyticsStarted = false;
  let consentPanel;
  let settingsTrigger = null;
  let currentChoice = readStoredChoice();

  function readStoredChoice() {
    try {
      if (window.sessionStorage.getItem(SESSION_REJECTION_KEY) === "rejected") return "rejected";
    } catch {
      // Continue to the persistent preference when session storage is unavailable.
    }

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
    } catch {
      if (choice === "rejected") {
        try {
          window.sessionStorage.setItem(SESSION_REJECTION_KEY, "rejected");
          return true;
        } catch {
          try {
            window.localStorage.removeItem(CONSENT_STORAGE_KEY);
            return true;
          } catch {
            // Keep analytics disabled on this document if no storage can retain rejection.
          }
        }
      }
      return false;
    }

    try {
      window.sessionStorage.removeItem(SESSION_REJECTION_KEY);
    } catch {
      // A stale session rejection is fail-closed and takes precedence over acceptance.
    }
    return true;
  }

  function loadAnalytics() {
    if (analyticsStarted) return;
    analyticsStarted = true;
    window[ANALYTICS_DISABLE_FLAG] = false;

    window.dataLayer = Array.isArray(window.dataLayer) ? window.dataLayer : [];
    function gtag() {
      window.dataLayer.push(arguments);
    }
    window.gtag = gtag;
    window.gtag("js", new Date());
    window.gtag("config", MEASUREMENT_ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
    script.setAttribute("data-site-ga4-measurement-id", MEASUREMENT_ID);
    (document.head || document.documentElement).appendChild(script);
  }

  function trackAffiliateClick(event) {
    if (!analyticsStarted || window[ANALYTICS_DISABLE_FLAG] !== false || typeof window.gtag !== "function") return;
    const link = event.target?.closest?.('a[rel~="sponsored"]');
    if (!link) return;
    const card = link.closest?.("[data-partner-id], [data-casino-id]");
    if (!card) return;

    const placement = link.closest?.(".home-casino-offer-group") ? "homepage_casino"
      : link.closest?.(".home-partner-offer-group") ? "homepage_sportsbook"
      : link.closest?.("#casino-bonuses") ? "bonus_page_casino"
      : link.closest?.("#sportsbook-bonuses") ? "bonus_page_sportsbook"
      : link.closest?.("#no-deposit-grid") ? "free_spins_no_deposit"
      : link.closest?.("#kierrostarjoukset") ? "free_spins_deposit"
      : link.closest?.(".home-deposit-feature") ? "offer_feature"
      : link.closest?.(".partner-card") ? "partner_card"
      : link.closest?.(".casino-card") ? "no_deposit_card" : "other_sponsored";
    window.gtag("event", "affiliate_cta_click", {
      partner_id: card.dataset.partnerId || card.dataset.casinoId || "unknown",
      offer_id: card.dataset.offerId || card.dataset.offerGroup || "unknown",
      link_placement: placement,
      page_path: window.location.pathname
    });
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
        window[ANALYTICS_DISABLE_FLAG] = true;
        clearAnalyticsCookies();
        closePanel();
        return;
      }

      closePanel();
      window.location.reload();
      return;
    }

    // The Google tag checks this flag before sending any further GA4 data.
    window[ANALYTICS_DISABLE_FLAG] = true;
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
    document.addEventListener("click", trackAffiliateClick);
    document.querySelectorAll("[data-cookie-settings]").forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        showPanel(link);
      });
    });

    if (currentChoice === "accepted") {
      loadAnalytics();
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
