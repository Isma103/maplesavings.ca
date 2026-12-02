import type { APIRoute } from 'astro';

// Same URL as v1 (/sitemap.xml) so Search Console keeps working.
// `lastmod` is the day each page last changed: src/lib/updated.ts, or a guide's own `updated`.
// A page with no date stops the build, so a new page can't ship with a made-up one.
const pages = import.meta.glob('./**/*.astro', { eager: false });

export const GET: APIRoute = async () => {
  const { PROVINCES } = await import('../lib/tax/engine');
  const { PROVINCE_SLUGS } = await import('../lib/site');
  const { UPDATED, PROVINCE_PAGES_UPDATED, isIsoDay } = await import('../lib/updated');
  const guides = import.meta.glob<{ default: { updated?: string } }>('../content/pages/blog__*.json', { eager: true });
  const dates = new Map<string, string | undefined>();
  for (const key of Object.keys(pages)) {
    if (key.includes('[') || key.includes('404')) continue;
    const p = key.replace('./', '/').replace(/index\.astro$/, '').replace(/\.astro$/, '/');
    dates.set(p, UPDATED[p]);
  }
  for (const code of PROVINCES) dates.set(`/${PROVINCE_SLUGS[code]}/`, PROVINCE_PAGES_UPDATED);
  for (const [key, mod] of Object.entries(guides)) {
    const slug = key.match(/blog__(.+)\.json$/)![1];
    dates.set(`/blog/${slug}/`, mod.default.updated);
  }
  const today = new Date().toISOString().slice(0, 10);
  for (const [p, d] of dates) {
    if (!d || !isIsoDay(d)) throw new Error(`sitemap: ${p} has no valid updated date (src/lib/updated.ts or the guide's JSON)`);
    if (d > today) throw new Error(`sitemap: ${p} is dated ${d}, after today (${today})`);
  }
  const provincePaths = new Set(PROVINCES.map((c) => `/${PROVINCE_SLUGS[c]}/`));
  const priority = (p: string) => (p === '/' ? '1.0' : /calculator|take-home|tax-refund|capital-gains/.test(p) ? '0.9' : p.startsWith('/blog/') ? '0.7' : provincePaths.has(p) ? '0.8' : '0.4');
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...dates.keys()].sort().map((p) => `  <url><loc>https://maplesavings.ca${p}</loc><lastmod>${dates.get(p)}</lastmod><priority>${priority(p)}</priority></url>`).join('\n')}
</urlset>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
