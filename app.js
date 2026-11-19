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
    const offer = data.offerRecords?.find((record) => record.casinoId === casino.id
      && record.placement === "deposit-add-on");
    return offer?.officialCampaignTermsVerified === true
      && offer.termsSource?.campaignSpecific === true
      && /^(?:wagering-free|no wagering requirement)$/i.test(offer.wageringStatement?.trim() || "");
  }

  function renderLogo(casino) {
    const logoClass = casino.logo ? "brand-logo" : "brand-logo missing-image";
    const image = casino.logo
      ? (() => {
        const dimensions = Number.isInteger(casino.logoWidth) && Number.isInteger(casino.logoHeight)
          ? ` width="${casino.logoWidth}" height="${casino.logoHeight}"`
          : "";
        const loading = casino.logoLoading === "lazy" ? ' loading="lazy"' : "";
        const img = `<img src="${escapeHtml(assetUrl(casino.logo))}"${dimensions} alt="${escapeHtml(casino.logoAlt)}"${loading} data-logo-image>`;
        return casino.logoWebp
          ? `<picture><source type="image/webp" srcset="${escapeHtml(assetUrl(casino.logoWebp))}">${img}</picture>`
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
    if (casino.category === "deposit-bonus") {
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
    const primaryOffer = data.offerRecords?.find((offer) => offer.casinoId === casino.id
      && offer.offerType === "no-deposit-free-spins" && offer.placement === "main");
    return `
      <article class="casino-card" data-casino-id="${escapeHtml(casino.id)}"${primaryOffer ? ` data-offer-id="${escapeHtml(primaryOffer.id)}"` : ""} id="offer-${escapeHtml(casino.id)}">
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

  function resolveAffiliateDestination(partner, offer) {
    const tokens = [...String(offer?.affiliateDestinationPath || "").matchAll(/([^.[\]]+)|\[(\d+)\]/g)]
      .map((match) => match[1] ?? Number(match[2]));
    return tokens.reduce((value, token) => value?.[token], partner) || "";
  }

  function renderPartnerCard(partner, selectedOffers = null) {
    const offers = selectedOffers || data.offerRecords.filter((entry) => entry.casinoId === partner.id && entry.placement === "partner-card");
    if (!offers.length) return "";
    const kind = offers[0].offerType.startsWith("sportsbook-") ? "sportsbook" : "casino";
    const full = renderPartnerDetailsCard(partner, offers);
    if (!full) return "";
    const opening = full.match(/<article\b[^>]*>/)?.[0];
    const contentStart = full.indexOf('<div class="partner-offer-content');
    const ctaStart = full.indexOf('<a class="card-cta partner-card-cta"');
    const ctaEnd = full.indexOf("</a>", ctaStart) + 4;
    if (!opening || contentStart < 0 || ctaStart < 0) throw new Error(`Incomplete partner card: ${partner.id}`);
    const completeDetails = full.slice(contentStart, ctaStart);
    const originalCta = full.slice(ctaStart, ctaEnd);
    let compact = renderHomeFeature(partner, offers, kind);
    compact = compact.replace(/<article\b[^>]*>/, opening.replace(/class="([^"]+)"/, 'class="$1 home-deposit-feature"'));
    compact = compact.replace(/<a class="home-deposit-feature-brand"[^>]*>([\s\S]*?)<\/a>/, '<div class="home-deposit-feature-brand">$1</div>');
    const panelStart = compact.indexOf('<div class="home-feature-details-panel">');
    const disclosureEnd = compact.indexOf("</details>", panelStart);
    compact = compact.slice(0, panelStart) + `<div class="home-feature-details-panel">${completeDetails}</div>` + compact.slice(disclosureEnd);
    return compact.replace(/<a class="home-deposit-feature-ref"[\s\S]*?<\/a>/, `<div class="home-feature-action">${originalCta}</div>`);
  }

  function renderPartnerDetailsCard(partner, selectedOffers = null) {
    const offers = selectedOffers || data.offerRecords?.filter((record) => record.casinoId === partner.id && record.placement === "partner-card") || [];
    const offer = offers[0];
    const affiliateDestination = resolveAffiliateDestination(partner, offer);
    if (!offer || !affiliateDestination) return "";
    const isSportsbook = offer.offerType.startsWith("sportsbook-");
    const cardId = `partner-${partner.id}${isSportsbook ? "-sportsbook" : ""}`;
    const brandLabel = partner.logo
      ? `<img src="${escapeHtml(assetUrl(partner.logo))}" alt="${escapeHtml(partner.logoAlt || `${partner.name} logo`)}" width="${partner.logoWidth}" height="${partner.logoHeight}" loading="lazy" decoding="async">`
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
          <p class="partner-offer-note">Superkierrosten ja talletusbonuksen voitot käsitellään bonusrahana. Niihin sovelletaan ${offer.wageringMultiplier}x kierrätystä.</p>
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
      const offerMarkup = `<div class="partner-offer-content"><span class="partner-offer-kind">ILMAISKIERROKSET + CASHBACK</span><h5>${offer.freeSpins} ilmaiskierrosta ensitalletuksella</h5><dl class="partner-offer-facts"><div><dt>Minimitalletus</dt><dd>${formatMoney(offer.minimumDeposit)}</dd></div><div><dt>Päivittäinen cashback</dt><dd>Jopa ${offer.cashbackPercentage} % nettotappioista</dd></div><div><dt>Cashbackin minimi</dt><dd>${formatMoney(offer.cashbackMinimum)}</dd></div><div><dt>Ilmaiskierrosten kierrätys</dt><dd>Ei vaadita</dd></div></dl><details class="partner-offer-terms"><summary>Tarjouksen ehdot</summary><ul><li>Cashback lasketaan kaavalla panokset − voitot − bonukset. Laskenta ${escapeHtml(offer.cashbackCalculationWindow)}.</li><li>Cashback on lunastettavissa ${escapeHtml(offer.cashbackClaimWindow)}. Minimi ${formatMoney(offer.cashbackMinimum)}.</li><li>Crash- ja pöytäpelit sekä jackpot-panokset ja -voitot on rajattu cashbackin ulkopuolelle.</li><li>${offer.freeSpinsValidityHours} tunnin ilmaiskierrosaika ja bonusrahan lisäehdot ovat toimitettujen tietojen mukaisia; tarkista ne operaattorilta.</li></ul><p class="partner-offer-links">${offer.termsLinks.map((item) => `<a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.label)}</a>`).join(" · ")}</p></details></div>`;
      return `<article class="partner-card partner-offer-card" id="${escapeHtml(cardId)}" data-partner-id="${escapeHtml(partner.id)}" data-offer-id="${escapeHtml(offer.id)}">${brandMarkup}${offerMarkup}${ctaMarkup}</article>`;
    }

    if (offer?.presentationType === "deposit-bonus-free-spins-code") {
      const offerMarkup = `<div class="partner-offer-content"><span class="partner-offer-kind">KASINON TERVETULIAISBONUS</span><h5>${offer.bonusPercentage} % bonus + ${offer.freeSpins} ilmaiskierrosta</h5><dl class="partner-offer-facts"><div><dt>Bonuskoodi</dt><dd>${escapeHtml(offer.bonusCode)}</dd></div><div><dt>Maksimibonus</dt><dd>${formatMoney(offer.maxBonusAmount)}</dd></div><div><dt>Minimitalletus</dt><dd>${formatMoney(offer.minimumDeposit)}</dd></div><div><dt>Kierrätys</dt><dd>${offer.wageringMultiplier}x talletus + bonus</dd></div></dl><p class="partner-offer-note">Ilmaiskierrokset: ${offer.freeSpinsGames.map(escapeHtml).join(", ")}.</p><details class="partner-offer-terms"><summary>Tarjouksen ehdot</summary><ul><li>Koodi ${escapeHtml(offer.bonusCode)}, minimitalletus ${formatMoney(offer.minimumDeposit)}. ${offer.wageringMultiplier}x kierrätys lasketaan talletuksesta ja bonuksesta 21 päivän aikana.</li><li>Bonusvoittojen enimmäismuunnos on ${offer.maximumWinMultiplier}x bonus.</li><li>Ilmaiskierrokset on käytettävä ennen muita vetoja, ja niiden voitot hyvitetään virtuaaliselle saldolle.</li><li>Kierrätyspelien panospainotukset ja rajoitukset löytyvät kampanjaehdoista.</li></ul><p class="partner-offer-links"><a href="${escapeHtml(offer.termsLinks[0].url)}" target="_blank" rel="noopener noreferrer">Viralliset kampanjaehdot</a></p></details></div>`;
      return `<article class="partner-card partner-offer-card" id="${escapeHtml(cardId)}" data-partner-id="${escapeHtml(partner.id)}" data-offer-id="${escapeHtml(offer.id)}">${brandMarkup}${offerMarkup}${ctaMarkup}</article>`;
    }

    if (offer?.presentationType === "zodiacbet-four-deposit-package") {
      const stages = offer.depositStages.map((stage) => `<li class="partner-deposit-option"><span class="partner-deposit-entry">${stage.stage}. talletus · ${escapeHtml(stage.bonusCode)}</span><strong>${stage.bonusPercentage} % enintään ${formatMoney(stage.maxBonusAmount)} + ${stage.freeSpins} ilmaiskierrosta</strong></li>`).join("");
      const offerMarkup = `<div class="partner-offer-content"><span class="partner-offer-kind">NELJÄN TALLETUKSEN TERVETULIAISPAKETTI</span><h5>${offer.bonusPercentage} % bonus jopa ${formatMoney(offer.maxBonusAmount)} + ${offer.freeSpins} ilmaiskierrosta</h5><dl class="partner-offer-facts"><div><dt>Bonuskoodi</dt><dd>${escapeHtml(offer.bonusCode)}</dd></div><div><dt>Minimitalletus</dt><dd>${formatMoney(offer.minimumDeposit)}</dd></div><div><dt>Kierrätys</dt><dd>${offer.wageringMultiplier}x talletus + bonus</dd></div></dl><details class="partner-offer-terms"><summary>Kaikki talletusvaihtoehdot ja ehdot</summary><ul class="partner-deposit-options">${stages}</ul><ul><li>Virallisella kampanjasivulla kierrätys on 40x; käyttäjän toimittamissa tiedoissa oli 50x, joten lähteet ovat ristiriidassa.</li><li>21 päivän määräaika; bonusmuunnoksen katto ${offer.maximumWinMultiplier}x bonus.</li><li>Pelikertoimet: kolikkopelit ${offer.wageringGameContributions.slots} %, ruletti ${offer.wageringGameContributions.roulette} %, live casino ja listatut pelityypit ${offer.wageringGameContributions.liveCasino} %.</li><li>Aktiivisen bonuksen aikana kotiutusta ei voi pyytää. Maksimipanos on ${formatMoney(offer.maximumBet)} tai 5 % bonuksesta, pienempi raja soveltuu.</li></ul><p class="partner-offer-links"><a href="${escapeHtml(offer.termsLinks[0].url)}" target="_blank" rel="noopener noreferrer">Viralliset kampanjaehdot</a></p></details></div>`;
      return `<article class="partner-card partner-offer-card" id="${escapeHtml(cardId)}" data-partner-id="${escapeHtml(partner.id)}" data-offer-id="${escapeHtml(offer.id)}">${brandMarkup}${offerMarkup}${ctaMarkup}</article>`;
    }

    if (offer?.presentationType === "sportsbook-code-bonus") {
      const restrictions = offer.restrictedMarkets?.length ? offer.restrictedMarkets.join("; ") : "Tarkat kielletyt vetokäytännöt ja vetotyypit eivät olleet mukana toimitetussa tiedossa; tarkista ne operaattorilta.";
      const sourceLink = offer.termsLinks?.[0] ? `<p class="partner-offer-links"><a href="${escapeHtml(offer.termsLinks[0].url)}" target="_blank" rel="noopener noreferrer">Viralliset kampanjaehdot</a></p>` : "";
      const sourceNotice = offer.officialTermsStatus === "user-supplied-only" ? `<p class="partner-offer-note">Tarjoustiedot perustuvat toimitettuun kampanjakuvaukseen; virallista ehtosivua ei ole vahvistettu.</p>` : "";
      const offerMarkup = `<div class="partner-offer-content"><span class="partner-offer-kind">VEDONLYÖNTIBONUS</span><h5>${escapeHtml(offer.campaignName)}</h5><dl class="partner-offer-facts"><div><dt>Bonuskoodi</dt><dd>${escapeHtml(offer.bonusCode)}</dd></div><div><dt>Minimitalletus</dt><dd>${formatMoney(offer.minimumDeposit)}</dd></div><div><dt>Kierrätys</dt><dd>${offer.wageringMultiplier}x talletus + bonus</dd></div><div><dt>Vähimmäiskerroin</dt><dd>${Number(offer.minimumOdds).toFixed(2)}</dd></div></dl>${sourceNotice}<details class="partner-offer-terms"><summary>Tarjouksen ehdot</summary><ul><li>Kierrätys ${offer.wageringMultiplier}x talletus + bonus ${offer.bonusValidityDays} päivän kuluessa; bonusvoittojen katto ${offer.maximumWinMultiplier}x bonus.</li><li>Aktiivisen bonuksen vähimmäiskerroin ${Number(offer.minimumOdds).toFixed(2)}.</li>${offer.maximumCountedBetPercentageOfBonus ? `<li>Kierrätykseen huomioitava panos enintään ${offer.maximumCountedBetPercentageOfBonus} % myönnetystä bonuksesta.</li>` : ""}<li>Rajoitukset: ${escapeHtml(restrictions)}</li></ul>${sourceLink}</details></div>`;
      return `<article class="partner-card partner-offer-card" id="${escapeHtml(cardId)}" data-partner-id="${escapeHtml(partner.id)}" data-offer-id="${escapeHtml(offer.id)}">${brandMarkup}${offerMarkup}${ctaMarkup}</article>`;
    }

    if (offer?.offerType === "sportsbook-free-bet") {
      const offerMarkup = `<div class="partner-offer-content"><span class="partner-offer-kind">VEDONLYÖNTIBONUS – ILMAISVETO</span><h5>${formatMoney(offer.freeBetAmount)} ilmaisveto</h5><p>Uusille asiakkaille; vähintään ${formatMoney(offer.minimumDeposit)} talletus ja vähintään yksi vedonlyöntiveto.</p><details class="partner-offer-terms"><summary>Tarjouksen ehdot</summary><ul><li>Ensimmäiselle ${offer.firstCustomerLimit.toLocaleString("fi-FI")} pelaajalle. Lisäys ${offer.issueWithinBusinessDays} arkipäivän kuluessa ehtojen täytyttyä.</li><li>Ei kierrätysvaatimusta; aktivointi vetokupongista.</li><li>Tarjouksen voi yhdistää tervetuliaisbonukseen. Ilmaisvedon vedot eivät kerrytä bonuksen kierrätystä.</li></ul></details></div>`;
      return `<article class="partner-card partner-offer-card" id="${escapeHtml(cardId)}" data-partner-id="${escapeHtml(partner.id)}" data-offer-id="${escapeHtml(offer.id)}">${brandMarkup}${offerMarkup}${ctaMarkup}</article>`;
    }

    if (offer?.offerType === "deposit-required-free-spins" && offer.casinoId === "boostcasino") {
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
      </article>`;
  }

  function partnerOfferGroups(kind) {
    const selected = (data.offerRecords || []).filter((offer) => offer.placement === "partner-card"
      && (kind === "sportsbook" ? offer.offerType.startsWith("sportsbook-") : !offer.offerType.startsWith("sportsbook-")));
    const groups = new Map();
    selected.forEach((offer) => {
      if (!groups.has(offer.casinoId)) groups.set(offer.casinoId, []);
      groups.get(offer.casinoId).push(offer);
    });
    const bonusPage = document.body.classList.contains("bonus-landing")
      && !document.body.classList.contains("free-spins-page");
    const wageringRank = (offers) => {
      const multipliers = offers.flatMap((offer) => [
        offer.wageringMultiplier,
        offer.freeSpinsWageringMultiplier,
        offer.bonusCashWageringMultiplier,
        ...(offer.exactDepositOptions || []).map((option) => option.wageringMultiplier),
        ...(offer.depositStages || []).map((stage) => stage.wageringMultiplier)
      ]).filter(Number.isFinite);
      const wageringFree = offers.some((offer) => offer.terms?.freeBetHasNoWageringRequirement
        || /ei\s+(?:ole\s+)?kierrätysvaatimusta/i.test(offer.wageringStatement || ""));
      return multipliers.length ? Math.max(...multipliers) : wageringFree ? 0 : Number.POSITIVE_INFINITY;
    };
    return [...groups.entries()].map(([casinoId, offers]) => ({
      partner: data.casinos.find((casino) => casino.id === casinoId),
      offers
    })).filter(({ partner }) => partner).sort((a, b) => {
      if (bonusPage) {
        const difference = wageringRank(a.offers) - wageringRank(b.offers);
        if (difference && !Number.isNaN(difference)) return difference;
      }
      return (a.offers[0].partnerDisplayOrder ?? a.partner.depositOfferPriority ?? 999)
        - (b.offers[0].partnerDisplayOrder ?? b.partner.depositOfferPriority ?? 999);
    });
  }

  function rankedDepositPartners() {
    return partnerOfferGroups("casino").map(({ partner }) => partner);
  }

  function renderHomeFeature(partner, offers, kind) {
    const offer = offers[0];
    const destination = resolveAffiliateDestination(partner, offer);
    if (!destination) return "";
    const anchor = `partner-${partner.id}${kind === "sportsbook" ? "-sportsbook" : ""}`;
    const logoContent = partner.logo
      ? `<img src="${escapeHtml(assetUrl(partner.logo))}" alt="${escapeHtml(partner.logoAlt || `${partner.name} logo`)}" width="${partner.logoWidth}" height="${partner.logoHeight}" loading="lazy" decoding="async">`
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
      content = `<span class="home-deposit-feature-tag">ILMAISKIERROKSET TALLETUKSELLA</span><strong class="home-deposit-feature-main">${offer.freeSpins} ilmaiskierrosta ensitalletuksella</strong><p class="home-deposit-feature-game">${escapeHtml(offer.gameName || "")}</p><p class="home-deposit-feature-note">Minimitalletus ${formatMoney(offer.minimumDeposit)}</p>`;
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

  function renderHomeFeatureGrid(kind) {
    return partnerOfferGroups(kind)
      .filter(({ offers }) => offers.some((offer) => offer.homepageFeature))
      .map(({ partner, offers }) => renderHomeFeature(partner, offers, kind))
      .filter(Boolean).join("\n");
  }

  function renderHomeFeatures() {
    for (const [kind, selector] of [["casino", '[data-home-partners="casino-offers"]'], ["sportsbook", '[data-home-partners="sportsbook-offers"]']]) {
      const grid = $(selector);
      if (grid && !grid.querySelector(".home-deposit-feature")) grid.innerHTML = renderHomeFeatureGrid(kind);
    }
  }

  function renderPartnerCards() {
    $$('[data-partner-group]').forEach((grid) => {
      if (grid.querySelector(".partner-card")) return;
      const kind = grid.dataset.partnerGroup === "sportsbook-offers" ? "sportsbook" : "casino";
      const cards = partnerOfferGroups(kind).map(({ partner, offers }) => renderPartnerCard(partner, offers)).join("\n");
      grid.innerHTML = cards;
    });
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
    const noDepositOffers = data.offerRecords?.filter((offer) => offer.placement === "main"
      && offer.offerType === "no-deposit-free-spins" && offer.depositRequiredForMainOffer === false) || [];
    const noDepositCount = new Set(noDepositOffers.map((offer) => offer.casinoId)).size;
    const spinCounts = [...new Set(noDepositOffers.map((offer) => offer.freeSpins).filter(Number.isFinite))];
    const spinText = spinCounts.length === 1 ? `${spinCounts[0]} ilmaiskierrosta` : "ilmaiskierroksia";
    const reviewCount = casinos.filter((casino) => casino.category === "free-spins-review").length;
    const noDepositCountElement = $("[data-no-deposit-count]");
    const noDepositSpinCountElement = $("[data-no-deposit-spin-count]");
    const reviewCountElement = $("[data-review-count]");
    if (noDepositCountElement) noDepositCountElement.textContent = `${String(noDepositCount).padStart(2, "0")} tarjousta`;
    if (noDepositSpinCountElement) noDepositSpinCountElement.textContent = spinText;
    if (reviewCountElement) reviewCountElement.textContent = `${String(reviewCount).padStart(2, "0")} tarjous`;
    const depositPartnerCount = $(`[data-deposit-partner-count]`);
    if (depositPartnerCount) depositPartnerCount.textContent = `${rankedDepositPartners().length} kumppania`;
  }

  function renderOfferTermsDisclosures() {
    if (!Array.isArray(data.offerRecords)) return;
    const generalTerms = new Map();
    data.offerRecords.forEach((offer) => {
      if (offer.officialTermsStatus === "general-only" && offer.termsSource?.url && !generalTerms.has(offer.casinoId)) {
        generalTerms.set(offer.casinoId, offer.termsSource.url);
      }
    });

    $$('.casino-card[data-casino-id]').forEach((card) => {
      if (card.querySelector(".offer-terms-disclosure")) return;
      const termsUrl = generalTerms.get(card.dataset.casinoId);
      if (!termsUrl) return;

      const details = document.createElement("details");
      details.className = "offer-terms-disclosure";
      const summary = document.createElement("summary");
      summary.textContent = "Operaattorin yleiset bonusehdot";
      const note = document.createElement("p");
      note.textContent = "Nämä ovat yleiset ehdot, eivät juuri tämän tarjouksen kampanjakohtaiset ehdot.";
      const link = document.createElement("a");
      link.href = termsUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Avaa yleiset ehdot (uusi välilehti)";
      details.append(summary, note, link);

      const cardAction = card.querySelector(".card-action");
      if (cardAction) card.insertBefore(details, cardAction);
      else card.append(details);
    });
  }

  function setupOfferExplorer() {
    const isFreeSpinsPage = document.body.classList.contains("free-spins-page");
    const isBonusPage = document.body.classList.contains("bonus-landing") && !isFreeSpinsPage;
    if (!isBonusPage && !isFreeSpinsPage) return;

    const cardSelector = isBonusPage
      ? ".bonus-offers-section .partner-grid .partner-card[data-partner-id]"
      : "#no-deposit-grid .casino-card[data-casino-id], [data-free-spins-offers] .partner-card[data-partner-id]";
    const cards = $$(cardSelector);
    if (!cards.length || !Array.isArray(data.offerRecords)) return;
    const quickCards = isBonusPage ? $$(".bonus-quick-list .bonus-quick-row[data-offer-id]") : [];

    const explorer = document.createElement("div");
    explorer.className = `offer-explorer${isBonusPage ? " offer-explorer-bonus" : ""}`;
    explorer.setAttribute("role", "search");
    explorer.setAttribute("aria-label", "Tarjousten haku ja rajaus");
    const initialParams = new URLSearchParams(window.location.search);
    const filterOptions = isBonusPage
      ? '<option value="all">Kaikki tarjoukset</option><option value="casino">Kasinotarjoukset</option><option value="sportsbook">Vedonlyöntibonukset</option><option value="spin-zero">Kierrosvoitot 0x</option>'
      : '<option value="all">Kaikki tarjoukset</option><option value="no-deposit">Ilman talletusta</option><option value="deposit">Talletuksella</option><option value="spin-zero">Kierrosvoitot 0x</option>';
    const quickFilters = isBonusPage
      ? '<div class="offer-explorer-quick-filters" role="group" aria-label="Pikasuodatus"><button type="button" data-quick-filter="all">Kaikki</button><button type="button" data-quick-filter="casino">Kasinot</button><button type="button" data-quick-filter="sportsbook">Vedonlyönti</button></div>'
      : '<div class="offer-explorer-quick-filters" role="group" aria-label="Pikasuodatus"><button type="button" data-quick-filter="all">Kaikki</button><button type="button" data-quick-filter="no-deposit">Ilman talletusta</button><button type="button" data-quick-filter="deposit">Talletuksella</button></div>';
    const wageringFilter = isBonusPage
      ? '<label class="offer-explorer-field"><span>Kierrätys enintään</span><select data-max-wager><option value="all">Kaikki kertoimet</option><option value="0">0x</option><option value="1">1x</option><option value="5">5x</option><option value="10">10x</option><option value="20">20x</option><option value="40">40x</option></select></label>'
      : '';
    explorer.innerHTML =
      quickFilters
      + '<label class="offer-explorer-field offer-explorer-search"><span>Hae tarjousta tai kasinoa</span><input type="search" data-offer-search autocomplete="off" placeholder="Esim. ilmaiskierrokset"></label>'
      + '<label class="offer-explorer-field"><span>Rajaa tarjouksia</span><select data-offer-filter>' + filterOptions + '</select></label>'
      + '<label class="offer-explorer-field"><span>Järjestä</span><select data-offer-sort><option value="page">Kumppanijärjestys</option><option value="wagering" selected>Pienin kierrätys</option><option value="deposit">Pienin minimitalletus</option><option value="name">Kasino A–Ö</option></select></label>'
      + wageringFilter
      + '<p class="offer-explorer-count" data-offer-count role="status" aria-live="polite"></p>';
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "offer-explorer-empty is-filtered-out";
    emptyMessage.textContent = "Ei tällä rajauksella löytyviä tarjouksia. Muuta hakua tai rajausta.";

    const intro = $(isBonusPage ? ".bonus-hero" : ".free-spins-intro");
    if (!intro) return;
    intro.after(explorer, emptyMessage);

    const partnerById = new Map(casinos.map((partner) => [partner.id, partner]));
    const offerById = new Map(data.offerRecords.map((offer) => [offer.id, offer]));
    const getOfferFacts = (offers) => {
      const depositAmounts = offers.flatMap((offer) => [
        offer.minimumDeposit,
        ...(offer.exactDepositOptions || []).map((option) => option.depositAmount),
        ...(offer.depositStages || []).map((stage) => stage.minimumDeposit)
      ]).filter((amount) => Number.isFinite(amount) && amount >= 0);
      const noDeposit = offers.some((offer) => offer.offerType === "no-deposit-free-spins"
        && offer.depositRequiredForMainOffer === false);
      if (noDeposit) depositAmounts.push(0);
      const wageringMultipliers = offers.flatMap((offer) => [
        offer.wageringMultiplier,
        offer.bonusCashWageringMultiplier,
        offer.freeSpinsWageringMultiplier,
        ...(offer.exactDepositOptions || []).map((option) => option.wageringMultiplier),
        ...(offer.depositStages || []).map((stage) => stage.wageringMultiplier)
      ]).filter(Number.isFinite);
      if (offers.some((offer) => offer.terms?.freeBetHasNoWageringRequirement === true
        || /ei\s+(?:ole\s+)?kierrätysvaatimusta/i.test(offer.wageringStatement || ""))) {
        wageringMultipliers.push(0);
      }
      return {
        minimumDeposit: depositAmounts.length ? Math.min(...depositAmounts) : null,
        noDeposit,
        hasDeposit: offers.some((offer) => offer.depositRequiredForMainOffer === true
          || (Number.isFinite(offer.minimumDeposit) && offer.minimumDeposit > 0)),
        sportsbook: offers.some((offer) => offer.offerType?.startsWith("sportsbook-")),
        spinWinningsZero: offers.some((offer) => offer.freeSpinsWageringFree === true),
        maximumWageringMultiplier: wageringMultipliers.length ? Math.max(...wageringMultipliers) : null
      };
    };
    const metadata = cards.map((card) => {
      const partnerId = card.dataset.partnerId || card.dataset.casinoId;
      const partner = partnerById.get(partnerId);
      const offerId = card.dataset.offerId;
      const offerGroup = card.dataset.offerGroup;
      let offers = data.offerRecords.filter((offer) => offer.casinoId === partnerId);
      if (offerId) offers = offers.filter((offer) => offer.id === offerId);
      else if (offerGroup) offers = offers.filter((offer) => offer.presentationGroupId === offerGroup);
      else if (isFreeSpinsPage) offers = offers.filter((offer) => offer.placement === "main");

      return {
        card,
        unit: card.closest(".free-spins-offer") || card,
        section: card.closest(isBonusPage ? ".bonus-offers-section" : ".free-spins-offers"),
        partnerName: partner?.name || partnerId,
        offers,
        searchText: ((partner?.name || partnerId) + " " + (card.textContent || "")).toLocaleLowerCase("fi-FI"),
        ...getOfferFacts(offers)
      };
    });
    const quickMetadata = quickCards.map((card) => {
      const partnerId = card.dataset.partnerId;
      const partner = partnerById.get(partnerId);
      const offer = offerById.get(card.dataset.offerId);
      const detail = metadata.find((item) => item.offers.some((candidate) => candidate.id === offer?.id));
      const offers = detail?.offers || (offer ? [offer] : []);
      const quickSearchText = ((partner?.name || partnerId) + " " + (card.textContent || "")).toLocaleLowerCase("fi-FI");
      const searchText = [quickSearchText, detail?.searchText || ""].filter(Boolean).join(" ");
      if (detail) detail.searchText = [detail.searchText, quickSearchText].join(" ");
      return {
        card,
        partnerName: partner?.name || partnerId,
        offers,
        searchText,
        ...getOfferFacts(offers)
      };
    });
    const quickGrid = isBonusPage ? $(".bonus-quick-list") : null;
    const originalQuickOrder = [...quickMetadata];

    const filter = $("[data-offer-filter]", explorer);
    const sort = $("[data-offer-sort]", explorer);
    const search = $("[data-offer-search]", explorer);
    const maxWager = $("[data-max-wager]", explorer);
    const validFilters = new Set(filterOptions.match(/value="([^"]+)"/g)?.map((value) => value.slice(7, -1)) || []);
    if (validFilters.has(initialParams.get("type"))) filter.value = initialParams.get("type");
    if (["page", "wagering", "deposit", "name"].includes(initialParams.get("sort"))) sort.value = initialParams.get("sort");
    search.value = initialParams.get("q") || "";
    if (maxWager && ["all", "0", "1", "5", "10", "20", "40"].includes(initialParams.get("max-wager"))) {
      maxWager.value = initialParams.get("max-wager");
    }
    const quickFilterButtons = $$('[data-quick-filter]', explorer);
    const count = $("[data-offer-count]", explorer);
    const sections = [...new Set(metadata.map((item) => item.section).filter(Boolean))];
    const gridByUnit = new Map(metadata.map((item) => [item.unit, item.unit.parentElement]));
    const originalOrderByGrid = new Map();
    metadata.forEach((item) => {
      const grid = gridByUnit.get(item.unit);
      if (!grid) return;
      if (!originalOrderByGrid.has(grid)) originalOrderByGrid.set(grid, []);
      if (!originalOrderByGrid.get(grid).includes(item.unit)) originalOrderByGrid.get(grid).push(item.unit);
    });

    const matches = (item, query, selectedFilter, selectedMaxWager) => {
      if (query && !item.searchText.includes(query)) return false;
      if (selectedFilter === "casino" && item.sportsbook) return false;
      if (selectedFilter === "sportsbook" && !item.sportsbook) return false;
      if (selectedFilter === "no-deposit" && !item.noDeposit) return false;
      if (selectedFilter === "deposit" && !item.hasDeposit) return false;
      if (selectedFilter === "spin-zero" && !item.spinWinningsZero) return false;
      if (selectedMaxWager !== null && (!Number.isFinite(item.maximumWageringMultiplier)
        || item.maximumWageringMultiplier > selectedMaxWager)) return false;
      return true;
    };
    const compareOffers = (first, second) => {
      if (sort.value === "name") return first.partnerName.localeCompare(second.partnerName, "fi");
      if (sort.value === "wagering") {
        const firstWager = first.maximumWageringMultiplier;
        const secondWager = second.maximumWageringMultiplier;
        if (firstWager === null && secondWager !== null) return 1;
        if (secondWager === null && firstWager !== null) return -1;
        if (firstWager !== secondWager) return firstWager - secondWager;
      }
      const a = first.minimumDeposit;
      const b = second.minimumDeposit;
      if (a === null && b === null) return 0;
      if (a === null) return 1;
      if (b === null) return -1;
      return a - b;
    };

    function update() {
      const query = search.value.toLocaleLowerCase("fi-FI").trim();
      const selectedFilter = filter.value;
      const selectedMaxWager = maxWager && maxWager.value !== "all" ? Number(maxWager.value) : null;
      const visible = metadata.filter((item) => matches(item, query, selectedFilter, selectedMaxWager));
      const visibleQuick = quickMetadata.filter((item) => matches(item, query, selectedFilter, selectedMaxWager));
      const visibleUnits = new Set(visible.map((item) => item.unit));
      metadata.forEach((item) => item.unit.classList.toggle("is-filtered-out", !visibleUnits.has(item.unit)));
      const visibleQuickSet = new Set(visibleQuick);
      quickMetadata.forEach((item) => item.card.classList.toggle("is-filtered-out", !visibleQuickSet.has(item)));

      if (quickGrid) {
        const orderedQuick = sort.value === "page" ? originalQuickOrder : [...quickMetadata].sort(compareOffers);
        orderedQuick.forEach((item) => quickGrid.append(item.card));
      }

      if (sort.value !== "page") {
        const groups = new Map();
        metadata.forEach((item) => {
          const grid = gridByUnit.get(item.unit);
          if (!grid) return;
          if (!groups.has(grid)) groups.set(grid, new Map());
          groups.get(grid).set(item.unit, item);
        });
        groups.forEach((unitMap, grid) => {
          const ordered = [...unitMap.entries()].sort(([, first], [, second]) => {
            return compareOffers(first, second);
          });
          ordered.forEach(([unit]) => grid.append(unit));
        });
      } else {
        originalOrderByGrid.forEach((units, grid) => units.forEach((unit) => grid.append(unit)));
      }

      sections.forEach((section) => {
        const sectionItems = metadata.filter((item) => item.section === section);
        section.classList.toggle("is-filtered-out", sectionItems.length > 0 && !sectionItems.some((item) => visibleUnits.has(item.unit)));
      });
      const resultTotal = isBonusPage && quickMetadata.length ? quickMetadata.length : metadata.length;
      const resultCount = isBonusPage && quickMetadata.length ? visibleQuick.length : visible.length;
      count.textContent = "Näytetään " + resultCount + " / " + resultTotal + " tarjousta";
      quickFilterButtons.forEach((button) => {
        const active = button.dataset.quickFilter === selectedFilter;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });
      emptyMessage.classList.toggle("is-filtered-out", resultCount > 0);
      const params = new URLSearchParams(window.location.search);
      const queryText = search.value.trim();
      if (queryText) params.set("q", queryText); else params.delete("q");
      if (filter.value !== "all") params.set("type", filter.value); else params.delete("type");
      if (sort.value !== "page") params.set("sort", sort.value); else params.delete("sort");
      if (maxWager && maxWager.value !== "all") params.set("max-wager", maxWager.value); else params.delete("max-wager");
      const queryString = params.toString();
      const nextUrl = window.location.pathname + (queryString ? `?${queryString}` : "") + window.location.hash;
      const currentUrl = window.location.pathname + window.location.search + window.location.hash;
      if (nextUrl !== currentUrl) window.history?.replaceState(null, "", nextUrl);
    }

    explorer.addEventListener("click", (event) => {
      const button = event.target.closest?.("[data-quick-filter]");
      if (!button) return;
      filter.value = button.dataset.quickFilter;
      update();
    });
    explorer.addEventListener("input", update);
    explorer.addEventListener("change", update);
    update();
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
  renderHomeFeatures();
  renderPartnerCards();
  renderOfferTermsDisclosures();
  setupOfferExplorer();
  setupNavigation();
})();
