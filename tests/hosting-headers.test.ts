import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

// vercel.json applies its headers to every response on a path, 404s included. On 2026-12-03 a 404
// for a new /_astro/ file, served for a moment right after a deploy, was kept by Cloudflare under
// "max-age=31536000, immutable": browsers through that edge lost the script. Cloudflare must not
// store /_astro/ (Vercel's own CDN caches it; browsers keep the year-long cache for real files).
describe('hosting headers', () => {
  const config = JSON.parse(readFileSync('vercel.json', 'utf8')) as { headers: { source: string; headers: { key: string; value: string }[] }[] };
  const astro = config.headers.find((h) => h.source === '/_astro/(.*)');

  it('lets browsers keep hashed build files for a year', () => {
    expect(astro?.headers).toContainEqual({ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' });
  });

  it('never lets Cloudflare store them, so a 404 from a deploy moment cannot stick', () => {
    expect(astro?.headers).toContainEqual({ key: 'Cloudflare-CDN-Cache-Control', value: 'no-store' });
  });
});
