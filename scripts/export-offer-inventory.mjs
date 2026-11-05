import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const context = { window: {} };
vm.runInNewContext(readFileSync(path.join(root, "data/casinos.js"), "utf8"), context, {
  filename: "data/casinos.js"
});
const data = context.window.CASINO_DATA;
const casinos = new Map(data.casinos.map((casino) => [casino.id, casino]));
const headers = [
  "Tarjous-ID",
  "Operaattori",
  "Tarjouskuvaus (lähdeteksti)",
  "Tarjoustyyppi",
  "Talletusvaatimus",
  "Ilmaiskierrokset",
  "Kierrosarvo (€)",
  "Kohdepeli",
  "Bonusmäärä (€)",
  "Ilmaisvedon määrä (€)",
  "Bonusprosentti (%)",
  "Bonuskatto (€)",
  "Minimitalletus (€)",
  "Kierrätys (x)",
  "Kierrätyksen peruste",
  "Kierrätysperusteen näyttö",
  "Voittokatto (€)",
  "Ehtolinkki",
  "Ehtolinkin tyyppi",
  "Virallinen lähde ja rajaus",
  "Varmuustaso",
  "Puuttuvat tiedot",
  "Kampanjan nimi",
  "Kelpoisuustyyppi",
  "Tarkat talletusvaihtoehdot (JSON)",
  "Kierrosvoittojen nimellisarvo (€)",
  "Nostettavaksi muutettavissa enintään (€)",
  "Enimmäispanos (€)",
  "Kierrätykseen hyväksyttävä panos (€)",
  "Kelpoiset pelit / vedot (JSON)",
  "Poissuljetut pelit (JSON)",
  "Voimassa alkaa",
  "Voimassa päättyy",
  "Pelin URL",
  "Operaattorin ehtojen URL",
  "Yksityiskohtaiset ehdot (JSON)",
  "Lähdetyyppi",
  "Lähdepäivä",
  "Lähdekuvaus"
];

function getPath(object, reference) {
  const tokens = [...reference.matchAll(/([^.[\]]+)|\[(\d+)\]/g)].map((match) => match[1] ?? Number(match[2]));
  return tokens.reduce((value, token) => value?.[token], object);
}

function cell(value) {
  const text = value === null || value === undefined ? "" : String(value);
  return `"${text.replaceAll('"', '""').replaceAll("\r", " ").replaceAll("\n", " ")}"`;
}

function known(value) {
  return value === null || value === undefined ? "Tuntematon" : String(value);
}

const rows = data.offerRecords.map((offer) => {
  const casino = casinos.get(offer.casinoId);
  const sourceCopy = getPath(casino, offer.sourceCopyPath);
  const offerCopy = sourceCopy.display || sourceCopy.raw;
  const officialSource = offer.termsSource
    ? `${offer.termsSource.url} — ${offer.termsSource.title}; ${offer.termsSource.campaignSpecific ? "kampanjakohtainen" : "ei kampanjakohtainen"}${offer.termsSource.note ? `; ${offer.termsSource.note}` : ""}`
    : offer.officialTermsStatus === "user-supplied-only"
      ? "Kampanjakuvaus on käyttäjän toimittama; kampanjakohtaista ehtolinkkiä ei ole varmennettu."
      : "Virallista käyttökelpoista kampanjaehtolinkkiä ei löytynyt.";
  const certainty = offer.officialTermsStatus === "general-only"
    ? "Tarjousteksti on omistajan toimittama; viralliset yleisehdot tarkistettu, mutta kampanjaa ei varmenneta niillä."
    : offer.officialTermsStatus === "related-unresolved"
      ? "Tarjousteksti on omistajan toimittama; virallinen sivu vastaa osaa tiedoista, mutta koodiyhteys ja talletusraja ovat epäselvät."
    : offer.officialTermsStatus === "user-supplied-only"
      ? "Kampanjatiedot ovat käyttäjän toimittamia; niitä ei ole merkitty ulkoisesti varmennetuiksi."
      : "Tarjousteksti on omistajan toimittama; kampanjakohtaisia virallisia ehtoja ei vahvistettu.";
  const wageringStatement = offer.wageringStatement
    ? `${offer.wageringStatement} (${offer.wageringStatementSource})`
    : "Ei ilmoitettu / ei vahvistettu kampanjakohtaisesta lähteestä.";
  return [
    offer.id,
    casino.name,
    offerCopy,
    offer.offerType,
    known(offer.depositRequired),
    known(offer.freeSpins),
    known(offer.spinValue),
    known(offer.gameName),
    known(offer.bonusAmount),
    known(offer.freeBetAmount),
    known(offer.bonusPercentage),
    known(offer.maxBonusAmount),
    known(offer.minimumDeposit),
    known(offer.wageringMultiplier),
    known(offer.wageringBasis),
    wageringStatement,
    known(offer.maxWin),
    offer.officialTermsStatus === "general-only" ? offer.termsSource.url : "",
    offer.officialTermsStatus,
    officialSource,
    certainty,
    offer.missingInfo.join(", "),
    offer.campaignName ?? "",
    offer.eligibleCustomerType ?? "",
    offer.depositStages || offer.exactDepositOptions ? JSON.stringify(offer.depositStages || offer.exactDepositOptions) : "",
    known(offer.freeSpinsNominalValue),
    known(offer.maximumWithdrawableWinnings),
    known(offer.maximumBet),
    known(offer.maximumBetContribution),
    offer.eligibleSportsBetTypes || offer.eligibleGameTypes ? JSON.stringify(offer.eligibleSportsBetTypes || offer.eligibleGameTypes) : "",
    offer.excludedGames ? JSON.stringify(offer.excludedGames) : "",
    offer.validityStart ?? "",
    offer.validityEnd ?? "",
    offer.gameUrl ?? "",
    offer.termsUrl ?? "",
    offer.terms ? JSON.stringify(offer.terms) : "",
    offer.sourceType ?? "",
    offer.sourceCapturedAt ?? "",
    offer.sourceDescription ?? ""
  ];
});

const csv = [headers, ...rows].map((row) => row.map(cell).join(";")).join("\r\n") + "\r\n";
const output = path.join(root, "OFFER-DATA-INVENTORY.csv");
writeFileSync(output, csv, "utf8");
console.log(`Exported ${rows.length} offer rows to OFFER-DATA-INVENTORY.csv (UTF-8, semicolon-delimited).`);
