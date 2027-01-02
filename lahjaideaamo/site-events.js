(() => {
  'use strict';
  if (window.LahjaEvents) return;
  const guides = ['lahja-teinille', 'joululahja-teinille', 'lahja-teinipojalle', 'lahja-alle-20-euroa', 'viime-hetken-lahja'];
  const page = location.pathname.replace(/index\.html$/, '');
  const giftPages = ['/', ...guides.map(slug => '/' + slug + '/')];
  // The build supplies a canonical path, never a user's query or fragment.
  const shop = document.currentScript?.dataset?.shopPage;
  if (shop === page && !giftPages.includes(page)) giftPages.push(page);
  const choicePage = '/valitse-yksi-kolmesta/';
  const articlePages = (window.LahjaCardTexts?.entries || []).map(entry => '/blog/' + entry.article + '/');
  const studioPages = {
  '/onnittelukortti/': ['tool_start','card_png','card_pdf','card_send'],
  '/ystavanpaivakortti/': ['tool_start','card_png','card_pdf','card_send'],
  '/lahjakortin-teksti/': ['tool_start','text_copy','text_transfer']
};
  const voucherPage = '/tulostettava-lahjakortti/';
  if (![...giftPages, ...Object.keys(studioPages), voucherPage, choicePage, ...articlePages].includes(page) ||
      !['lahjaideaamo.fi', 'localhost', '127.0.0.1'].includes(location.hostname) ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.doNotTrack === '1') return;

  const sourceGuide = new URLSearchParams(location.search).get('opas');
  const fields = new Set(['idea_id', 'surface', 'placement', 'recipient', 'interest', 'budget', 'budget_mode',
    'type', 'today', 'matched_count', 'shown_count', 'reason']);
  const events = new Set([...Object.values(studioPages).flat(), 'kids_filter', 'split_result', 'experience_filter', 'page_view', 'teen_age', 'teen_results', 'favorite_compare', 'compare_open', 'gift_view', 'affiliate_click', 'guide_finder_open', 'finder_results',
    'gift_save', 'gift_remove', 'favorites_share', 'finder_start', 'finder_first_result_view', 'voucher_preview', 'voucher_export', 'card_text_copy', 'card_text_open']);
  const cardEvents = new Set(['card_text_copy', 'card_text_open']);
  let finder = {};
  let sent = 0;
  let firstResultSeen = false;
  const seen = new Set();
  const observed = new Map();

  function track(name, details = {}) {
    if (!events.has(name) || sent >= 120) return;
    const event = {version: 1, name, page};
    if (typeof window.matchMedia === 'function') event.viewport = window.matchMedia('(max-width: 760px)').matches ? 'compact' : 'wide';
    if (studioPages[page]?.includes(name)) {
      // Only a fixed action and the layout class travel with studio events.
    } else if (name === 'split_result') {
      if (page !== '/yhteislahjalaskuri/') return;
    } else if (name === 'kids_filter') {
      if (!['/lahja-lapselle/','/lahja-7-vuotiaalle/','/lahja-10-vuotiaalle/'].includes(page)) return;
    } else if (name === 'experience_filter') {
      if (page !== '/elamyslahjat/') return;
    } else if (name === 'page_view') {
      if (shop !== page && !studioPages[page] && ![voucherPage, choicePage].includes(page)) return;
    } else if (name === 'compare_open') {
      if (![voucherPage, choicePage].includes(page)) return;
    } else if (name === 'voucher_preview') {
      if (page !== voucherPage || !['joulu', 'syntymapaiva', 'hetki', 'klassinen', 'illallinen', 'elamys', 'kahdelle', 'lapset'].includes(details.template)) return;
      Object.assign(event, {surface: 'voucher', template: details.template});
    } else if (name === 'voucher_export') {
      if (page !== voucherPage || !['pdf', 'png'].includes(details.format) ||
          !['joulu', 'syntymapaiva', 'hetki', 'klassinen', 'illallinen', 'elamys', 'kahdelle', 'lapset'].includes(details.template)) return;
      Object.assign(event, {surface: 'voucher', format: details.format, template: details.template});
    } else if (cardEvents.has(name)) {
      const snippet = window.LahjaCardTexts?.get(details.snippet_id);
      if (!snippet || page !== '/blog/' + snippet.article + '/') return;
      Object.assign(event, {surface: 'article', snippet_id: snippet.id});
    } else {
      if (!giftPages.includes(page)) return;
      if (guides.includes(sourceGuide)) event.source_guide = sourceGuide;
      for (const [key, value] of Object.entries(details)) {
        if (fields.has(key) && value !== undefined) event[key] = value;
      }
    }
    sent++;
    // No cookies, full referring URLs, visitor IDs or free-text form values.
    // A failed measurement never blocks a gift link or the finder.
    try {
      fetch('/api/events', {
        method: 'POST', headers: {'content-type': 'application/json'},
        body: JSON.stringify(event), credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true
      }).catch(() => {});
    } catch { /* Measurement is optional. */ }
  }

  function cardDetails(card) {
    if (card.dataset.comparisonItem !== undefined) {
      return {surface:'favorites', placement:'favorite-compare', idea_id:card.dataset.ideaId};
    }
    const surface = card.closest('#favorites-list') ? 'favorites'
      : card.classList.contains('result-card') ? 'finder' : 'guide';
    const section = card.closest('[data-guide-placement]')?.dataset.guidePlacement;
    return {
      ...(surface === 'finder' ? finder : {}), surface,
      idea_id: card.dataset.ideaId || (card.dataset.guideOffer ? 'opas-' + card.dataset.guideOffer : undefined),
      placement: surface === 'guide'
      ? (card.hasAttribute('data-saaja') ? 'comparison' : section || (card.matches('a') ? 'inline' : 'guide-body')) : surface
    };
  }

  function cancel(record) {
    clearTimeout(record.timer);
    record.timer = null;
  }

  function schedule(record) {
    if (record.timer || !record.visible || document.visibilityState !== 'visible') return;
    const key = JSON.stringify(record.details);
    if (seen.has(key)) return;
    record.timer = setTimeout(() => {
      record.timer = null;
      if (!record.visible || !record.card.isConnected || document.visibilityState !== 'visible' || seen.has(key)) return;
      seen.add(key);
      track('gift_view', record.details);
      if (!firstResultSeen && record.card.matches('#idea-results > .result-card:first-child')) {
        firstResultSeen = true;
        track('finder_first_result_view', record.details);
      }
    }, 750);
  }

  const observer = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      const record = observed.get(entry.target);
      if (!record) continue;
      record.visible = entry.isIntersecting && entry.intersectionRatio >= 0.5;
      if (record.visible) schedule(record);
      else cancel(record);
    }
  }, {threshold: [0, 0.5]}) : null;

  function observe() {
    if (!observer) return;
    for (const [target, record] of observed) {
      if (!target.isConnected) {
        cancel(record);
        observer.unobserve(target);
        observed.delete(target);
      }
    }
    for (const card of document.querySelectorAll('.result-card[data-idea-id], #favorites-list > li[data-idea-id], [data-guide-offer], [data-comparison-item]')) {
      // Observe the name/price region, which fits a small phone viewport even
      // when the complete product card is taller than the screen.
      const target = card.querySelector('.compare-intro h4, .shop-title, .result-copy, .saved-copy > strong, .guide-offer-price, .teen-pick-heading, .guide-selection-heading') || card;
      const details = cardDetails(card);
      const old = observed.get(target);
      if (old) {
        if (old.details.placement === details.placement && !card.hidden) continue;
        cancel(old);
        observer.unobserve(target);
        observed.delete(target);
      }
      if (card.hidden && card.dataset.cents) continue;
      if (!details.idea_id) continue;
      observed.set(target, {card, details, visible: false, timer: null});
      observer.observe(target);
    }
  }

  document.addEventListener('visibilitychange', () => {
    for (const record of observed.values()) {
      if (document.visibilityState === 'visible') schedule(record);
      else cancel(record);
    }
  });
  function affiliateClick(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    const link = event.target.closest?.('a[rel~="sponsored"]');
    const card = link?.closest('.result-card, #favorites-list > li, [data-guide-offer], [data-comparison-item]');
    if (card) track('affiliate_click', cardDetails(card));
  }
  document.addEventListener('click', affiliateClick, {capture: true});
  document.addEventListener('auxclick', affiliateClick, {capture: true});
  document.addEventListener('lahja:guide-favorite', event => {
    const {ideaId, saved} = event.detail || {};
    if (typeof ideaId !== 'string' || typeof saved !== 'boolean') return;
    track(saved ? 'gift_save' : 'gift_remove', {idea_id: ideaId, surface: 'guide', placement: event.detail.placement});
  });
  document.addEventListener('submit', event => {
    const form = event.target;
    if (!form.matches('[data-guide-finder]')) return;
    const data = new FormData(form);
    track('guide_finder_open', {surface: 'guide', recipient: 'teini',
      interest: data.get('aihe') || 'yllata', budget: Number(data.get('budjetti')),
      budget_mode: data.get('budjettimalli') === 'max' ? 'max' : 'band'});
  }, {capture: true});

  document.addEventListener('click', event => {
    const ageLink = event.target.closest?.('.guide-ages a, .age-rail a');
    if (ageLink && page === '/lahja-teinille/') {
      const match = ageLink.getAttribute('href')?.match(/^#(1[3-7])(?:-vuotiaalle)?$/);
      if (match) track('teen_age', {surface:'guide', placement:'teen-' + match[1]});
    }
    const link = event.target.closest?.('a.guide-finder-link');
    if (!link || !giftPages.includes(page) || page === '/') return;
    const url = new URL(link.href, location.origin);
    if (url.origin !== location.origin || url.pathname !== '/' || url.hash !== '#tulokset') return;
    track('guide_finder_open', {surface: 'guide', recipient: url.searchParams.get('saaja') || '',
      interest: url.searchParams.get('aihe') || 'yllata', budget: Number(url.searchParams.get('budjetti')),
      budget_mode: url.searchParams.get('budjettimalli') === 'max' ? 'max' : 'band',
      today: url.searchParams.get('tanaan') === '1'});
  }, {capture: true});
  if (page === voucherPage && typeof IntersectionObserver === 'function') {
    const preview = document.getElementById('voucher-preview');
    if (preview) {
      const previewObserver = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting || entry.intersectionRatio < 0.5 || document.visibilityState !== 'visible') return;
        track('voucher_preview', {template: preview.dataset.template});
        previewObserver.disconnect();
      }, {threshold: 0.5});
      previewObserver.observe(preview);
    }
  }

  if (document.currentScript && (shop === page || studioPages[page] || [voucherPage, choicePage].includes(page))) {
    // Defer counting a pre-rendered page until it is visible.
    const count = () => {
      if (document.visibilityState !== 'visible') return;
      document.removeEventListener('visibilitychange', count);
      track('page_view');
    };
    document.addEventListener('visibilitychange', count);
    count();
  }
  if ([voucherPage, choicePage].includes(page)) {
    document.addEventListener('click', event => {
      if (event.target.closest?.('a[data-compare-link]')) track('compare_open');
    }, {capture:true});
  }
  window.LahjaEvents = {
    track, observe,
    setFinderContext(selection) {
      finder = {recipient: selection.recipient, interest: selection.interest, budget: selection.budget,
        budget_mode: selection.budgetMode === 'max' ? 'max' : 'band',
        type: selection.type, today: Boolean(selection.today)};
    }
  };
  observe();
})();
