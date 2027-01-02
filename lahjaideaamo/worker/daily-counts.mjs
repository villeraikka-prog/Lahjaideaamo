// Private Worker binding only. Store counters, never requests, raw events or IDs of visitors.
const metrics = new Set(['page_view', 'gift_view', 'affiliate_click', 'gift_save', 'gift_remove', 'teen_age', 'teen_results', 'favorite_compare', 'compare_open',
  'finder_start','finder_results','finder_first_result_view','voucher_preview','voucher_export',
  'kids_filter','experience_filter','split_result','card_text_copy','card_text_open','tool_start','card_png','card_pdf','card_send','text_copy','text_transfer']);
const dayMs = 86400000;
const day = ms => new Date(ms).toISOString().slice(0, 10);

export function countDaily(env, ctx, event) {
  if (!env.DAILY_COUNTS || !metrics.has(event.name)) return;
  const {name, page, placement = '', idea_id = '', viewport = '', format = ''} = event;
  ctx.waitUntil((async () => {
    const store = env.DAILY_COUNTS.get(env.DAILY_COUNTS.idFromName('commerce'));
    const response = await store.fetch('https://counter.invalid/', {
      method: 'POST', body: JSON.stringify({name, page, placement, idea_id, viewport, format})
    });
    if (!response.ok) throw Error('Counter unavailable');
  })().catch(() => console.warn('daily_count_failed')));
}

// The binding receives only fields allowlisted by collectEvent. No public read route.
// Use Cloudflare Data Studio with the named object "commerce" for authorized exports.
export class DailyCounts {
  constructor(ctx) {
    this.storage = ctx.storage;
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS totals (
      day TEXT NOT NULL, page TEXT NOT NULL, name TEXT NOT NULL,
      placement TEXT NOT NULL, idea_id TEXT NOT NULL, n INTEGER NOT NULL,
      PRIMARY KEY(day,page,name,placement,idea_id)
    ) WITHOUT ROWID`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS by_layout (
      day TEXT NOT NULL, page TEXT NOT NULL, name TEXT NOT NULL, viewport TEXT NOT NULL,
      format TEXT NOT NULL, n INTEGER NOT NULL,
      PRIMARY KEY(day,page,name,viewport,format)
    ) WITHOUT ROWID`);
  }

  async fetch(request) {
    if (request.method !== 'POST') return new Response(null, {status: 405});
    const {name, page, placement, idea_id, viewport, format} = await request.json();
    if (!metrics.has(name) || !['','compact','wide'].includes(viewport) || !['','pdf','png'].includes(format)) return new Response(null, {status: 400});
    const today = day(Date.now());
    this.sql.exec(`INSERT INTO totals(day,page,name,placement,idea_id,n) VALUES (?,?,?,?,?,1)
      ON CONFLICT(day,page,name,placement,idea_id) DO UPDATE SET n = n + 1`,
    today, page, name, placement, idea_id);
    this.sql.exec(`INSERT INTO by_layout(day,page,name,viewport,format,n) VALUES (?,?,?,?,?,1)
      ON CONFLICT(day,page,name,viewport,format) DO UPDATE SET n = n + 1`,
    today, page, name, viewport, format);
    if (await this.storage.getAlarm() === null) await this.nextDay();
    return new Response(null, {status: 204});
  }

  nextDay() {
    return this.storage.setAlarm((Math.floor(Date.now() / dayMs) + 1) * dayMs);
  }

  async alarm() {
    this.sql.exec('DELETE FROM by_layout WHERE day < ?', day(Date.now() - 89 * dayMs));
    this.sql.exec('DELETE FROM totals WHERE day < ?', day(Date.now() - 89 * dayMs));
    if (this.sql.exec('SELECT 1 FROM totals LIMIT 1').toArray().length) await this.nextDay();
  }
}
