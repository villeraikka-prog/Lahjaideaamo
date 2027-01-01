(() => {
  'use strict';
  const root = document.getElementById('gift-compare');
  if (!root) return;
  const toggle = root.querySelector('[aria-controls]');
  const panel = document.getElementById('compare-panel');
  const list = document.getElementById('favorites-list');
  const slots = root.querySelector('.compare-slots');
  const grid = root.querySelector('.compare-grid');
  const status = root.querySelector('output');
  const prev = root.querySelector('[data-prev]');
  const next = root.querySelector('[data-next]');
  const steps = root.querySelector('.compare-steps');
  let ideas = [], chosen = [], tools;

  const tips = {
    'pelaaminen-1': ['PC-pelaajalle, joka tarvitsee hiirelle liikkumatilaa.', 'Pöydällä on oltava tilaa 90 × 40 cm.'],
    'pelaaminen-3': ['Star Wars -fanille ohjaimen tai puhelimen säilytykseen.', 'Sopiiko teline saajan ohjaimelle?'],
    'pelaaminen-lisa-5': ['Kahdelle flippereiden ja vanhojen videopelien ystävälle.', 'Ikuri Arcade, Tampere. Valitse kaksi lippua samalle yleisövuorolle.'],
    'elamykset-2': ['Kahdelle yhteistä tekemistä kaipaavalle.', 'Hohtominigolf Hyvinkäällä. Rata ei ole esteetön.'],
    'guide-vm-karting-two': ['Kahdelle vauhdista pitävälle Vantaalla.', 'Vähimmäispituus on 135 cm. Kumpikin tarvitsee kypärähupun.'],
    'liikunta-lisa-3': ['Kahdelle pingiksen pelaajalle.', 'Setissä on mailat ja pallot. Pöytä ja verkko tarvitaan erikseen.'],
    'musiikki-5': ['Elokuvamusiikin ystäville.', 'Peliin tarvitaan 2–8 pelaajaa.'],
    'kirjat-pakohuonekirja': ['Omien arvoitusten suunnittelijalle.', 'Kirja on käytetty. Tarkista kuntoluokitus.'],
    'pelaaminen-pelit': ['Peliarvosteluista ja uutisista kiinnostuneelle.', 'Valitse kuuden numeron määräaikainen lahjatilaus.'],
    'vaatteet-farkkupaja': ['Yökyläilijälle ja lyhyille reissuille.', 'Mahtuvatko viikonlopun tavarat laukkuun?'],
    'lautapelit-lisa-1': ['Yksin pohdittavista pulmista pitävälle.', 'Ikäsuositus on vähintään 14 vuotta.']
  };
  const reminders = {
    esine: 'Tarkista koko ja sopivuus ennen tilausta.',
    elamys: 'Tarkista paikka, osallistujamäärä ja vapaat ajat.',
    kortti: 'Tarkista voimassaolo ja toimitustapa.',
    syotava: 'Tarkista ainesosat ja mahdolliset allergeenit.',
    aineeton: 'Sopikaa, milloin lahjan voi käyttää.',
    itse: 'Varaa aikaa ja tarkista tarvikkeet.'
  };
  function reminder(idea, type) {
    if (tools.ownInvitation(idea)) return 'Saat muokata valmista tekstiä. Kortin tekeminen on ilmaista.';
    if (idea.unavailableSince) return 'Poistunut valikoimasta.';
    if (idea.link?.priceScope === 'component' || idea.link?.matchType === 'supplies') return 'Linkistä saa vain osan lahjan tarvikkeista.';
    if (idea.link?.matchType === 'category') return 'Kaupassa on useita vaihtoehtoja. Tarkista valitsemasi tuotteen hinta.';
    if (tips[idea.id]) return tips[idea.id][1];
    if (idea.minAge) return 'Tarkista ikäsuositus (' + idea.minAge + '+) ja tuotteen tiedot.';
    return reminders[type] || 'Tarkista lahjan sisältö ja ehdot.';
  }
  function el(tag, text) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    return node;
  }
  function card(idea) {
    const box = el('article');
    box.dataset.comparisonItem = '';
    box.dataset.ideaId = idea.id;
    const type = idea.types?.[0];
    const kind = idea.link?.priceScope === 'component' || ['category','supplies'].includes(idea.link?.matchType)
      ? tools.ideaKind(idea) : tools.typeLabels[type] || tools.ideaKind(idea);
    const top = el('div');
    top.className = 'compare-intro';
    top.innerHTML = tools.cardMedia(idea, false).html;
    top.append(el('h4', idea.title));
    box.append(top);
    for (const [label, value] of [
      ['Hinta', idea.unavailableSince ? 'Ei hintaa' : idea.price || 'Ei tiedossa'],
      ['Lahjatyyppi', kind],
      [tips[idea.id] ? 'Kenelle' : 'Lahjaidea', tips[idea.id]?.[0] || idea.text],
      ['Huomioi', reminder(idea,type)]
    ]) {
      const row = el('div');
      row.append(el('strong',label),el('p',value));
      box.append(row);
    }
    const buy = el('div');
    if (!idea.unavailableSince && idea.link) {
      if (idea.link.shop && !tools.ownInvitation(idea)) buy.append(el('strong',idea.link.shop));
      buy.insertAdjacentHTML('beforeend', tools.ideaLink(idea));
    }
    box.append(buy);
    return box;
  }
  function controls() {
    const remaining = grid.scrollWidth - grid.clientWidth;
    steps.hidden = remaining <= 2;
    prev.disabled = grid.scrollLeft <= 2;
    next.disabled = grid.scrollLeft >= remaining - 2;
  }
  function render(focus = -1) {
    slots.replaceChildren();
    if (ideas.length >= 2) {
      for (let i=0; i<Math.min(3,ideas.length); i++) {
        const label = el('label');
        const item = ideas.find(idea => idea.id === chosen[i]);
        const price = item?.unavailableSince ? '' : item?.price;
        const heading = el('span','Lahja ' + (i+1));
        if (price) heading.append(el('strong',price));
        label.append(heading);
        const select = el('select');
        select.setAttribute('aria-label','Lahja ' + (i+1));
        if (i===2) select.add(new Option('Ei kolmatta lahjaa',''));
        for (const idea of ideas) {
          const option = new Option(idea.title, idea.id);
          // A filled slot can trade positions. An empty third slot needs a new item.
          option.disabled = !chosen[i] && chosen.includes(idea.id);
          select.add(option);
        }
        select.value = chosen[i] || '';
        select.addEventListener('change', () => {
          const other = chosen.indexOf(select.value);
          if (other !== -1) chosen[other] = chosen[i];
          chosen[i] = select.value;
          chosen = chosen.filter(Boolean);
          render(i);
        });
        if (ideas.length === 2) label.append(el('span',item.title));
        else label.append(select);
        slots.append(label);
      }
    }
    slots.classList.toggle('compare-pair', ideas.length === 2);
    grid.style.setProperty('--gift-count', chosen.length);
    grid.replaceChildren(...chosen.map(id => card(ideas.find(idea => idea.id === id))));
    status.textContent = 'Vertailussa ' + chosen.length + ' lahjaa';
    if (focus >= 0) slots.querySelectorAll('select')[focus].focus({preventScroll:true});
    const index = Math.max(0, Math.min(focus, chosen.length-1));
    grid.scrollLeft = grid.children[index].offsetLeft - grid.children[0].offsetLeft;
    controls();
    window.LahjaEvents?.observe();
  }
  function setOpen(open) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Takaisin listaan' : 'Vertaa lahjoja';
    list.hidden = open;
    if (open) {
      render();
      window.LahjaEvents?.track('favorite_compare', {surface:'favorites', shown_count:chosen.length});
    } else {
      grid.replaceChildren();
      window.LahjaEvents?.observe();
    }
  }
  toggle.addEventListener('click', () => setOpen(panel.hidden));
  grid.addEventListener('scroll',controls,{passive:true});
  if (typeof ResizeObserver === 'function') new ResizeObserver(controls).observe(grid);
  for (const [button, step] of [[prev,-1],[next,1]]) {
    button.addEventListener('click', () => {
      grid.scrollLeft += step * (grid.children[1].offsetLeft - grid.children[0].offsetLeft);
    });
  }
  window.LahjaComparison = {
    update(items, helpers) {
      tools = helpers;
      const sameList = items.length === ideas.length && items.every((item,i) => item.id === ideas[i].id);
      ideas = items;
      if (!sameList && panel.hidden) chosen = [];
      root.hidden = items.length < 2;
      if (root.hidden) {
        chosen = [];
        if (!panel.hidden) setOpen(false);
        return;
      }
      chosen = chosen.filter(id => items.some(item => item.id === id));
      if (chosen.length < 2) chosen = items.slice(0,3).map(item => item.id);
      if (!panel.hidden) render();
    }
  };
})();
