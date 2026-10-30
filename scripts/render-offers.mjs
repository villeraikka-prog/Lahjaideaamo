import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataSource = await readFile(path.join(projectRoot, "data/casinos.js"), "utf8");
const dataContext = { window: {} };
vm.runInNewContext(dataSource, dataContext, { filename: "data/casinos.js" });

const { casinos, siteConfig } = dataContext.window.CASINO_DATA;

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

function assetUrl(prefix, assetPath) {
  return `${prefix}${assetPath}`;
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

function renderLogo(casino, prefix) {
  const logoClass = casino.logo ? "brand-logo" : "brand-logo missing-image";
  const image = casino.logo
    ? `<img src="${escapeHtml(assetUrl(prefix, casino.logo))}" alt="${escapeHtml(casino.logoAlt)}" data-logo-image>`
    : "";
  return `
      <div class="${logoClass}" data-logo-wrap>
        ${image}
        <span class="brand-fallback" aria-hidden="true">${escapeHtml(initials(casino.name))}</span>
      </div>
    `;
}

function renderOfferAction(config, offer, label) {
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

function renderReferralAction(config, casino) {
  if (Array.isArray(casino.depositOffers)) return "";
  return renderOfferAction(config, casino, "Lunasta tarjous");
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

function renderDepositOffer(config, casino) {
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
                ${renderOfferAction(config, offer, `Lunasta vaihtoehto ${index + 1}`)}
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

function renderCard(config, casino, prefix) {
  const referralAction = renderReferralAction(config, casino);
  return `
      <article class="casino-card" data-casino-id="${escapeHtml(casino.id)}">
        <div class="brand-row">
          <div class="brand-visual">${renderLogo(casino, prefix)}</div>
          <div>
            <h3>${escapeHtml(casino.name)}</h3>
            <p class="card-category">${escapeHtml(categoryCopy(casino))}</p>
          </div>
        </div>
        <span class="card-type-badge">${escapeHtml(categoryBadge(casino))}</span>
        ${renderRegistrationOffer(casino)}
        ${renderDepositOffer(config, casino)}
        ${renderConditions(casino)}
        ${referralAction ? `<div class="card-action">${referralAction}</div>` : ""}
      </article>
    `;
}

function replaceGeneratedCards(html, group, cards) {
  const startMarker = `<!-- OFFER-CARDS:${group}:START -->`;
  const endMarker = `<!-- OFFER-CARDS:${group}:END -->`;
  const start = html.indexOf(startMarker);
  const end = html.indexOf(endMarker);
  if (start === -1 || end === -1 || end < start) {
    throw new Error(`Missing or invalid card markers for ${group}.`);
  }
  const contentStart = start + startMarker.length;
  return `${html.slice(0, contentStart)}\n${cards}\n${html.slice(end)}`;
}

async function renderPage(relativePath, pageType) {
  const fullPath = path.join(projectRoot, relativePath);
  let html = await readFile(fullPath, "utf8");
  const prefix = html.match(/data-asset-prefix="([^"]*)"/)?.[1] || "";
  const pageCasinos = casinos.filter((casino) => casino.displayEnabled
    && (!casino.pageTypes || casino.pageTypes.includes(pageType)));
  const groups = {
    "no-deposit": pageCasinos.filter((casino) => casino.category === "free-spins-no-deposit"),
    review: pageCasinos.filter((casino) => casino.category === "free-spins-review"),
    deposit: pageCasinos.filter((casino) => casino.category === "deposit-bonus")
  };

  for (const [group, offers] of Object.entries(groups)) {
    const cards = offers.map((casino) => renderCard(siteConfig, casino, prefix)).join("\n").replace(/^[\t ]+$/gm, "");
    html = replaceGeneratedCards(html, group, cards);
  }

  await writeFile(fullPath, html, "utf8");
  console.log(`Rendered offer cards into ${relativePath}`);
}

await renderPage("index.html", "home");
await renderPage("kasinobonukset/index.html", "bonus-landing");
