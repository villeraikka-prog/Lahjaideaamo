(() => {
  const panel = document.querySelector('.tool-picks');
  if (!panel) return;
  const cards = Array.from(panel.querySelectorAll('a[data-cents]'));
  function show(limit) {
    const matches = cards.filter(card => Number(card.dataset.cents) <= limit &&
      Number(card.dataset.cents) >= limit * 0.4).sort((a,b) => b.dataset.cents - a.dataset.cents);
    const visible = matches.slice(0,3);
    for (const card of cards) card.hidden = !visible.includes(card);
    for (const card of visible) card.parentNode.append(card);
    panel.hidden = !visible.length;
  }
  const preview = document.querySelector('#voucher-preview');
  if (preview) {
    // Don't add a second, unrelated gift to an invitation opened from the finder.
    if (document.querySelector('#voucher-editor[data-invitation]')) return;
    const update = () => {
      for (const card of cards) card.hidden = card.dataset.design !== preview.dataset.template;
      const selected = cards.find(card => !card.hidden);
      const example = panel.querySelector('.tool-example');
      if (example) example.textContent = selected ? '”' + selected.dataset.example + '”' : '';
      panel.hidden = !selected;
    };
    new MutationObserver(update).observe(preview,{attributeFilter:['data-template']});
    update();
  }
  const output = document.querySelector('#split-output');
  if (output) {
    const total = document.querySelector('#total-price');
    const update = () => show(output.textContent ? Math.round(Number(total.value.replace(/\s/g,'').replace(',','.')) * 100) : 0);
    new MutationObserver(update).observe(output,{childList:true});
    update();
  }
  const end = document.querySelector('#draw-end');
  if (end) {
    const limit = document.querySelector('#santa-limit');
    const round = document.querySelector('#draw-round');
    const update = () => show(!round.hidden && !end.hidden ? Number(limit.value) : 0);
    const observer = new MutationObserver(update);
    for (const node of [end,round]) observer.observe(node,{attributeFilter:['hidden']});
    limit.addEventListener('change',update);
  }
})();
