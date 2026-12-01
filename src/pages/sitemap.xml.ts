import type { APIRoute } from 'astro';

// Same URL as v1 (/sitemap.xml) so Search Console keeps working.
const pages = import.meta.glob('./**/*.astro', { eager: false });

export const GET: APIRoute = async () => {
  const { PROVINCES } = await import('../lib/tax/engine');
  const { PROVINCE_SLUGS } = await import('../lib/site');
  const files = await import.meta.glob('../content/pages/blog__*.json');
  const paths = new Set<string>();
  for (const key of Object.keys(pages)) {
    if (key.includes('[') || key.includes('404')) continue;
    const p = key.replace('./', '/').replace(/index\.astro$/, '').replace(/\.astro$/, '/');
    paths.add(p);
  }
  for (const code of PROVINCES) paths.add(`/${PROVINCE_SLUGS[code]}/`);
  for (const key of Object.keys(files)) {
    const slug = key.match(/blog__(.+)\.json$/)![1];
    paths.add(`/blog/${slug}/`);
  }
  const priority = (p: string) => (p === '/' ? '1.0' : /calculator|take-home|tax-refund|capital-gains/.test(p) ? '0.9' : p.startsWith('/blog/') ? '0.7' : PROVINCES.some((c) => `/${PROVINCE_SLUGS[c]}/` === p) ? '0.8' : '0.4');
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...paths].sort().map((p) => `  <url><loc>https://maplesavings.ca${p}</loc><lastmod>2026-12-01</lastmod><priority>${priority(p)}</priority></url>`).join('\n')}
</urlset>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
