// Tells IndexNow (Bing, and the engines that share its index: Copilot, DuckDuckGo, Yandex, Seznam,
// Naver) which pages are new or changed, so they are crawled within hours instead of whenever the
// sitemap is next read. No account: the key below is public by design; the file
// public/<key>.txt proves we own the host. Nothing but public page addresses is sent.
//
// Run after a deploy is live (deploy-maplesavings skill):
//   node scripts/indexnow.mjs                 every URL in the live sitemap
//   node scripts/indexnow.mjs tfsa-calculator/ blog/rrsp-deadline/   (paths without the leading
//   slash, which Git Bash would turn into a Windows path, or full https://maplesavings.ca/ addresses)
// Send changed pages only, and not on every small edit: engines may slow down a site that resubmits
// unchanged pages over and over.
export const KEY = 'e283d83297c012797e128e9d9ad05d52';
const HOST = 'maplesavings.ca';
const ORIGIN = `https://${HOST}`;

async function sitemapUrls() {
  const res = await fetch(`${ORIGIN}/sitemap.xml`);
  if (!res.ok) throw new Error(`sitemap: HTTP ${res.status}`);
  return [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

async function main() {
  const args = process.argv.slice(2);
  const urls = args.length ? args.map((p) => new URL(p, ORIGIN).href) : await sitemapUrls();
  if (urls.some((u) => new URL(u).host !== HOST)) throw new Error('only maplesavings.ca addresses can be sent');
  const keyFile = await fetch(`${ORIGIN}/${KEY}.txt`);
  if (!keyFile.ok || (await keyFile.text()).trim() !== KEY) throw new Error('the key file is not live yet: deploy first');
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${ORIGIN}/${KEY}.txt`, urlList: urls }),
  });
  // 200: received; 202: received, key check pending; 4xx: something to fix (see indexnow.org/documentation)
  console.log(`IndexNow: HTTP ${res.status} for ${urls.length} URL${urls.length === 1 ? '' : 's'}`);
  if (res.status >= 400) process.exitCode = 1;
}

import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(e.message); process.exitCode = 1; });
}
