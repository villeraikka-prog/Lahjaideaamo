import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const siteOrigin = "https://ilmaiskierrokset.pages.dev";
const indexNowEndpoint = "https://api.indexnow.org/indexnow";

export function parseSitemapUrls(xml, expectedOrigin = siteOrigin) {
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());
  if (!urls.length) throw new Error("sitemap.xml contains no <loc> URLs");
  if (new Set(urls).size !== urls.length) throw new Error("sitemap.xml contains duplicate URLs");

  for (const value of urls) {
    const url = new URL(value);
    if (url.origin !== expectedOrigin || url.protocol !== "https:" || url.search || url.hash) {
      throw new Error(`Refusing non-canonical or off-host URL in sitemap: ${value}`);
    }
  }
  return urls;
}

export function buildIndexNowPayload({ urls, key, host = new URL(siteOrigin).host }) {
  if (!/^[A-Za-z0-9-]{8,128}$/.test(key)) throw new Error("IndexNow key must be 8–128 letters, numbers, or hyphens");
  if (!urls.length) throw new Error("At least one canonical URL is required");
  for (const value of urls) {
    const url = new URL(value);
    if (url.host !== host || url.protocol !== "https:" || url.search || url.hash) {
      throw new Error(`Refusing URL outside the verified canonical host: ${value}`);
    }
  }

  return {
    host,
    key,
    keyLocation: `https://${host}/${key}.txt`,
    urlList: [...urls]
  };
}

async function findKey() {
  const names = (await readdir(projectRoot)).filter((name) => /^[A-Za-z0-9-]{8,128}\.txt$/.test(name));
  const matches = [];
  for (const name of names) {
    const key = name.slice(0, -4);
    if ((await readFile(path.join(projectRoot, name), "utf8")).trim() === key) matches.push(key);
  }
  if (matches.length !== 1) throw new Error(`Expected exactly one matching root IndexNow key file; found ${matches.length}`);
  return matches[0];
}

async function main() {
  const args = process.argv.slice(2);
  if (args.some((arg) => arg !== "--dry-run") || args.filter((arg) => arg === "--dry-run").length > 1) {
    throw new Error("Usage: node scripts/submit-indexnow.mjs [--dry-run]");
  }

  const [xml, key] = await Promise.all([
    readFile(path.join(projectRoot, "sitemap.xml"), "utf8"),
    findKey()
  ]);
  const payload = buildIndexNowPayload({ urls: parseSitemapUrls(xml), key });

  if (args.includes("--dry-run")) {
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
    return;
  }

  const response = await fetch(indexNowEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload)
  });
  const responseText = await response.text();
  if (response.status !== 200 && response.status !== 202) {
    throw new Error(`IndexNow returned HTTP ${response.status}${responseText ? `: ${responseText}` : ""}`);
  }
  process.stdout.write(`IndexNow accepted ${payload.urlList.length} URL(s): HTTP ${response.status}${responseText ? ` — ${responseText}` : ""}\n`);
}

const invokedPath = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : "";
if (invokedPath === import.meta.url) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
