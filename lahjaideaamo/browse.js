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
    const ageWord = { fi: /^(?:v|vuotta|vuotia\w*|vuotis\w*)$/, sv: /^ar(?:ing\w*|s\w*)?$/, nl: /^ja(?:ar|ri\w*)$/ }[language];
    const filler = { fi: ['lahja', 'lahjaksi', 'lahjat'], sv: ['en', 'ett', 'till', 'for', 'present'], nl: ['een', 'cadeau', 'voor', 'van'] }[language];
    const number = word => /^\d+$/.test(word);
    function query(value) {
      const parts = normalize(value.replaceAll('€', ' euro ')).replace(/(\d)([a-z])/g, '$1 $2').split(' ').filter(Boolean);
      const age = parts.find((word, i) => number(word) && ageWord.test(parts[i + 1] || ''));
      const useful = parts.filter(word => !filler.includes(word));
      const words = (useful.length ? useful : parts).filter((word, i, list) => !(age && list[i - 1] === age && ageWord.test(word)))
        .map(word => /^(?:e|euro\w*)$/.test(word) ? 'euro' : word === 'kronor' ? 'kr' : word);
      return { words, age };
    }

    // Deep-link to the age section of the first matching teen guide, including gender-specific guides.
    function ageLink(link, year) {
      const general = /\/(lahja-teinille|present-till-tonaring|cadeau-voor-tiener)\/$/.test(link.pathname);
      const hash = language === 'nl' ? 'leeftijd-' + year
        : language === 'sv' && general ? ['tretton', 'fjorton', 'femton', 'sexton', 'sjutton'][Number(year) - 13]
        : language === 'fi' && general && year === '15' ? '15-vuotiaalle' : year;
      const label = { fi: 'Katso vinkit ' + year + '-vuotiaalle', sv: 'Se tips för ' + year + '-åringar', nl: 'Bekijk tips voor ' + year + '-jarigen' }[language];
      const jump = element('a', label + ' →', 'guide-age-match');
      jump.href = link.pathname + '#' + hash;
      return jump;
    }
    const groups = Array.from(document.querySelectorAll('.hub-index .hub-section'), section => {
      const id = section.getAttribute('aria-labelledby');
      const items = Array.from(section.querySelectorAll('.hub-list li'), li => {
        const link = li.querySelector('a');
        const ageList = (li.dataset.ages || '').split(' ').filter(Boolean);
        const terms = normalize([link?.pathname, li.textContent, li.dataset.keywords, ...ageList].join(' '));
        return { li, link, terms, ageList, tokens: terms.split(' ') };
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
        if (!key) input.value = '';
        active = key === active ? '' : key;
        update();
      });
      return button;
    });
    nav.replaceChildren(...buttons);
    nav.classList.add('guide-chips');
    const highlights = document.querySelectorAll('.hub-features, .hub-shelf');
    function update() {
      const { words, age } = query(input.value);
      const year = words.find(word => /^1[3-7]$/.test(word));
      let jump;
      const filtered = Boolean(active || words.length);
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.value === active)));
      highlights.forEach(node => { node.hidden = filtered; });
      reset.hidden = !(filtered || input.value);
      let visible = 0;
      for (const {section, id, items} of groups) {
        const selected = !active || active === id || families[active]?.includes(id);
        let matches = 0;
        for (const {li, link, terms, ageList, tokens} of items) {
          const fits = (!age || ageList.includes(age)) && words.every(word => number(word)
            ? tokens.includes(word) : terms.includes(word));
          li.hidden = !selected || !fits;
          if (!li.hidden) {
            matches++;
            if (!jump && year && ageList.includes(year)) jump = ageLink(link, year);
          }
        }
        section.hidden = !matches;
        visible += matches;
      }
      const unit = { fi: ['osuma', 'osumaa'], sv: ['träff', 'träffar'], nl: ['resultaat', 'resultaten'] }[language];
      count.textContent = !filtered ? '' : visible ? visible + ' ' + unit[Number(visible > 1)] : empty;
      if (jump) count.append(' ', jump);
    }
    function clearFilters() {
      input.value = '';
      active = '';
      update();
    }
    reset.addEventListener('click', () => { clearFilters(); input.focus(); });
    input.addEventListener('input', update);
    input.addEventListener('keydown', event => {
      if (event.key === 'Escape' && (active || input.value)) {
        event.preventDefault();
        clearFilters();
      }
    });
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
  trigger.textContent = 'Esikatselu';
  trigger.setAttribute('aria-haspopup', 'dialog');
  const heading = editor.querySelector('h2');
  const row = document.createElement('div');
  row.className = 'editor-heading';
  heading.before(row);
  row.append(heading, trigger);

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
  function showPreview() {
    dialog.append(output);
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  trigger.addEventListener('click', showPreview);
  // Keep the link as a jump to the inline card on desktop and without dialog support.
  const next = editor.querySelector('.voucher-next .voucher-preview-link');
  if (next) {
    const mobile = matchMedia('(max-width: 999px)');
    function syncPreviewLink() {
      if (mobile.matches) next.setAttribute('aria-haspopup', 'dialog');
      else next.removeAttribute('aria-haspopup');
    }
    syncPreviewLink();
    mobile.addEventListener('change', syncPreviewLink);
    next.addEventListener('click', event => {
      if (!mobile.matches || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      next.focus({preventScroll: true});
      showPreview();
    });
  }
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
