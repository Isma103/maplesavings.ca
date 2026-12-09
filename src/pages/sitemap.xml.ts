import type { APIRoute } from 'astro';

// Same URL as v1 (/sitemap.xml) so Search Console keeps working.
// `lastmod` is the day each page last changed: src/lib/updated.ts, or a guide's own `updated`.
// A page with no date stops the build, so a new page can't ship with a made-up one.
// A French page is listed once it is built (src/lib/i18n/built.ts), with its English page's priority and date
// (never before the French site went up: dateIn in src/lib/updated.ts); both pages of a pair carry xhtml:link alternates (en-CA, fr-CA, and x-default = English).
const pages = import.meta.glob('./**/*.astro', { eager: false });

export const GET: APIRoute = async () => {
  const { PROVINCES } = await import('../lib/tax/engine');
  const { PROVINCE_SLUGS } = await import('../lib/site');
  const { UPDATED, PROVINCE_PAGES_UPDATED, isIsoDay, dateIn } = await import('../lib/updated');
  const { ROUTES } = await import('../lib/i18n/routes');
  const { FRENCH_BUILT } = await import('../lib/i18n/built');
  const guides = import.meta.glob<{ default: { updated?: string } }>('../content/pages/blog__*.json', { eager: true });
  const dates = new Map<string, string | undefined>();
  for (const key of Object.keys(pages)) {
    if (key.includes('[') || key.includes('404') || key.startsWith('./fr/')) continue;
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
  // English path → its French twin, for the pairs whose French page is built
  const pairs = new Map<string, string>();
  for (const p of dates.keys()) {
    const fr = ROUTES[p];
    if (fr && FRENCH_BUILT.has(fr)) pairs.set(p, fr);
  }
  for (const fr of FRENCH_BUILT) if (![...pairs.values()].includes(fr)) throw new Error(`sitemap: ${fr} is built but its English page is not in the sitemap`);
  const url = (p: string) => `https://maplesavings.ca${p}`;
  const alternates = (en: string) => {
    const fr = pairs.get(en);
    return fr ? `<xhtml:link rel="alternate" hreflang="en-CA" href="${url(en)}"/><xhtml:link rel="alternate" hreflang="fr-CA" href="${url(fr)}"/><xhtml:link rel="alternate" hreflang="x-default" href="${url(en)}"/>` : '';
  };
  const entries = [...dates.keys()].map((p) => ({ loc: p, en: p }));
  for (const [en, fr] of pairs) entries.push({ loc: fr, en });
  entries.sort((a, b) => (a.loc < b.loc ? -1 : a.loc > b.loc ? 1 : 0));
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.map((e) => `  <url><loc>${url(e.loc)}</loc><lastmod>${e.loc === e.en ? dates.get(e.en) : dateIn('fr', dates.get(e.en)!)}</lastmod><priority>${priority(e.en)}</priority>${alternates(e.en)}</url>`).join('\n')}
</urlset>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
