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
  return `
      <article class="casino-card" data-casino-id="${escapeHtml(casino.id)}" id="offer-${escapeHtml(casino.id)}">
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

function renderPartnerCard(partner, prefix) {
  if (!partner.referralUrl) return "";
  const offers = offerRecords.filter((record) => record.casinoId === partner.id && record.placement === "partner-card");
  const offer = offers[0];
  const brandMarkup = `
        <div class="partner-card-brand">
          <div class="partner-card-logo">
            <img src="${escapeHtml(assetUrl(prefix, partner.logo))}" alt="${escapeHtml(partner.logoAlt)}" width="${partner.logoWidth}" height="${partner.logoHeight}" loading="lazy" decoding="async">
          </div>
          <div class="partner-card-copy">
            <h4>${escapeHtml(partner.name)}</h4>
          </div>
        </div>`;
  const ctaMarkup = `
        <a class="card-cta partner-card-cta" href="${escapeHtml(partner.referralUrl)}" target="_blank" rel="nofollow sponsored noopener noreferrer">
          <span>Katso tarjous: ${escapeHtml(partner.name)}</span>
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
        <a class="card-cta partner-card-cta" href="${escapeHtml(partner.referralUrl)}" target="_blank" rel="nofollow sponsored noopener noreferrer" aria-label="Hyödynnä iBetin kasinotarjous kumppanin sivustolla">
          <span>Hyödynnä tarjous</span>
          <span class="cta-arrow" aria-hidden="true">↗</span>
        </a>`;
    return `
      <article class="partner-card partner-offer-card" id="partner-${escapeHtml(partner.id)}" data-partner-id="${escapeHtml(partner.id)}" data-offer-id="${escapeHtml(offer.id)}">
        ${brandMarkup}
        ${offerMarkup}
        ${ibetCtaMarkup}
      </article>`;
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
      <article class="partner-card partner-offer-card" id="partner-${escapeHtml(partner.id)}" data-partner-id="${escapeHtml(partner.id)}" data-offer-id="${escapeHtml(offer.id)}">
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
      <article class="partner-card partner-offer-card partner-package-card" id="partner-${escapeHtml(partner.id)}" data-partner-id="${escapeHtml(partner.id)}" data-offer-group="${escapeHtml(offers[0].presentationGroupId)}">
        ${brandMarkup}
        ${offerMarkup}
        ${ctaMarkup}
      </article>`;
  }

  if (offer?.offerType === "sportsbook-deposit-bonus") {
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
      <article class="partner-card partner-offer-card" id="partner-${escapeHtml(partner.id)}" data-partner-id="${escapeHtml(partner.id)}" data-offer-id="${escapeHtml(offer.id)}">
        ${brandMarkup}
        ${offerMarkup}
        ${ctaMarkup}
      </article>`;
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
      <article class="partner-card partner-offer-card" id="partner-${escapeHtml(partner.id)}" data-partner-id="${escapeHtml(partner.id)}" data-offer-id="${escapeHtml(offer.id)}">
        ${brandMarkup}
        ${offerMarkup}
        ${ctaMarkup}
      </article>`;
  }

  return `
      <article class="partner-card" id="partner-${escapeHtml(partner.id)}" data-partner-id="${escapeHtml(partner.id)}">
        ${brandMarkup}
        ${ctaMarkup}
      </article>
    `;
}

function rankedDepositPartners() {
  return casinos
    .filter((casino) => casino.referralUrl
      && Number.isInteger(casino.depositOfferPriority)
      && offerRecords.some((offer) => offer.casinoId === casino.id && offer.placement === "partner-card"))
    .sort((a, b) => a.depositOfferPriority - b.depositOfferPriority);
}

function homepageOfferLinkLabel(casino) {
  const genitiveNames = {
    spinokkio: "Spinokkion",
    pottila: "Pottilan",
    bigwin: "BigWinin",
    pelikaani: "Pelikaanin",
    pelikioski: "Pelikioskin",
      ninjacasino: "Ninja Casinon",
      boostcasino: "Boost Casinon",
      ibet: "iBetin"
  };
  return `Hyödynnä ${genitiveNames[casino.id] || casino.name} tarjous kumppanin sivustolla`;
}

function renderHomeDepositFeature(partner, prefix) {
  const offer = offerRecords.find((record) => record.casinoId === partner.id && record.placement === "partner-card");
  if (!offer || !partner.referralUrl) return "";
  const logo = `<a class="home-deposit-feature-brand" href="/kasinobonukset/#partner-${escapeHtml(partner.id)}" aria-label="Katso ${escapeHtml(partner.name)} -tarjous talletusbonussivulla"><span class="home-deposit-feature-logo"><img src="${escapeHtml(assetUrl(prefix, partner.logo))}" alt="${escapeHtml(partner.logoAlt)}" width="${partner.logoWidth}" height="${partner.logoHeight}" loading="lazy" decoding="async"></span><strong>${escapeHtml(partner.name)}</strong></a>`;
  const referralLink = `<a class="home-deposit-feature-ref" href="${escapeHtml(partner.referralUrl)}" target="_blank" rel="nofollow sponsored noopener noreferrer" aria-label="${escapeHtml(homepageOfferLinkLabel(partner))}">Hyödynnä tarjous ↗</a>`;
  let detail = "";
  if (offer.offerType === "sportsbook-deposit-bonus") {
    const options = offer.exactDepositOptions.map((item) => `<li>${formatMoney(item.depositAmount)} talletus <span aria-hidden="true">→</span> ${formatMoney(item.bonusAmount)} bonus</li>`).join("");
    detail = `<span class="home-deposit-feature-tag">VEDONLYÖNTIBONUS</span><strong class="home-deposit-feature-main">Jopa ${offer.bonusPercentage} % vedonlyöntibonus</strong><ul class="home-deposit-feature-options">${options}</ul><p class="home-deposit-feature-note">Bonus on tarkoitettu urheiluvedonlyöntiin.</p>`;
  } else if (offer.offerType === "deposit-required-free-spins") {
    detail = `<span class="home-deposit-feature-tag">ILMAISKIERROKSET TALLETUKSELLA</span><strong class="home-deposit-feature-main">${offer.freeSpins} ilmaiskierrosta ensitalletuksella</strong><p class="home-deposit-feature-game">${escapeHtml(offer.gameName)}</p><p class="home-deposit-feature-note">Minimitalletus ${formatMoney(offer.minimumDeposit)}</p>`;
  } else if (offer.presentationType === "ibet-casino-two-stage") {
    const stages = offer.depositStages.map((stage) => `<li>${escapeHtml(stage.label)} ${formatMoney(stage.minimumDeposit)} talletus <span aria-hidden="true">→</span> ${stage.freeSpins ? `${stage.freeSpins} Superkierrosta · ${formatPreciseMoney(stage.spinValue)}/kierros` : `${stage.bonusPercentage} % bonus, enintään ${formatMoney(stage.maxBonusAmount)}`}</li>`).join("");
    detail = `<span class="home-deposit-feature-tag">TALLETUSBONUS + SUPERKIERROKSET</span><strong class="home-deposit-feature-main">10 Superkierrosta + ${offer.bonusPercentage} % bonus jopa ${formatMoney(offer.maxBonusAmount)}</strong><ul class="home-deposit-feature-options">${stages}</ul>`;
  } else {
    return "";
  }
  return `<article class="home-deposit-feature" data-partner-id="${escapeHtml(partner.id)}">${logo}<div class="home-deposit-feature-copy">${detail}</div>${referralLink}</article>`;
}

function renderHomeSportsbookOffer(partner, offer, prefix) {
  if (!partner.sportsbookReferralUrl) return "";
  const brand = `<div class="home-deposit-feature-brand"><span class="home-deposit-feature-logo"><img src="${escapeHtml(assetUrl(prefix, partner.logo))}" alt="${escapeHtml(partner.logoAlt)}" width="${partner.logoWidth}" height="${partner.logoHeight}" loading="lazy" decoding="async"></span><strong>${escapeHtml(partner.name)}</strong></div>`;
  const terms = `
      <details class="home-sportsbook-terms">
        <summary>Tarjouksen ehdot</summary>
        <ul>
          <li>Uusille asiakkaille, jotka luovat iBet-pelitilin. Tarjous on rajoitettu ensimmäiselle ${offer.firstCustomerLimit.toLocaleString("fi-FI")} pelaajalle.</li>
          <li>Ilmaisvedossa ei ole kierrätysvaatimusta. Sen voi aktivoida vetokupongista.</li>
          <li>Tilille pitää tehdä vähintään yksi vedonlyöntiveto.</li>
          <li>${offer.freeBetAmount} € ilmaisveto lisätään ${offer.issueWithinBusinessDays} arkipäivän sisällä rekisteröitymisestä ja vähintään ${formatMoney(offer.minimumDeposit)} talletuksesta.</li>
          <li>Tarjouksen voi yhdistää tervetuliaisbonukseen. Ilmaisvedolla asetetut vedot eivät kerrytä tervetuliaisbonuksen kierrätystä.</li>
        </ul>
      </details>`;
  const detail = `<span class="home-deposit-feature-tag">VEDONLYÖNTIBONUS – ILMAISVETO</span><strong class="home-deposit-feature-main">${formatMoney(offer.freeBetAmount)} ilmaisveto</strong><p class="home-deposit-feature-note">Uusille asiakkaille ${formatMoney(offer.freeBetAmount)} ilmaisveto vedonlyöntiin.</p><p class="home-deposit-feature-note">Ensimmäiselle ${offer.firstCustomerLimit.toLocaleString("fi-FI")} pelaajalle · Vähintään ${formatMoney(offer.minimumDeposit)} talletus ja vähintään yksi vedonlyöntiveto.</p>${terms}`;
  const cta = `<a class="home-deposit-feature-ref" href="${escapeHtml(partner.sportsbookReferralUrl)}" target="_blank" rel="nofollow sponsored noopener noreferrer" aria-label="Hyödynnä iBetin vedonlyöntitarjousta kumppanin sivustolla">Hyödynnä tarjous ↗</a>`;
  return `<article class="home-deposit-feature home-sportsbook-feature" data-sportsbook-offer-id="${escapeHtml(offer.id)}">${brand}<div class="home-deposit-feature-copy">${detail}</div>${cta}</article>`;
}

function renderHomeSportsbookOffers(prefix) {
  const offers = offerRecords.filter((offer) => offer.placement === "homepage-sportsbook");
  return offers.map((offer) => {
    const partner = casinos.find((casino) => casino.id === offer.casinoId);
    return partner ? renderHomeSportsbookOffer(partner, offer, prefix) : "";
  }).join("\n");
}

function renderHomeNoDepositOffer(casino, offer, prefix) {
  if (!casino.referralUrl) throw new Error(`No affiliate URL found for homepage offer ${offer.id}.`);
  return `<li class="home-quick-offer" data-home-offer-id="${escapeHtml(offer.id)}"><a class="home-quick-offer-link" href="#offer-${escapeHtml(casino.id)}"><span class="home-quick-offer-mark">${renderLogo(casino, prefix)}</span><span class="home-quick-offer-copy"><strong>${escapeHtml(casino.name)}</strong><span>${escapeHtml(offer.freeSpins)} ilmaiskierrosta</span></span></a><a class="home-quick-offer-ref" href="${escapeHtml(casino.referralUrl)}" target="_blank" rel="nofollow sponsored noopener noreferrer" aria-label="${escapeHtml(homepageOfferLinkLabel(casino))}">Hyödynnä tarjous ↗</a><span class="home-quick-offer-badge">EI TALLETUSTA</span></li>`;
}

function renderHomepageComparisonOffer(casino, offer, prefix) {
  const affiliateDestination = String(offer.affiliateDestinationPath || "").split(".")
    .reduce((value, key) => value?.[key], casino);
  if (!affiliateDestination) throw new Error(`No affiliate URL found for homepage offer ${offer.id}.`);
  const noDeposit = offer.depositRequiredForMainOffer === false;
  const relatedDepositOffer = noDeposit ? offerRecords.find((item) => item.casinoId === casino.id && item.placement === "deposit-add-on") : null;
  const offerLabel = noDeposit ? "Ilmaiskierrokset ilman talletusta" : "Talletukseen sidotut ilmaiskierrokset";
  const offerHeadline = noDeposit
    ? `${offer.freeSpins} ilmaiskierrosta ilman talletusta`
    : `${offer.freeSpins} ilmaiskierrosta talletuksen yhteydessä`;
  const minimumDeposit = offer.minimumDeposit === null ? "Ei ilmoitettu" : formatPreciseMoney(offer.minimumDeposit);
  const wagering = offer.officialCampaignTermsVerified === true && Number.isFinite(offer.wageringMultiplier)
    ? `${offer.wageringMultiplier}x`
    : "Ei ilmoitettu kampanjakohtaisesti";
  const winCap = offer.maxWin === null ? "Ei ilmoitettu" : formatPreciseMoney(offer.maxWin);
  const expires = Number.isFinite(offer.expirationDays) ? `${offer.expirationDays} päivää` : "Ei ilmoitettu";
  const eligible = offer.newCustomersOnly === true ? "Vain uusille asiakkaille" : offer.newCustomersOnly === false ? "Ei rajattu tässä tiedossa" : "Ei ilmoitettu";
  const spinValue = offer.spinValue === null ? "" : formatSpinValue(offer.spinValue);
  const game = offer.gameName || "";
  const depositLabel = noDeposit ? "Ei vaadita" : "Kyllä";
  const terms = offer.termsSource?.url
    ? `<p class="offer-comparison-terms"><a href="${escapeHtml(offer.termsSource.url)}" target="_blank" rel="noopener noreferrer">Operaattorin yleiset ehdot</a><span> eivät ole tämän kampanjan omat ehdot.</span></p>`
    : "";
  const refLabel = `Katso ${casino.name} -tarjouksen saatavuus ja ehdot operaattorin sivulla`;
  const fact = (label, value) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`;
  const searchable = `${casino.name} ${offerLabel} ${offerHeadline} ${offer.gameName || ""}`.toLocaleLowerCase("fi-FI");
  return `
      <article class="offer-comparison-card" id="offer-${escapeHtml(offer.id)}" data-offer-comparison-card data-offer-id="${escapeHtml(offer.id)}" data-offer-kind="${escapeHtml(offer.offerType)}" data-offer-search="${escapeHtml(searchable)}" data-offer-name="${escapeHtml(casino.name)}" data-offer-spins="${escapeHtml(offer.freeSpins)}" data-offer-group="${noDeposit ? "no-deposit-free-spins" : "deposit-linked-free-spins"}" data-offer-label="${escapeHtml(offerLabel)}" data-offer-headline="${escapeHtml(offerHeadline)}" data-offer-spin-value="${escapeHtml(spinValue)}" data-offer-game="${escapeHtml(game)}" data-offer-deposit="${escapeHtml(depositLabel)}" data-offer-minimum-deposit="${escapeHtml(noDeposit ? "Ei vaadita" : minimumDeposit)}" data-offer-wagering="${escapeHtml(wagering)}" data-offer-win-cap="${escapeHtml(winCap)}" data-offer-expiration="${escapeHtml(expires)}">
        <div class="offer-comparison-card-top"><div class="offer-comparison-brand">${renderLogo(casino, prefix)}<div><p class="offer-comparison-kind">${escapeHtml(offerLabel)}</p><h3>${escapeHtml(casino.name)}</h3></div></div><label class="offer-compare-select"><input type="checkbox" value="${escapeHtml(offer.id)}" data-compare-offer aria-label="Valitse ${escapeHtml(casino.name)} vertailuun"><span>Vertaa</span></label></div>
        <div class="offer-comparison-main"><span>${noDeposit ? "Pääetu" : "Erillinen lisäetu"}</span><strong>${escapeHtml(offerHeadline)}</strong><span class="offer-comparison-deposit-badge">${noDeposit ? "EI TALLETUSTA" : `Vähintään ${escapeHtml(minimumDeposit)} talletus`}</span></div>
${noDeposit ? `        <p class="offer-comparison-secondary"><strong>Erillinen lisäetu:</strong> ${relatedDepositOffer ? `${relatedDepositOffer.freeSpins} ilmaiskierrosta` : "Talletukseen sidottua lisäetua ei ole ilmoitettu."}${relatedDepositOffer?.minimumDeposit !== null && relatedDepositOffer?.minimumDeposit !== undefined ? ` · Minimitalletus ${formatPreciseMoney(relatedDepositOffer.minimumDeposit)}` : ""}</p>\n` : ""}
        <details class="offer-comparison-details"><summary>Tarjouksen tiedot</summary><dl>${fact("Kierrosmäärä", `${offer.freeSpins} kierrosta`)}${fact("Kierroksen arvo", offer.spinValue === null ? "Ei ilmoitettu" : formatSpinValue(offer.spinValue))}${fact("Kohdepeli", offer.gameName || "Ei ilmoitettu")}${fact("Minimitalletus", noDeposit ? "Ei vaadita" : minimumDeposit)}${fact("Kierrätysvaatimus", wagering)}${fact("Voittokatto", winCap)}${fact("Voimassaoloaika", expires)}${fact("Kenelle", eligible)}</dl>${terms}</details>
        <a class="offer-comparison-cta" href="${escapeHtml(affiliateDestination)}" target="_blank" rel="nofollow sponsored noopener noreferrer" aria-label="${escapeHtml(refLabel)}">Katso tarjous <span aria-hidden="true">↗</span></a>
      </article>`;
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

async function renderPage(relativePath, pageType) {
  const fullPath = path.join(projectRoot, relativePath);
  let html = await readFile(fullPath, "utf8");
  const prefix = html.match(/data-asset-prefix="([^"]*)"/)?.[1] || "";
  const pageCasinos = casinos.filter((casino) => casino.displayEnabled
    && (!casino.pageTypes || casino.pageTypes.includes(pageType)));
  if (relativePath === "index.html") {
    const comparisonOffers = offerRecords.filter((offer) => ["main", "deposit-add-on"].includes(offer.placement)
      && ["no-deposit-free-spins", "deposit-linked-free-spins"].includes(offer.offerType)
      && offer.displayEnabled !== false);
    const mainOffers = comparisonOffers.filter((offer) => offer.depositRequiredForMainOffer === false).map((offer) => {
      const casino = pageCasinos.find((item) => item.id === offer.casinoId);
      if (!casino) throw new Error(`No home casino record found for ${offer.id}.`);
      return renderHomepageComparisonOffer(casino, offer, prefix);
    }).join("\n");
    const addOnOffers = comparisonOffers.filter((offer) => offer.depositRequiredForMainOffer === true).map((offer) => {
      const casino = pageCasinos.find((item) => item.id === offer.casinoId);
      if (!casino) throw new Error(`No home casino record found for ${offer.id}.`);
      return renderHomepageComparisonOffer(casino, offer, prefix);
    }).join("\n");
    html = replaceGeneratedCards(html, "no-deposit", mainOffers, "OFFER-COMPARISON");
    html = replaceGeneratedCards(html, "deposit-add-on", addOnOffers, "OFFER-COMPARISON");
    const review = pageCasinos.filter((casino) => casino.category === "free-spins-review");
    html = replaceGeneratedCards(html, "review", review.map((casino) => renderCard(casino, prefix)).join("\n").replace(/^[\t ]+$/gm, ""));
    const primary = [
      ...rankedDepositPartners().filter((partner) => partner.depositOfferPriority <= 3)
        .map((partner) => renderHomeDepositFeature(partner, prefix)),
      renderHomeSportsbookOffers(prefix)
    ].filter(Boolean).join("\n");
    html = replaceGeneratedCards(html, "deposit-primary", primary, "HOME-PARTNERS");
  }

  if (relativePath === "kasinobonukset/index.html") {
    const partners = rankedDepositPartners();
    const cards = partners.map((partner) => renderPartnerCard(partner, prefix)).join("\n").replace(/^[\t ]+$/gm, "");
    html = replaceGeneratedCards(html, "deposit-all", cards, "PARTNER-CARDS");
  }

  await writeFile(fullPath, html, "utf8");
  console.log(`Rendered offer cards into ${relativePath}`);
}

await renderPage("index.html", "home");
await renderPage("kasinobonukset/index.html", "bonus-landing");
