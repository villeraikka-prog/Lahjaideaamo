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
  const platformLink = form.querySelector('[data-platform-link]');
  const platformRows = platformLink ? document.querySelectorAll('tr[data-platform]') : [];

  const party = form.elements.party;
  const euros = new Intl.NumberFormat('fi-FI', {style:'currency', currency:'EUR'});
  const labels = new Map(cards.map(card => [card, card.querySelector('.guide-selection-price')?.textContent]));
  function groupPrice(card, people) {
    const {rate, cents} = card.dataset;
    if (people && rate === 'tickets') return +cents * people;
    if (people && rate === 'shoes') return +cents + 250 * people;
    return +cents;
  }

  function update() {
    const topic = form.querySelector('input:checked');
    if (platformLink) {
      let selected;
      for (const row of platformRows) {
        const match = row.dataset.platform === topic?.dataset.platform;
        row.classList.toggle('platform-selected', match);
        row.querySelector('.platform-match').hidden = !match;
        if (match) selected = row;
      }
      platformLink.hidden = !selected;
      platformLink.hash = selected?.id || 'alustat';
      platformLink.textContent = selected ? 'Katso ' + (selected.dataset.platform === 'PC' ? 'Steam' : selected.dataset.platform) + '-kortti' : '';
    }
    const people = Number(party?.value || 0);
    const active = Boolean(topic || limit.value || people);
    const cost = card => groupPrice(card, people);
    if (party) for (const card of cards) {
      const rate = card.dataset.rate;
      const label = card.querySelector('.guide-selection-price');
      const suffix = rate === 'shoes' ? ' kenkineen' : rate === 'tickets' && people > 1 ? ' / ' + people + ' lippua' : rate === 'tickets' ? ' / 1 lippu' : ' yhteensä';
      label.textContent = people ? euros.format(cost(card)/100) + suffix : labels.get(card);
    }
    const pool = topic ? topic.dataset.keys.split(' ').map(key => catalog.get(key)) : cards;
    const matches = active ? pool.filter(card =>
      (!people || (people >= +card.dataset.min && people <= +card.dataset.max)) &&
      (!limit.value || cost(card) <= Number(limit.value) * 100)) : initial;
    const visible = active && form.hasAttribute('data-show-matches')
      ? [...matches].sort((a, b) => cost(a) - cost(b))
      : matches.slice(0, 3);
    for (const card of cards) card.hidden = !visible.includes(card);
    // Keep reading and keyboard order identical to the editorial order.
    grid.prepend(...visible);
    grid.dataset.count = String(Math.min(3, visible.length));
    section.dataset.guidePlacement = active ? 'hobby-picker' : 'quick-picks';
    reset.disabled = !active;
    const count = visible.length === 1 ? 'Yksi ehdotus. ' : visible.length + ' ehdotusta. ';
    const budget = form.hasAttribute('data-budget');
    output.textContent = !active ? (party ? 'Valitse ryhmän koko, niin näet yhteishinnan. Voit rajata myös paikkakunnan.' : budget ? (form.hasAttribute('data-bands') ? 'Jokainen hintaväli näyttää eri lahjat. Hinnat ilman toimituskuluja.' : 'Valitse hintaraja. Hinnat eivät sisällä postikuluja.') : 'Valitse sopiva vaihtoehto tai rajaa hinnan mukaan.')
      : party && !visible.length ? 'Ei osumia näillä valinnoilla. Kokeile muita paikkakuntia tai muuta rajausta.'
      : party ? count + (people ? 'Hinta koko ryhmälle.' : 'Valitse osallistujamäärä, niin näet koko ryhmän hinnan.') + (topic ? ' ' + topic.dataset.hint : '') + (people && visible.some(card => card.dataset.rate === 'shoes') ? ' Kenkävuokra on mukana hinnassa.' : '')
      : !visible.length ? 'Tähän hintaan ei löytynyt sopivaa lahjaa. Kokeile toista hintarajaa.'
      : limit.value && !topic ? count + 'Enimmäishinta ' + limit.value + ' €. Hinta koskee itse lahjaa.'
      : count + topic.dataset.hint;
    window.LahjaEvents?.observe();
  }
  form.addEventListener('change', () => {
    update();
    if (party) window.LahjaEvents?.track('experience_filter');
  });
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
    if (!cards.includes(card) || !card.hidden) return;
    if (initial.includes(card)) form.reset();
    else {
      const option = [...form.querySelectorAll('input[data-keys]')].find(input =>
        input.dataset.keys.split(' ').includes(card.dataset.guideSelection));
      if (!option) return;
      option.checked = true;
      if (party) party.value = '';
      limit.value = '';
      update();
    }
    requestAnimationFrame(() => card.scrollIntoView({block:'start'}));
  }
  window.addEventListener('hashchange', followTarget);
  window.addEventListener('pageshow', () => { update(); followTarget(); });
  update();
  form.hidden = false;
})();
