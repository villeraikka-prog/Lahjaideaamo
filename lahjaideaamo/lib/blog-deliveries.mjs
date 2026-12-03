import { get, list, put, BlobPreconditionFailedError } from '@vercel/blob';

const prefix = 'blog/publications/';

async function readRecord(path) {
  const blob = await get(path, { access: 'private', useCache: false });
  if (!blob) return null;
  return { value: await new Response(blob.stream).json(), etag: blob.blob.etag };
}

export async function readDeliveries() {
  const records = [];
  let cursor;
  do {
    const page = await list({ prefix, cursor, limit: 100 });
    for (const { pathname } of page.blobs) {
      const record = await readRecord(pathname);
      if (!record) throw new Error('Blog publication changed during the build. Retry the build.');
      records.push(record.value);
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return records;
}

export function nextDelivery(id, article, previous) {
  const saved = { ...article, published_at: previous?.published_at ?? article.published_at };
  if (previous) {
    const { modified_at, ...priorContent } = previous;
    if (JSON.stringify(priorContent) === JSON.stringify(saved)) return null;
    saved.modified_at = article.published_at;
  }
  return { id, article: saved };
}

export async function storeDelivery(id, article) {
  const path = prefix + id + '.json';
  for (let attempt = 0; attempt < 4; attempt++) {
    const current = await readRecord(path);
    const value = nextDelivery(id, article, current?.value.article);
    if (!value) return;
    const json = JSON.stringify(value);
    try {
      await put(path, json, {
        access: 'private', addRandomSuffix: false, contentType: 'application/json',
        ...(current ? { ifMatch: current.etag } : { allowOverwrite: false })
      });
      return;
    } catch (error) {
      if (!(error instanceof BlobPreconditionFailedError) && (current || !(await readRecord(path)))) throw error;
    }
  }
  throw new Error('Concurrent blog deliveries. Retry.');
}
