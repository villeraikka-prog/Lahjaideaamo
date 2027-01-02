import {eventIdeaIds, eventCardTexts, eventShopPages} from './event-catalog.mjs';

const giftPages = new Set(eventShopPages);
const choicePage = '/valitse-yksi-kolmesta/';
const voucherPage = '/tulostettava-lahjakortti/';
const studioPages = {
  '/onnittelukortti/': ['tool_start','card_png','card_pdf','card_send'],
  '/ystavanpaivakortti/': ['tool_start','card_png','card_pdf','card_send'],
  '/lahjakortin-teksti/': ['tool_start','text_copy','text_transfer']
};
const pages = new Set([...Object.keys(studioPages), ...giftPages, voucherPage, choicePage, ...Object.values(eventCardTexts)]);
const guideSlugs = new Set([...giftPages].filter(page => page !== '/').map(page => page.slice(1, -1)));
const ideas = new Set(eventIdeaIds);
const names = new Set([...Object.values(studioPages).flat(), 'kids_filter', 'split_result', 'experience_filter', 'page_view', 'teen_age', 'teen_results', 'favorite_compare', 'compare_open', 'gift_view', 'affiliate_click', 'guide_finder_open', 'finder_results',
  'gift_save', 'gift_remove', 'favorites_share', 'finder_start', 'finder_first_result_view', 'voucher_preview', 'voucher_export', 'card_text_copy', 'card_text_open']);
const fields = new Set(['version', 'name', 'page', 'source_guide', 'idea_id', 'surface', 'placement',
  'recipient', 'interest', 'budget', 'budget_mode', 'type', 'today', 'matched_count', 'shown_count', 'reason',
  'format', 'template', 'snippet_id', 'viewport']);
const voucherFields = new Set(['version', 'name', 'page', 'surface', 'format', 'template', 'viewport']);
const cardFields = new Set(['version', 'name', 'page', 'surface', 'snippet_id', 'viewport']);
const teenInterests = new Set(['yllata','pelaaminen','musiikki','kauneus','liikunta','askartelu','lautapelit']);
const teenPlacements = new Set(['teen-any', 'teen-13', 'teen-14', 'teen-15', 'teen-16', 'teen-17']);
const enums = {
  surface: new Set(['guide', 'finder', 'favorites']),
  placement: new Set(['quick-picks', 'teen-more', 'hobby-picker', 'favorite-compare', ...teenPlacements, 'guide-body', 'finder', 'favorites', 'inline', 'comparison', 'age-13', 'age-14', 'age-15', 'age-16', 'age-17']),
  recipient: new Set(['', 'teini', 'lapsi', 'ystava', 'kumppani', 'vanhempi', 'tyokaveri']),
  interest: new Set(['yllata', 'retkeily', 'ruoka', 'musiikki', 'kirjat', 'puutarha', 'korut', 'pelaaminen',
    'liikunta', 'kahvi', 'vaatteet', 'kauneus', 'lautapelit', 'koti', 'lemmikit', 'elamykset', 'kalastus', 'askartelu']),
  type: new Set(['', 'esine', 'elamys', 'syotava', 'aineeton', 'itse', 'kortti']),
  reason: new Set(['load', 'filter', 'recovery', 'history', 'shuffle', 'more']),
  budget: new Set([15, 20, 30, 35, 50, 75, 100, 150, 300]),
  budget_mode: new Set(['max', 'band'])
};
const itemEvents = new Set(['gift_view', 'affiliate_click', 'gift_save', 'gift_remove', 'finder_first_result_view']);

export function validEvent(event) {
  if (!event || Array.isArray(event) || typeof event !== 'object' ||
      Object.keys(event).some(key => !fields.has(key)) || event.version !== 1 ||
      !names.has(event.name) || !pages.has(event.page)) return false;
  if ('viewport' in event && !['compact', 'wide'].includes(event.viewport)) return false;
  if (event.name === 'kids_filter') {
    return ['/lahja-lapselle/','/lahja-7-vuotiaalle/','/lahja-10-vuotiaalle/'].includes(event.page) &&
      Object.keys(event).every(k => ['version','name','page','viewport'].includes(k));
  }
  if (event.name === 'experience_filter' || event.name === 'split_result') {
    const path = event.name === 'experience_filter' ? '/elamyslahjat/' : '/yhteislahjalaskuri/';
    return event.page === path && Object.keys(event).every(k => ['version','name','page','viewport'].includes(k));
  }
  if (Object.hasOwn(studioPages,event.page)) {
    return (event.name === 'page_view' || studioPages[event.page].includes(event.name)) &&
      Object.keys(event).every(k => ['version','name','page','viewport'].includes(k));
  }
  if (Object.values(studioPages).flat().includes(event.name)) return false;
  if (event.name === 'page_view' || event.name === 'compare_open') {
    const tool = [choicePage, voucherPage].includes(event.page);
    return (tool || (event.name === 'page_view' && giftPages.has(event.page))) &&
      Object.keys(event).every(k => ['version','name','page','viewport'].includes(k));
  }
  // Tool events can carry only fixed format/template values or a reviewed public
  // example ID. A user's card content can never become an accepted field value.
  if (event.name === 'voucher_preview' || event.name === 'voucher_export') {
    return Object.keys(event).every(key => voucherFields.has(key)) && event.page === voucherPage &&
      event.surface === 'voucher' &&
      (event.name === 'voucher_preview' ? !('format' in event) : ['pdf', 'png'].includes(event.format)) &&
      ['joulu', 'syntymapaiva', 'hetki', 'klassinen', 'illallinen', 'elamys', 'kahdelle', 'lapset'].includes(event.template);
  }
  if (event.name === 'card_text_copy' || event.name === 'card_text_open') {
    return Object.keys(event).every(key => cardFields.has(key)) && event.surface === 'article' &&
      typeof event.snippet_id === 'string' && Object.hasOwn(eventCardTexts, event.snippet_id) &&
      eventCardTexts[event.snippet_id] === event.page;
  }
  if (!giftPages.has(event.page) || !enums.surface.has(event.surface) ||
      ['format', 'template', 'snippet_id'].some(key => key in event)) return false;
  if ('source_guide' in event && !guideSlugs.has(event.source_guide)) return false;
  if ('idea_id' in event && !ideas.has(event.idea_id)) return false;
  if (itemEvents.has(event.name) && !ideas.has(event.idea_id)) return false;
  for (const [key, options] of Object.entries(enums)) {
    if (key in event && !options.has(event[key])) return false;
  }
  for (const key of ['matched_count', 'shown_count']) {
    if (key in event && (!Number.isInteger(event[key]) || event[key] < 0 || event[key] > 1000)) return false;
  }
  if ('today' in event && typeof event.today !== 'boolean') return false;
  if (event.placement === 'quick-picks' && event.page.startsWith('/blog/')) return false;
  if (event.placement === 'teen-more' && (event.surface !== 'guide' ||
      !['/lahja-teinille/', '/joululahja-teinille/'].includes(event.page))) return false;
  if (teenPlacements.has(event.placement) && (event.page !== '/lahja-teinille/' || event.surface !== 'guide')) return false;
  if (event.placement === 'favorite-compare' && (event.page !== '/' || event.surface !== 'favorites')) return false;
  if (event.name === 'favorite_compare') {
    return event.surface === 'favorites' && event.page === '/' && [2,3].includes(event.shown_count) &&
      Object.keys(event).every(k => ['version','name','page','surface','shown_count','source_guide','viewport'].includes(k));
  }
  if (event.name === 'teen_age' || event.name === 'teen_results') {
    if (!teenPlacements.has(event.placement)) return false;
    const allowed = ['version','name','page','surface','placement','source_guide','viewport'];
    if (event.name === 'teen_age') return event.placement !== 'teen-any' && Object.keys(event).every(k => allowed.includes(k));
    return Object.keys(event).every(k => allowed.includes(k) || ['budget','interest','matched_count','shown_count','reason'].includes(k))
      && ['filter','more'].includes(event.reason) && teenInterests.has(event.interest)
      && (!('budget' in event) || [20,30,50,100].includes(event.budget))
      && Number.isInteger(event.matched_count) && Number.isInteger(event.shown_count)
      && event.shown_count <= 3 && event.shown_count <= event.matched_count;
  }
  if (event.name === 'finder_results' && (!Number.isInteger(event.matched_count) ||
      !Number.isInteger(event.shown_count) || !enums.reason.has(event.reason))) return false;
  if (event.name === 'guide_finder_open' && (event.page === '/' || event.surface !== 'guide' ||
      !enums.recipient.has(event.recipient) || !enums.budget.has(event.budget) || !enums.interest.has(event.interest))) return false;
  if (['finder_start', 'finder_first_result_view'].includes(event.name) &&
      (event.page !== '/' || event.surface !== 'finder')) return false;
  return true;
}

const respond = status => new Response(null, {status, headers: {
  'cache-control': 'no-store', 'x-robots-tag': 'noindex', 'allow': 'POST'
}});

export async function collectEvent(request, log = event => console.log(event)) {
  if (request.method !== 'POST') return respond(405);
  const url = new URL(request.url);
  if (url.search || request.headers.get('origin') !== url.origin ||
      (request.headers.has('sec-fetch-site') && request.headers.get('sec-fetch-site') !== 'same-origin')) return respond(403);
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return respond(415);
  if (Number(request.headers.get('content-length')) > 2048) return respond(413);
  // Bound streamed bodies too; Content-Length is optional and not trusted.
  const reader = request.body?.getReader();
  if (!reader) return respond(400);
  const chunks = [];
  let bytes = 0;
  try {
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 2048) {
        await reader.cancel();
        return respond(413);
      }
      chunks.push(value);
    }
    const buffer = new Uint8Array(bytes);
    let offset = 0;
    for (const chunk of chunks) { buffer.set(chunk, offset); offset += chunk.byteLength; }
    const event = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(buffer));
    if (!validEvent(event)) return respond(400);
    // Only the validated event is logged, never headers, URLs or the raw body.
    log({message: 'lahjaideaamo_event', ...event});
    return respond(204);
  } catch {
    return respond(400);
  }
}
