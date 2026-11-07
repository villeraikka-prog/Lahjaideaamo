(() => {
  "use strict";

  function calculate(values) {
    const spins = values.spins === "" ? null : Number(values.spins);
    const spinValue = values.spinValue === "" ? null : Number(values.spinValue);
    const wageringBase = values.wageringBase === "" ? null : Number(values.wageringBase);
    const multiplier = values.multiplier === "" ? null : Number(values.multiplier);
    const maxWin = values.maxWin === "" ? null : Number(values.maxWin);
    const errors = [];

    for (const [label, value] of [["kierrosmäärä", spins], ["kierroksen arvo", spinValue], ["kierrätyksen laskentapohja", wageringBase], ["kierrätyskerroin", multiplier], ["voittokatto", maxWin]]) {
      if (value !== null && (!Number.isFinite(value) || value < 0)) errors.push(`${label} ei voi olla negatiivinen tai virheellinen.`);
    }
    if (spins !== null && (!Number.isInteger(spins) || spins < 1)) errors.push("Kierrosmäärän pitää olla vähintään yksi kokonaisluku.");
    if (spinValue !== null && spinValue <= 0) errors.push("Kierroksen arvon pitää olla suurempi kuin nolla.");
    if ((spins === null) !== (spinValue === null)) errors.push("Anna sekä kierrosmäärä että kierroksen arvo, jotta nimellisarvo voidaan laskea.");
    if ((wageringBase === null) !== (multiplier === null)) errors.push("Anna sekä kierrätyksen laskentapohja että kerroin tai jätä molemmat tyhjiksi.");

    return {
      errors,
      nominalValue: spins !== null && spinValue !== null ? Math.round(spins * spinValue * 100) / 100 : null,
      wageringRequirement: wageringBase !== null && multiplier !== null ? Math.round(wageringBase * multiplier * 100) / 100 : null,
      maxWin,
      name: String(values.name || "").trim()
    };
  }

  if (typeof window !== "undefined") window.FreeSpinsCalculator = { calculate };
  const form = typeof document !== "undefined" ? document.querySelector("[data-free-spins-calculator]") : null;
  if (!form) return;

  const error = document.querySelector("[data-calculator-error]");
  const results = document.querySelector("[data-calculator-results]");
  const resultGrid = document.querySelector("[data-calculator-result-grid]");
  const currency = new Intl.NumberFormat("fi-FI", { style: "currency", currency: "EUR", minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const numeric = (value) => value === "" ? null : Number(value);

  function offerFields(fieldset) {
    const value = (name) => fieldset.querySelector(`[name="${name}"]`).value.trim();
    return { name: value("name"), spins: value("spins"), spinValue: value("spinValue"), wageringBase: value("wageringBase"), multiplier: value("multiplier"), maxWin: value("maxWin") };
  }

  function resultCard(values, result, index) {
    const article = document.createElement("article");
    article.className = "calculator-result-card";
    const heading = document.createElement("h3");
    heading.textContent = result.name || `Tarjous ${index + 1}`;
    const list = document.createElement("dl");
    const rows = [
      ["Kierrokset", values.spins === "" ? "Ei syötetty" : `${values.spins} kpl`],
      ["Kierrosten nimellisarvo", result.nominalValue === null ? "Ei laskettu – tarvittavat luvut puuttuvat" : currency.format(result.nominalValue)],
      ["Kierrätysvaatimus", result.wageringRequirement === null ? "Ei laskettu – ehdot eivät ole kokonaan syötetty" : currency.format(result.wageringRequirement)],
      ["Ilmoitettu voittokatto", result.maxWin === null ? "Ei syötetty" : currency.format(result.maxWin)]
    ];
    for (const [label, text] of rows) {
      const row = document.createElement("div");
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = label;
      description.textContent = text;
      row.append(term, description);
      list.append(row);
    }
    article.append(heading, list);
    return article;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const fieldsets = Array.from(form.querySelectorAll("fieldset"));
    const offers = fieldsets.map((fieldset) => {
      const values = offerFields(fieldset);
      return { values, result: calculate(values) };
    }).filter(({ values }) => Object.values(values).some((value) => value !== ""));
    const errors = offers.flatMap(({ result }, index) => result.errors.map((message) => `Tarjous ${index + 1}: ${message}`));

    if (errors.length) {
      error.textContent = errors.join(" ");
      error.hidden = false;
      results.hidden = true;
      return;
    }
    if (!offers.length) {
      error.textContent = "Täytä vähintään yhden tarjouksen nimi tai jokin laskentakenttä.";
      error.hidden = false;
      results.hidden = true;
      return;
    }

    error.hidden = true;
    resultGrid.replaceChildren(...offers.map(({ values, result }, index) => resultCard(values, result, index)));
    results.hidden = false;
    results.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  form.addEventListener("reset", () => {
    error.hidden = true;
    results.hidden = true;
    resultGrid.replaceChildren();
  });
})();
