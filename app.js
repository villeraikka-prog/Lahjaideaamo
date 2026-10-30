(function () {
  "use strict";

  const data = window.CASINO_DATA;
  const pageType = document.documentElement.dataset.pageType || "home";
  const casinos = data.casinos.filter((casino) => casino.displayEnabled
    && (!casino.pageTypes || casino.pageTypes.includes(pageType)));
  const config = data.siteConfig;
  const assetPrefix = document.documentElement.dataset.assetPrefix || "";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function initials(name) {
    return name
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }

  function formatMoney(amount) {
    return new Intl.NumberFormat("fi-FI", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0
    }).format(amount);
  }

  function assetUrl(path) {
    return `${assetPrefix}${path}`;
  }

  function categoryCopy(casino) {
    if (casino.category === "deposit-bonus") return "Talletusbonus";
    if (casino.category === "free-spins-review") return "Ilmaiskierrostarjous";
    return "Ilmaiskierrokset ilman talletusta";
  }

  function categoryBadge(casino) {
    if (casino.category === "deposit-bonus") return "TALLETUSBONUS";
    if (casino.category === "free-spins-review") return "MUU ILMAISKIERROSTARJOUS";
    return "EI TALLETUSTA";
  }

  function isWageringFree(casino) {
    return /wagering-free/i.test(casino.depositOffer?.raw || "")
      || /wagering-free/i.test(casino.wageringTerms || "");
  }

  function renderLogo(casino) {
    const logoClass = casino.logo ? "brand-logo" : "brand-logo missing-image";
    const image = casino.logo
      ? `<img src="${escapeHtml(assetUrl(casino.logo))}" alt="${escapeHtml(casino.logoAlt)}" data-logo-image>`
      : "";
    return `
      <div class="${logoClass}" data-logo-wrap>
        ${image}
        <span class="brand-fallback" aria-hidden="true">${escapeHtml(initials(casino.name))}</span>
      </div>
    `;
  }

  function renderOfferAction(offer, label) {
    if (config.commercialLinksEnabled && offer.referralUrl) {
      return `
        <a class="card-cta" href="${escapeHtml(offer.referralUrl)}" target="_blank" rel="nofollow sponsored noopener noreferrer">
          <span>${escapeHtml(label)}</span>
          <span class="cta-arrow" aria-hidden="true">↗</span>
        </a>
      `;
    }
    return `
      <button class="card-cta card-cta-disabled" type="button" disabled aria-disabled="true">
        <span>${escapeHtml(label)}</span>
        <span class="cta-arrow" aria-hidden="true">↗</span>
      </button>
    `;
  }

  function renderReferralAction(casino) {
    if (Array.isArray(casino.depositOffers)) return "";
    if (config.commercialLinksEnabled) {
      return renderOfferAction(casino, "Lunasta tarjous");
    }
    return `
      <button class="card-cta card-cta-disabled" type="button" disabled aria-disabled="true">
        <span>Lunasta tarjous</span>
        <span class="cta-arrow" aria-hidden="true">↗</span>
      </button>
    `;
  }

  function renderRegistrationOffer(casino) {
    const offer = casino.registrationOffer;
    if (!offer) return "";
    if (!offer.precise) {
      return `
        <div class="offer-block offer-review">
          <div class="offer-kicker">Tarjous</div>
          <p class="offer-raw">“${escapeHtml(offer.raw)}”</p>
        </div>
      `;
    }
    return `
      <div class="offer-block">
        <div class="offer-kicker">Pääetu</div>
        <div class="offer-main">${escapeHtml(offer.display)}</div>
      </div>
    `;
  }

  function renderDepositOffer(casino) {
    if (casino.category === "deposit-bonus" && Array.isArray(casino.depositOffers)) {
      return `
        <div class="secondary-offer secondary-offer-deposit secondary-offer-options">
          <div class="deposit-choice-heading">
            <div class="offer-kicker">Talletusbonukset</div>
            <strong>Valitse yksi vaihtoehto</strong>
          </div>
          <div class="deposit-option-list">
            ${casino.depositOffers.map((offer, index) => `
              <div class="deposit-option">
                <div class="deposit-option-label">Vaihtoehto ${index + 1}</div>
                <strong>${escapeHtml(offer.display || offer.raw)}</strong>
                ${renderOfferAction(offer, `Lunasta vaihtoehto ${index + 1}`)}
              </div>
            `).join("")}
          </div>
        </div>
      `;
    }
    const offer = casino.depositOffer;
    if (!offer) return "";
    if (casino.category === "deposit-bonus") {
      const rawOffer = offer.display || offer.raw || "";
      const parts = rawOffer.split(/\s+plus\s+/i);
      const offerMarkup = parts.length === 2
        ? `
          <div class="deposit-offer-breakdown">
            <div>
              <span>Pääbonus</span>
              <strong>${escapeHtml(parts[0])}</strong>
            </div>
            <div>
              <span>Ilmaiskierrokset</span>
              <strong>${escapeHtml(parts[1])}</strong>
            </div>
          </div>
        `
        : `<strong>${escapeHtml(rawOffer)}</strong>`;
      return `
        <div class="secondary-offer secondary-offer-deposit">
          <div class="offer-kicker">Talletusbonus</div>
          ${offerMarkup}
        </div>
      `;
    }

    const conditions = [];
    if (casino.minimumDeposit !== null) conditions.push(`Minimitalletus ${formatMoney(casino.minimumDeposit)}`);
    if (isWageringFree(casino)) conditions.push("Ei kierrätysvaatimusta");
    return `
      <div class="secondary-offer">
        <div class="offer-kicker">Lisäetu talletuksella</div>
        <strong>${escapeHtml(offer.display || offer.raw)}</strong>
        ${conditions.length ? `<div class="secondary-offer-conditions">${conditions.map((condition) => `<span>${escapeHtml(condition)}</span>`).join("")}</div>` : ""}
      </div>
    `;
  }

  function renderConditions(casino) {
    const conditions = [];
    if (casino.category === "free-spins-no-deposit") {
      conditions.push(["Talletusvaatimus", "Ei talletusta"]);
    } else if (casino.category === "deposit-bonus") {
      conditions.push(["Talletusvaatimus", "Kyllä"]);
    }
    if (!conditions.length) return "";
    return `
      <dl class="card-conditions">
        ${conditions.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}
      </dl>
    `;
  }

  function renderCard(casino) {
    const referralAction = renderReferralAction(casino);
    return `
      <article class="casino-card" data-casino-id="${escapeHtml(casino.id)}">
        <div class="brand-row">
          <div class="brand-visual">${renderLogo(casino)}</div>
          <div>
            <h3>${escapeHtml(casino.name)}</h3>
            <p class="card-category">${escapeHtml(categoryCopy(casino))}</p>
          </div>
        </div>
        <span class="card-type-badge">${escapeHtml(categoryBadge(casino))}</span>
        ${renderRegistrationOffer(casino)}
        ${renderDepositOffer(casino)}
        ${renderConditions(casino)}
        ${referralAction ? `<div class="card-action">${referralAction}</div>` : ""}
      </article>
    `;
  }

  function renderCards() {
    const noDeposit = casinos.filter((casino) => casino.category === "free-spins-no-deposit");
    const review = casinos.filter((casino) => casino.category === "free-spins-review");
    const deposit = casinos.filter((casino) => casino.category === "deposit-bonus");
    [
      ["#no-deposit-grid", noDeposit],
      ["#review-grid", review],
      ["#deposit-grid", deposit]
    ].forEach(([selector, offers]) => {
      const grid = $(selector);
      if (grid && !grid.querySelector(".casino-card")) {
        grid.innerHTML = offers.map(renderCard).join("");
      }
    });

    $$('[data-logo-image]').forEach((image) => {
      const wrap = image.closest("[data-logo-wrap]");
      const fallback = $(".brand-fallback", wrap);
      image.addEventListener("load", () => {
        image.hidden = false;
        fallback.hidden = true;
        wrap.classList.add("has-image");
      });
      image.addEventListener("error", () => {
        image.hidden = true;
        fallback.hidden = false;
        wrap.classList.add("missing-image");
      });
      if (image.complete && image.naturalWidth > 0) {
        image.hidden = false;
        fallback.hidden = true;
        wrap.classList.add("has-image");
      }
      if (image.complete && image.naturalWidth === 0) image.dispatchEvent(new Event("error"));
    });
  }

  function renderCounts() {
    const noDepositCount = casinos.filter((casino) => casino.category === "free-spins-no-deposit").length;
    const reviewCount = casinos.filter((casino) => casino.category === "free-spins-review").length;
    const noDepositCountElement = $("[data-no-deposit-count]");
    const reviewCountElement = $("[data-review-count]");
    if (noDepositCountElement) noDepositCountElement.textContent = `${String(noDepositCount).padStart(2, "0")} tarjousta`;
    if (reviewCountElement) reviewCountElement.textContent = `${String(reviewCount).padStart(2, "0")} tarjous`;
  }

  function renderConfig() {
    document.documentElement.lang = "fi";
    const pageCanonical = document.documentElement.dataset.pageCanonical || config.canonicalUrl;
    if (pageCanonical) {
      const canonical = $("link[rel=canonical]");
      if (canonical) canonical.href = pageCanonical;
      const openGraphUrl = $("meta[property='og:url']");
      if (openGraphUrl) openGraphUrl.content = pageCanonical;
    }
    $$('[data-brand-name]').forEach((element) => {
      element.textContent = config.brandName;
    });
  }

  function setupNavigation() {
    const menuButton = $("[data-menu-button]");
    const nav = $("[data-nav]");
    if (!menuButton || !nav) return;
    const setMenuState = (open) => {
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Sulje päävalikko" : "Avaa päävalikko");
      nav.classList.toggle("is-open", open);
    };
    setMenuState(false);
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") === "true";
      setMenuState(!open);
    });
    $$('a[href^="#"]', nav).forEach((link) => link.addEventListener("click", () => setMenuState(false)));
  }

  renderConfig();
  renderCounts();
  renderCards();
  setupNavigation();
})();
