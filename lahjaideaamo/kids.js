// Enhance the editorial picks in place. Keep the original links and save buttons.
(() => {
  const box = document.querySelector('.kids-picker');
  if (!box) return;
  const section = box.closest('.guide-selection');
  const grid = section.querySelector('.guide-selection-grid');
  const items = Array.from(grid.querySelectorAll('[data-kid]'));
  const [age, price, interest] = box.querySelectorAll('select');
  const output = box.querySelector('output');
  const tip = section.querySelector('.kids-tip');
  const more = section.querySelector('.kids-more');
  const defaults = items.filter(x => !x.hidden);
  let expanded = false;

  function render() {
    const years = Number(age.value);
    const cap = Number(price.value);
    const topic = interest.value;
    const matches = items.filter(({dataset: d}) =>
      (!years || (+d.minAge <= years && years <= +d.maxAge)) &&
      (!cap || +d.cents <= cap) && (!topic || d.kid.split(' ').includes(topic)));
    if (cap) matches.sort((a,b) => +b.dataset.cents - +a.dataset.cents);
    const initial = age.value === box.dataset.age && !cap && !topic;
    const leads = initial ? defaults.slice() : [];
    // Prefer a new kind of gift, then a different shop. Never relax age or price.
    for (const mixStores of [true, false]) {
      for (const item of matches) {
        if (leads.length === 3) break;
        if (leads.some(x => x.dataset.family === item.dataset.family ||
            (mixStores && x.dataset.store === item.dataset.store))) continue;
        leads.push(item);
      }
    }
    const ordered = [...leads,...matches.filter(x => !leads.includes(x))];
    for (const item of items) item.hidden = true;
    const shown = expanded ? ordered : leads;
    for (const item of shown) {
      grid.append(item);
      item.hidden = false;
    }
    grid.hidden = !shown.length;
    grid.dataset.count = String(Math.min(3, shown.length));
    output.textContent = matches.length ? box.dataset.count.replace('{n}', shown.length).replace('{all}', matches.length) : box.dataset.empty;
    more.hidden = ordered.length === leads.length;
    more.setAttribute('aria-expanded', String(expanded));
    more.textContent = expanded ? more.dataset.less : more.dataset.more;
    tip.querySelector('span').textContent = tip.dataset[topic || 'any'];
    tip.hidden = false;
  }
  box.addEventListener('change', () => window.LahjaEvents?.track('kids_filter'), {once:true});
  box.addEventListener('change', () => { expanded = false; render(); });
  box.addEventListener('submit', event => event.preventDefault());
  box.querySelector('button').addEventListener('click', () => {
    box.reset();
    expanded = false;
    render();
    (age.disabled ? price : age).focus({preventScroll:true});
  });
  more.addEventListener('click', () => {
    const previous = grid.querySelectorAll('[data-kid]:not([hidden])').length;
    expanded = !expanded;
    render();
    const card = grid.querySelectorAll('[data-kid]:not([hidden])')[expanded ? previous : 0];
    if (card) {
      card.tabIndex = -1;
      card.focus({preventScroll:true});
      card.scrollIntoView({block:'start'});
    }
  });
  box.hidden = false;
  render();
})();
