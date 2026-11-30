import { createHash, timingSafeEqual } from 'node:crypto';
import { blogSlug, siteHosts } from '../lib/blog-routing.mjs';
import { storeDelivery } from '../lib/blog-deliveries.mjs';

const maxArticleBytes = 1_000_000;

async function startBuild(url) {
  const result = await fetch(url, { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(12000) });
  if (!result.ok || !(await result.json()).job?.id) throw new Error('Build was not queued.');
}

export function webhookHandler({ env = process.env, store = storeDelivery, deploy = startBuild, now = () => new Date() } = {}) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const fail = (status, error) => res.status(status).json({ success: false, error });
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return fail(405, 'Use POST.');
    }
    const secretHash = env.BABYLOVEGROWTH_WEBHOOK_SECRET_SHA256?.trim() || '';
    if (env.VERCEL_ENV !== 'production' || !/^[0-9a-f]{64}$/i.test(secretHash) || !env.BLOG_DEPLOY_HOOK) {
      return fail(503, 'Publishing is not configured.');
    }
    const authorization = req.headers.authorization;
    const token = (typeof authorization === 'string' ? authorization.match(/^Bearer (.+)$/i)?.[1] : null)
      ?? req.headers['x-api-key'];
    if (typeof token !== 'string' || !timingSafeEqual(createHash('sha256').update(token).digest(), Buffer.from(secretHash, 'hex'))) {
      return fail(401, 'Invalid credentials.');
    }
    if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return fail(415, 'Send JSON.');
    if (Number(req.headers['content-length']) > maxArticleBytes) return fail(413, 'Article is too large.');

    let article;
    try {
      const data = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!data || data.published !== true || data.status !== 'published') return fail(400, 'Expected a publication event.');
      if (!Number.isSafeInteger(data.id) || data.id < 1 || typeof data.slug !== 'string' ||
          typeof data.title !== 'string' || !data.title.trim() || data.title.length > 500 ||
          typeof data.content_html !== 'string' || !data.content_html.trim()) {
        return fail(400, 'Invalid article.');
      }
      if (Buffer.byteLength(data.content_html) > maxArticleBytes) return fail(413, 'Article is too large.');
      if (data.orgWebsite && !siteHosts.has(new URL(data.orgWebsite).hostname)) return fail(400, 'Wrong website.');
      article = {
        id: data.id, slug: blogSlug(data.slug), title: data.title, content_html: data.content_html,
        meta_description: data.metaDescription, excerpt: data.excerpt,
        hero_image_url: data.featureImageEnabled === false ? '' : data.heroImageUrl,
        hero_image_alt: data.heroImageAlt, languageCode: data.languageCode || data.lang,
        published_at: now().toISOString()
      };
    } catch {
      return fail(400, 'Invalid article.');
    }
    try {
      await store(article.id, article);
      // A retry must queue the build even when the previous attempt already saved the article.
      await deploy(env.BLOG_DEPLOY_HOOK.trim());
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error('Blog publication failed', error.name);
      return fail(503, 'Unable to queue publication. Please retry.');
    }
  };
}

export default webhookHandler();
