(() => {
  const form = document.querySelector('.gift-filters');
  if (!form) return;
  const section = form.closest('.guide-selection');
  const cards = [...section.querySelectorAll('[data-saaja]')];
  const empty = section.querySelector('.compare-empty');
  const fields = [...form.querySelectorAll('select')];
  if (!cards.length || !empty) return;
  const params = new URLSearchParams(location.search);
  for (const field of fields) {
    const value = params.get(field.name);
    if (value && [...field.options].some(o => o.value === value)) field.value = value;
  }
  function update() {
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
    form.querySelector('button').disabled = !fields.some(field => field.value);
  }
  form.addEventListener('change', update);
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('reset', event => {
    event.preventDefault();
    for (const field of fields) field.value = '';
    update();
    fields[0].focus({preventScroll:true});
  });
  form.hidden = false;
  update();
  if (location.hash === '#vertaile') document.getElementById('vertaile').scrollIntoView();
})();
