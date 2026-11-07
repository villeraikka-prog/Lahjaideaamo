(() => {
  "use strict";

  const root = document.querySelector("[data-offer-comparison-controls]");
  const cards = Array.from(document.querySelectorAll("[data-offer-comparison-card]"));
  if (!root || cards.length === 0) return;

  const search = root.querySelector("[data-offer-search]");
  const kind = root.querySelector("[data-offer-kind-filter]");
  const sort = root.querySelector("[data-offer-sort]");
  const resultCount = root.querySelector("[data-offer-result-count]");
  const noResults = document.querySelector("[data-offer-no-results]");
  const compareButton = root.querySelector("[data-compare-selected]");
  const compareStatus = document.querySelector("[data-offer-compare-results]");
  const addOnDisclosure = document.querySelector("[data-offer-addons]");
  const normalize = (value) => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("fi-FI").trim();

  function groupIsVisible(card, selectedKind) {
    return selectedKind === "all" || card.dataset.offerGroup === selectedKind;
  }

  function applyFilters() {
    const query = normalize(search.value);
    const selectedKind = kind.value;
    let visibleCount = 0;

    for (const card of cards) {
      const visible = groupIsVisible(card, selectedKind) && normalize(card.dataset.offerSearch).includes(query);
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    }

    addOnDisclosure.open = selectedKind === "all" || selectedKind === "deposit-linked-free-spins";
    if (resultCount) {
      const groupLabel = selectedKind === "no-deposit-free-spins" ? "talletuksetonta pääetua"
        : selectedKind === "deposit-linked-free-spins" ? "talletukseen sidottua lisäetua" : "tarjousta";
      resultCount.textContent = query ? `${visibleCount} hakua vastaavaa ${groupLabel}.` : `Näytetään ${visibleCount} ${groupLabel}.`;
    }
    if (noResults) noResults.hidden = visibleCount > 0;
  }

  function sortCards() {
    for (const grid of document.querySelectorAll("[data-offer-grid]")) {
      const ordered = Array.from(grid.querySelectorAll("[data-offer-comparison-card]")).sort((a, b) => {
        if (sort.value === "spins-desc") {
          const spinDifference = Number(b.dataset.offerSpins) - Number(a.dataset.offerSpins);
          if (spinDifference) return spinDifference;
        }
        return a.dataset.offerName.localeCompare(b.dataset.offerName, "fi", { sensitivity: "base" });
      });
      ordered.forEach((card) => grid.append(card));
    }
  }

  function updateCompareButton() {
    const selected = document.querySelectorAll("[data-compare-offer]:checked").length;
    compareButton.disabled = selected < 2;
    compareButton.textContent = `Vertaa valittuja (${selected}/3)`;
  }

  function appendFact(list, label, value) {
    const row = document.createElement("div");
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label;
    description.textContent = value || "Ei ilmoitettu";
    row.append(term, description);
    list.append(row);
  }

  function renderComparison() {
    const selected = Array.from(document.querySelectorAll("[data-compare-offer]:checked"));
    compareStatus.replaceChildren();
    const heading = document.createElement("h3");
    heading.textContent = "Valitut tarjoukset rinnakkain";
    const grid = document.createElement("div");
    grid.className = "offer-compare-grid";

    for (const checkbox of selected) {
      const card = checkbox.closest("[data-offer-comparison-card]");
      const offer = document.createElement("article");
      offer.className = "offer-compare-result-card";
      const title = document.createElement("h4");
      title.textContent = card.dataset.offerName;
      const type = document.createElement("p");
      type.className = "offer-compare-result-kind";
      type.textContent = card.dataset.offerLabel;
      const benefit = document.createElement("strong");
      benefit.className = "offer-compare-result-benefit";
      benefit.textContent = card.dataset.offerHeadline;
      const facts = document.createElement("dl");
      appendFact(facts, "Kierrosmäärä", `${card.dataset.offerSpins} kierrosta`);
      appendFact(facts, "Kierroksen arvo", card.dataset.offerSpinValue || "Ei ilmoitettu");
      appendFact(facts, "Kohdepeli", card.dataset.offerGame || "Ei ilmoitettu");
      appendFact(facts, "Talletusvaatimus", card.dataset.offerDeposit);
      appendFact(facts, "Minimitalletus", card.dataset.offerMinimumDeposit || "Ei ilmoitettu");
      appendFact(facts, "Kierrätysvaatimus", card.dataset.offerWagering);
      appendFact(facts, "Voittokatto", card.dataset.offerWinCap || "Ei ilmoitettu");
      appendFact(facts, "Voimassaoloaika", card.dataset.offerExpiration || "Ei ilmoitettu");
      offer.append(title, type, benefit, facts);
      grid.append(offer);
    }

    compareStatus.append(heading, grid);
    compareStatus.hidden = false;
  }

  root.addEventListener("input", (event) => {
    if (event.target === search) applyFilters();
  });
  root.addEventListener("change", (event) => {
    if (event.target === kind) applyFilters();
    if (event.target === sort) {
      sortCards();
      applyFilters();
    }
    if (event.target.matches("[data-compare-offer]")) {
      const selected = Array.from(document.querySelectorAll("[data-compare-offer]:checked"));
      if (selected.length > 3) {
        event.target.checked = false;
        resultCount.textContent = "Voit valita rinnakkaisvertailuun enintään kolme tarjousta.";
      }
      updateCompareButton();
    }
  });
  compareButton.addEventListener("click", renderComparison);
  sortCards();
  applyFilters();
  updateCompareButton();
})();
