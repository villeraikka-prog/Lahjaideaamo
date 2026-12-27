(() => {
  'use strict';
  // This is also exercised by the catalogue tests, using the rendered attributes.
  function shortlist(items, age, topic, limit) {
    const score = item => Math.abs(Number(item.best) - (age || 15));
    const valid = items.filter(item => Number(item.min) <= (age || 13) &&
      (!limit || Number(item.cents) <= 100 * limit) &&
      (topic === 'yllata' || item.topics.split(' ').includes(topic)));
    valid.sort((a,b) => score(a) - score(b));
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
    offset = reason === 'more' && offset + 3 < choices.length ? offset + 3 : 0;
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
    out.textContent = !active ? 'Valitse ikä, kiinnostus tai hintaraja.'
      : !visible.length ? 'Kokeile suurempaa hintarajaa tai toista kiinnostusta.'
      : choices.length === 3 ? 'Kolme sopivaa lahjaa'
      : 'Näytetään ' + (offset + 1) + (visible.length > 1 ? '–' + (offset + visible.length) : '') +
        ' / ' + choices.length + (choices.length === 1 ? ' lahja' : ' lahjaa');
    if (active && reason !== 'load') {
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
  form.addEventListener('change', () => show('filter'));
  form.addEventListener('submit', event => event.preventDefault());
  next.addEventListener('click', () => show('more'));
  form.addEventListener('reset', () => requestAnimationFrame(() => {
    show('reset');
    form.querySelector('input').focus({preventScroll:true});
  }));
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-pick-age]');
    if (link) selectAge(link.dataset.pickAge, 'filter');
  });
  const fromGuide = new URLSearchParams(location.search).get('ika');
  if (/^1[3-7]$/.test(fromGuide)) age.value = fromGuide;
  show('load');
  form.hidden = false;
  window.addEventListener('pageshow', event => { if (event.persisted) show('load'); });
})();
