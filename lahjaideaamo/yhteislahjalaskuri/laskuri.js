(() => {
  const form = document.querySelector('#split-form');
  const total = form.elements.total;
  const people = form.elements.people;
  const separate = document.querySelector('#separate-share');
  const fixedFields = document.querySelector('#fixed-fields');
  const fixed = form.elements.fixed;
  const output = document.querySelector('#split-output');
  const error = document.querySelector('#split-error');
  const euros = new Intl.NumberFormat('fi-FI', {style: 'currency', currency: 'EUR'});
  const format = cents => euros.format(cents / 100);

  function parseCents(value) {
    const groups = value.trim().match(/^(\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?:[,.](\d{1,2}))?$/u);
    if (!groups) return NaN;
    const whole = Number(groups[1].replace(/\s/g, ''));
    return whole * 100 + Number((groups[2] || '').padEnd(2, '0'));
  }

  function showError(field, message) {
    error.textContent = message;
    error.hidden = false;
    field.setAttribute('aria-invalid', 'true');
    field.setAttribute('aria-describedby', error.id);
    field.focus();
  }

  const copy = document.querySelector('#split-copy');
  const status = document.querySelector('#split-copy-status');
  const fallback = document.querySelector('#split-copy-fallback');
  const text = document.querySelector('#split-copy-text');
  let revision = 0;

  copy.addEventListener('click', async () => {
    if (!output.textContent) return;
    const message = 'Moi! Näin jaamme lahjan hinnan.\n' + output.textContent;
    const current = revision;
    try {
      await navigator.clipboard.writeText(message);
      if (current !== revision) return;
      fallback.hidden = true;
      status.textContent = 'Viesti kopioitu.';
    } catch {
      if (current !== revision) return;
      text.value = message;
      fallback.hidden = false;
      status.textContent = 'Kopioi valittu teksti.';
      text.focus();
      text.select();
    }
  });

  function clearResult() {
    revision++;
    copy.hidden = fallback.hidden = true;
    status.textContent = text.value = '';
    output.textContent = '';
    error.hidden = true;
    error.textContent = '';
    for (const field of [total, people, fixed]) {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
    }
  }

  function syncFixedShare() {
    fixedFields.hidden = fixed.disabled = !separate.checked;
    clearResult();
  }

  separate.addEventListener('change', syncFixedShare);
  form.addEventListener('input', clearResult);
  form.addEventListener('submit', event => {
    event.preventDefault();
    clearResult();
    const cents = parseCents(total.value);
    const count = Number(people.value);
    if (!Number.isSafeInteger(cents) || cents < 1 || cents > 100000000) {
      showError(total, 'Syötä summa väliltä 0,01–1 000 000 € enintään kahdella desimaalilla.');
      return;
    }
    if (!/^\d+$/.test(people.value) || !Number.isInteger(count) || count < 2 || count > 1000) {
      showError(people, 'Syötä maksajien määrä kokonaislukuna väliltä 2–1 000.');
      return;
    }
    const agreed = separate.checked ? parseCents(fixed.value) : 0;
    if (separate.checked && (!Number.isSafeInteger(agreed) || agreed < 1)) {
      showError(fixed, 'Syötä sovittu osuus vähintään sentin suuruisena ja enintään kahdella desimaalilla.');
      return;
    }
    if (separate.checked && cents - agreed < count - 1) {
      showError(fixed, 'Pienennä sovittua osuutta niin, että jokaiselle muulle maksajalle jää vähintään sentti.');
      return;
    }
    const payers = separate.checked ? count - 1 : count;
    const share = Math.floor((cents - agreed) / payers);
    const remainder = (cents - agreed) % payers;
    const detail = remainder
      ? (payers - remainder) + ' × ' + format(share) + ' ja ' + remainder + ' × ' + format(share + 1)
      : separate.checked ? payers + ' × ' + format(share) : format(share) + ' henkilöltä';
    const first = separate.checked ? 'Sovittu osuus ' + format(agreed) + '. Loput ' : '';
    output.textContent = first + detail + '. Yhteensä ' + format(cents) + '.';
    copy.hidden = false;
    if (prefilling) return;
    window.LahjaEvents?.track('split_result');
    output.scrollIntoView({block: 'nearest'});
  });
  syncFixedShare();
  form.hidden = false;

  // Links from the guides carry a public worked example. Never report the amounts.
  let prefilling = false;
  const query = new URLSearchParams(location.search);
  const amount = query.get('summa') || '';
  const count = query.get('maksajia') || '';
  if (/^[0-9]{1,7}([.,][0-9]{1,2})?$/.test(amount) && parseCents(amount) <= 100000000 &&
      /^[0-9]{1,4}$/.test(count) && +count >= 2 && +count <= 1000 && parseCents(amount) >= +count) {
    total.value = amount.replace('.', ',');
    people.value = count;
    prefilling = true;
    form.requestSubmit();
    prefilling = false;
  }
})();
