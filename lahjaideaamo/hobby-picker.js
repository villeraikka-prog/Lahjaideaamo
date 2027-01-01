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

  const alternatives = document.createElement('div');
  alternatives.className = 'filter-options';
  form.append(alternatives);
  function suggest(label, select) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => {
      select();
      form.dispatchEvent(new Event('change', {bubbles:true}));
      output.tabIndex = -1;
      output.focus({preventScroll:true});
      output.scrollIntoView({block:'nearest'});
    });
    alternatives.append(button);
  }
  const more = document.createElement('button');
  more.type = 'button';
  more.className = 'button hobby-more';
  more.hidden = true;
  grid.id ||= 'oppaan-lahjat';
  more.setAttribute('aria-controls', grid.id);
  grid.after(more);
  let expanded = false;

  function update({targetCard, keepExpanded = false} = {}) {
    if (!keepExpanded) expanded = false;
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
    const suitable = card => !people || (people >= +card.dataset.min && people <= +card.dataset.max);
    const inBudget = card => !limit.value || cost(card) <= Number(limit.value) * 100;
    const matches = active ? pool.filter(card => suitable(card) && inBudget(card)) : initial;
    // The local experience table deliberately lists every match, cheapest first.
    if (limit.value && !party) matches.sort((a,b) => cost(b) - cost(a));
    const showAll = active && form.hasAttribute('data-show-matches');
    // Keep the three hand-picked ideas first when no filters are selected.
    const results = !active && !party
      ? [...initial, ...cards.filter(card => !initial.includes(card))]
      : matches;
    const canExpand = !showAll && results.length > 3;
    if (targetCard) expanded = results.indexOf(targetCard) >= 3;
    const visible = showAll ? [...matches].sort((a,b) => cost(a) - cost(b))
      : expanded ? results : results.slice(0,3);
    more.hidden = !canExpand;
    more.setAttribute('aria-expanded', String(canExpand && expanded));
    more.textContent = !canExpand ? '' : expanded ? 'Näytä vain kolme ensimmäistä' : 'Näytä loput (' + (results.length - 3) + ')';
    for (const card of cards) card.hidden = !visible.includes(card);
    // Keep reading and keyboard order identical to the editorial order.
    grid.prepend(...visible);
    grid.dataset.count = String(Math.min(3, visible.length));
    section.dataset.guidePlacement = active ? 'hobby-picker' : 'quick-picks';
    reset.disabled = !active;
    const count = visible.length === 1 ? 'Yksi ehdotus. ' : visible.length + ' ehdotusta. ';
    const budget = form.hasAttribute('data-budget');
    output.parentElement.hidden = !active && !budget && !party;
    alternatives.replaceChildren();
    let noMatch = '';
    if (!matches.length) {
      // Preserve the actual number of participants. A local gift for two is not a gift for six.
      const here = pool.filter(suitable);
      const cheapest = Math.min(...here.map(cost));
      const other = cards.filter(card => suitable(card) && inBudget(card));
      if (!here.length) {
        noMatch = 'Tältä paikkakunnalta ei löytynyt elämystä ' + people + ' hengelle.';
      } else {
        const amount = euros.format(cheapest / 100);
        noMatch = party && people ? 'Edullisin vaihtoehto ' + people + ' hengelle maksaa ' + amount + '.' :
          'Edullisin näistä lahjoista maksaa ' + amount + '.';
      }
      if (topic && other.length && pool.length < cards.length) {
        suggest(party ? (limit.value ? 'Kaikki paikkakunnat tällä budjetilla' : 'Kaikki paikkakunnat') : 'Kaikki aiheet tällä budjetilla', () => { topic.checked = false; });
      }
      if (limit.value && here.length && !budget) {
        const next = [...limit.options].find(option => option.value && Number(option.value) * 100 >= cheapest);
        suggest(next ? 'Nosta raja ' + next.value + ' euroon' : 'Poista hintaraja', () => { limit.value = next?.value || ''; });
      } else if (party && topic && !other.length && !here.length) {
        const lowest = Math.min(...cards.filter(suitable).map(cost));
        if (Number.isFinite(lowest)) {
          noMatch += ' Muilla paikkakunnilla hinnat alkavat ' + euros.format(lowest / 100).replace(/\s*€$/, '') + ' eurosta.';
          suggest('Kaikki paikkakunnat ilman hintarajaa', () => { topic.checked = false; limit.value = ''; });
        }
      }
    }
    output.textContent = !active ? (party ? 'Valitse ryhmän koko, niin näet yhteishinnan. Voit rajata myös paikkakunnan.' : budget ? (form.hasAttribute('data-bands') ? 'Eri lahjat jokaisessa hintaluokassa. Hinnat ilman toimituskuluja.' : 'Valitse hintaraja. Hinnat eivät sisällä postikuluja.') : '')
      : !visible.length ? noMatch
      : party ? count + (people ? 'Hinta koko ryhmälle.' : 'Valitse osallistujamäärä, niin näet koko ryhmän hinnan.') + (topic ? ' ' + topic.dataset.hint : '') + (people && visible.some(card => card.dataset.rate === 'shoes') ? ' Kenkävuokra on mukana hinnassa.' : '')
      : limit.value && !topic ? count + 'Enimmäishinta ' + limit.value + ' €. Hinta koskee itse lahjaa.'
      : count + topic.dataset.hint;
    window.LahjaEvents?.observe();
  }
  more.addEventListener('click', () => {
    expanded = !expanded;
    update({keepExpanded:true});
    const focus = expanded ? grid.children[3] : grid;
    if (focus) {
      focus.tabIndex = -1;
      focus.focus({preventScroll:true});
      focus.scrollIntoView({block:'start'});
    }
  });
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
  // Jump directly to an idea, including a match below the first three.
  function followTarget() {
    const card = document.getElementById(location.hash.slice(1));
    if (!cards.includes(card) || !card.hidden) return;
    const options = [...form.querySelectorAll('input[data-keys]')];
    const option = !initial.includes(card) && options.find(input =>
      input.dataset.keys.split(' ').includes(card.dataset.guideSelection));
    options.forEach(input => { input.checked = input === option; });
    if (party) party.value = '';
    limit.value = '';
    update({targetCard:card});
    requestAnimationFrame(() => card.scrollIntoView({block:'start'}));
  }
  window.addEventListener('hashchange', followTarget);
  section.closest('main')?.addEventListener('click', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !location.hash) return;
    if (event.target.closest('a')?.getAttribute('href') === location.hash) followTarget();
  });
  window.addEventListener('pageshow', () => { update(); followTarget(); });
  update();
  form.hidden = false;
})();
