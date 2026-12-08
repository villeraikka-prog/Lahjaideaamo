(() => {
  const form = document.querySelector('#draw-form');
  const namesInput = document.querySelector('#draw-names');
  const error = document.querySelector('#draw-error');
  const round = document.querySelector('#draw-round');
  const progress = document.querySelector('#draw-progress');
  const heading = document.querySelector('#draw-turn');
  const reveal = document.querySelector('#draw-reveal');
  const result = document.querySelector('#draw-result');
  const recipient = document.querySelector('#draw-recipient');
  const next = document.querySelector('#draw-next');
  const end = document.querySelector('#draw-end');
  const reset = document.querySelector('#draw-reset');
  let turns = [];
  let current = 0;

  function shuffle(names) {
    const shuffled = [...names];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  function assignRecipients(names) {
    let recipients;
    do {
      recipients = shuffle(names);
    } while (recipients.some((name, index) => name === names[index]));
    return names.map((giver, index) => ({ giver, recipient: recipients[index] }));
  }

  function showTurn() {
    recipient.textContent = '';
    result.hidden = true;
    const done = current === turns.length;
    reveal.hidden = done;
    end.hidden = !done;
    reset.hidden = !done;
    progress.hidden = done;
    heading.textContent = done ? 'Arvonta on valmis' : 'Vuorossa: ' + turns[current].giver;
    progress.textContent = done ? '' : (current + 1) + ' / ' + turns.length;
    heading.focus();
  }

  function showError(message) {
    error.textContent = message;
    error.hidden = false;
    namesInput.setAttribute('aria-invalid', 'true');
    namesInput.setAttribute('aria-describedby', 'draw-help draw-error');
    namesInput.focus();
  }

  namesInput.addEventListener('input', () => {
    error.hidden = true;
    error.textContent = '';
    namesInput.removeAttribute('aria-invalid');
    namesInput.setAttribute('aria-describedby', 'draw-help');
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    // Ignore invisible-only rows without removing joiners from visible names.
    const names = namesInput.value.split(/\r?\n/)
      .map((name) => name.trim().replace(/\s+/g, ' '))
      .filter((name) => /[^\s\p{Default_Ignorable_Code_Point}]/u.test(name));
    if (names.length < 3 || names.length > 40) {
      showError('Lisää 3–40 osallistujaa.');
      return;
    }
    if (new Set(names.map((name) => name.normalize().toLocaleLowerCase('fi'))).size !== names.length) {
      showError('Listassa on sama nimi kahdesti. Lisää tarvittaessa sukunimen alkukirjain.');
      return;
    }

    turns = assignRecipients(names);
    current = 0;
    namesInput.value = '';
    error.hidden = true;
    form.hidden = true;
    round.hidden = false;
    showTurn();
  });

  reveal.addEventListener('click', () => {
    const turn = turns[current];
    recipient.textContent = 'Hankit lahjan henkilölle: ' + turn.recipient;
    reveal.hidden = true;
    result.hidden = false;
    recipient.focus();
  });

  next.addEventListener('click', () => {
    turns[current] = null;
    current++;
    showTurn();
  });

  reset.addEventListener('click', () => {
    turns = [];
    current = 0;
    round.hidden = true;
    namesInput.removeAttribute('aria-invalid');
    namesInput.setAttribute('aria-describedby', 'draw-help');
    form.hidden = false;
    namesInput.focus();
  });

  form.hidden = false;
})();
