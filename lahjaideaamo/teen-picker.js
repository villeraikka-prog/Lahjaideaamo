(() => {
  'use strict';
  // This is also exercised by the catalogue tests, using the rendered attributes.
  function shortlist(items, age, topic, limit) {
    const score = item => Math.abs(Number(item.best) - (age || 15));
    const valid = items.filter(item => Number(item.min) <= (age || 13) &&
      (!limit || Number(item.cents) <= 100 * limit) &&
      (topic === 'yllata' || item.topics.split(' ').includes(topic)));
    valid.sort((a,b) => score(a) - score(b) || (limit ? Number(b.cents) - Number(a.cents) : 0));
    if (topic !== 'yllata') return valid;
    // A broad first selection should cover different interests.
    const seen = new Set(), first = [], rest = [];
    for (const item of valid) {
      const group = item.topics.split(' ')[0];
      (seen.has(group) ? rest : first).push(item);
      seen.add(group);
    }
    return first.concat(rest);
  }
  if (typeof document === 'undefined') { module.exports = shortlist; return; }
  const form = document.querySelector('.teen-picker');
  if (!form) return;
  const section = form.closest('.guide-selection');
  const grid = section.querySelector('.guide-selection-grid');
  const all = [...grid.children].map(card => ({...card.dataset, card}));
  const initial = all.filter(item => item.default !== undefined);
  const out = form.querySelector('output');
  const next = form.querySelector('[data-next]');
  const reset = form.querySelector('[type=reset]');
  const {age, topic, limit} = form.elements;
  const jump = form.querySelector('[data-age-article]');
  const reading = document.querySelector('.age-reading');
  if (reading && jump) {
    reading.hidden = true;
    reading.parentElement.removeAttribute('aria-labelledby');
    reading.parentElement.setAttribute('aria-label', 'Oikopolut teinioppaassa');
  }
  let offset = 0;
  function show(reason) {
    // Keep the filter and the amount on a card in sync after a timed promotion.
    for (const item of all) {
      if (item.expiry && Number(item.expiry) <= Date.now() && item.cents !== item.regular) {
        item.card.dataset.cents = item.cents = item.regular;
        item.card.querySelector('.guide-selection-price').textContent =
          (Number(item.cents) / 100).toLocaleString('fi-FI', {style: 'currency', currency: 'EUR'});
      }
    }
    const years = Number(age.value), cap = Number(limit.value);
    const active = Boolean(years || cap || topic.value !== 'yllata' || reason === 'more');
    const choices = active ? shortlist(all, years, topic.value, cap) : initial;
    if (reason !== 'link') offset = reason === 'more' && offset + 3 < choices.length ? offset + 3 : 0;
    const visible = choices.slice(offset,offset + 3);
    const placement = active ? 'teen-' + (years || 'any') : 'quick-picks';
    section.dataset.guidePlacement = placement;
    for (const {card} of all) card.hidden = true;
    for (const {card} of visible) card.hidden = false;
    grid.prepend(...visible.map(item => item.card));
    grid.dataset.count = String(visible.length);
    next.hidden = choices.length <= 3;
    next.textContent = offset + 3 >= choices.length ? 'Ensimmäiset ideat' : 'Vaihda ideoita';
    reset.hidden = !active;
    if (jump) {
      jump.hidden = !years;
      jump.href = years === 15 ? '#15-vuotiaalle' : '#' + years;
      jump.textContent = 'Lue vinkit ' + years + '-vuotiaalle';
    }
    out.parentElement.hidden = !active;
    out.textContent = !active ? ''
      : !visible.length ? 'Ei osumia. Kokeile toista kiinnostusta tai nosta hintarajaa.'
      : choices.length <= 3 ? choices.length + (choices.length === 1 ? ' lahja' : ' lahjaa')
      : 'Lahjat ' + (offset + 1) + (visible.length > 1 ? '–' + (offset + visible.length) : '') + ' / ' + choices.length;
    if (active && reason !== 'load' && reason !== 'link') {
      window.LahjaEvents?.track('teen_results', {surface:'guide', placement, interest:topic.value,
        ...(cap ? {budget:cap} : {}), matched_count:choices.length, shown_count:visible.length, reason});
    }
    window.LahjaEvents?.observe();
  }
  function selectAge(value, reason) {
    if (!/^1[3-7]$/.test(value)) return;
    age.value = value;
    show(reason);
  }
  function storeAge() {
    const url = new URL(location.href);
    if (/^#(1[3-7]|15-vuotiaalle|15-17)$/.test(url.hash)) url.hash = 'lahjaehdotukset';
    if (age.value) url.searchParams.set('ika', age.value);
    else url.searchParams.delete('ika');
    history.replaceState(history.state, '', url);
  }
  form.addEventListener('change', event => {
    if (event.target.name === 'age') {
      storeAge();
      window.LahjaEvents?.track('teen_age', {surface:'guide', placement:'teen-' + age.value});
    }
    show('filter');
  });
  form.addEventListener('submit', event => event.preventDefault());
  next.addEventListener('click', () => show('more'));
  form.addEventListener('reset', () => requestAnimationFrame(() => {
    storeAge();
    show('reset');
    form.querySelector('input').focus({preventScroll:true});
  }));
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-pick-age]');
    if (link) { selectAge(link.dataset.pickAge, 'filter'); storeAge(); }
  });
  function readAge() {
    const hashAge = location.hash.match(/^#(1[3-7])(?:-vuotiaalle|-17)?$/)?.[1];
    const value = hashAge || new URLSearchParams(location.search).get('ika');
    if (/^1[3-7]$/.test(value)) age.value = value;
    else for (const radio of form.querySelectorAll('[name=age]')) radio.checked = false;
    show('load');
    // A saved link can point at an idea outside the current three results.
    const target = all.find(item => item.card.id && '#' + item.card.id === location.hash);
    if (target && target.card.hidden) {
      age.value = target.best;
      topic.value = target.topics.split(' ')[0];
      limit.value = '';
      const ranked = shortlist(all, Number(age.value), topic.value, 0);
      const index = ranked.indexOf(target);
      if (index >= 0) {
        offset = 3 * Math.floor(index / 3);
        show('link');
        target.card.scrollIntoView({block:'start'});
      }
    }
  }
  window.addEventListener('hashchange', readAge);
  readAge();
  form.hidden = false;
  window.addEventListener('pageshow', event => { if (event.persisted) show('load'); });
})();
