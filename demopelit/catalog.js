(() => {
  "use strict";

  const search = document.querySelector("[data-demo-search]");
  const provider = document.querySelector("[data-demo-provider]");
  const cards = [...document.querySelectorAll("[data-demo-game-card]")];
  const controls = document.querySelector("[data-demo-catalog-controls]");
  const resultCount = document.querySelector("[data-demo-results]");
  const emptyMessage = document.querySelector("[data-demo-empty]");
  if (!search || !provider || !cards.length || !resultCount || !emptyMessage) return;

  const normalize = (value) => value
    .toLocaleLowerCase("fi-FI")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, "'")
    .trim();

  const filterCards = () => {
    const query = normalize(search.value);
    const selectedProvider = provider.value;
    let visible = 0;

    for (const card of cards) {
      const text = normalize(`${card.dataset.demoSearch} ${card.textContent}`);
      const matchesQuery = !query || text.includes(query);
      const matchesProvider = selectedProvider === "all" || card.dataset.demoProvider === selectedProvider;
      const show = matchesQuery && matchesProvider;
      card.hidden = !show;
      if (show) visible += 1;
    }

    resultCount.textContent = `${visible} ${visible === 1 ? "peli näkyvissä" : "peliä näkyvissä"}`;
    emptyMessage.hidden = visible !== 0;
  };

  controls?.addEventListener("submit", (event) => event.preventDefault());
  search.addEventListener("input", filterCards);
  provider.addEventListener("change", filterCards);
})();
