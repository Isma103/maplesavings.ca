import { describe, expect, it } from 'vitest';
import vercelConfig from '../vercel.json';

// vercel.json applies its headers to every response on a path, 404s included. On 2026-12-03 a 404
// for a new /_astro/ file, served for a moment right after a deploy, was kept for a year by Cloudflare
// and by browsers ("max-age=31536000, immutable"): they lost the analytics script. So no layer may keep
// an /_astro/ answer for long: browsers 10 minutes (pages in one visit still reuse the files),
// Cloudflare not at all (Vercel's own CDN caches, and is cleared on each deploy).
describe('hosting headers', () => {
  const config = vercelConfig as { headers: { source: string; headers: { key: string; value: string }[] }[] };
  const astro = config.headers.find((h) => h.source === '/_astro/(.*)');

  it('lets browsers keep build files for 10 minutes, never a year, so a 404 from a deploy moment heals', () => {
    expect(astro?.headers).toContainEqual({ key: 'Cache-Control', value: 'public, max-age=600' });
    expect(JSON.stringify(config)).not.toContain('immutable');
  });

  it('never lets Cloudflare store them, so a 404 from a deploy moment cannot stick', () => {
    expect(astro?.headers).toContainEqual({ key: 'Cloudflare-CDN-Cache-Control', value: 'no-store' });
  });
});
