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

export async function storeDelivery(id, article) {
  const path = prefix + id + '.json';
  for (let attempt = 0; attempt < 4; attempt++) {
    const current = await readRecord(path);
    const value = { id, article: { ...article, published_at: current?.value.article.published_at || article.published_at } };
    const json = JSON.stringify(value);
    if (current && JSON.stringify(current.value) === json) return;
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
