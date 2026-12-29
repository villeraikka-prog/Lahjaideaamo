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
  function update() {
    manual.hidden = true;
    status.textContent = '';
    for (const button of buttons) button.setAttribute('aria-pressed', String(form.elements.toimitus.value === button.dataset.deliver));
    let count = 0;
    for (const card of cards) {
      const match = fields.every(({name, value}) => {
        if (!value) return true;
        const field = card.dataset[name];
        return name === 'raja' ? Boolean(field) && Number(field) <= Number(value) : field.split(' ').includes(value);
      });
      card.hidden = !match;
      if (match) count++;
    }
    empty.hidden = count > 0;
    form.querySelector('output').textContent = count === 1 ? '1 sopiva lahja' : count + ' sopivaa lahjaa';
    form.querySelector('button[type=reset]').disabled = !fields.some(field => field.value);
  }
  form.addEventListener('change', change);
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('reset', event => {
    event.preventDefault();
    for (const field of fields) field.value = '';
    change();
    fields[0].focus({preventScroll:true});
  });
  form.hidden = false;
  restore();
  if (location.hash === '#vertaile') document.getElementById('vertaile').scrollIntoView();
})();
