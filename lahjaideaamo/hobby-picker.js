(() => {
  const form = document.querySelector('.hobby-picker');
  if (!form) return;
  const section = form.closest('.guide-selection');
  const grid = section.querySelector('.guide-selection-grid');
  const cards = [...grid.children];
  const catalog = new Map(cards.map(card => [card.dataset.guideSelection, card]));
  const initial = cards.filter(card => card.hasAttribute('data-default'));
  const output = form.querySelector('output');
  const reset = form.querySelector('button');
  const limit = form.elements.limit;

  function update() {
    const topic = form.querySelector('input:checked');
    const active = Boolean(topic || limit.value);
    const pool = topic ? topic.dataset.keys.split(' ').map(key => catalog.get(key)) : cards;
    const matches = active ? pool.filter(card => !limit.value || +card.dataset.cents <= Number(limit.value) * 100) : initial;
    const visible = active && form.hasAttribute('data-show-matches')
      ? [...matches].sort((a, b) => a.dataset.cents - b.dataset.cents)
      : matches.slice(0, 3);
    for (const card of cards) card.hidden = !visible.includes(card);
    // Keep reading and keyboard order identical to the editorial order.
    grid.prepend(...visible);
    grid.dataset.count = String(Math.min(3, visible.length));
    section.dataset.guidePlacement = active ? 'hobby-picker' : 'quick-picks';
    reset.disabled = !active;
    const count = visible.length === 1 ? 'Yksi ehdotus. ' : visible.length + ' ehdotusta. ';
    const budget = form.hasAttribute('data-budget');
    output.textContent = !active ? (budget ? 'Valitse hintaraja. Hinnat eivät sisällä postikuluja.' : 'Valitse sopiva vaihtoehto tai rajaa hinnan mukaan.')
      : !visible.length ? 'Tähän hintaan ei löytynyt sopivaa lahjaa. Kokeile toista hintarajaa.'
      : limit.value && !topic ? count + 'Enimmäishinta ' + limit.value + ' €. Hinta koskee itse lahjaa.'
      : count + topic.dataset.hint;
    window.LahjaEvents?.observe();
  }
  form.addEventListener('change', update);
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('reset', () => {
    requestAnimationFrame(() => {
      update();
      form.querySelector('input').focus({preventScroll:true});
    });
  });
  // A link in the article may point to a default pick after filtering.
  function followTarget() {
    const card = document.getElementById(location.hash.slice(1));
    if (!initial.includes(card) || !card.hidden) return;
    form.reset();
    requestAnimationFrame(() => card.scrollIntoView({block:'start'}));
  }
  window.addEventListener('hashchange', followTarget);
  window.addEventListener('pageshow', () => { update(); followTarget(); });
  update();
  form.hidden = false;
})();
