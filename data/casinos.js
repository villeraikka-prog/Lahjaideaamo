// Legacy casino records hold the visible offer copy and exact CTA destinations.
// offerRecords normalizes those offers for inventory and source-aware conditions;
// sourceCopyPath and affiliateDestinationPath must stay aligned with the records below.
// Keep missing facts null. Do not turn supplied wording into verified claims.
const OFFER_TERM_SOURCES = Object.freeze({
  spinokkio: Object.freeze({
    url: "https://spinokkio.com/fi/legality/bonus-terms",
    title: "Spinokkion yleiset bonus- ja kampanjaehdot",
    type: "official-general-terms",
    campaignSpecific: false,
    checkedAt: "2026-11-03"
  }),
  pottila: Object.freeze({
    url: "https://pottila.com/en/legality/bonus-terms",
    title: "Pottila Bonus Terms",
    type: "official-general-terms",
    campaignSpecific: false,
    checkedAt: "2026-11-03"
  }),
  bigwin: Object.freeze({
    url: "https://bigwin.com/fi/legality/bonus-terms",
    title: "Bigwinin yleiset bonus- ja kampanjaehdot",
    type: "official-general-terms",
    campaignSpecific: false,
    checkedAt: "2026-11-03"
  }),
  pelikaani: Object.freeze({
    url: "https://pelikaani.com/fi/legality/bonus-terms",
    title: "Pelikaanin yleiset bonus- ja kampanjaehdot",
    type: "official-general-terms",
    campaignSpecific: false,
    checkedAt: "2026-11-03"
  }),
  pelikioski: Object.freeze({
    url: "https://pelikioski.com/fi/legal/bonus-terms",
    title: "Pelikioskin yleiset bonus- ja kampanjaehdot",
    type: "official-general-terms",
    campaignSpecific: false,
    checkedAt: "2026-11-03"
  }),
  olybet: Object.freeze({
    url: "https://help.olybet.eu/hc/et/articles/19308268840082-Mis-on-Soovita-s%C3%B5brale-funktsioon",
    title: "Mis on „Soovita sõbrale“ funktsioon?",
    type: "official-help-article",
    campaignSpecific: false,
    checkedAt: "2026-11-03",
    note: "Sisältää samat bonusmäärät ja Gates of Olympus -kierrokset, mutta referral-koodin yhteyttä ohjelmaan ei ole vahvistettu; talletusrajassa on 20/30 € ristiriita."
  })
});

window.CASINO_DATA = {
  siteConfig: {
    brandName: "Kasinotarjoukset",
    canonicalUrl: "https://ilmaiskierrokset.pages.dev/",
    privatePreview: true,
    dataVersion: "mvp-2026-10-27"
  },
  casinos: [
    {
      id: "spinokkio",
      name: "Spinokkio",
      logo: "assets/logos/spinokkio.png",
      logoAlt: "Spinokkion logo",
      logoWidth: 460,
      logoHeight: 270,
      logoWebp: "assets/logos/spinokkio-128.webp",
      category: "free-spins-no-deposit",
      registrationOffer: {
        display: "20 ilmaiskierrosta ilman talletusta",
        raw: "20 free spins without a deposit",
        precise: true
      },
      depositOffer: {
        display: "50 ilmaiskierrosta",
        raw: "50 free spins described as wagering-free, minimum deposit €10",
        precise: false
      },
      minimumDeposit: 10,
      wageringTerms: "Tarkistettava: käyttäjän tiedoissa kuvaus ‘wagering-free’.",
      withdrawalMethods: null,
      withdrawalTime: null,
      referralUrl: "https://4pk.me/s?ref=nrvgkh9",
      officialTermsUrl: null,
      source: "Käyttäjän toimittama tieto",
      lastChecked: null,
      verificationStatus: "user-supplied-unverified",
      eligibleForFinnishUsers: null,
      displayEnabled: true
    },
    {
      id: "pottila",
      name: "Pottila",
      logo: "assets/logos/Pottila.png",
      logoAlt: "Pottilan logo",
      logoWidth: 250,
      logoHeight: 250,
      category: "free-spins-no-deposit",
      registrationOffer: {
        display: "20 ilmaiskierrosta ilman talletusta",
        raw: "20 free spins without a deposit",
        precise: true
      },
      depositOffer: {
        display: "50 ilmaiskierrosta",
        raw: "50 free spins described as wagering-free, minimum deposit €10",
        precise: false
      },
      minimumDeposit: 10,
      wageringTerms: "Tarkistettava: käyttäjän tiedoissa kuvaus ‘wagering-free’.",
      withdrawalMethods: null,
      withdrawalTime: null,
      referralUrl: "https://4pk.me/o?ref=zxrbx2b",
      officialTermsUrl: null,
      source: "Käyttäjän toimittama tieto",
      lastChecked: null,
      verificationStatus: "user-supplied-unverified",
      eligibleForFinnishUsers: null,
      displayEnabled: true
    },
    {
      id: "bigwin",
      name: "BigWin",
      logo: "assets/logos/BigWin.jpg",
      logoAlt: "BigWinin logo",
      logoWidth: 239,
      logoHeight: 112,
      logoWebp: "assets/logos/BigWin-128.webp",
      category: "free-spins-no-deposit",
      registrationOffer: {
        display: "20 ilmaiskierrosta ilman talletusta",
        raw: "20 free spins without a deposit",
        precise: true
      },
      depositOffer: {
        display: "50 ilmaiskierrosta",
        raw: "50 free spins described as wagering-free, minimum deposit €10",
        precise: false
      },
      minimumDeposit: 10,
      wageringTerms: "Tarkistettava: käyttäjän tiedoissa kuvaus ‘wagering-free’.",
      withdrawalMethods: null,
      withdrawalTime: null,
      referralUrl: "https://4pk.me/b?ref=58a5dde",
      officialTermsUrl: null,
      source: "Käyttäjän toimittama tieto",
      lastChecked: null,
      verificationStatus: "user-supplied-unverified",
      eligibleForFinnishUsers: null,
      displayEnabled: true
    },
    {
      id: "pelikaani",
      name: "Pelikaani",
      logo: "assets/logos/pelikaani.jpg",
      logoAlt: "Pelikaanin logo",
      logoWidth: 447,
      logoHeight: 447,
      logoWebp: "assets/logos/pelikaani-128.webp",
      category: "free-spins-no-deposit",
      registrationOffer: {
        display: "20 ilmaiskierrosta ilman talletusta",
        raw: "20 free spins without a deposit",
        precise: true
      },
      depositOffer: {
        display: "50 ilmaiskierrosta",
        raw: "50 free spins described as wagering-free, minimum deposit €10",
        precise: false
      },
      minimumDeposit: 10,
      wageringTerms: "Tarkistettava: käyttäjän tiedoissa kuvaus ‘wagering-free’.",
      withdrawalMethods: null,
      withdrawalTime: null,
      referralUrl: "https://4pk.me/e?ref=5rmy4cj",
      officialTermsUrl: null,
      source: "Käyttäjän toimittama tieto",
      lastChecked: null,
      verificationStatus: "user-supplied-unverified",
      eligibleForFinnishUsers: null,
      displayEnabled: true
    },
    {
      id: "pelikioski",
      name: "Pelikioski",
      logo: "assets/logos/pelikioski.jpg",
      logoAlt: "Pelikioskin logo",
      logoWidth: 1024,
      logoHeight: 1024,
      logoWebp: "assets/logos/Pelikioski-128.webp",
      category: "free-spins-no-deposit",
      registrationOffer: {
        display: "20 ilmaiskierrosta ilman talletusta",
        raw: "20 free spins without a deposit",
        precise: true
      },
      depositOffer: {
        display: "50 ilmaiskierrosta",
        raw: "50 free spins described as wagering-free, minimum deposit €10",
        precise: false
      },
      minimumDeposit: 10,
      wageringTerms: "Tarkistettava: käyttäjän tiedoissa kuvaus ‘wagering-free’.",
      withdrawalMethods: null,
      withdrawalTime: null,
      referralUrl: "https://4pk.me/p?ref=m0m0gjw",
      officialTermsUrl: null,
      source: "Käyttäjän toimittama tieto",
      lastChecked: null,
      verificationStatus: "user-supplied-unverified",
      eligibleForFinnishUsers: null,
      displayEnabled: true
    },
    {
      id: "spinfever",
      name: "SpinFever",
      logo: "assets/logos/spinfever.jpg",
      logoAlt: "SpinFeverin logo",
      logoWidth: 180,
      logoHeight: 180,
      logoLoading: "lazy",
      category: "free-spins-review",
      registrationOffer: {
        display: null,
        raw: "10x ilmaiskierroksia viiden päivän ajan.",
        precise: false
      },
      depositOffer: null,
      minimumDeposit: null,
      wageringTerms: null,
      withdrawalMethods: null,
      withdrawalTime: null,
      referralUrl: "https://spinfever.live?ref_code=WGrcu890Ke",
      officialTermsUrl: null,
      source: "Käyttäjän toimittama tieto",
      lastChecked: null,
      verificationStatus: "ambiguous-needs-clarification",
      eligibleForFinnishUsers: null,
      displayEnabled: true
    },
    {
      id: "olybet",
      name: "OlyBet",
      logo: "assets/logos/olybet.png",
      logoAlt: "OlyBetin logo",
      category: "deposit-bonus",
      registrationOffer: null,
      depositOffer: {
        display: null,
        raw: "100% casino deposit bonus up to €200 plus 25 Gates of Olympus free spins at €0.20 per spin",
        precise: false
      },
      minimumDeposit: null,
      wageringTerms: "Ei ilmoitettu; nykyiset ehdot tarkistettava.",
      withdrawalMethods: null,
      withdrawalTime: null,
      referralUrl: "https://www.olybet.eu/register?ref=48d587c28a947467a47e69b28370fbadd6c10364",
      officialTermsUrl: null,
      source: "Käyttäjän toimittama tieto",
      lastChecked: null,
      verificationStatus: "needs-verification",
      eligibleForFinnishUsers: null,
      displayEnabled: true
    },
    {
      id: "coolbet",
      name: "Coolbet",
      logo: null,
      logoAlt: "Coolbetin logo",
      category: "deposit-bonus",
      registrationOffer: null,
      depositOffer: null,
      depositOffers: [
        {
          display: "100 % talletusbonus jopa 200 € + 50 ilmaiskierrosta",
          raw: "100 % talletusbonus jopa 200 € + 50 ilmaiskierrosta",
          precise: true,
          referralUrl: "https://coolbet.com/fi/refer?code=bjlMEC-L"
        },
        {
          display: "30 € pelirahaa 10 € talletuksella",
          raw: "30 € pelirahaa 10 € talletuksella",
          precise: true,
          referralUrl: "https://coolbet.com/fi/refer?code=bjlMEC-L"
        }
      ],
      minimumDeposit: null,
      wageringTerms: null,
      withdrawalMethods: null,
      withdrawalTime: null,
      referralUrl: null,
      officialTermsUrl: null,
      source: "Käyttäjän toimittama tieto",
      lastChecked: null,
      verificationStatus: "user-supplied-unverified",
      eligibleForFinnishUsers: null,
      pageTypes: ["bonus-landing", "home"],
      displayEnabled: true
    },
    {
      id: "ninjacasino",
      name: "Ninja Casino",
      partnerGroup: "pikakasinot",
      depositOfferPriority: 1,
      logo: "assets/logos/partners/ninja-casino-light.png",
      logoAlt: "Ninja Casinon logo",
      logoWidth: 607,
      logoHeight: 181,
      campaignOfferCopy: {
        display: "Tervetuliaisbonus – jopa 200 %",
        raw: "10 € → 10 € bonus; 20 € → 30 € bonus; 30 € → 60 € bonus"
      },
      referralUrl: "https://record.ncepartners.com/_cqXVmqhwaATE2r385jyHGGNd7ZgqdRLk/1",
      displayEnabled: false
    },
    {
      id: "boostcasino",
      name: "Boost Casino",
      partnerGroup: "pikakasinot",
      depositOfferPriority: 2,
      logo: "assets/logos/partners/boost-casino-black.png",
      logoAlt: "Boost Casinon logo",
      logoWidth: 1044,
      logoHeight: 371,
      campaignOfferCopy: {
        display: "100 ilmaiskierrosta Razor Ways -peliin",
        raw: "100 ilmaiskierrosta × 0,20 € = 20 € nimellisarvo; 30 € minimitalletus; 30x ilmaiskierrosten voitoista; enimmäisnosto 1 000 €"
      },
      referralUrl: "https://record.ncepartners.com/_cqXVmqhwaASxlgijwzRoUWNd7ZgqdRLk/1",
      displayEnabled: false
    },
    {
      id: "ibet",
      name: "iBet",
      partnerGroup: "muut-nettikasinot",
      depositOfferPriority: 3,
      logo: "assets/logos/partners/ibet.png",
      logoAlt: "iBetin logo",
      logoWidth: 399,
      logoHeight: 300,
      campaignOfferCopy: {
        display: "10 Superkierrosta + 100 % talletusbonus jopa 200 € asti",
        raw: "Ensimmäinen talletus: 10 Superkierrosta Gates of Olympus -pelissä, arvo 1 € kierrokselta, yksityiskohtaisten ehtojen minimitalletus 10 €. Toinen talletus: 100 % talletusbonus, enintään 200 €, minimitalletus 20 €. Superkierrosten voitot ja talletusbonuksen voitot maksetaan bonusrahana, johon sovelletaan 40x kierrätysvaatimusta. Kierrätyksen jälkeen oikeaksi rahaksi muutettava enimmäissumma 2 000 €. Maksimipanos kierrätyksen aikana 5 € kierrokselta. Ei voi yhdistää muihin kampanjoihin tai bonuksiin. Lunastettava 30 päivän kuluessa rekisteröitymisestä. Neteller ja Skrill eivät kelpaa talletusbonukseen. Bonusvaroilla pelatessa sovelletaan operaattorin poissuljettujen pelien listaa. Esittelytekstissä ensimmäisen tarjouksen minimitalletukseksi mainitaan myös 20 €, mutta yksityiskohtaisessa ehtokohdassa 10 €."
      },
      referralUrl: "https://record.ibetaffiliates.com/_2lE-aFOTHrMYfmGufRNH9WNd7ZgqdRLk/1/",
      sportsbookOfferCopy: {
        display: "50 € ilmaisveto",
        raw: "Uusille asiakkaille, jotka luovat iBet-pelitilin; tarjous ensimmäiselle 1 000 pelaajalle. Ilmaisvedossa ei ole kierrätysvaatimusta. Ilmaisvedon voi aktivoida vetokupongista, ja tilille pitää tehdä vähintään yksi vedonlyöntiveto. Ilmaisveto lisätään 3 arkipäivän sisällä rekisteröitymisestä ja vähintään 25 € talletuksesta. Tarjouksen voi yhdistää tervetuliaisbonukseen. Ilmaisvedolla asetetut vedot eivät kerrytä tervetuliaisbonuksen kierrätystä."
      },
      sportsbookReferralUrl: "https://record.ibetaffiliates.com/_2lE-aFOTHrN8F8NfJ-N_DWNd7ZgqdRLk/1/",
      displayEnabled: false
    },
    {
      id: "bitkingz",
      name: "BitKingz",
      partnerGroup: "muut-nettikasinot",
      depositOfferPriority: 4,
      logo: "assets/logos/partners/bitkingz-light.png",
      logoAlt: "BitKingzin logo",
      logoWidth: 470,
      logoHeight: 163,
      campaignOfferCopy: {
        display: "150 % bonus + 100 ilmaiskierrosta",
        raw: "Ensimmäisen talletuksen 150 % bonus, enintään 1 000 €, vähintään 20 €, koodi BK1; 100 John Hunter and the Mayan Gods -ilmaiskierrosta, 50 päivässä kahden päivän ajan; aktivointi 24 tunnissa ja voimassaolo 7 päivää; 45x kierrätys bonuksesta ja ilmaiskierroksista; enimmäispanos 5 €; rahabonuksen voimassaolo 1 kuukausi; jos peli ei ole käytettävissä, kierrokset hyvitetään toisessa tuetussa pelissä."
      },
      referralUrl: "https://www.bitkingzmedia.com/amsnnfgzk",
      displayEnabled: false
    },
    {
      id: "luckywins",
      name: "Lucky Wins!",
      partnerGroup: "muut-nettikasinot",
      depositOfferPriority: 5,
      logo: "assets/logos/partners/lucky-wins-light.png",
      logoAlt: "Lucky Wins! -logo",
      logoWidth: 423,
      logoHeight: 300,
      campaignOfferCopy: [
        {
          display: "100 % talletusbonus + 100 ilmaiskierrosta",
          raw: "Minimitalletus 20 €; 100 % bonus, maksimibonus 1 000 €; 100 ilmaiskierrosta, 0,10 € kierrosarvo; 40x kierrätys; 5x bonus voittokatto"
        },
        {
          display: "150 % talletusbonus + 100 ilmaiskierrosta + cashback",
          raw: "Minimitalletus 100 €; 150 % bonus, maksimibonus 1 500 €; 100 ilmaiskierrosta, 0,10 € kierrosarvo; 5 % päivittäinen käteispalautus 7 päivän ajan; 40x kierrätys; 5x bonus voittokatto"
        }
      ],
      referralUrl: "https://playluckywins.com/jba908bb9",
      displayEnabled: false
    },
    {
      id: "luckyspins",
      name: "Lucky Spins",
      partnerGroup: "muut-nettikasinot",
      logo: "assets/logos/partners/lucky-spins-light.png",
      logoAlt: "Lucky Spins -logo",
      logoWidth: 600,
      logoHeight: 101,
      referralUrl: null,
      displayEnabled: false
    }
  ],
  offerModelVersion: "1.3",
  offerRecords: [
    {
      id: "spinokkio-no-deposit-spins",
      casinoId: "spinokkio",
      sourceCopyPath: "registrationOffer",
      affiliateDestinationPath: "referralUrl",
      offerType: "no-deposit-free-spins",
      placement: "main",
      market: "FI",
      currency: "EUR",
      depositRequired: false,
      depositRequiredForMainOffer: false,
      isFreeSpins: true,
      bonusCodeRequired: null,
      registrationRequired: null,
      newCustomersOnly: null,
      freeSpins: 20,
      spinValue: null,
      gameName: null,
      gameProvider: null,
      bonusAmount: null,
      bonusPercentage: null,
      maxBonusAmount: null,
      minimumDeposit: null,
      wageringMultiplier: null,
      wageringBasis: null,
      wageringAppliesTo: null,
      wageringStatement: null,
      wageringStatementSource: null,
      maxWin: null,
      maximumBet: null,
      expirationDays: null,
      officialTermsStatus: "general-only",
      termsSource: OFFER_TERM_SOURCES.spinokkio,
      officialCampaignTermsVerified: false,
      sourceCheckedAt: "2026-11-03",
      missingInfo: ["kierrosarvo", "kohdepeli", "kampanjakohtaiset kierrätys- ja kotiutusehdot", "voittokatto", "voimassaoloaika"]
    },
    {
      id: "spinokkio-deposit-spins",
      casinoId: "spinokkio",
      sourceCopyPath: "depositOffer",
      affiliateDestinationPath: "referralUrl",
      offerType: "deposit-linked-free-spins",
      placement: "deposit-add-on",
      market: "FI",
      currency: "EUR",
      depositRequired: true,
      depositRequiredForMainOffer: true,
      isFreeSpins: true,
      bonusCodeRequired: null,
      registrationRequired: null,
      newCustomersOnly: null,
      freeSpins: 50,
      spinValue: null,
      gameName: null,
      gameProvider: null,
      bonusAmount: null,
      bonusPercentage: null,
      maxBonusAmount: null,
      minimumDeposit: 10,
      wageringMultiplier: null,
      wageringBasis: null,
      wageringAppliesTo: null,
      wageringStatement: "free spins described as wagering-free",
      wageringStatementSource: "owner-supplied copy; no campaign-specific official confirmation",
      maxWin: null,
      maximumBet: null,
      expirationDays: null,
      officialTermsStatus: "general-only",
      termsSource: OFFER_TERM_SOURCES.spinokkio,
      officialCampaignTermsVerified: false,
      sourceCheckedAt: "2026-11-03",
      missingInfo: ["kierrosarvo", "kohdepeli", "campaign-specific treatment of the deposit", "voittokatto", "voimassaoloaika"]
    },
    {
      id: "pottila-no-deposit-spins",
      casinoId: "pottila",
      sourceCopyPath: "registrationOffer",
      affiliateDestinationPath: "referralUrl",
      offerType: "no-deposit-free-spins",
      placement: "main",
      market: "FI",
      currency: "EUR",
      depositRequired: false,
      depositRequiredForMainOffer: false,
      isFreeSpins: true,
      bonusCodeRequired: null,
      registrationRequired: null,
      newCustomersOnly: null,
      freeSpins: 20,
      spinValue: null,
      gameName: null,
      gameProvider: null,
      bonusAmount: null,
      bonusPercentage: null,
      maxBonusAmount: null,
      minimumDeposit: null,
      wageringMultiplier: null,
      wageringBasis: null,
      wageringAppliesTo: null,
      wageringStatement: null,
      wageringStatementSource: null,
      maxWin: null,
      maximumBet: null,
      expirationDays: null,
      officialTermsStatus: "general-only",
      termsSource: OFFER_TERM_SOURCES.pottila,
      officialCampaignTermsVerified: false,
      sourceCheckedAt: "2026-11-03",
      missingInfo: ["kierrosarvo", "kohdepeli", "kampanjakohtaiset kierrätys- ja kotiutusehdot", "voittokatto", "voimassaoloaika"]
    },
    {
      id: "pottila-deposit-spins",
      casinoId: "pottila",
      sourceCopyPath: "depositOffer",
      affiliateDestinationPath: "referralUrl",
      offerType: "deposit-linked-free-spins",
      placement: "deposit-add-on",
      market: "FI",
      currency: "EUR",
      depositRequired: true,
      depositRequiredForMainOffer: true,
      isFreeSpins: true,
      bonusCodeRequired: null,
      registrationRequired: null,
      newCustomersOnly: null,
      freeSpins: 50,
      spinValue: null,
      gameName: null,
      gameProvider: null,
      bonusAmount: null,
      bonusPercentage: null,
      maxBonusAmount: null,
      minimumDeposit: 10,
      wageringMultiplier: null,
      wageringBasis: null,
      wageringAppliesTo: null,
      wageringStatement: "free spins described as wagering-free",
      wageringStatementSource: "owner-supplied copy; no campaign-specific official confirmation",
      maxWin: null,
      maximumBet: null,
      expirationDays: null,
      officialTermsStatus: "general-only",
      termsSource: OFFER_TERM_SOURCES.pottila,
      officialCampaignTermsVerified: false,
      sourceCheckedAt: "2026-11-03",
      missingInfo: ["kierrosarvo", "kohdepeli", "campaign-specific treatment of the deposit", "voittokatto", "voimassaoloaika"]
    },
    {
      id: "bigwin-no-deposit-spins",
      casinoId: "bigwin",
      sourceCopyPath: "registrationOffer",
      affiliateDestinationPath: "referralUrl",
      offerType: "no-deposit-free-spins",
      placement: "main",
      market: "FI",
      currency: "EUR",
      depositRequired: false,
      depositRequiredForMainOffer: false,
      isFreeSpins: true,
      bonusCodeRequired: null,
      registrationRequired: null,
      newCustomersOnly: null,
      freeSpins: 20,
      spinValue: null,
      gameName: null,
      gameProvider: null,
      bonusAmount: null,
      bonusPercentage: null,
      maxBonusAmount: null,
      minimumDeposit: null,
      wageringMultiplier: null,
      wageringBasis: null,
      wageringAppliesTo: null,
      wageringStatement: null,
      wageringStatementSource: null,
      maxWin: null,
      maximumBet: null,
      expirationDays: null,
      officialTermsStatus: "general-only",
      termsSource: OFFER_TERM_SOURCES.bigwin,
      officialCampaignTermsVerified: false,
      sourceCheckedAt: "2026-11-03",
      missingInfo: ["kierrosarvo", "kohdepeli", "kampanjakohtaiset kierrätys- ja kotiutusehdot", "voittokatto", "voimassaoloaika"]
    },
    {
      id: "bigwin-deposit-spins",
      casinoId: "bigwin",
      sourceCopyPath: "depositOffer",
      affiliateDestinationPath: "referralUrl",
      offerType: "deposit-linked-free-spins",
      placement: "deposit-add-on",
      market: "FI",
      currency: "EUR",
      depositRequired: true,
      depositRequiredForMainOffer: true,
      isFreeSpins: true,
      bonusCodeRequired: null,
      registrationRequired: null,
      newCustomersOnly: null,
      freeSpins: 50,
      spinValue: null,
      gameName: null,
      gameProvider: null,
      bonusAmount: null,
      bonusPercentage: null,
      maxBonusAmount: null,
      minimumDeposit: 10,
      wageringMultiplier: null,
      wageringBasis: null,
      wageringAppliesTo: null,
      wageringStatement: "free spins described as wagering-free",
      wageringStatementSource: "owner-supplied copy; no campaign-specific official confirmation",
      maxWin: null,
      maximumBet: null,
      expirationDays: null,
      officialTermsStatus: "general-only",
      termsSource: OFFER_TERM_SOURCES.bigwin,
      officialCampaignTermsVerified: false,
      sourceCheckedAt: "2026-11-03",
      missingInfo: ["kierrosarvo", "kohdepeli", "campaign-specific treatment of the deposit", "voittokatto", "voimassaoloaika", "offer-specific support for 10 € minimum versus 20 € default in general terms"]
    },
    {
      id: "pelikaani-no-deposit-spins",
      casinoId: "pelikaani",
      sourceCopyPath: "registrationOffer",
      affiliateDestinationPath: "referralUrl",
      offerType: "no-deposit-free-spins",
      placement: "main",
      market: "FI",
      currency: "EUR",
      depositRequired: false,
      depositRequiredForMainOffer: false,
      isFreeSpins: true,
      bonusCodeRequired: null,
      registrationRequired: null,
      newCustomersOnly: null,
      freeSpins: 20,
      spinValue: null,
      gameName: null,
      gameProvider: null,
      bonusAmount: null,
      bonusPercentage: null,
      maxBonusAmount: null,
      minimumDeposit: null,
      wageringMultiplier: null,
      wageringBasis: null,
      wageringAppliesTo: null,
      wageringStatement: null,
      wageringStatementSource: null,
      maxWin: null,
      maximumBet: null,
      expirationDays: null,
      officialTermsStatus: "general-only",
      termsSource: OFFER_TERM_SOURCES.pelikaani,
      officialCampaignTermsVerified: false,
      sourceCheckedAt: "2026-11-03",
      missingInfo: ["kierrosarvo", "kohdepeli", "kampanjakohtaiset kierrätys- ja kotiutusehdot", "voittokatto", "voimassaoloaika"]
    },
    {
      id: "pelikaani-deposit-spins",
      casinoId: "pelikaani",
      sourceCopyPath: "depositOffer",
      affiliateDestinationPath: "referralUrl",
      offerType: "deposit-linked-free-spins",
      placement: "deposit-add-on",
      market: "FI",
      currency: "EUR",
      depositRequired: true,
      depositRequiredForMainOffer: true,
      isFreeSpins: true,
      bonusCodeRequired: null,
      registrationRequired: null,
      newCustomersOnly: null,
      freeSpins: 50,
      spinValue: null,
      gameName: null,
      gameProvider: null,
      bonusAmount: null,
      bonusPercentage: null,
      maxBonusAmount: null,
      minimumDeposit: 10,
      wageringMultiplier: null,
      wageringBasis: null,
      wageringAppliesTo: null,
      wageringStatement: "free spins described as wagering-free",
      wageringStatementSource: "owner-supplied copy; no campaign-specific official confirmation",
      maxWin: null,
      maximumBet: null,
      expirationDays: null,
      officialTermsStatus: "general-only",
      termsSource: OFFER_TERM_SOURCES.pelikaani,
      officialCampaignTermsVerified: false,
      sourceCheckedAt: "2026-11-03",
      missingInfo: ["kierrosarvo", "kohdepeli", "campaign-specific treatment of the deposit", "voittokatto", "voimassaoloaika"]
    },
    {
      id: "pelikioski-no-deposit-spins",
      casinoId: "pelikioski",
      sourceCopyPath: "registrationOffer",
      affiliateDestinationPath: "referralUrl",
      offerType: "no-deposit-free-spins",
      placement: "main",
      market: "FI",
      currency: "EUR",
      depositRequired: false,
      depositRequiredForMainOffer: false,
      isFreeSpins: true,
      bonusCodeRequired: null,
      registrationRequired: null,
      newCustomersOnly: null,
      freeSpins: 20,
      spinValue: null,
      gameName: null,
      gameProvider: null,
      bonusAmount: null,
      bonusPercentage: null,
      maxBonusAmount: null,
      minimumDeposit: null,
      wageringMultiplier: null,
      wageringBasis: null,
      wageringAppliesTo: null,
      wageringStatement: null,
      wageringStatementSource: null,
      maxWin: null,
      maximumBet: null,
      expirationDays: null,
      officialTermsStatus: "general-only",
      termsSource: OFFER_TERM_SOURCES.pelikioski,
      officialCampaignTermsVerified: false,
      sourceCheckedAt: "2026-11-03",
      missingInfo: ["kierrosarvo", "kohdepeli", "kampanjakohtaiset kierrätys- ja kotiutusehdot", "voittokatto", "voimassaoloaika"]
    },
    {
      id: "pelikioski-deposit-spins",
      casinoId: "pelikioski",
      sourceCopyPath: "depositOffer",
      affiliateDestinationPath: "referralUrl",
      offerType: "deposit-linked-free-spins",
      placement: "deposit-add-on",
      market: "FI",
      currency: "EUR",
      depositRequired: true,
      depositRequiredForMainOffer: true,
      isFreeSpins: true,
      bonusCodeRequired: null,
      registrationRequired: null,
      newCustomersOnly: null,
      freeSpins: 50,
      spinValue: null,
      gameName: null,
      gameProvider: null,
      bonusAmount: null,
      bonusPercentage: null,
      maxBonusAmount: null,
      minimumDeposit: 10,
      wageringMultiplier: null,
      wageringBasis: null,
      wageringAppliesTo: null,
      wageringStatement: "free spins described as wagering-free",
      wageringStatementSource: "owner-supplied copy; no campaign-specific official confirmation",
      maxWin: null,
      maximumBet: null,
      expirationDays: null,
      officialTermsStatus: "general-only",
      termsSource: OFFER_TERM_SOURCES.pelikioski,
      officialCampaignTermsVerified: false,
      sourceCheckedAt: "2026-11-03",
      missingInfo: ["kierrosarvo", "kohdepeli", "campaign-specific treatment of the deposit", "voittokatto", "voimassaoloaika"]
    },
    {
      id: "spinfever-unspecified-promotion",
      casinoId: "spinfever",
      sourceCopyPath: "registrationOffer",
      affiliateDestinationPath: "referralUrl",
      offerType: "unspecified",
      placement: "other",
      market: "FI",
      currency: "EUR",
      depositRequired: null,
      depositRequiredForMainOffer: null,
      isFreeSpins: null,
      bonusCodeRequired: null,
      registrationRequired: null,
      newCustomersOnly: null,
      freeSpins: null,
      spinValue: null,
      gameName: null,
      gameProvider: null,
      bonusAmount: null,
      bonusPercentage: null,
      maxBonusAmount: null,
      minimumDeposit: null,
      wageringMultiplier: null,
      wageringBasis: null,
      wageringAppliesTo: null,
      wageringStatement: null,
      wageringStatementSource: null,
      maxWin: null,
      maximumBet: null,
      expirationDays: null,
      officialTermsStatus: "not-found",
      termsSource: null,
      officialCampaignTermsVerified: false,
      sourceCheckedAt: null,
      missingInfo: ["‘10x’-tekstin tarkka merkitys ja kierrosmäärä", "talletusvaatimus", "kierrosarvo", "kohdepeli", "kampanjaehdot"]
    },
    {
      id: "olybet-deposit-bonus-and-spins",
      casinoId: "olybet",
      sourceCopyPath: "depositOffer",
      affiliateDestinationPath: "referralUrl",
      offerType: "deposit-bonus-with-spins",
      placement: "main",
      market: "FI",
      currency: "EUR",
      depositRequired: true,
      depositRequiredForMainOffer: true,
      isFreeSpins: true,
      bonusCodeRequired: null,
      registrationRequired: null,
      newCustomersOnly: null,
      freeSpins: 25,
      spinValue: 0.2,
      gameName: "Gates of Olympus",
      gameProvider: "Pragmatic Play",
      bonusAmount: null,
      bonusPercentage: 100,
      maxBonusAmount: 200,
      minimumDeposit: null,
      wageringMultiplier: null,
      wageringBasis: null,
      wageringAppliesTo: null,
      wageringStatement: null,
      wageringStatementSource: null,
      maxWin: null,
      maximumBet: null,
      expirationDays: null,
      officialTermsStatus: "related-unresolved",
      termsSource: OFFER_TERM_SOURCES.olybet,
      officialCampaignTermsVerified: false,
      sourceCheckedAt: "2026-11-03",
      missingInfo: ["referral-koodin suhde suositteluohjelmaan", "20/30 € minimitalletusristiriita", "kampanjakohtainen kierrätys", "voittokatto", "voimassaoloaika"]
    },
    {
      id: "coolbet-deposit-match-50-spins",
      casinoId: "coolbet",
      sourceCopyPath: "depositOffers[0]",
      affiliateDestinationPath: "depositOffers[0].referralUrl",
      offerType: "deposit-bonus-with-spins",
      placement: "alternative-1",
      market: "FI",
      currency: "EUR",
      depositRequired: true,
      depositRequiredForMainOffer: true,
      isFreeSpins: true,
      bonusCodeRequired: null,
      registrationRequired: null,
      newCustomersOnly: null,
      freeSpins: 50,
      spinValue: null,
      gameName: null,
      gameProvider: null,
      bonusAmount: null,
      bonusPercentage: 100,
      maxBonusAmount: 200,
      minimumDeposit: null,
      wageringMultiplier: null,
      wageringBasis: null,
      wageringAppliesTo: null,
      wageringStatement: null,
      wageringStatementSource: null,
      maxWin: null,
      maximumBet: null,
      expirationDays: null,
      officialTermsStatus: "not-found",
      termsSource: null,
      officialCampaignTermsVerified: false,
      sourceCheckedAt: null,
      missingInfo: ["minimitalletus", "kierrosarvo", "kohdepeli", "kierrätys- ja kotiutusehdot", "voimassaoloaika"]
    },
    {
      id: "coolbet-30-cash-credit",
      casinoId: "coolbet",
      sourceCopyPath: "depositOffers[1]",
      affiliateDestinationPath: "depositOffers[1].referralUrl",
      offerType: "deposit-cash-credit",
      placement: "alternative-2",
      market: "FI",
      currency: "EUR",
      depositRequired: true,
      depositRequiredForMainOffer: true,
      isFreeSpins: false,
      bonusCodeRequired: null,
      registrationRequired: null,
      newCustomersOnly: null,
      freeSpins: null,
      spinValue: null,
      gameName: null,
      gameProvider: null,
      bonusAmount: 30,
      bonusPercentage: null,
      maxBonusAmount: null,
      minimumDeposit: 10,
      wageringMultiplier: null,
      wageringBasis: null,
      wageringAppliesTo: null,
      wageringStatement: null,
      wageringStatementSource: null,
      maxWin: null,
      maximumBet: null,
      expirationDays: null,
      officialTermsStatus: "not-found",
      termsSource: null,
      officialCampaignTermsVerified: false,
      sourceCheckedAt: null,
      missingInfo: ["‘pelirahan’ käyttö- ja kotiutusehdot", "kierrätys", "voittokatto", "voimassaoloaika"]
    },
    {
      id: "ninjacasino-sportsbook-welcome-bonus",
      casinoId: "ninjacasino",
      sourceCopyPath: "campaignOfferCopy",
      affiliateDestinationPath: "referralUrl",
      offerType: "sportsbook-deposit-bonus",
      placement: "partner-card",
      market: "FI",
      currency: "EUR",
      campaignName: "Tervetuliaisbonus – jopa 200 %",
      depositRequired: true,
      depositRequiredForMainOffer: true,
      isFreeSpins: false,
      eligibleCustomerType: "first-deposit",
      bonusCodeRequired: null,
      registrationRequired: null,
      newCustomersOnly: null,
      exactDepositOptions: [
        { depositAmount: 10, bonusAmount: 10, bonusPercentage: 100, wageringMultiplier: 1, wageringBaseAmount: 20, wageringRequirementAmount: 20 },
        { depositAmount: 20, bonusAmount: 30, bonusPercentage: 150, wageringMultiplier: 5, wageringBaseAmount: 50, wageringRequirementAmount: 250 },
        { depositAmount: 30, bonusAmount: 60, bonusPercentage: 200, wageringMultiplier: 10, wageringBaseAmount: 90, wageringRequirementAmount: 900 }
      ],
      freeSpins: null,
      spinValue: null,
      gameName: null,
      gameProvider: null,
      bonusAmount: null,
      bonusPercentage: 200,
      maxBonusAmount: null,
      minimumDeposit: null,
      wageringMultiplier: null,
      wageringBasis: "deposit_plus_bonus",
      wageringAppliesTo: "eligible_sports_bets",
      wageringStatement: null,
      wageringStatementSource: null,
      maximumWithdrawableWinnings: null,
      maxWin: null,
      maximumBet: null,
      maximumBetContribution: null,
      eligibleSportsBetTypes: [
        { type: "single", minimumOdds: 1.7 },
        { type: "combo", minimumOddsPerSelection: 1.5 }
      ],
      excludedBetTypes: ["system-bets", "cashout-settled-bets"],
      validityStart: "2024-01-01T10:00",
      validityEnd: "2027-01-10T23:59",
      expiryDays: 30,
      expirationDays: null,
      termsUrl: null,
      gameUrl: null,
      terms: {
        realMoneyBeforeBonus: true,
        casinoGamesEligible: false,
        sameEventOutcomeReuseAllowed: false,
        sameEventExample: "Samaa ottelua ei voi pelata bonusrahalla esimerkiksi sekä 1- että X-kohteena eri vedoissa.",
        withdrawalBeforeWageringAllowed: false,
        earlyWithdrawalConsequence: "Bonus ja bonuksella saadut voitot menetetään.",
        usageLimit: "Yksi käyttö per tili, IP-osoite tai kotitalous.",
        deadlineConsequence: "Bonus poistetaan automaattisesti, jos kierrätystä ei suoriteta 30 päivän kuluessa aktivoinnista.",
        misuseConsequence: "Operaattori voi perua bonuksen ja/tai voitot väärinkäytön tai ehtorikkomuksen vuoksi.",
        campaignMayEndEarly: true
      },
      sourceType: "user-supplied-campaign-description",
      sourceCapturedAt: "2026-11-03",
      sourceDescription: "Käyttäjän toimittama kampanjakuvaus ja ehdot, päivätty 3.11.2026.",
      officialTermsStatus: "user-supplied-only",
      termsSource: null,
      officialCampaignTermsVerified: false,
      missingInfo: ["bonuskoodin tai erillisen aktivoinnin vaatimus", "rekisteröitymisen yksityiskohdat"]
    },
    {
      id: "boostcasino-razor-ways-free-spins",
      casinoId: "boostcasino",
      sourceCopyPath: "campaignOfferCopy",
      affiliateDestinationPath: "referralUrl",
      offerType: "deposit-required-free-spins",
      placement: "partner-card",
      market: "FI",
      currency: "EUR",
      campaignName: "100 ilmaiskierrosta Razor Ways -peliin",
      depositRequired: true,
      depositRequiredForMainOffer: true,
      isFreeSpins: true,
      eligibleCustomerType: "new-registered-player-first-deposit",
      bonusCodeRequired: null,
      registrationRequired: true,
      newCustomersOnly: true,
      exactDepositOptions: null,
      freeSpins: 100,
      spinValue: 0.2,
      gameName: "Razor Ways",
      gameProvider: null,
      bonusAmount: null,
      bonusPercentage: null,
      maxBonusAmount: null,
      freeSpinsNominalValue: 20,
      minimumDeposit: 30,
      wageringMultiplier: 30,
      wageringBasis: "winnings_generated_from_free_spins",
      wageringAppliesTo: "winnings_generated_from_free_spins",
      wageringStatement: null,
      wageringStatementSource: null,
      maximumWithdrawableWinnings: 1000,
      maxWin: null,
      maximumBet: 5,
      maximumBetContribution: 1,
      slotContributionPercentage: 100,
      eligibleGameTypes: ["slots"],
      excludedGames: `Scrooge
Pearls Of India
Tower Quest
Rage To Riches
Castle Builder II
Bakers Treat
Wolf Hunters
Astro Legends Lyra and Erion
Scudamores Super Stakes
Magic of Sahara
Age of Conquest
Mad Monsters
Goblins and Gemstones
Robin Hood Shifting Riches
EggOmatic
Gemix
Eye Of The Kraken
Double Dragons
Vikings Go Berzerk
Spina Colada
Sweet Alchemy
Tuts Twister
Cazino Cosmos
Dwarf Mine
Reel Rush II
Dynamite Riches
Serengeti Kings
Absolootly Mad Mega Moolah
11 Champions
Victoria Wild
Ducks Till Dawn
The Wish Master
Viking Runecraft
White Rabbit
Sea Hunter
Mystery Joker 6000
Extra Chilli
Wild Swarm
Dark Vortex
Jingle Spin
Zombie Hoard
Mahjong 88
Le Kaffee Bar
Narcos
Village People Macho Moves
Solar Queen
Blazing Bull
Solar Temple
Wilderland
Bronco Spirit
Hellcatraz
Football glory
All Star Knockout Ultra Gamble
Marching Legions
Banana Drop
Maui Millions
Lil Devil
Bombuster
Jungle Gorilla
5 Families
Rage of the Seas
Lucky Fridays
Solar King
Emerald King
Hoard of Poseidon
Golden Tsar
Leprechauns Magic Megaways
Augustus
Jingle Bells Power Reels
Sylvan Spirits
Golden Stallion
Frost Queen Jackpots
Agent Royale
Rome The Golden Age
Pirates Plenty MegaWays
Book Of 99
The Hot Offer
Cauldron
Blazing Bull 2
Wolf Call
Squealin Riches
Vikings go to Valhalla
Of Sabers and Monsters
Aztec Gold Mines
Gold Digger: Mines
Money Mines
Blood Suckers
Vikings Go to Hell
The Ugly Duckling Diamond Tales
Dueling Joker Dream Drop
Empire Fortune
Find the Diamonds!
Hot Shots: Mines
Mines
Boxes
Cleopatra: Mines
Peter Hunter
Rise of the Genie
Monsters unchained
rise-of-the-valkyrie-splitz
jokers-luck
jokers-luck-deluxe
halloween-luck-945
christmas-luck-945
Wild Wild Cashout DJP
Mines - Originals
Lines
Virtual Space Roulette
Plinko
High Flyer
Super Sic Bo
Aviator
Hi-Lo
Virtual Vegas Roulette
Balloon Odyssey Crash
Virtual Monaco Roulette
Speed Crash
First Person HiLo
Hilo
Stock Market
Spaceman
FlyX
Snakes & Ladders Live
Vegas Roulette 500x
Jacks or Better Double Up
Dragon Tiger
Crash
Thunderstruck FlyX
Bac Bo
Monopoly Live
Crazy Time
Colors
Tower Quest Legacy
First Person Top Card
Football Studio Dice
Football Studio
Dice
Cubes 2
Maverick
Maverick X
Andar Bahar
Magawa vs Mines
Action Boost Max Gilded Mines
Lucky Larrys Lobstermania Mines
Snakes and Ladders Megadice
Zeus Wild Thunder
Wheel - The Originals
Money Cart
Jack Hammer 2
Motorhead
Money Cart 2
Money Cart 3
Money Cart 4
Multi Hand Blackjack Ten Side Bets
Goal | Spribe
Big Bass Crash
Spaceman
1000x
Busta
Colors
Blocks
LaunchX - Originals
Take-Off!
Plinball - Originals
Diamond Trader
Mille Due Mille
Marching Legions
Santa’s Workshop Mines
Cash Eruption Mines
Red Card
King Kong Crash Climber
Gus’s Gold: Minecart Mayhem
Piñata Burst- Tapper
Casino Blocks
Clucking Cross
Coin It
Towers
Craps
Golden Hook
7UP!
Star Fortune
Superb Keno
Pin Rush X
Coinsweeper
Balls Galore Lightning Drop
First Person Mega Ball
Lightning Sic Bo
Bass Cash Diamond X UP (?)
Marble Race
Craps | Evolution
Soccer Striker
The Incredible Balloon Machine
Slingo Bells
Pets Go Wild
Knockout Football Rush
The Good, the Bad & the SuperSlice
Bulls Vs Bears
Keno - The Originals
Lucky Catch Pick&Win
Runaway Chicken
Classic Fruits
War Evolution
Chicken+`.split("\n"),
      validityStart: null,
      validityEnd: null,
      expiryDays: null,
      expirationDays: null,
      termsUrl: "https://www.boostcasino.com/terms",
      gameUrl: "https://www.boostcasino.com/slots/razor-ways",
      terms: {
        wageringAppliesToGeneratedWinnings: true,
        withdrawalBeforeWageringAllowed: false,
        earlyWithdrawalConsequence: "Bonus ja bonusvoitot menetetään.",
        bonusCanBeCancelled: true
      },
      sourceType: "user-supplied-campaign-description",
      sourceCapturedAt: "2026-11-03",
      sourceDescription: "Käyttäjän toimittama kampanjakuvaus ja ehdot, päivätty 3.11.2026.",
      officialTermsStatus: "user-supplied-only",
      termsSource: null,
      officialCampaignTermsVerified: false,
      missingInfo: ["bonuskoodin tai erillisen aktivoinnin vaatimus", "ilmaiskierrosten käyttöaika"]
    },
    {
      id: "bitkingz-first-deposit-150-bonus-100-spins",
      casinoId: "bitkingz",
      sourceCopyPath: "campaignOfferCopy",
      affiliateDestinationPath: "referralUrl",
      offerType: "deposit-bonus-with-spins",
      placement: "partner-card",
      presentationType: "single-bonus-free-spins",
      market: "FI",
      currency: "EUR",
      campaignName: "Ensimmäisen talletuksen bonus",
      depositRequired: true,
      depositRequiredForMainOffer: true,
      isFreeSpins: true,
      eligibleCustomerType: "first-deposit-only",
      bonusCodeRequired: true,
      bonusCode: "BK1",
      registrationRequired: null,
      newCustomersOnly: null,
      exactDepositOptions: null,
      freeSpins: 100,
      freeSpinsPerDay: 50,
      freeSpinsDistributionDays: 2,
      freeSpinsActivationHours: 24,
      freeSpinsValidityDays: 7,
      freeSpinsDailySchedule: true,
      freeSpinsGameAssignment: "specified-game-with-supported-alternative-if-unavailable",
      freeSpinsFallbackDescription: "Jos John Hunter and the Mayan Gods ei ole pelaajan käytettävissä, kasino hyvittää kierrokset toisessa tuetussa pelissä.",
      spinValue: null,
      gameName: "John Hunter and the Mayan Gods",
      gameProvider: "Pragmatic Play",
      bonusAmount: null,
      bonusPercentage: 150,
      maxBonusAmount: 1000,
      minimumDeposit: 20,
      bonusCodeUsage: "Käytä koodi BK1 talletusta tehtäessä.",
      wageringMultiplier: 45,
      wageringBasis: "bonus_and_free_spins",
      wageringAppliesTo: "bonus_and_free_spins",
      wageringStatement: null,
      wageringStatementSource: null,
      wageringBasisDisclosure: null,
      maximumWithdrawableWinnings: null,
      maxWin: null,
      maximumBet: 5,
      maximumBetContribution: null,
      cashBonusValidityMonths: 1,
      freeSpinsNominalValue: null,
      expirationDays: null,
      termsUrl: null,
      gameUrl: null,
      marketAvailability: {
        market: "FI",
        status: "user-confirmed",
        confirmedAt: "2026-11-03",
        source: "Käyttäjän erillinen vahvistus Suomen saatavuudesta."
      },
      terms: {
        firstDepositOnly: true,
        bonusCodeRequiredAtDeposit: true,
        maxBetIncludesDoubleUpAndFeatureBuys: true,
        countryAvailabilityMayVaryGenerally: true
      },
      sourceType: "user-supplied-campaign-description",
      sourceCapturedAt: "2026-11-03",
      sourceDescription: "Käyttäjän toimittamat affiliate-kampanjatiedot, 2026-11-03.",
      officialTermsStatus: "user-supplied-only",
      termsSource: null,
      officialCampaignTermsVerified: false,
      missingInfo: []
    },
    {
      id: "luckywins-welcome-package-100-percent",
      casinoId: "luckywins",
      sourceCopyPath: "campaignOfferCopy[0]",
      affiliateDestinationPath: "referralUrl",
      offerType: "deposit-bonus-with-spins",
      placement: "partner-card",
      presentationType: "alternative-welcome-package",
      presentationGroupId: "luckywins-welcome-packages",
      market: "FI",
      currency: "EUR",
      campaignName: "100 % talletusbonus + 100 ilmaiskierrosta",
      depositRequired: true,
      depositRequiredForMainOffer: true,
      isFreeSpins: true,
      eligibleCustomerType: null,
      bonusCodeRequired: false,
      bonusCode: null,
      registrationRequired: null,
      newCustomersOnly: null,
      exactDepositOptions: null,
      freeSpins: 100,
      freeSpinsPerDay: null,
      freeSpinsDistributionDays: null,
      freeSpinsActivationHours: null,
      freeSpinsValidityDays: null,
      freeSpinsGameAssignment: "location-dependent",
      freeSpinsGames: ["Gold Rush with Johnny Cash", "Big Bass Splash"],
      freeSpinsGameSelectionByUser: false,
      spinValue: 0.1,
      gameName: null,
      gameProvider: null,
      bonusAmount: null,
      bonusPercentage: 100,
      maxBonusAmount: 1000,
      minimumDeposit: 20,
      bonusAddedAutomatically: true,
      wageringMultiplier: 40,
      wageringBasis: null,
      wageringAppliesTo: null,
      wageringBasisDisclosure: "not-provided",
      wageringStatement: "Bonuksen kierrätysvaatimus: 40x",
      wageringStatementSource: "Käyttäjän toimittamat kampanjaehdot, 2026-11-03.",
      maximumWithdrawableWinnings: null,
      maxWin: null,
      maximumWinMultiplier: 5,
      maximumWinBasis: "bonus",
      maximumBet: null,
      maximumBetContribution: null,
      freeSpinsNominalValue: 10,
      expirationDays: null,
      cashbackPercentage: null,
      cashbackFrequency: null,
      cashbackDurationDays: null,
      termsUrl: null,
      gameUrl: null,
      marketAvailability: {
        market: "FI",
        status: "user-confirmed",
        confirmedAt: "2026-11-03",
        source: "Käyttäjän erillinen vahvistus Suomen saatavuudesta."
      },
      terms: {
        bonusCodeRequired: false,
        bonusAddedAutomatically: true,
        locationDependentFreeSpinsGame: true
      },
      sourceType: "user-supplied-campaign-description",
      sourceCapturedAt: "2026-11-03",
      sourceDescription: "Käyttäjän toimittamat affiliate-kampanjatiedot, 2026-11-03.",
      officialTermsStatus: "user-supplied-only",
      termsSource: null,
      officialCampaignTermsVerified: false,
      missingInfo: ["bonuksen voimassaoloaika", "ilmaiskierrosten käyttöaika"]
    },
    {
      id: "luckywins-welcome-package-150-percent-cashback",
      casinoId: "luckywins",
      sourceCopyPath: "campaignOfferCopy[1]",
      affiliateDestinationPath: "referralUrl",
      offerType: "deposit-bonus-with-spins",
      placement: "partner-card",
      presentationType: "alternative-welcome-package",
      presentationGroupId: "luckywins-welcome-packages",
      market: "FI",
      currency: "EUR",
      campaignName: "150 % talletusbonus + 100 ilmaiskierrosta + cashback",
      depositRequired: true,
      depositRequiredForMainOffer: true,
      isFreeSpins: true,
      eligibleCustomerType: null,
      bonusCodeRequired: false,
      bonusCode: null,
      registrationRequired: null,
      newCustomersOnly: null,
      exactDepositOptions: null,
      freeSpins: 100,
      freeSpinsPerDay: null,
      freeSpinsDistributionDays: null,
      freeSpinsActivationHours: null,
      freeSpinsValidityDays: null,
      freeSpinsGameAssignment: "location-dependent",
      freeSpinsGames: ["Gold Rush with Johnny Cash", "Big Bass Splash"],
      freeSpinsGameSelectionByUser: false,
      spinValue: 0.1,
      gameName: null,
      gameProvider: null,
      bonusAmount: null,
      bonusPercentage: 150,
      maxBonusAmount: 1500,
      minimumDeposit: 100,
      bonusAddedAutomatically: true,
      wageringMultiplier: 40,
      wageringBasis: null,
      wageringAppliesTo: null,
      wageringBasisDisclosure: "not-provided",
      wageringStatement: "Bonuksen kierrätysvaatimus: 40x",
      wageringStatementSource: "Käyttäjän toimittamat kampanjaehdot, 2026-11-03.",
      maximumWithdrawableWinnings: null,
      maxWin: null,
      maximumWinMultiplier: 5,
      maximumWinBasis: "bonus",
      maximumBet: null,
      maximumBetContribution: null,
      freeSpinsNominalValue: 10,
      expirationDays: null,
      cashbackPercentage: 5,
      cashbackFrequency: "daily",
      cashbackDurationDays: 7,
      termsUrl: null,
      gameUrl: null,
      marketAvailability: {
        market: "FI",
        status: "user-confirmed",
        confirmedAt: "2026-11-03",
        source: "Käyttäjän erillinen vahvistus Suomen saatavuudesta."
      },
      terms: {
        bonusCodeRequired: false,
        bonusAddedAutomatically: true,
        locationDependentFreeSpinsGame: true
      },
      sourceType: "user-supplied-campaign-description",
      sourceCapturedAt: "2026-11-03",
      sourceDescription: "Käyttäjän toimittamat affiliate-kampanjatiedot, 2026-11-03.",
      officialTermsStatus: "user-supplied-only",
      termsSource: null,
      officialCampaignTermsVerified: false,
      missingInfo: ["bonuksen voimassaoloaika", "ilmaiskierrosten käyttöaika", "cashbackin erilliset kierrätysehdot"]
    },
    {
      id: "ibet-casino-two-stage-welcome",
      casinoId: "ibet",
      sourceCopyPath: "campaignOfferCopy",
      affiliateDestinationPath: "referralUrl",
      offerType: "deposit-bonus-with-spins",
      placement: "partner-card",
      presentationType: "ibet-casino-two-stage",
      market: "FI",
      currency: "EUR",
      campaignName: "10 Superkierrosta + talletusbonus",
      depositRequired: true,
      depositRequiredForMainOffer: true,
      isFreeSpins: true,
      eligibleCustomerType: "new-customer",
      bonusCodeRequired: null,
      registrationRequired: true,
      newCustomersOnly: true,
      depositStages: [
        { stage: 1, label: "Ensimmäinen talletus", minimumDeposit: 10, freeSpins: 10, spinValue: 1, gameName: "Gates of Olympus" },
        { stage: 2, label: "Toinen talletus", minimumDeposit: 20, bonusPercentage: 100, maxBonusAmount: 200 }
      ],
      exactDepositOptions: null,
      freeSpins: 10,
      spinValue: 1,
      freeSpinsNominalValue: 10,
      gameName: "Gates of Olympus",
      gameProvider: null,
      bonusAmount: null,
      bonusPercentage: 100,
      maxBonusAmount: 200,
      minimumDeposit: null,
      bonusExample: { depositAmount: 100, bonusAmount: 100, totalPlayableAmount: 200 },
      wageringMultiplier: 40,
      wageringBasis: "bonus_money",
      wageringAppliesTo: "super-spin-winnings-and-deposit-bonus-winnings",
      wageringStatement: "Superkierrosten voitot ja talletusbonuksen voitot maksetaan bonusrahana, johon sovelletaan 40x kierrätysvaatimusta.",
      wageringStatementSource: "Käyttäjän toimittamat iBet-kampanjaehdot.",
      wageringBasisDisclosure: null,
      maximumWithdrawableWinnings: 2000,
      maxWin: null,
      maximumBet: 5,
      claimWithinDays: 30,
      excludedGameListApplies: true,
      excludedDepositMethods: ["Neteller", "Skrill"],
      bonusCode: null,
      expirationDays: null,
      terms: {
        firstDepositMinimumInDetailedTerms: 10,
        secondDepositMinimum: 20,
        cannotCombineWithOtherPromotions: true,
        redeemWithinDaysOfRegistration: 30,
        excludedDepositMethodsApplyToDepositBonus: ["Neteller", "Skrill"],
        operatorExcludedGamesListAppliesToBonusFunds: true,
        sourceConflict: "Esittelytekstissä ensimmäisen tarjouksen minimitalletukseksi mainitaan 20 €, mutta yksityiskohtaisissa ehdoissa ensimmäisen tarjouksen kohdalla 10 € ja toisen kohdalla 20 €. Näytettävä summa perustuu yksityiskohtaisiin ehtoihin."
      },
      sourceType: "user-supplied-campaign-description",
      sourceCapturedAt: "2026-11-05",
      sourceDescription: "Käyttäjän toimittama iBet-kampanjakuvaus ja yksityiskohtaiset ehdot.",
      officialTermsStatus: "user-supplied-only",
      termsSource: null,
      officialCampaignTermsVerified: false,
      missingInfo: ["Esittelytekstin ja yksityiskohtaisten ehtojen ristiriita ensimmäisen tarjouksen minimitalletuksesta", "operaattorin poissuljettujen pelien nimilista"]
    },
    {
      id: "ibet-sportsbook-50-free-bet",
      casinoId: "ibet",
      sourceCopyPath: "sportsbookOfferCopy",
      affiliateDestinationPath: "sportsbookReferralUrl",
      offerType: "sportsbook-free-bet",
      placement: "homepage-sportsbook",
      market: "FI",
      currency: "EUR",
      campaignName: "50 € ilmaisveto",
      depositRequired: true,
      depositRequiredForMainOffer: true,
      isFreeSpins: false,
      eligibleCustomerType: "new-customer-first-1000",
      bonusCodeRequired: null,
      registrationRequired: true,
      newCustomersOnly: true,
      freeBetAmount: 50,
      firstCustomerLimit: 1000,
      minimumDeposit: 25,
      issueWithinBusinessDays: 3,
      wageringMultiplier: null,
      wageringBasis: null,
      wageringAppliesTo: null,
      wageringStatement: "Ilmaisvedossa ei ole kierrätysvaatimusta.",
      wageringStatementSource: "Käyttäjän toimittamat iBet-kampanjaehdot.",
      activationMethod: "vetokupongista",
      requiresAtLeastOneSportsBet: true,
      canCombineWithWelcomeBonus: true,
      countsTowardWelcomeBonusWagering: false,
      terms: {
        newAccountRequired: true,
        firstCustomerLimit: 1000,
        freeBetHasNoWageringRequirement: true,
        activationMethod: "vetokupongista",
        atLeastOneSportsBetRequired: true,
        issueWithinBusinessDaysAfterRegistrationAndMinimumDeposit: 3,
        minimumDeposit: 25,
        combinableWithWelcomeBonus: true,
        freeBetBetsCountTowardWelcomeBonusWagering: false
      },
      sourceType: "user-supplied-campaign-description",
      sourceCapturedAt: "2026-11-05",
      sourceDescription: "Käyttäjän toimittama iBet-vedonlyöntikampanjakuvaus ja ehdot.",
      officialTermsStatus: "user-supplied-only",
      termsSource: null,
      officialCampaignTermsVerified: false,
      missingInfo: []
    }
  ]
};
