(() => {
  const language = document.documentElement.lang.slice(0, 2);
  const [search, hint, all, tools, clear, empty, ages, blanks] = {
    fi: ['Hae oppaista', 'Esim. teini, häät tai 20 euroa', 'Kaikki', '', 'Tyhjennä', 'Ei osumia. Kokeile toista hakusanaa tai valitse Kaikki.', 'Siirry ikään', 'Tulosta tyhjä lahjakortti (8 PDF-pohjaa)'],
    sv: ['Sök bland guiderna', 'T.ex. tonåring, bröllop eller jul', 'Alla', 'Verktyg', 'Rensa', 'Inga träffar. Prova ett annat sökord eller välj Alla.', 'Gå till ålder', 'Skriv ut ett tomt presentkort (8 PDF-mallar)'],
    nl: ['Zoek in de gidsen', 'Bijv. tiener, bruiloft of kerst', 'Alles', 'Hulpmiddelen', 'Wissen', 'Geen resultaten. Probeer een ander zoekwoord of kies Alles.', 'Ga naar leeftijd', 'Print een lege cadeaubon (8 pdf-sjablonen)']
  }[language];

  function element(tag, text, cls) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }

  function index(nav) {
    const normalize = value => value.toLocaleLowerCase(language).normalize('NFD')
      .replace(/\p{M}/gu, '').replace(/[^\p{L}\d]+/gu, ' ').trim();
    const groups = Array.from(document.querySelectorAll('.hub-index .hub-section'), section => {
      const id = section.getAttribute('aria-labelledby');
      const items = Array.from(section.querySelectorAll('.hub-list li'), li => {
        const links = Array.from(li.querySelectorAll('a'), a => a.getAttribute('href'));
        const teen = links.some(url => /lahja-teini|present-till-tonar|cadeau-voor-tiener/.test(url));
        const years = teen ? '13 14 15 16 17 ' + { fi: 'vuotiaalle', sv: 'tonåring år', nl: 'tiener jaar' }[language] : '';
        return { li, terms: normalize([li.textContent, ...links, years].join(' ')) };
      });
      return { section, id, items };
    });
    if (!groups.length) return;
    const field = element('div', '', 'guide-search');
    const input = element('input');
    input.type = 'search';
    input.setAttribute('aria-label', search);
    input.placeholder = search + '…';
    input.title = hint;
    const reset = element('button', clear);
    reset.type = 'button';
    const count = element('output');
    count.setAttribute('aria-live', 'polite');
    field.append(input, reset);
    nav.before(field);
    nav.after(count);
    count.className = 'guide-count';
    const options = [['', all], ...Array.from(nav.querySelectorAll('a[href^="#"]'), a =>
      [a.hash.slice(1), a.textContent.trim()])];
    if (tools) options.push([language === 'sv' ? 'verktyg' : 'hulpmiddelen', tools]);
    const families = {
      mottagare: ['barn-och-tonaringar', 'fodelsedagar'],
      ontvanger: ['kinderen-en-tieners', 'verjaardagen']
    };
    let active = '';
    const buttons = options.map(([key, label]) => {
      const button = element('button', label);
      button.type = 'button';
      button.value = key;
      button.addEventListener('click', () => {
        active = key;
        update();
      });
      return button;
    });
    nav.replaceChildren(...buttons);
    nav.classList.add('guide-chips');
    const highlights = document.querySelectorAll('.hub-extra, .hub-features, .hub-shelf');
    function update() {
      const words = normalize(input.value).replace(/(\d)([a-z])/g, '$1 $2').split(' ').filter(Boolean);
      const filtered = Boolean(active || words.length);
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.value === active)));
      highlights.forEach(node => { node.hidden = filtered; });
      reset.hidden = !filtered;
      let total = 0, visible = 0;
      for (const {section, id, items} of groups) {
        const selected = !active || active === id || families[active]?.includes(id);
        let matches = 0;
        for (const {li, terms} of items) {
          li.hidden = !selected || !words.every(word => (/^\d+$/.test(word) ? terms.split(' ').includes(word) : terms.includes(word)));
          if (!li.hidden) matches++;
        }
        section.hidden = !matches;
        total += items.length;
        visible += matches;
      }
      count.textContent = !filtered ? '' : visible ? visible + ' / ' + total : empty;
    }
    function clearFilters() {
      input.value = '';
      active = '';
      update();
    }
    reset.addEventListener('click', () => { clearFilters(); input.focus(); });
    input.addEventListener('input', update);
    window.addEventListener('pageshow', update);
    window.addEventListener('hashchange', () => {
      const target = document.getElementById(location.hash.slice(1));
      if (target?.closest('[hidden]')) {
        clearFilters();
        target.scrollIntoView();
      }
    });
    update();
  }

  function ageNavigation(article) {
    const links = [...document.querySelectorAll('.guide-ages a[href^="#"]')];
    const targets = links.map(a => document.getElementById(a.hash.slice(1)));
    if (links.length !== 5 || !targets.every(el => el && article.contains(el))) return;
    const bar = element('nav', '', 'age-rail');
    bar.setAttribute('aria-label', ages);
    const tabs = links.map(link => {
      const tab = element('a', link.textContent);
      tab.href = link.hash;
      bar.append(tab);
      return tab;
    });
    article.prepend(bar);
    const header = document.querySelector('.site-header');
    let scheduled = false, current = -2;
    function track() {
      scheduled = false;
      const edge = bar.getBoundingClientRect().bottom + 24;
      const next = targets.findLastIndex(el => el.getBoundingClientRect().top <= edge);
      if (next === current) return;
      current = next;
      tabs.forEach((tab, i) => {
        if (i === current) tab.setAttribute('aria-current', 'location');
        else tab.removeAttribute('aria-current');
      });
    }
    function resize() {
      article.style.setProperty('--age-top', (header?.offsetHeight || 0) + 'px');
      track();
    }
    if (header) new ResizeObserver(resize).observe(header);
    window.addEventListener('scroll', () => {
      if (!scheduled) requestAnimationFrame(track);
      scheduled = true;
    }, { passive: true });
    resize();
  }

  const nav = document.querySelector('.hub-topic-nav');
  if (nav) index(nav);
  const article = document.querySelector('.guide-content > article');
  if (article) ageNavigation(article);
  const fullSearch = document.querySelector('.guide-selection + .sv-teen-search');
  if (fullSearch) {
    function showFullSearch() {
      if (location.hash === '#' + fullSearch.id) fullSearch.open = true;
    }
    window.addEventListener('hashchange', showFullSearch);
    showFullSearch();
  }
  const grid = document.querySelector('.voucher-template-grid');
  if (grid) {
    const section = grid.closest('.voucher-templates');
    // Template-specific gift ideas belong to the editor, outside the blank PDFs.
    const tips = grid.querySelector('[data-verktygstips], [data-hulptips]');
    if (tips && section) section.before(tips);
    const details = element('details', '', 'blank-downloads');
    const summary = element('summary', blanks);
    grid.before(details);
    details.append(summary, grid);
    function reveal() {
      const target = document.getElementById(location.hash.slice(1));
      if (target && section?.contains(target)) {
        details.open = true;
        target.scrollIntoView();
      }
    }
    window.addEventListener('hashchange', reveal);
    reveal();
  }
})();

// Keep the live card, its export handlers and its print layout in one place.
(() => {
  const editor = document.querySelector('.voucher-editor');
  const output = document.querySelector('.voucher-output');
  if (!editor || !output || !window.HTMLDialogElement?.prototype.showModal) return;

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'preview-open';
  trigger.textContent = 'Esikatsele korttia';
  trigger.setAttribute('aria-haspopup', 'dialog');
  editor.querySelector('h2').after(trigger);
  const header = document.querySelector('.site-header');
  if (header && window.ResizeObserver) {
    new ResizeObserver(() => {
      trigger.style.top = (header.offsetHeight + 6) + 'px';
    }).observe(header);
  }

  const dialog = document.createElement('dialog');
  dialog.className = 'mobile-preview';
  dialog.setAttribute('aria-label', trigger.textContent);
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = '← Jatka muokkausta';
  close.autofocus = true;
  dialog.append(close);
  output.after(dialog);

  function restore() {
    if (dialog.contains(output)) dialog.before(output);
  }
  function dismiss() {
    dialog.close();
    restore();
  }
  trigger.addEventListener('click', () => {
    dialog.append(output);
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  close.addEventListener('click', dismiss);
  dialog.addEventListener('close', () => { if (!dialog.open) restore(); });
  output.querySelector('.voucher-edit-link')?.addEventListener('click', () => {
    if (dialog.open) dismiss();
  });
  window.addEventListener('beforeprint', dismiss);
  matchMedia('(min-width: 1000px)').addEventListener('change', e => {
    if (e.matches && dialog.open) dismiss();
  });
})();
