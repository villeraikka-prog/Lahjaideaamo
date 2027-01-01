(() => {
  const form = document.querySelector('.gift-filters');
  if (!form) return;
  const section = form.closest('.guide-selection');
  const cards = [...section.querySelectorAll('[data-saaja]')];
  const empty = section.querySelector('.compare-empty');
  const fields = [...form.querySelectorAll('select')];
  if (!cards.length || !empty) return;
  const share = form.querySelector('.compare-share');
  const status = share.querySelector('span');
  const manual = share.querySelector('input');
  const quick = section.querySelector('.delivery-options');
  const buttons = section.querySelectorAll('[data-deliver]');
  const extra = form.querySelector('.compare-more');
  const moreFields = fields.filter(field => extra?.contains(field));
  const reset = form.querySelector('button[type=reset]');
  const hint = form.querySelector('.compare-hint');
  for (const button of buttons) button.addEventListener('click', () => {
    const field = form.elements.toimitus;
    field.value = field.value === button.dataset.deliver ? '' : button.dataset.deliver;
    change();
  });
  if (quick) quick.hidden = false;
  function restore() {
    const params = new URLSearchParams(location.search);
    for (const field of fields) {
      const value = params.get(field.name);
      field.value = [...field.options].some(o => o.value === value) ? value : '';
    }
    if (extra) extra.open = moreFields.some(field => field.value);
    update();
  }
  function address(shared = false) {
    const url = new URL(shared ? location.pathname : location.href, location.origin);
    for (const field of fields) {
      if (field.value) url.searchParams.set(field.name, field.value);
      else url.searchParams.delete(field.name);
    }
    url.hash = 'vertaile';
    return url.href;
  }
  function change() {
    update();
    const href = address();
    if (href !== location.href) history.pushState(history.state, '', href);
  }
  share.querySelector('button').addEventListener('click', async () => {
    const href = address(true);
    try {
      await navigator.clipboard.writeText(href);
      status.textContent = 'Linkki kopioitu';
    } catch {
      manual.hidden = false;
      manual.value = href;
      manual.focus();
      manual.select();
      status.textContent = 'Kopioi valittu osoite';
    }
  });
  window.addEventListener('popstate', restore);
  function fits(card, name, value) {
    if (!value) return true;
    const field = card.dataset[name];
    return name === 'raja' ? Boolean(field) && Number(field) <= Number(value) : field.split(' ').includes(value);
  }
  // Offer only changes that lead to results. Never raise a ceiling implicitly.
  function alternatives() {
    const row = empty.querySelector('.filter-options');
    if (!row) return;
    row.replaceChildren();
    const labels = {aihe:'Kaikki aiheet', laji:'Kaikki lahjatyypit', saaja:'Kaikki saajat', toimitus:'Kaikki toimitustavat'};
    for (const name of [...Object.keys(labels), 'raja']) {
      const field = form.elements[name];
      if (!field.value) continue;
      const others = cards.filter(card => fields.every(f => f === field || fits(card, f.name, f.value)));
      if (!others.length) continue;
      const next = name === 'raja' ? [...field.options].find(o => o.value && others.some(c => fits(c, name, o.value))) : field.options[0];
      if (!next) continue;
      const count = others.filter(c => fits(c, name, next.value)).length;
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = (labels[name] || next.textContent) + ' (' + count + ')';
      button.addEventListener('click', () => {
        field.value = next.value;
        change();
        const output = form.querySelector('output');
        output.tabIndex = -1;
        output.focus({preventScroll:true});
        output.scrollIntoView({block:'nearest'});
      });
      row.append(button);
    }
    empty.querySelector('span').textContent = row.childElementCount ?
      'Ei osumia. Vaihda yksi rajaus nähdäksesi sopivat kortit.' :
      'Näillä valinnoilla ei löytynyt korttia. Kokeile väljempiä rajauksia.';
  }
  function update() {
    manual.hidden = true;
    status.textContent = '';
    for (const button of buttons) button.setAttribute('aria-pressed', String(form.elements.toimitus.value === button.dataset.deliver));
    let count = 0;
    for (const card of cards) {
      const match = fields.every(({name, value}) => fits(card, name, value));
      card.hidden = !match;
      if (match) count++;
    }
    empty.hidden = count > 0;
    if (!count) alternatives();
    form.querySelector('output').textContent = count === 1 ? '1 sopiva lahja' : count + ' sopivaa lahjaa';
    reset.disabled = !fields.some(field => field.value);
    reset.hidden = reset.disabled;
    if (extra) {
      const chosen = moreFields.filter(field => field.value).map(field => field.selectedOptions[0].textContent);
      extra.querySelector('summary span').textContent = chosen.length ? ' · ' + chosen.join(', ') : '';
    }
    if (hint) {
      const notes = [];
      if (form.elements.raja.value) notes.push('Budjettiraja koskee kortin pienintä summaa.');
      if (form.elements.toimitus.value === 'tanaan') notes.push('Toimitus tänään voi kestää muutaman tunnin.');
      hint.textContent = notes.join(' ');
      hint.hidden = notes.length === 0;
    }
  }
  form.addEventListener('change', change);
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('reset', event => {
    event.preventDefault();
    for (const field of fields) field.value = '';
    if (extra) extra.open = false;
    change();
    fields[0].focus({preventScroll:true});
  });
  form.hidden = false;
  restore();
  if (location.hash === '#vertaile') document.getElementById('vertaile').scrollIntoView();
})();
