import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataSource = await readFile(path.join(projectRoot, "data/casinos.js"), "utf8");
const dataContext = { window: {} };
vm.runInNewContext(dataSource, dataContext, { filename: "data/casinos.js" });

const { casinos, offerRecords } = dataContext.window.CASINO_DATA;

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

function formatPreciseMoney(amount) {
  return new Intl.NumberFormat("fi-FI", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount);
}

function formatSpinValue(amount) {
  return new Intl.NumberFormat("fi-FI", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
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
  const offer = offerRecords?.find((record) => record.casinoId === casino.id
    && record.placement === "deposit-add-on");
  return offer?.officialCampaignTermsVerified === true
    && offer.termsSource?.campaignSpecific === true
    && /^(?:wagering-free|no wagering requirement)$/i.test(offer.wageringStatement?.trim() || "");
}

function renderLogo(casino, prefix) {
  const logoClass = casino.logo ? "brand-logo" : "brand-logo missing-image";
  const image = casino.logo
    ? (() => {
      const dimensions = Number.isInteger(casino.logoWidth) && Number.isInteger(casino.logoHeight)
        ? ` width="${casino.logoWidth}" height="${casino.logoHeight}"`
        : "";
      const loading = casino.logoLoading === "lazy" ? ' loading="lazy"' : "";
      const img = `<img src="${escapeHtml(assetUrl(prefix, casino.logo))}"${dimensions} alt="${escapeHtml(casino.logoAlt)}"${loading} data-logo-image>`;
      return casino.logoWebp
        ? `<picture><source type="image/webp" srcset="${escapeHtml(assetUrl(prefix, casino.logoWebp))}">${img}</picture>`
        : img;
    })()
    : "";
  return `
      <div class="${logoClass}" data-logo-wrap>
        ${image}
        <span class="brand-fallback" aria-hidden="true">${escapeHtml(initials(casino.name))}</span>
      </div>
    `;
}

function renderOfferAction(offer, label) {
  if (!offer?.referralUrl) return "";
  return `
        <a class="card-cta" href="${escapeHtml(offer.referralUrl)}" target="_blank" rel="nofollow sponsored noopener noreferrer">
          <span>${escapeHtml(label)}</span>
          <span class="cta-arrow" aria-hidden="true">↗</span>
        </a>
      `;
}

function renderReferralAction(casino) {
  if (Array.isArray(casino.depositOffers)) return "";
  return renderOfferAction(casino, `Katso tarjous: ${casino.name}`);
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
              ${renderOfferAction(offer, `Katso vaihtoehto ${index + 1}: ${casino.name}`)}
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
    // The visible EI TALLETUSTA badge already states this requirement.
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

function renderCard(casino, prefix) {
  const referralAction = renderReferralAction(casino);
  const primaryOffer = offerRecords?.find((offer) => offer.casinoId === casino.id
    && offer.offerType === "no-deposit-free-spins" && offer.placement === "main");
  return `
      <article class="casino-card" data-casino-id="${escapeHtml(casino.id)}"${primaryOffer ? ` data-offer-id="${escapeHtml(primaryOffer.id)}"` : ""} id="offer-${escapeHtml(casino.id)}">
        <div class="brand-row">
          <div class="brand-visual">${renderLogo(casino, prefix)}</div>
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

function resolveAffiliateDestination(partner, offer) {
  const tokens = [...String(offer?.affiliateDestinationPath || "").matchAll(/([^.[\]]+)|\[(\d+)\]/g)]
    .map((match) => match[1] ?? Number(match[2]));
  return tokens.reduce((value, token) => value?.[token], partner) || "";
}

function renderPartnerCard(partner, prefix, selectedOffers = null) {
  const offers = selectedOffers || offerRecords.filter((entry) => entry.casinoId === partner.id && entry.placement === "partner-card");
  if (!offers.length) return "";
  const kind = offers[0].offerType.startsWith("sportsbook-") ? "sportsbook" : "casino";
  const full = renderPartnerDetailsCard(partner, prefix, offers);
  if (!full) return "";
  const opening = full.match(/<article\b[^>]*>/)?.[0];
  const contentStart = full.indexOf('<div class="partner-offer-content');
  const ctaStart = full.indexOf('<a class="card-cta partner-card-cta"');
  const ctaEnd = full.indexOf("</a>", ctaStart) + 4;
  if (!opening || contentStart < 0 || ctaStart < 0) throw new Error(`Incomplete partner card: ${partner.id}`);
  const completeDetails = full.slice(contentStart, ctaStart);
  const originalCta = full.slice(ctaStart, ctaEnd);
  let compact = renderHomeFeature(partner, offers, prefix, kind);
  compact = compact.replace(/<article\b[^>]*>/, opening.replace(/class="([^"]+)"/, 'class="$1 home-deposit-feature"'));
  compact = compact.replace(/<a class="home-deposit-feature-brand"[^>]*>([\s\S]*?)<\/a>/, '<div class="home-deposit-feature-brand">$1</div>');
  const panelStart = compact.indexOf('<div class="home-feature-details-panel">');
  const disclosureEnd = compact.indexOf("</details>", panelStart);
  compact = compact.slice(0, panelStart) + `<div class="home-feature-details-panel">${completeDetails}</div>` + compact.slice(disclosureEnd);
  return compact.replace(/<a class="home-deposit-feature-ref"[\s\S]*?<\/a>/, `<div class="home-feature-action">${originalCta}</div>`);
}

function renderPartnerDetailsCard(partner, prefix, selectedOffers = null) {
  const offers = selectedOffers || offerRecords.filter((record) => record.casinoId === partner.id && record.placement === "partner-card");
  const offer = offers[0];
  const affiliateDestination = resolveAffiliateDestination(partner, offer);
  if (!offer || !affiliateDestination) return "";
  const isSportsbook = offer.offerType.startsWith("sportsbook-");
  const cardId = `partner-${partner.id}${isSportsbook ? "-sportsbook" : ""}`;
  const brandLabel = partner.logo
    ? `<img src="${escapeHtml(assetUrl(prefix, partner.logo))}" alt="${escapeHtml(partner.logoAlt || `${partner.name} logo`)}" width="${partner.logoWidth}" height="${partner.logoHeight}" loading="lazy" decoding="async">`
    : `<span class="partner-brand-wordmark" aria-hidden="true">${escapeHtml(partner.name)}</span>`;
  const brandMarkup = `
        <div class="partner-card-brand">
          <div class="partner-card-logo">
            ${brandLabel}
          </div>
          <div class="partner-card-copy">
            <h4>${escapeHtml(partner.name)}</h4>
          </div>
        </div>`;
  const ctaMarkup = `
        <a class="card-cta partner-card-cta" href="${escapeHtml(affiliateDestination)}" target="_blank" rel="nofollow sponsored noopener noreferrer" aria-label="Hyödynnä ${escapeHtml(partner.name)} ${isSportsbook ? "vedonlyönti" : "kasino"}tarjous kumppanin sivustolla">
          <span>Hyödynnä tarjous</span>
          <span class="cta-arrow" aria-hidden="true">↗</span>
        </a>`;

  if (offer?.presentationType === "ibet-casino-two-stage") {
    const stages = offer.depositStages.map((stage) => `
          <li class="partner-deposit-option">
            <span class="partner-deposit-entry">${escapeHtml(stage.label)} · vähintään ${formatMoney(stage.minimumDeposit)}</span>
            <strong>${stage.freeSpins ? `${stage.freeSpins} Superkierrosta · ${formatPreciseMoney(stage.spinValue)}/kierros · ${escapeHtml(stage.gameName)}` : `${stage.bonusPercentage} % bonus · enintään ${formatMoney(stage.maxBonusAmount)}`}</strong>
          </li>`).join("");
    const offerMarkup = `
        <div class="partner-offer-content">
          <span class="partner-offer-kind">TALLETUSBONUS + ILMAISKIERROKSET</span>
          <h5>10 Superkierrosta + 100 % bonus jopa ${formatMoney(offer.maxBonusAmount)}</h5>
          <ul class="partner-deposit-options">${stages}
          </ul>
          <p class="partner-offer-note">Esimerkki: ${formatMoney(offer.bonusExample.depositAmount)} talletus + ${formatMoney(offer.bonusExample.bonusAmount)} bonus = ${formatMoney(offer.bonusExample.totalPlayableAmount)} pelattavaa.</p>
          <p class="partner-offer-note">Superkierrosten ja talletusbonuksen voitot käsitellään bonusrahana. Niihin sovelletaan 40x kierrätystä.</p>
          <p class="partner-offer-note">Kierrätyksen jälkeen oikeaksi rahaksi muutettava enimmäissumma on ${formatMoney(offer.maximumWithdrawableWinnings)}.</p>
          <details class="partner-offer-terms">
            <summary>Tarjouksen ehdot</summary>
            <ul>
              <li>Tarjous on uusille pelaajille. Ensimmäisen talletuksen yksityiskohtaisessa ehdossa vähimmäistalletus on ${formatMoney(offer.depositStages[0].minimumDeposit)}; toisen talletuksen vähimmäismäärä on ${formatMoney(offer.depositStages[1].minimumDeposit)}.</li>
              <li>Ensimmäisestä talletuksesta saa ${offer.freeSpins} Superkierrosta ${escapeHtml(offer.gameName)}-pelissä. Kierroksen arvo on ${formatPreciseMoney(offer.spinValue)}.</li>
              <li>Toisen talletuksen bonus on ${offer.bonusPercentage} %, enintään ${formatMoney(offer.maxBonusAmount)}.</li>
              <li>Superkierrosten voitot ja talletusbonuksen voitot maksetaan bonusrahana, johon sovelletaan ${offer.wageringMultiplier}x kierrätysvaatimusta.</li>
              <li>Kierrätyksen jälkeen oikeaksi rahaksi muutettava enimmäissumma on ${formatMoney(offer.maximumWithdrawableWinnings)}.</li>
              <li>Maksimipanos kierrätyksen aikana on ${formatMoney(offer.maximumBet)} kierrokselta.</li>
              <li>Tarjousta ei voi yhdistää muihin kampanjoihin tai bonuksiin.</li>
              <li>Tarjous on lunastettava ${offer.claimWithinDays} päivän kuluessa rekisteröitymisestä.</li>
              <li>Neteller ja Skrill eivät kelpaa talletusbonukseen.</li>
              <li>Bonusvaroilla pelattaessa sovelletaan operaattorin poissuljettujen pelien listaa.</li>
            </ul>
          </details>
        </div>`;
    const ibetCtaMarkup = `
        <a class="card-cta partner-card-cta" href="${escapeHtml(affiliateDestination)}" target="_blank" rel="nofollow sponsored noopener noreferrer" aria-label="Hyödynnä iBetin kasinotarjous kumppanin sivustolla">
          <span>Hyödynnä tarjous</span>
          <span class="cta-arrow" aria-hidden="true">↗</span>
        </a>`;
    return `
      <article class="partner-card partner-offer-card" id="${escapeHtml(cardId)}" data-partner-id="${escapeHtml(partner.id)}" data-offer-id="${escapeHtml(offer.id)}">
        ${brandMarkup}
        ${offerMarkup}
        ${ibetCtaMarkup}
      </article>`;
  }

  if (offer?.presentationType === "tiered-wager-free-spins") {
    const stages = offer.depositStages.map((stage) => `
          <li class="partner-deposit-option">
            <span class="partner-deposit-entry">${escapeHtml(stage.label)}</span>
            <strong>${stage.freeSpins} ilmaiskierrosta · ${formatSpinValue(stage.spinValue)}/kierros</strong>
            <small>${escapeHtml(stage.gameName)} · kierrosten nimellisarvo ${formatPreciseMoney(stage.freeSpins * stage.spinValue)}</small>
          </li>`).join("");
    const secondDeposit = offer.secondDepositOffer
      ? `<li>${offer.secondDepositOffer.freeSpins} lisäkierrosta toiseen vähintään ${formatMoney(offer.secondDepositOffer.minimumDeposit)} talletukseen, kun ensitalletus on vähintään ${formatMoney(offer.secondDepositOffer.firstDepositMinimum)}. Pelinä ${escapeHtml(offer.secondDepositOffer.gameName)}, arvo ${formatSpinValue(offer.secondDepositOffer.spinValue)}/kierros.</li>`
      : "";
    const offerMarkup = `
        <div class="partner-offer-content">
          <span class="partner-offer-kind">TALLETUKSELLA SAATAVAT ILMAISKIERROKSET</span>
          <h5>${escapeHtml(offer.campaignName)}</h5>
          <p class="partner-offer-game">${offer.freeSpins} ilmaiskierrosta ensitalletuksella · ${escapeHtml(offer.gameName)}${offer.gameProvider ? ` (${escapeHtml(offer.gameProvider)})` : ""}</p>
          <ul class="partner-deposit-options partner-tiered-spins">${stages}</ul>
          ${offer.secondDepositOffer ? `<p class="partner-offer-note">Lisäksi ${offer.secondDepositOffer.freeSpins} kierrosta toisella talletuksella.</p>` : ""}
          <dl class="partner-offer-facts">
            <div><dt>Minimitalletus</dt><dd>${formatMoney(offer.minimumDeposit)}</dd></div>
            <div><dt>Talletuksen kierrätys</dt><dd>1x</dd></div>
            <div><dt>Kierrosvoittojen kierrätys</dt><dd>0x</dd></div>
            <div><dt>Kierrosten voimassaolo</dt><dd>${offer.freeSpinsValidityHours} h</dd></div>
          </dl>
          <p class="partner-offer-note">Nimellisarvo enintään ${formatMoney(offer.freeSpinsNominalValue)}. Nimellisarvo ei ole käteispalkinto tai taattu voitto.</p>
          <p class="partner-offer-notice">Tiedot perustuvat meille toimitettuun kampanjakuvaukseen. Tarkista ajantasaiset ehdot operaattorilta ennen talletusta.</p>
          <details class="partner-offer-terms">
            <summary>Tarjouksen ehdot</summary>
            <ul>
              <li>Vain uusille pelaajille. Valitse yksi tervetuliaisvaihtoehto ensitalletuksen määrän mukaan.</li>
              <li>Ilmaiskierrokset tulee lunastaa Palkkiot-osiossa välittömästi talletuksen jälkeen. Kierrokset ovat voimassa ${offer.freeSpinsValidityHours} tuntia.</li>
              <li>Ilmaiskierroksilta saatuja voittoja ei tarvitse kierrättää. Talletettu saldo on pelattava kerran ennen kotiutuspyyntöä.</li>
              <li>Minimikotiutus on ${formatMoney(offer.minimumWithdrawal)}. Kampanjakuvauksessa ei ilmoitettu voitto- tai kotiutuskattoa.</li>
              ${secondDeposit}
              <li>Matalan riskin tai suojaavat panostukset eivät kampanjakuvauksen mukaan kerrytä soveltuvia kierrätysvaatimuksia. Operaattorin yleiset ehdot ovat voimassa.</li>
            </ul>
          </details>
        </div>`;
    return `<article class="partner-card partner-offer-card" id="${escapeHtml(cardId)}" data-partner-id="${escapeHtml(partner.id)}" data-offer-id="${escapeHtml(offer.id)}">${brandMarkup}${offerMarkup}${ctaMarkup}</article>`;
  }

  if (offer?.presentationType === "single-bonus-free-spins") {
    const offerMarkup = `
        <div class="partner-offer-content">
          <span class="partner-offer-kind">TALLETUSBONUS + ILMAISKIERROKSET</span>
          <h5>150 % bonus + 100 ilmaiskierrosta</h5>
          <dl class="partner-offer-facts">
            <div><dt>Minimitalletus</dt><dd>${formatMoney(offer.minimumDeposit)}</dd></div>
            <div><dt>Maksimibonus</dt><dd>${formatMoney(offer.maxBonusAmount)}</dd></div>
            <div><dt>Bonuskoodi</dt><dd>${escapeHtml(offer.bonusCode)}</dd></div>
            <div><dt>Kierrätys</dt><dd>${offer.wageringMultiplier}x</dd></div>
          </dl>
          <p class="partner-offer-note"><strong>${offer.freeSpins} ilmaiskierrosta</strong> – ${offer.freeSpinsPerDay} päivässä ${offer.freeSpinsDistributionDays} päivän ajan.</p>
          <p class="partner-offer-note">${escapeHtml(offer.gameName)} · ${escapeHtml(offer.gameProvider)}</p>
          <details class="partner-offer-terms">
            <summary>Tarjouksen ehdot</summary>
            <ul>
              <li>Tarjous koskee vain ensimmäistä talletusta. Minimitalletus on ${formatMoney(offer.minimumDeposit)} ja bonuskoodi ${escapeHtml(offer.bonusCode)} on käytettävä talletusta tehtäessä.</li>
              <li>Bonus on ${offer.bonusPercentage} % talletuksesta, enintään ${formatMoney(offer.maxBonusAmount)}.</li>
              <li>${offer.freeSpins} ilmaiskierrosta annetaan ${offer.freeSpinsPerDay} päivässä ${offer.freeSpinsDistributionDays} päivän ajan. Peli on ${escapeHtml(offer.gameName)} (${escapeHtml(offer.gameProvider)}).</li>
              <li>Jos nimetty peli ei ole käytettävissä, kierrokset hyvitetään toisessa tuetussa pelissä.</li>
              <li>Ilmaiskierrokset pitää aktivoida ${offer.freeSpinsActivationHours} tunnin kuluessa saamisesta, ja niiden voimassaoloaika on ${offer.freeSpinsValidityDays} päivää.</li>
              <li>${offer.wageringMultiplier}x kierrätysvaatimus koskee bonusta ja ilmaiskierroksia.</li>
              <li>Maksimipanos kierrätyksen aikana on ${formatMoney(offer.maximumBet)} pelikierroksella. Rajaan lasketaan myös tuplauksen jälkeiset panokset ja pelin sisällä ostetut bonuskierrokset.</li>
              <li>Rahabonuksen voimassaoloaika on ${offer.cashBonusValidityMonths} kuukausi.</li>
            </ul>
          </details>
        </div>`;
    return `
      <article class="partner-card partner-offer-card" id="${escapeHtml(cardId)}" data-partner-id="${escapeHtml(partner.id)}" data-offer-id="${escapeHtml(offer.id)}">
        ${brandMarkup}
        ${offerMarkup}
        ${ctaMarkup}
      </article>`;
  }

  if (offers.length === 2 && offers.every((item) => item.presentationType === "alternative-welcome-package" && item.presentationGroupId === offers[0].presentationGroupId)) {
    const packages = offers.map((item, index) => `
          <section class="partner-package-option" data-offer-id="${escapeHtml(item.id)}" aria-labelledby="${escapeHtml(item.id)}-title">
            <span class="partner-package-label">Vaihtoehto ${index === 0 ? "A" : "B"}</span>
            <h6 id="${escapeHtml(item.id)}-title">${escapeHtml(item.campaignName)}</h6>
            <dl class="partner-offer-facts">
              <div><dt>Minimitalletus</dt><dd>${formatMoney(item.minimumDeposit)}</dd></div>
              <div><dt>Talletusbonus</dt><dd>${item.bonusPercentage} %</dd></div>
              <div><dt>Maksimibonus</dt><dd>${formatMoney(item.maxBonusAmount)}</dd></div>
              <div><dt>Ilmaiskierrokset</dt><dd>${item.freeSpins} × ${formatSpinValue(item.spinValue)}</dd></div>
              ${item.cashbackPercentage === null ? "" : `<div><dt>Käteispalautus</dt><dd>${item.cashbackPercentage} % päivässä · ${item.cashbackDurationDays} päivää</dd></div>`}
            </dl>
          </section>`).join("");
    const offerMarkup = `
        <div class="partner-offer-content partner-package-group">
          <span class="partner-offer-kind">TERVETULIAISPAKETIT</span>
          <h5>Valitse palkintosi</h5>
          <div class="partner-package-options">${packages}
          </div>
          <p class="partner-offer-note">Kierrosten nimellisarvo yhteensä ${formatMoney(offers[0].freeSpinsNominalValue)} (100 × ${formatSpinValue(offers[0].spinValue)}); tämä ei ole taattu rahavoitto.</p>
          <p class="partner-offer-note">Ilmaiskierrosten peli määräytyy sijainnin mukaan. Toimitetuissa tiedoissa pelit ovat Gold Rush with Johnny Cash ja Big Bass Splash.</p>
          <p class="partner-offer-shared-term">Bonuksen kierrätysvaatimus: ${offers[0].wageringMultiplier}x</p>
          <p class="partner-offer-shared-term">Voittokatto: ${offers[0].maximumWinMultiplier}x bonus</p>
          <details class="partner-offer-terms">
            <summary>Tarjouksen ehdot</summary>
            <ul>
              <li>Valitse yksi kahdesta tervetuliaispaketista talletuksesi perusteella. Kummassakin bonus lisätään automaattisesti, eikä bonuskoodia tarvita.</li>
              <li>Molempiin paketteihin kuuluu ${offers[0].freeSpins} ilmaiskierrosta, joiden arvo on ${formatSpinValue(offers[0].spinValue)} kappaleelta.</li>
              <li>Kierrosten peli voi vaihdella pelaajan sijainnin mukaan. Toimitetuissa tiedoissa pelit ovat Gold Rush with Johnny Cash ja Big Bass Splash.</li>
              <li>Bonuksen kierrätysvaatimus on ${offers[0].wageringMultiplier}x ja voittokatto ${offers[0].maximumWinMultiplier}x bonus.</li>
              ${offers[1].cashbackPercentage === null ? "" : `<li>Vaihtoehdon B käteispalautus on ${offers[1].cashbackPercentage} % päivässä ${offers[1].cashbackDurationDays} päivän ajan.</li>`}
            </ul>
          </details>
        </div>`;
    return `
      <article class="partner-card partner-offer-card partner-package-card" id="${escapeHtml(cardId)}" data-partner-id="${escapeHtml(partner.id)}" data-offer-group="${escapeHtml(offers[0].presentationGroupId)}">
        ${brandMarkup}
        ${offerMarkup}
        ${ctaMarkup}
      </article>`;
  }

  if (offer?.offerType === "sportsbook-deposit-bonus" && Array.isArray(offer.exactDepositOptions)) {
    const options = offer.exactDepositOptions.map((option) => `
          <li class="partner-deposit-option">
            <span class="partner-deposit-entry">Ensitalletus täsmälleen ${formatMoney(option.depositAmount)}</span>
            <strong>${formatMoney(option.bonusAmount)} bonus · ${option.bonusPercentage} %</strong>
            <small>Kierrätys ${option.wageringMultiplier}x · kierrätettävä summa ${formatMoney(option.wageringRequirementAmount)}</small>
          </li>`).join("");
    const offerMarkup = `
        <div class="partner-offer-content">
          <span class="partner-offer-kind">VEDONLYÖNTIBONUS</span>
          <h5>${escapeHtml(offer.campaignName)}</h5>
          <ul class="partner-deposit-options">${options}
          </ul>
          <p class="partner-offer-notice">Vedonlyöntibonus – ei käytettävissä kasinopeleissä.</p>
          <details class="partner-offer-terms">
            <summary>Tarjouksen ehdot</summary>
            <p>Kierrätysvaatimus lasketaan ensitalletuksen ja bonuksen yhteissummasta. Valittavana on vain yksi täsmällinen ensitalletusvaihtoehto.</p>
            <ul>
              <li>Bonus on tarkoitettu urheiluvedonlyöntiin; sitä ei voi käyttää kolikko- tai pöytäpeleissä.</li>
              <li>Oikea raha käytetään ennen bonusvaroja.</li>
              <li>Yksittäisen vedon minimikerroin on 1,7. Yhdistelmävedossa jokaisen kohteen minimikerroin on 1,5.</li>
              <li>Järjestelmävetoja ja cashoutilla päättyviä vetoja ei lasketa kierrätykseen.</li>
              <li>Samaa kohdetta ei saa käyttää useassa bonusrahalla pelatussa vedossa. Esimerkiksi saman ottelun 1- ja X-kohteita ei voi pelata eri bonusvedoissa.</li>
              <li>Kierrätys pitää suorittaa 30 päivän kuluessa bonuksen aktivoinnista. Muussa tapauksessa bonus poistetaan automaattisesti.</li>
              <li>Varoja ei voi nostaa ennen kierrätysvaatimuksen täyttymistä. Tätä ennen tehty kotiutus mitätöi bonuksen ja bonuksella saadut voitot.</li>
              <li>Tarjous voidaan käyttää kerran per tili, IP-osoite tai kotitalous.</li>
              <li>Ehtojen mukaan kasino voi perua bonuksen ja/tai voittoja väärinkäytön tai ehtorikkomuksen vuoksi.</li>
            </ul>
            <p>Kampanjan ilmoitettu voimassaolo: 1.1.2024 klo 10:00–10.1.2027 klo 23:59. Kampanja voidaan keskeyttää aiemmin kasinon päätöksellä.</p>
          </details>
        </div>`;
    return `
      <article class="partner-card partner-offer-card" id="${escapeHtml(cardId)}" data-partner-id="${escapeHtml(partner.id)}" data-offer-id="${escapeHtml(offer.id)}">
        ${brandMarkup}
        ${offerMarkup}
        ${ctaMarkup}
      </article>`;
  }

  if (offer?.presentationType === "douppi-cashback") {
    const offerMarkup = `
        <div class="partner-offer-content">
          <span class="partner-offer-kind">ILMAISKIERROKSET + CASHBACK</span>
          <h5>${offer.freeSpins} ilmaiskierrosta ensitalletuksella</h5>
          <dl class="partner-offer-facts">
            <div><dt>Minimitalletus</dt><dd>${formatMoney(offer.minimumDeposit)}</dd></div>
            <div><dt>Päivittäinen cashback</dt><dd>Jopa ${offer.cashbackPercentage} % nettotappioista</dd></div>
            <div><dt>Cashbackin minimi</dt><dd>${formatMoney(offer.cashbackMinimum)}</dd></div>
            <div><dt>Ilmaiskierrosten kierrätys</dt><dd>Ei vaadita</dd></div>
          </dl>
          <details class="partner-offer-terms">
            <summary>Tarjouksen ehdot</summary>
            <ul>
              <li>Talleta ${formatMoney(offer.minimumDeposit)} ja saat ${offer.freeSpins} ilmaiskierrosta. Kierroksen arvo määräytyy pelin minimipanoksen mukaan, ellei operaattori ilmoita muuta.</li>
              <li>Ilmaiskierrokset ovat käyttäjän toimittamien tietojen mukaan voimassa ${offer.freeSpinsValidityHours} tuntia; Douppin sivu ilmoittaa niiden olevan kierrätysvapaita.</li>
              <li>Cashback on ${offer.cashbackPercentage} % nettotappioista. Laskentakaava: panokset − voitot − bonukset.</li>
              <li>Laskenta: ${escapeHtml(offer.cashbackCalculationWindow)}. Cashback on lunastettavissa ${escapeHtml(offer.cashbackClaimWindow)}.</li>
              <li>Cashbackin vähimmäismäärä on ${formatMoney(offer.cashbackMinimum)} ja se on kierrätysvapaa.</li>
              <li>Crash- ja pöytäpelit eivät kerrytä cashbackia. Jackpot-panokset ja -voitot on rajattu pois.</li>
              <li>Käyttäjän toimittamissa lisätiedoissa bonusrahalle ilmoitetaan ${offer.bonusCashWageringMultiplier}x kierrätys, enintään ${formatMoney(offer.bonusCashMaximumBet)} panos ja ${offer.bonusCashValidityDays} päivän voimassaolo. Tarkista nämä bonusrahaehdot operaattorilta.</li>
              <li>Käyttäjän toimittamissa tiedoissa bonusraha menetetään kotiutettaessa.</li>
            </ul>
            <p class="partner-offer-links">${offer.termsLinks.map((item) => `<a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.label)}</a>`).join(" · ")}</p>
          </details>
        </div>`;
    return `<article class="partner-card partner-offer-card" id="${escapeHtml(cardId)}" data-partner-id="${escapeHtml(partner.id)}" data-offer-id="${escapeHtml(offer.id)}">${brandMarkup}${offerMarkup}${ctaMarkup}</article>`;
  }

  if (offer?.presentationType === "deposit-bonus-free-spins-code") {
    const offerMarkup = `
        <div class="partner-offer-content">
          <span class="partner-offer-kind">KASINON TERVETULIAISBONUS</span>
          <h5>${offer.bonusPercentage} % bonus + ${offer.freeSpins} ilmaiskierrosta</h5>
          <dl class="partner-offer-facts">
            <div><dt>Bonuskoodi</dt><dd>${escapeHtml(offer.bonusCode)}</dd></div>
            <div><dt>Maksimibonus</dt><dd>${formatMoney(offer.maxBonusAmount)}</dd></div>
            <div><dt>Minimitalletus</dt><dd>${formatMoney(offer.minimumDeposit)}</dd></div>
            <div><dt>Kierrätys</dt><dd>${offer.wageringMultiplier}x talletus + bonus</dd></div>
          </dl>
          <p class="partner-offer-note">Ilmaiskierrokset: ${offer.freeSpinsGames.map(escapeHtml).join(", ")}.</p>
          <details class="partner-offer-terms">
            <summary>Tarjouksen ehdot</summary>
            <ul>
              <li>Ensimmäisen talletuksen bonuskoodi on ${escapeHtml(offer.bonusCode)}; vähimmäistalletus on ${formatMoney(offer.minimumDeposit)}.</li>
              <li>${offer.wageringMultiplier}x kierrätys lasketaan talletuksesta ja bonuksesta. Kierrätysaika on ${offer.bonusValidityDays} päivää.</li>
              <li>Bonuksen enimmäismuunnos on ${offer.maximumWinMultiplier}x myönnetty bonus.</li>
              <li>Ilmaiskierrokset on käytettävä ennen muita vetoja, ja niiden voitot hyvitetään virtuaaliselle saldolle.</li>
              <li>Pelien kierrätysosuudet: kolikkopelit ${offer.gameContributionPercentages.slots} %, ruletti ${offer.gameContributionPercentages.roulette} %, live casino, blackjack, videopokeri, craps, baccarat ja moninpelit ${offer.gameContributionPercentages.excluded} %.</li>
              <li>Maksimipanos on enintään ${formatMoney(offer.maximumBet)} tai 5 % bonuksesta sen mukaan, kumpi on pienempi.</li>
            </ul>
            <p class="partner-offer-links"><a href="${escapeHtml(offer.termsLinks[0].url)}" target="_blank" rel="noopener noreferrer">Viralliset kampanjaehdot</a></p>
          </details>
        </div>`;
    return `<article class="partner-card partner-offer-card" id="${escapeHtml(cardId)}" data-partner-id="${escapeHtml(partner.id)}" data-offer-id="${escapeHtml(offer.id)}">${brandMarkup}${offerMarkup}${ctaMarkup}</article>`;
  }

  if (offer?.presentationType === "zodiacbet-four-deposit-package") {
    const stages = offer.depositStages.map((stage) => `<li class="partner-deposit-option"><span class="partner-deposit-entry">${stage.stage}. talletus · koodi <strong>${escapeHtml(stage.bonusCode)}</strong></span><strong>${stage.bonusPercentage} % bonus enintään ${formatMoney(stage.maxBonusAmount)} + ${stage.freeSpins} ilmaiskierrosta</strong></li>`).join("");
    const offerMarkup = `
        <div class="partner-offer-content">
          <span class="partner-offer-kind">NELJÄN TALLETUKSEN TERVETULIAISPAKETTI</span>
          <h5>${offer.bonusPercentage} % bonus jopa ${formatMoney(offer.maxBonusAmount)} + ${offer.freeSpins} ilmaiskierrosta</h5>
          <dl class="partner-offer-facts"><div><dt>Ensimmäisen talletuksen koodi</dt><dd>${escapeHtml(offer.bonusCode)}</dd></div><div><dt>Minimitalletus</dt><dd>${formatMoney(offer.minimumDeposit)}</dd></div><div><dt>Kierrätys</dt><dd>${offer.wageringMultiplier}x talletus + bonus</dd></div><div><dt>Voimassaolo</dt><dd>${offer.bonusValidityDays} päivää</dd></div></dl>
          <details class="partner-offer-terms"><summary>Kaikki neljä talletusvaihtoehtoa ja ehdot</summary>
            <ul class="partner-deposit-options">${stages}</ul>
            <ul>
              <li>Virallinen kampanjasivu ilmoittaa kierrätykseksi ${offer.wageringMultiplier}x talletus + bonus ja 21 päivän määräajaksi. Käyttäjän toimittamissa tiedoissa kierrätyskertoimeksi oli merkitty 50x, joten tiedoissa on ristiriita; tässä näkyy operaattorin sivun 40x.</li>
              <li>Bonuksen enimmäismuunnos on ${offer.maximumWinMultiplier}x myönnetty bonus. Aktiivisen bonuksen aikana kotiutusta ei voi pyytää.</li>
              <li>Pelikertoimet: kolikkopelit ${offer.wageringGameContributions.slots} %, ruletti ${offer.wageringGameContributions.roulette} %, live-ruletti ${offer.wageringGameContributions.liveRoulette} % ja muut listatut pöytä/live-/moninpelit ${offer.wageringGameContributions.liveCasino} %.</li>
              <li>Maksimipanos on enintään ${formatMoney(offer.maximumBet)} tai 5 % bonuksesta, kumpi on pienempi. Kampanjaehdot rajaavat lisäksi matalan riskin vedot ja kolikkopelien Gamble-toiminnon pois.</li>
            </ul>
            <p class="partner-offer-links"><a href="${escapeHtml(offer.termsLinks[0].url)}" target="_blank" rel="noopener noreferrer">Viralliset kampanjaehdot</a></p>
          </details>
        </div>`;
    return `<article class="partner-card partner-offer-card" id="${escapeHtml(cardId)}" data-partner-id="${escapeHtml(partner.id)}" data-offer-id="${escapeHtml(offer.id)}">${brandMarkup}${offerMarkup}${ctaMarkup}</article>`;
  }

  if (offer?.presentationType === "sportsbook-code-bonus") {
    const restrictionCopy = offer.restrictedMarkets?.length
      ? `<li>Rajoitetut vedot: ${offer.restrictedMarkets.map(escapeHtml).join("; ")}.</li>`
      : `<li>Tarkkoja kiellettyjä vetokäytäntöjä ja vetotyyppejä ei ollut mukana toimitetuissa tiedoissa; tarkista rajoitukset operaattorin ehdoista.</li>`;
    const sourceNote = offer.officialTermsStatus === "user-supplied-only"
      ? `<p class="partner-offer-note">Tarjoustiedot perustuvat toimitettuun kampanjakuvaukseen eikä kampanjan virallista ehtosivua ole vahvistettu.</p>`
      : "";
    const termsLink = offer.termsLinks?.[0]
      ? `<p class="partner-offer-links"><a href="${escapeHtml(offer.termsLinks[0].url)}" target="_blank" rel="noopener noreferrer">Viralliset kampanjaehdot</a></p>`
      : "";
    const offerMarkup = `
        <div class="partner-offer-content">
          <span class="partner-offer-kind">VEDONLYÖNTIBONUS</span>
          <h5>${escapeHtml(offer.campaignName)}</h5>
          <dl class="partner-offer-facts">
            <div><dt>Bonuskoodi</dt><dd>${escapeHtml(offer.bonusCode)}</dd></div>
            <div><dt>Minimitalletus</dt><dd>${formatMoney(offer.minimumDeposit)}</dd></div>
            <div><dt>Kierrätys</dt><dd>${offer.wageringMultiplier}x talletus + bonus</dd></div>
            <div><dt>Vähimmäiskerroin</dt><dd>${Number(offer.minimumOdds).toFixed(2)}</dd></div>
          </dl>
          ${sourceNote}
          <details class="partner-offer-terms"><summary>Tarjouksen ehdot</summary>
            <ul>
              <li>Bonus on ${offer.bonusPercentage} %, enintään ${formatMoney(offer.maxBonusAmount)}. Minimitalletus ${formatMoney(offer.minimumDeposit)}.</li>
              <li>Kierrätysvaatimus on ${offer.wageringMultiplier}x talletus + bonus, ja se pitää täyttää ${offer.bonusValidityDays} päivän kuluessa.</li>
              <li>Bonusvoittojen enimmäiskotiutus on ${offer.maximumWinMultiplier}x bonuksen määrä.</li>
              <li>Aktiivisen bonuksen aikana vedon vähimmäiskerroin on ${Number(offer.minimumOdds).toFixed(2)}.</li>
              ${offer.maximumCountedBetPercentageOfBonus ? `<li>Kierrätykseen hyväksyttävä panos on enintään ${offer.maximumCountedBetPercentageOfBonus} % myönnetystä bonuksesta.</li>` : ""}
              ${offer.validityEnd ? `<li>Kampanjan ilmoitettu päättymispäivä on ${offer.validityEnd}.</li>` : ""}
              ${restrictionCopy}
            </ul>
            ${termsLink}
          </details>
        </div>`;
    return `<article class="partner-card partner-offer-card" id="${escapeHtml(cardId)}" data-partner-id="${escapeHtml(partner.id)}" data-offer-id="${escapeHtml(offer.id)}">${brandMarkup}${offerMarkup}${ctaMarkup}</article>`;
  }

  if (offer?.offerType === "sportsbook-free-bet") {
    const offerMarkup = `
        <div class="partner-offer-content">
          <span class="partner-offer-kind">VEDONLYÖNTIBONUS – ILMAISVETO</span>
          <h5>${formatMoney(offer.freeBetAmount)} ilmaisveto</h5>
          <p>Uusille asiakkaille; vähintään ${formatMoney(offer.minimumDeposit)} talletus ja vähintään yksi vedonlyöntiveto.</p>
          <details class="partner-offer-terms"><summary>Tarjouksen ehdot</summary><ul>
            <li>Ensimmäiselle ${offer.firstCustomerLimit.toLocaleString("fi-FI")} pelaajalle. Ilmaisveto lisätään ${offer.issueWithinBusinessDays} arkipäivän kuluessa ehtojen täytyttyä.</li>
            <li>Ilmaisvedossa ei ole kierrätysvaatimusta; sen voi aktivoida vetokupongista.</li>
            <li>Tarjouksen voi yhdistää tervetuliaisbonukseen. Ilmaisvedolla asetetut vedot eivät kerrytä tervetuliaisbonuksen kierrätystä.</li>
          </ul></details>
        </div>`;
    return `<article class="partner-card partner-offer-card" id="${escapeHtml(cardId)}" data-partner-id="${escapeHtml(partner.id)}" data-offer-id="${escapeHtml(offer.id)}">${brandMarkup}${offerMarkup}${ctaMarkup}</article>`;
  }

  if (offer?.offerType === "deposit-required-free-spins") {
    const excludedGames = offer.excludedGames.map((game) => `<li>${escapeHtml(game)}</li>`).join("");
    const offerMarkup = `
        <div class="partner-offer-content">
          <span class="partner-offer-kind">ILMAISKIERROKSET</span>
          <h5>${offer.freeSpins} ilmaiskierrosta</h5>
          <p class="partner-offer-game">${escapeHtml(offer.gameName)}</p>
          <dl class="partner-offer-facts">
            <div><dt>Minimitalletus</dt><dd>${formatMoney(offer.minimumDeposit)}</dd></div>
            <div><dt>Kierroksen arvo</dt><dd>${formatPreciseMoney(offer.spinValue)}</dd></div>
            <div><dt>Kierrätys</dt><dd>${offer.wageringMultiplier}x voitoista</dd></div>
            <div><dt>Enimmäisnosto</dt><dd>${formatMoney(offer.maximumWithdrawableWinnings)}</dd></div>
          </dl>
          <p class="partner-offer-note">${offer.freeSpins} kierroksen laskennallinen yhteisarvo on ${formatMoney(offer.freeSpinsNominalValue)}. Se ei ole taattu voitto.</p>
          <p class="partner-offer-note">Tietyt pelit eivät kerrytä kierrätystä.</p>
          <details class="partner-offer-terms">
            <summary>Tarjouksen ehdot</summary>
            <ul>
              <li>Tarjous on uusille rekisteröityneille pelaajille, ja ensimmäinen talletus on tehtävä. Minimitalletus on ${formatMoney(offer.minimumDeposit)}.</li>
              <li>Saat ${offer.freeSpins} kierrosta ${escapeHtml(offer.gameName)}-peliin. Yhden kierroksen arvo on ${formatPreciseMoney(offer.spinValue)}.</li>
              <li>${offer.freeSpinsNominalValue} € on kierrosten yhteenlaskettu nimellisarvo. Se ei ole käteispalkinto tai taattu voitto.</li>
              <li>30x kierrätys koskee ilmaiskierroksilla syntyneitä voittoja. Kierrätettävä summa riippuu voitoista; kerrointa ei lasketa 20 euron nimellisarvosta.</li>
              <li>Voitoista nostettavaksi muutettava enimmäissumma on ${formatMoney(offer.maximumWithdrawableWinnings)}.</li>
              <li>Kierrätykseen hyväksytään vain kolikkopelit, joiden kierrätysosuus on 100 %. Live Casino, Video Poker, Jackpot Games, Card Games ja Table Games eivät kerrytä kierrätystä.</li>
              <li>Aktiivisen bonuksen aikana enimmäispanos on ${formatMoney(offer.maximumBet)} pelikierroksella. Tätä suurempi panos voi johtaa bonuksen ja voittojen menettämiseen.</li>
              <li>Kierrätyksen edistymiseen hyväksytään enintään ${formatMoney(offer.maximumBetContribution)} panosta pelikierrokselta. Ylittävä panoksen osa ei kerrytä kierrätystä.</li>
              <li>Bonusta tai bonusvoittoja ei voi nostaa ennen kierrätyksen täyttymistä. Ennenaikainen kotiutus mitätöi bonuksen ja bonusvoitot. Bonuksen voi myös perua profiilin bonusosiossa.</li>
            </ul>
            <h6>Pelit, jotka eivät kerrytä kierrätystä</h6>
            <ul class="partner-excluded-games">${excludedGames}
            </ul>
            <p class="partner-offer-links">
              <a href="${escapeHtml(offer.gameUrl)}" target="_blank" rel="noopener noreferrer">Razor Ways -pelin sivu</a>
              <a href="${escapeHtml(offer.termsUrl)}" target="_blank" rel="noopener noreferrer">Boost Casinon yleiset ehdot</a>
            </p>
          </details>
        </div>`;
    return `
      <article class="partner-card partner-offer-card" id="${escapeHtml(cardId)}" data-partner-id="${escapeHtml(partner.id)}" data-offer-id="${escapeHtml(offer.id)}">
        ${brandMarkup}
        ${offerMarkup}
        ${ctaMarkup}
      </article>`;
  }

  return `
      <article class="partner-card" id="${escapeHtml(cardId)}" data-partner-id="${escapeHtml(partner.id)}">
        ${brandMarkup}
        ${ctaMarkup}
      </article>
    `;
}

function partnerOfferGroups(kind) {
  const selected = offerRecords.filter((offer) => offer.placement === "partner-card"
    && (kind === "sportsbook" ? offer.offerType.startsWith("sportsbook-") : !offer.offerType.startsWith("sportsbook-")));
  const groups = new Map();
  selected.forEach((offer) => {
    if (!groups.has(offer.casinoId)) groups.set(offer.casinoId, []);
    groups.get(offer.casinoId).push(offer);
  });
  return [...groups.entries()].map(([casinoId, offers]) => ({
    partner: casinos.find((item) => item.id === casinoId),
    offers
  })).filter(({ partner }) => partner)
    .sort((a, b) => (a.offers[0].partnerDisplayOrder ?? a.partner.depositOfferPriority ?? 999)
      - (b.offers[0].partnerDisplayOrder ?? b.partner.depositOfferPriority ?? 999));
}

function offerGroupWageringRank(offers) {
  const multipliers = offers.flatMap((item) => [
    item.wageringMultiplier,
    item.freeSpinsWageringMultiplier,
    item.bonusCashWageringMultiplier,
    ...(item.exactDepositOptions || []).map((option) => option.wageringMultiplier),
    ...(item.depositStages || []).map((stage) => stage.wageringMultiplier)
  ]).filter(Number.isFinite);
  const explicitlyWageringFree = offers.some((item) => item.terms?.freeBetHasNoWageringRequirement
    || /ei\s+(?:ole\s+)?kierrätysvaatimusta/i.test(item.wageringStatement || ""));
  return multipliers.length ? Math.max(...multipliers) : explicitlyWageringFree ? 0 : Number.POSITIVE_INFINITY;
}

function compareOfferGroupsByWagering(first, second) {
  const rankDifference = offerGroupWageringRank(first.offers) - offerGroupWageringRank(second.offers);
  if (rankDifference && !Number.isNaN(rankDifference)) return rankDifference;
  const priority = ({ partner, offers }) => offers[0].partnerDisplayOrder ?? partner.depositOfferPriority ?? 999;
  return priority(first) - priority(second);
}

function renderBonusQuickCompare(prefix) {
  const groups = [
    ...partnerOfferGroups("casino").map((group) => ({ ...group, kind: "casino" })),
    ...partnerOfferGroups("sportsbook").map((group) => ({ ...group, kind: "sportsbook" }))
  ].sort(compareOfferGroupsByWagering);
  return groups.map(({ partner, offers, kind }) => {
    const offer = offers[0];
    const affiliateDestination = resolveAffiliateDestination(partner, offer);
    const anchor = `partner-${partner.id}${kind === "sportsbook" ? "-sportsbook" : ""}`;
    const amounts = offers.flatMap((item) => [
      item.minimumDeposit,
      ...(item.exactDepositOptions || []).map((option) => option.depositAmount),
      ...(item.depositStages || []).map((stage) => stage.minimumDeposit)
    ]).filter((amount) => Number.isFinite(amount) && amount >= 0);
    const deposit = offer.depositRequiredForMainOffer === false
      ? "Ei talletusta"
      : amounts.length ? `Alkaen ${formatMoney(Math.min(...amounts))}` : "Tarkista ehdot";
    const multipliers = offers.flatMap((item) => [
      item.wageringMultiplier,
      item.bonusCashWageringMultiplier,
      ...(item.exactDepositOptions || []).map((option) => option.wageringMultiplier),
      ...(item.depositStages || []).map((stage) => stage.wageringMultiplier)
    ]).filter(Number.isFinite);
    const uniqueMultipliers = [...new Set(multipliers)].sort((a, b) => a - b);
    let wagering = uniqueMultipliers.length ? uniqueMultipliers.map((value) => `${value}x`).join(" / ") : "Ei ilmoitettua kerrointa";
    if (offer.presentationType === "tiered-wager-free-spins" && offer.freeSpinsWageringFree) {
      wagering = `Talletus ${offer.wageringMultiplier}x · voitot 0x`;
    } else if (offer.terms?.freeBetHasNoWageringRequirement) {
      wagering = "Ei kierrätysvaatimusta";
    } else if (offer.bonusCashWageringMultiplier && offer.freeSpinsWageringFree) {
      wagering = `Kierrokset 0x · bonusraha ${offer.bonusCashWageringMultiplier}x`;
    }
    const benefit = offer.campaignName || (offer.freeBetAmount
      ? `${formatMoney(offer.freeBetAmount)} ilmaisveto`
      : offer.bonusPercentage
        ? `${offer.bonusPercentage} % bonus${offer.maxBonusAmount ? ` jopa ${formatMoney(offer.maxBonusAmount)}` : ""}`
        : `${offer.freeSpins || offer.maxFreeSpins || ""} ilmaiskierrosta`);
    const profile = offer.newCustomersOnly === true ? "Uusille asiakkaille" : "Tarkista ehdot kortista";
    const logo = partner.logo
      ? `<span class="bonus-quick-card-logo"><img src="${escapeHtml(assetUrl(prefix, partner.logo))}" alt="" width="${Number.isInteger(partner.logoWidth) ? partner.logoWidth : 120}" height="${Number.isInteger(partner.logoHeight) ? partner.logoHeight : 60}" loading="lazy" decoding="async"></span>`
      : "";
    const directAction = affiliateDestination
      ? `<a class="bonus-quick-cta" href="${escapeHtml(affiliateDestination)}" target="_blank" rel="nofollow sponsored noopener noreferrer" aria-label="Hyödynnä ${escapeHtml(partner.name)} ${kind === "sportsbook" ? "vedonlyönti" : "kasino"}tarjous kumppanin sivustolla">Hyödynnä tarjous <span aria-hidden="true">↗</span></a>`
      : "";
    return `<article class="bonus-quick-card bonus-quick-row" data-partner-id="${escapeHtml(partner.id)}" data-offer-id="${escapeHtml(offer.id)}">
      <div class="bonus-quick-card-heading">${logo}<div class="bonus-quick-card-identity"><span>${kind === "sportsbook" ? "VEDONLYÖNTI" : "KASINO"}</span><h3>${escapeHtml(partner.name)}</h3></div></div>
      <div class="bonus-quick-offer-summary"><p class="bonus-quick-benefit">${escapeHtml(benefit)}</p><p class="bonus-quick-profile">${profile}</p></div>
      <dl><div><dt>Talletus</dt><dd>${escapeHtml(deposit)}</dd></div><div><dt>Kierrätys</dt><dd>${escapeHtml(wagering)}</dd></div></dl>
      <div class="bonus-quick-actions">${directAction}<a class="bonus-quick-details" href="#${escapeHtml(anchor)}" aria-label="Näytä ${escapeHtml(partner.name)}-tarjouksen tiedot">Näytä tiedot ↓</a></div>
    </article>`;
  }).join("\n");
}

function homeFeatureGroups(kind) {
  return partnerOfferGroups(kind).filter(({ offers }) => offers.some((offer) => offer.homepageFeature));
}

function renderHomeFeature(partner, offers, prefix, kind) {
  const offer = offers[0];
  const destination = resolveAffiliateDestination(partner, offer);
  if (!destination) return "";
  const anchor = `partner-${partner.id}${kind === "sportsbook" ? "-sportsbook" : ""}`;
  const logoContent = partner.logo
    ? `<img src="${escapeHtml(assetUrl(prefix, partner.logo))}" alt="${escapeHtml(partner.logoAlt || `${partner.name} logo`)}" width="${partner.logoWidth}" height="${partner.logoHeight}" loading="lazy" decoding="async">`
    : `<span class="partner-brand-wordmark" aria-hidden="true">${escapeHtml(partner.name)}</span>`;
  const brand = `<a class="home-deposit-feature-brand" href="/kasinobonukset/#${escapeHtml(anchor)}" aria-label="Katso ${escapeHtml(partner.name)} -tarjous bonussivulla"><span class="home-deposit-feature-logo">${logoContent}</span><strong>${escapeHtml(partner.name)}</strong></a>`;
  const cta = `<a class="home-deposit-feature-ref" href="${escapeHtml(destination)}" target="_blank" rel="nofollow sponsored noopener noreferrer" aria-label="Hyödynnä ${escapeHtml(partner.name)} ${kind === "sportsbook" ? "vedonlyönti" : "kasino"}tarjous kumppanin sivustolla">Hyödynnä tarjous ↗</a>`;
  let content = "";
  if (offer.casinoId === "ninjacasino") {
    const options = offer.exactDepositOptions.map((item) => `<li>${formatMoney(item.depositAmount)} talletus <span aria-hidden="true">→</span> ${formatMoney(item.bonusAmount)} bonus</li>`).join("");
    content = `<span class="home-deposit-feature-tag">VEDONLYÖNTIBONUS</span><strong class="home-deposit-feature-main">${escapeHtml(offer.campaignName)}</strong><ul class="home-deposit-feature-options">${options}</ul>`;
  } else if (offer.presentationType === "ibet-casino-two-stage") {
    const stages = offer.depositStages.map((stage) => `<li>${escapeHtml(stage.label)} · ${formatMoney(stage.minimumDeposit)} talletus <span aria-hidden="true">→</span> ${stage.freeSpins ? `${stage.freeSpins} Superkierrosta · ${formatPreciseMoney(stage.spinValue)}/kierros` : `${stage.bonusPercentage} % bonus, enintään ${formatMoney(stage.maxBonusAmount)}`}</li>`).join("");
    content = `<span class="home-deposit-feature-tag">TALLETUSBONUS + SUPERKIERROKSET</span><strong class="home-deposit-feature-main">10 Superkierrosta + 100 % bonus jopa ${formatMoney(offer.maxBonusAmount)}</strong><ul class="home-deposit-feature-options">${stages}</ul>`;
  } else if (offer.presentationType === "tiered-wager-free-spins") {
    const stages = offer.depositStages.map((stage) => `<li>${escapeHtml(stage.label)} · ${stage.freeSpins} kierrosta, ${formatSpinValue(stage.spinValue)}/kierros · ${escapeHtml(stage.gameName)}</li>`).join("");
    const secondDeposit = offer.secondDepositOffer
      ? `<li>Lisäksi ${offer.secondDepositOffer.freeSpins} kierrosta toisella vähintään ${formatMoney(offer.secondDepositOffer.minimumDeposit)} talletuksella, kun ensitalletus on vähintään ${formatMoney(offer.secondDepositOffer.firstDepositMinimum)}.</li>`
      : "";
    const spinsHeadline = offer.maxFreeSpins > offer.freeSpins ? `Jopa ${offer.maxFreeSpins}` : `${offer.maxFreeSpins}`;
    content = `<span class="home-deposit-feature-tag">TALLETUKSELLA SAATAVAT ILMAISKIERROKSET</span><strong class="home-deposit-feature-main">${spinsHeadline} ilmaiskierrosta · kierrosvoitot 0x</strong><ul class="home-deposit-feature-options">${stages}${secondDeposit}</ul><p class="home-deposit-feature-note">Talletus pelattava 1x · kierrosten nimellisarvo enintään ${formatMoney(offer.freeSpinsNominalValue)}.</p>`;
  } else if (offer.presentationType === "douppi-cashback") {
    content = `<span class="home-deposit-feature-tag">KASINON TERVETULIAISETU</span><strong class="home-deposit-feature-main">${offer.freeSpins} ilmaiskierrosta ensitalletuksella</strong><p class="home-deposit-feature-note">${formatMoney(offer.minimumDeposit)} talletus · jopa ${offer.cashbackPercentage} % päivittäinen cashback</p>`;
  } else if (offer.presentationType === "deposit-bonus-free-spins-code") {
    content = `<span class="home-deposit-feature-tag">TALLETUSBONUS + ILMAISKIERROKSET</span><strong class="home-deposit-feature-main">${offer.bonusPercentage} % bonus jopa ${formatMoney(offer.maxBonusAmount)} + ${offer.freeSpins} ilmaiskierrosta</strong><p class="home-deposit-feature-note">Minimitalletus ${formatMoney(offer.minimumDeposit)} · koodi ${escapeHtml(offer.bonusCode)}</p>`;
  } else if (offer.presentationType === "zodiacbet-four-deposit-package") {
    content = `<span class="home-deposit-feature-tag">KASINON TERVETULIAISPAKETTI</span><strong class="home-deposit-feature-main">${offer.bonusPercentage} % bonus jopa ${formatMoney(offer.maxBonusAmount)} + ${offer.freeSpins} ilmaiskierrosta</strong><p class="home-deposit-feature-note">Minimitalletus ${formatMoney(offer.minimumDeposit)} · koodi ${escapeHtml(offer.bonusCode)} · virallisella kampanjasivulla 40x kierrätys</p>`;
  } else if (offer.presentationType === "single-bonus-free-spins") {
    content = `<span class="home-deposit-feature-tag">TALLETUSBONUS + ILMAISKIERROKSET</span><strong class="home-deposit-feature-main">${offer.bonusPercentage} % bonus + ${offer.freeSpins} ilmaiskierrosta</strong><p class="home-deposit-feature-note">Maksimibonus ${formatMoney(offer.maxBonusAmount)} · minimitalletus ${formatMoney(offer.minimumDeposit)}</p>`;
  } else if (offer.presentationType === "alternative-welcome-package") {
    content = `<span class="home-deposit-feature-tag">KAKSI TERVETULIAISVAIHTOEHTOA</span><strong class="home-deposit-feature-main">${escapeHtml(offers[0].campaignName)} tai ${escapeHtml(offers[1]?.campaignName || "")}</strong><p class="home-deposit-feature-note">Katso talletusrajat ja bonusten tiedot tarjoussivulta.</p>`;
  } else if (offer.offerType === "deposit-required-free-spins") {
    content = `<span class="home-deposit-feature-tag">ILMAISKIERROKSET TALLETUKSELLA</span><strong class="home-deposit-feature-main">${offer.freeSpins} ilmaiskierrosta ensitalletuksella</strong><p class="home-deposit-feature-game">${escapeHtml(offer.gameName)}</p><p class="home-deposit-feature-note">Minimitalletus ${formatMoney(offer.minimumDeposit)}</p>`;
  } else if (offer.presentationType === "sportsbook-code-bonus") {
    content = `<span class="home-deposit-feature-tag">VEDONLYÖNTIBONUS</span><strong class="home-deposit-feature-main">${escapeHtml(offer.campaignName)}</strong><p class="home-deposit-feature-note">Minimitalletus ${formatMoney(offer.minimumDeposit)} · koodi ${escapeHtml(offer.bonusCode)} · kierrätys ${offer.wageringMultiplier}x</p>`;
  } else if (offer.offerType === "sportsbook-free-bet") {
    content = `<span class="home-deposit-feature-tag">VEDONLYÖNTIBONUS – ILMAISVETO</span><strong class="home-deposit-feature-main">${formatMoney(offer.freeBetAmount)} ilmaisveto</strong><p class="home-deposit-feature-note">Minimitalletus ${formatMoney(offer.minimumDeposit)} · vähintään yksi vedonlyöntiveto</p>`;
  }
  if (!content) return "";
  const heading = content.match(/<strong class="home-deposit-feature-main">[\s\S]*?<\/strong>/)?.[0] || "";
  const tag = content.match(/<span class="home-deposit-feature-tag">[\s\S]*?<\/span>/)?.[0] || "";
  const extra = content.replace(tag, "").replace(heading, "");
  const deposits = offer.exactDepositOptions?.map((item) => item.depositAmount)
    || (offer.depositStages?.some((item) => Number.isFinite(item.minimumDeposit)) ? offer.depositStages.map((item) => item.minimumDeposit).filter(Number.isFinite) : null)
    || offers.map((item) => item.minimumDeposit).filter(Number.isFinite);
  const uniqueDeposits = [...new Set(deposits.filter(Number.isFinite))];
  const depositFactLabel = offer.depositRequiredForMainOffer === false || offer.presentationType === "tiered-wager-free-spins" ? "Talletus"
    : uniqueDeposits.length > 1 ? "Talletusvaihtoehdot" : "Talletusvaatimus";
  const depositText = offer.depositRequiredForMainOffer === false ? "Ei talletusta"
    : offer.presentationType === "tiered-wager-free-spins" ? `${formatMoney(offer.minimumDeposit)} alkaen`
    : uniqueDeposits.length === 1 ? `Väh. ${formatMoney(uniqueDeposits[0])}`
    : uniqueDeposits.map(formatMoney).join(" / ") || "Tarkista ehdot";
  const multipliers = offer.exactDepositOptions?.map((item) => item.wageringMultiplier)
    || offers.map((item) => item.wageringMultiplier).filter(Number.isFinite);
  const wageringText = offer.presentationType === "tiered-wager-free-spins" ? "Talletus 1x · voitot 0x"
    : offer.freeSpinsWageringFree ? "Kierrokset: ei kierrätystä"
    : offer.terms?.freeBetHasNoWageringRequirement ? "Ei kierrätystä"
    : [...new Set(multipliers)].map((value) => `${value}x`).join(" / ") || "Katso ehdot";
  const code = offer.bonusCode ? `<code tabindex="0" title="Valitse bonuskoodi kopioitavaksi">${escapeHtml(offer.bonusCode)}</code>` : "Ei ilmoitettua koodia";
  const facts = `<dl class="home-feature-facts"><div><dt>${depositFactLabel}</dt><dd>${escapeHtml(depositText)}</dd></div><div><dt>Kierrätys</dt><dd>${escapeHtml(wageringText)}</dd></div><div><dt>Bonuskoodi</dt><dd>${code}</dd></div></dl>`;
  const details = `<details class="home-feature-details"><summary>Lisätiedot ja ehdot</summary><div class="home-feature-details-panel">${extra}<a href="/kasinobonukset/#${escapeHtml(anchor)}">Kaikki tarjouksen tiedot →</a></div></details>`;
  return `<article class="home-deposit-feature${kind === "sportsbook" ? " home-sportsbook-feature" : ""}" data-partner-id="${escapeHtml(partner.id)}" data-offer-id="${escapeHtml(offer.id)}">${brand}<div class="home-deposit-feature-copy">${tag}${heading}${offer.cashbackPercentage ? `<span class="home-feature-highlight">Jopa ${offer.cashbackPercentage} % päivittäinen cashback</span>` : ""}</div>${facts}${details}${cta}</article>`;
}

function renderHomeFeatureGrid(kind, prefix) {
  return homeFeatureGroups(kind).map(({ partner, offers }) => renderHomeFeature(partner, offers, prefix, kind)).filter(Boolean).join("\n");
}

function renderFreeSpinsOffers(prefix) {
  return partnerOfferGroups("casino")
    .filter(({ offers }) => offers.some((offer) => offer.isFreeSpins && offer.depositRequiredForMainOffer === true))
    .map(({ partner, offers }) => {
      const benefit = offers[0].offerType === "deposit-required-free-spins" ? "Kierrokset pääetuna" : "Rahabonus ja kierrokset";
      return `<div class="free-spins-offer"><p class="free-spins-deposit-note"><strong>Talletus vaaditaan</strong> · ${benefit}</p>${renderPartnerCard(partner, prefix, offers)}</div>`;
    }).join("\n");
}

function renderFreeSpinsNoDepositOffers(pageCasinos, prefix) {
  return pageCasinos
    .filter((casino) => offerRecords.some((offer) => offer.casinoId === casino.id
      && offer.offerType === "no-deposit-free-spins"
      && offer.placement === "main"
      && offer.depositRequiredForMainOffer === false))
    .map((casino) => renderCard(casino, prefix))
    .join("\n");
}

function replaceGeneratedCards(html, group, cards, markerPrefix = "OFFER-CARDS") {
  const startMarker = `<!-- ${markerPrefix}:${group}:START -->`;
  const endMarker = `<!-- ${markerPrefix}:${group}:END -->`;
  const start = html.indexOf(startMarker);
  const end = html.indexOf(endMarker);
  if (start === -1 || end === -1 || end < start) {
    throw new Error(`Missing or invalid card markers for ${group}.`);
  }
  const contentStart = start + startMarker.length;
  return `${html.slice(0, contentStart)}\n${cards}\n${html.slice(end)}`;
}

function removeObsoleteHomepageAddons(html) {
  const start = html.indexOf('<details class="offer-addons-disclosure">');
  const marker = html.indexOf("<!-- OFFER-COMPARISON:deposit-add-on:END -->");
  const close = marker === -1 ? -1 : html.indexOf("</details>", marker);
  if (start === -1 && marker === -1) return html;
  if (start === -1 || marker === -1 || close === -1 || close < start) {
    throw new Error("The obsolete homepage add-on block has incomplete markers.");
  }
  return `${html.slice(0, start)}${html.slice(close + "</details>".length)}`;
}

async function renderPage(relativePath, pageType) {
  const fullPath = path.join(projectRoot, relativePath);
  let html = await readFile(fullPath, "utf8");
  const prefix = html.match(/data-asset-prefix="([^"]*)"/)?.[1] || "";
  const pageCasinos = casinos.filter((casino) => casino.displayEnabled
    && (!casino.pageTypes || casino.pageTypes.includes(pageType)));
  if (relativePath === "index.html") {
    const review = pageCasinos.filter((casino) => casino.category === "free-spins-review");
    html = replaceGeneratedCards(html, "review", review.map((casino) => renderCard(casino, prefix)).join("\n").replace(/^[\t ]+$/gm, ""));
    html = replaceGeneratedCards(html, "casino-offers", renderHomeFeatureGrid("casino", prefix), "HOME-PARTNERS");
    html = replaceGeneratedCards(html, "sportsbook-offers", renderHomeFeatureGrid("sportsbook", prefix), "HOME-PARTNERS");
    html = removeObsoleteHomepageAddons(html);
  }

  if (relativePath === "kasinobonukset/index.html") {
    html = replaceGeneratedCards(html, "quick-compare", renderBonusQuickCompare(prefix), "BONUS-QUICK-COMPARE");
    for (const group of ["casino", "sportsbook"]) {
      const cards = partnerOfferGroups(group).sort(compareOfferGroupsByWagering)
        .map(({ partner, offers }) => renderPartnerCard(partner, prefix, offers)).join("\n").replace(/^[\t ]+$/gm, "");
      html = replaceGeneratedCards(html, `${group}-offers`, cards, "PARTNER-CARDS");
    }
  }

  if (relativePath === "ilmaiskierrokset/index.html") {
    html = replaceGeneratedCards(html, "no-deposit", renderFreeSpinsNoDepositOffers(pageCasinos, prefix).replace(/^[\t ]+$/gm, ""), "FREE-SPINS");
    html = replaceGeneratedCards(html, "deposit", renderFreeSpinsOffers(prefix).replace(/^[\t ]+$/gm, ""), "FREE-SPINS");
  }

  await writeFile(fullPath, html, "utf8");
  console.log(`Rendered offer cards into ${relativePath}`);
}

await renderPage("index.html", "home");
await renderPage("kasinobonukset/index.html", "bonus-landing");
await renderPage("ilmaiskierrokset/index.html", "free-spins");
