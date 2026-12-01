(() => {
  const editor = document.querySelector('#voucher-editor');
  const example = document.querySelector('#voucher-example');
  const print = document.querySelector('#voucher-print');
  const fields = ['to', 'from', 'gift', 'message'].map((name) => ({
    input: document.querySelector('#voucher-' + name),
    preview: document.querySelector('#preview-' + name)
  }));
  const gift = document.querySelector('#voucher-gift');
  const message = document.querySelector('#voucher-message');
  const examples = {
    breakfast: [
      'Aamiainen kotona',
      'Minä hoidan aamiaisen ja tiskit. Valitse sunnuntai ja kerro, mitä haluat pöytään.'
    ],
    outing: [
      'Yhteinen retkipäivä',
      'Valitse lähiretken kohde. Minä tuon eväät ja termarin. Kävisikö ensi lauantai tai sunnuntai?'
    ],
    help: [
      'Apua muuttopäivään',
      'Tulen kantamaan laatikoita kahdeksi tunniksi ja tuon kahvit. Sovi kanssani päivä, kun tiedät muuttoajan.'
    ],
    movie: [
      'Elokuvailta kahdelle',
      'Valitse elokuva ja ilta. Minä maksan meidän lippumme ja hoidan varauksen.'
    ]
  };

  function updatePreview() {
    for (const { input, preview } of fields) {
      preview.textContent = input.value.trim();
    }
  }

  editor.addEventListener('input', updatePreview);
  editor.addEventListener('submit', (event) => event.preventDefault());

  example.addEventListener('change', () => {
    const [title, text] = examples[example.value] ?? ['', ''];
    gift.value = title;
    message.value = text;
    updatePreview();
  });

  print.addEventListener('click', () => window.print());
  window.addEventListener('beforeprint', updatePreview);
  updatePreview();
  editor.hidden = false;
  document.querySelector('#voucher-edit-link').hidden = false;
})();
