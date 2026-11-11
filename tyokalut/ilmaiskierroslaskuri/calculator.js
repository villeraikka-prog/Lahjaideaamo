(() => {
  "use strict";

  const modes = {
    bonus: { label: "Pelkkä bonus", fields: ["bonusAmount"] },
    "deposit-bonus": { label: "Talletus + bonus", fields: ["depositAmount", "bonusAmount"] },
    "spin-winnings": { label: "Ilmaiskierrosten voitot", fields: ["spinWinnings"] }
  };
  const labels = { spins: "kierrosmäärä", spinValue: "kierroksen arvo", bonusAmount: "bonusrahan määrä", depositAmount: "talletus", spinWinnings: "ilmaiskierrosten voitot", multiplier: "kierrätyskerroin", maxWin: "voittokatto" };

  function calculate(values) {
    const number = (key) => String(values[key] ?? "").trim() === "" ? null : Number(values[key]);
    const spins = number("spins"), spinValue = number("spinValue"), multiplier = number("multiplier"), maxWin = number("maxWin");
    const wageringMode = String(values.wageringMode || "");
    const mode = Object.hasOwn(modes, wageringMode) ? modes[wageringMode] : null;
    const errors = [];
    const fields = ["spins", "spinValue", "multiplier", "maxWin", ...(mode?.fields || [])];
    for (const key of fields) {
      const value = number(key);
      if (value !== null && (!Number.isFinite(value) || value < 0)) errors.push(`${labels[key]} ei voi olla negatiivinen tai virheellinen.`);
    }
    if (spins !== null && (!Number.isInteger(spins) || spins < 1)) errors.push("Kierrosmäärän pitää olla vähintään yksi kokonaisluku.");
    if (spinValue !== null && spinValue <= 0) errors.push("Kierroksen arvon pitää olla suurempi kuin nolla.");
    if ((spins === null) !== (spinValue === null)) errors.push("Anna sekä kierrosmäärä että kierroksen arvo, jotta nimellisarvo voidaan laskea.");
    const hasWageringInput = wageringMode !== "" || ["bonusAmount", "depositAmount", "spinWinnings", "multiplier"].some((key) => number(key) !== null);
    if (hasWageringInput && !mode) errors.push("Valitse kierrätyksen laskentapohja kampanjan ehtojen mukaan.");
    if (mode) {
      for (const key of mode.fields) if (number(key) === null) errors.push(`Anna ${labels[key]} tai jätä kierrätyslaskenta tyhjäksi.`);
      if (multiplier === null) errors.push("Anna kierrätyskerroin tai jätä kierrätyslaskenta tyhjäksi.");
    }
    let wageringBase = null;
    if (mode && mode.fields.every((key) => number(key) !== null)) {
      wageringBase = mode.fields.reduce((sum, key) => sum + number(key), 0);
      if (!Number.isFinite(wageringBase)) errors.push("Kierrätyksen laskentapohja on liian suuri.");
    }
    const money = (value) => {
      if (!Number.isFinite(value * 100) || Math.abs(value * 100) > Number.MAX_SAFE_INTEGER) {
        errors.push("Laskettava summa on liian suuri tarkkaan eurolaskentaan.");
        return null;
      }
      return Math.round((value + Number.EPSILON) * 100) / 100;
    };
    const nominalValue = !errors.length && spins !== null && spinValue !== null ? money(spins * spinValue) : null;
    const wageringRequirement = !errors.length && wageringBase !== null && multiplier !== null ? money(wageringBase * multiplier) : null;
    return { errors, nominalValue, wageringRequirement, wageringBase, wageringMode, maxWin, name: String(values.name || "").trim() };
  }

  if (typeof window !== "undefined") window.FreeSpinsCalculator = { calculate };
  const form = typeof document !== "undefined" ? document.querySelector("[data-free-spins-calculator]") : null;
  if (!form) return;

  const error = document.querySelector("[data-calculator-error]");
  const results = document.querySelector("[data-calculator-results]");
  const resultGrid = document.querySelector("[data-calculator-result-grid]");
  const currency = new Intl.NumberFormat("fi-FI", { style: "currency", currency: "EUR", minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const fieldsets = Array.from(form.querySelectorAll("fieldset"));

  function updateFields(fieldset, mode = fieldset.querySelector('[name="wageringMode"]').value) {
    fieldset.querySelectorAll("[data-wagering-fields]").forEach((group) => {
      group.hidden = !group.dataset.wageringFields.split(" ").includes(mode);
      group.querySelectorAll("input").forEach((input) => { input.disabled = group.hidden; });
    });
  }
  fieldsets.forEach((fieldset) => updateFields(fieldset));

  function clearResults() {
    error.hidden = true;
    results.hidden = true;
    resultGrid.replaceChildren();
  }

  function offerFields(fieldset) {
    return Object.fromEntries(["name", "wageringMode", "bonusAmount", "depositAmount", "spinWinnings", "spins", "spinValue", "multiplier", "maxWin"].map((name) => {
      const input = fieldset.querySelector(`[name="${name}"]`);
      return [name, input.disabled ? "" : input.value.trim()];
    }));
  }

  function resultCard(values, result, index) {
    const article = document.createElement("article");
    article.className = "calculator-result-card";
    const heading = document.createElement("h3");
    heading.textContent = result.name || `Tarjous ${index + 1}`;
    const list = document.createElement("dl");
    const base = result.wageringMode === "deposit-bonus"
      ? `(${currency.format(Number(values.depositAmount))} + ${currency.format(Number(values.bonusAmount))})`
      : currency.format(result.wageringBase);
    const rows = [
      ["Kierrätyksen laskentapohja", modes[result.wageringMode]?.label || "Ei valittu"],
      ["Pohjasumma", result.wageringBase === null ? "Ei syötetty" : currency.format(result.wageringBase)],
      ["Kierrätysvaatimus", result.wageringRequirement === null ? "Ei laskettu – tarvittavat ehdot puuttuvat" : currency.format(result.wageringRequirement)],
      ["Laskutoimitus", result.wageringRequirement === null ? "Ei laskettu" : `${base} × ${Number(values.multiplier)} = ${currency.format(result.wageringRequirement)}`],
      ["Kierrosten nimellisarvo", result.nominalValue === null ? "Ei laskettu – tarvittavat luvut puuttuvat" : currency.format(result.nominalValue)],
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
    const offers = fieldsets.map((fieldset, index) => {
      const values = offerFields(fieldset);
      return { values, result: calculate(values), index };
    }).filter(({ values }) => Object.values(values).some((value) => value !== ""));
    const errors = offers.flatMap(({ result, index }) => result.errors.map((message) => `Tarjous ${index + 1}: ${message}`));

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
    resultGrid.replaceChildren(...offers.map(({ values, result, index }) => resultCard(values, result, index)));
    results.hidden = false;
    results.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  form.addEventListener("input", clearResults);
  form.addEventListener("change", (event) => {
    if (event.target.name === "wageringMode") updateFields(event.target.closest("fieldset"));
    clearResults();
  });
  form.addEventListener("reset", () => {
    clearResults();
    fieldsets.forEach((fieldset) => updateFields(fieldset, ""));
  });
  document.querySelectorAll("[data-calculator-example]").forEach((button) => button.addEventListener("click", () => {
    const deposit = button.dataset.calculatorExample === "deposit-bonus";
    const fieldset = fieldsets[deposit ? 1 : 0];
    const values = { name: deposit ? "Esimerkki: talletus + bonus" : "Esimerkki: pelkkä bonus", wageringMode: deposit ? "deposit-bonus" : "bonus", bonusAmount: "100", depositAmount: deposit ? "100" : "", spinWinnings: "", spins: "", spinValue: "", multiplier: "35", maxWin: "" };
    for (const [name, value] of Object.entries(values)) fieldset.querySelector(`[name="${name}"]`).value = value;
    updateFields(fieldset);
    form.requestSubmit();
  }));
})();
