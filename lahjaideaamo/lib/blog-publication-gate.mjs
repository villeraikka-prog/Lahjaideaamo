import { blogSlug } from './blog-routing.mjs';

// The local manifest selects publications. A provider's publication event does not.
// This technical boundary does not assert that a person has reviewed the content.
export function publicationPlan(editorialIndex, deliveries) {
  if (!Array.isArray(editorialIndex)) throw new TypeError('Editorial index must be an array.');
  if (!Array.isArray(deliveries)) throw new TypeError('Deliveries must be an array.');

  const localSlugs = new Set();
  for (const article of editorialIndex) {
    if (!article || typeof article !== 'object' || Array.isArray(article) || typeof article.slug !== 'string') {
      throw new TypeError('Each editorial article must have a string slug.');
    }
    const slug = blogSlug(article.slug);
    if (slug !== article.slug) throw new Error('Editorial slug must already be lowercase NFC: ' + article.slug);
    if (localSlugs.has(slug)) throw new Error('Duplicate editorial slug: ' + slug);
    localSlugs.add(slug);
  }

  // Keep unknown or malformed deliveries pending, without merging their content.
  const pendingDeliveries = deliveries.filter(delivery => !localSlugs.has(delivery?.article?.slug));
  return { articles: editorialIndex, pendingDeliveries };
}
