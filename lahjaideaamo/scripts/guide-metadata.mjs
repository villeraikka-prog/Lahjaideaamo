// The committed sitemap records substantive guide updates. Use the same date
// in the visible byline and Article data, never the build time.
function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) return false;
  const parsed = new Date(value + 'T00:00:00Z');
  return Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

export function guideModificationDates(sitemap, origin) {
  const dates = new Map();
  for (const [, entry] of sitemap.matchAll(/<url\b[^>]*>([\s\S]*?)<\/url>/g)) {
    const location = entry.match(/<loc>\s*([^<]+)\s*<\/loc>/)?.[1]?.trim();
    const date = entry.match(/<lastmod>\s*([^<]+)\s*<\/lastmod>/)?.[1]?.trim();
    const url = new URL(location);
    if (url.origin !== origin || !validDate(date)) throw new Error('Invalid guide metadata: ' + location);
    const slug = url.pathname.replace(/^\/+|\/+$/g, '');
    if (dates.has(slug)) throw new Error('Duplicate guide metadata: ' + slug);
    dates.set(slug, date);
  }
  return dates;
}

export function fillGuideMetadata(html, { lastModified, image, origin }) {
  if (!validDate(lastModified)) throw new Error('A substantive guide modification date is required.');
  const [year, month, day] = lastModified.split('-');
  let result = html.replace(
    /(Päivitetty\s*<time\b[^>]*\bdatetime=")[^"]+("[^>]*>)[\s\S]*?(<\/time>)/g,
    (_, before, middle, after) => before + lastModified + middle + Number(day) + '.' + Number(month) + '.' + year + after
  );
  // Only attach a known editorial image when it is actually shown on this page.
  const visibleImage = image?.startsWith('/') && result.includes('src="' + image + '"')
    ? new URL(image, origin).href : null;
  result = result.replace(/(<script\b[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g,
    (script, start, json, end) => {
      const data = JSON.parse(json);
      let changed = false;
      const visit = node => {
        if (!node || typeof node !== 'object') return;
        if (Array.isArray(node)) { node.forEach(visit); return; }
        const types = [node['@type']].flat();
        if (types.some(type => ['Article', 'BlogPosting', 'NewsArticle'].includes(type))) {
          if (node.datePublished?.slice(0, 10) > lastModified) throw new Error('A guide update cannot precede publication.');
          if (node.dateModified !== lastModified) { node.dateModified = lastModified; changed = true; }
          if (visibleImage && node.image !== visibleImage) { node.image = visibleImage; changed = true; }
        }
        if (node['@graph']) visit(node['@graph']);
      };
      visit(data);
      return changed ? start + '\n' + JSON.stringify(data, null, 2).replaceAll('<', '\\u003c') + '\n  ' + end : script;
    });
  return result;
}
