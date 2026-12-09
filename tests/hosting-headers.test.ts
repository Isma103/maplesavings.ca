import { describe, expect, it } from 'vitest';
import vercelConfig from '../vercel.json';
import { ROUTES } from '../src/lib/i18n/routes';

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

// Short links for Instagram: /ig for the bio and /r/<film> for one film (MapleGrowth's requests of
// 2026-12-02 and 2026-12-06). Only our own film ID travels, and it becomes the visit's utm_content.
describe('short links', () => {
  const redirects = (vercelConfig as unknown as { redirects: { source: string; destination: string; permanent: boolean }[] }).redirects;
  // The first rule that matches wins, as on Vercel. A source is a path with one optional ":name(pattern)" part.
  const follow = (path: string): string | undefined => {
    for (const r of redirects) {
      const m = /^(.*?):(\w+)\((.+)\)(\/?)$/.exec(r.source);
      if (!m) { if (r.source === path) return r.destination; continue; }
      const hit = new RegExp('^' + m[1] + '(' + m[3] + ')' + m[4] + '$').exec(path);
      if (hit) return r.destination.replace(':' + m[2], hit[1]);
    }
    return undefined;
  };
  const TAGS = '?utm_source=instagram&utm_medium=social&utm_campaign=always-on&utm_content=';

  it('sends the bio link to the home page, tagged', () => {
    for (const p of ['/ig', '/ig/']) expect(follow(p)).toBe('/' + TAGS + 'bio');
  });

  it('sends each film to its page, with the film as the tag', () => {
    for (const end of ['', '/']) {
      expect(follow('/r/v021' + end)).toBe('/' + TAGS + 'v021-link');
      expect(follow('/r/v023' + end)).toBe('/take-home-pay/' + TAGS + 'v023-link');
      expect(follow('/r/v029' + end)).toBe('/take-home-pay/' + TAGS + 'v029-link');
      expect(follow('/r/v032' + end)).toBe('/investment-calculator/' + TAGS + 'v032-link');
      expect(follow('/r/v999' + end)).toBe('/' + TAGS + 'v999-link');
    }
  });

  it('redirects nothing that is not a film ID', () => {
    for (const p of ['/r/', '/r/abc', '/r/v12', '/r/v1234', '/r/V021', '/r/v021/x', '/r/../admin', '/igx']) expect(follow(p)).toBeUndefined();
  });

  it('is permanent, stays on this site and ends on a page with a trailing slash', () => {
    for (const r of redirects.filter((x) => /^\/(ig|r)\b/.test(x.source))) {
      expect(r.permanent).toBe(true);
      expect(r.destination).toMatch(/^\/(take-home-pay\/|investment-calculator\/)?\?utm_source=instagram&/);
    }
  });
});

// Addresses people guess or type from the other language (technical review, fix 12, 2026-12-09): each one answered
// 404. Added only: no page of the site moves. Each source is written with its trailing slash (Vercel adds the slash
// first), is not a page of the site, and leads in one hop to a page that is.
describe('redirect safety nets', () => {
  const redirects = (vercelConfig as unknown as { redirects: { source: string; destination: string; permanent: boolean }[] }).redirects;
  const nets = redirects.filter((r) => !/^\/(ig|r)\b/.test(r.source));
  const pages = new Set([...Object.keys(ROUTES), ...Object.values(ROUTES)]);

  it('sends each guessed address to its page', () => {
    const to = Object.fromEntries(nets.map((r) => [r.source, r.destination]));
    expect(to).toEqual({
      '/fr/blog/': '/fr/guides/',
      '/fr/fhsa-calculator/': '/fr/calculateur-celiapp/',
      '/fr/rrsp-calculator/': '/fr/calculateur-reer/',
      '/fr/tfsa-calculator/': '/fr/calculateur-celi/',
      '/fr/take-home-pay/': '/fr/salaire-net/',
      '/fr/tax-refund/': '/fr/remboursement-impot/',
      '/fr/capital-gains/': '/fr/gain-en-capital/',
      '/fr/investment-calculator/': '/fr/calculateur-placement/',
      '/british-columbia/': '/bc/',
      // The long names (wave-1 SEO review N2): both answered 404 on production on 2026-12-09
      '/prince-edward-island/': '/pei/',
      '/newfoundland-and-labrador/': '/newfoundland/',
    });
  });

  it('is permanent, never shadows a page and lands on one in one hop', () => {
    for (const r of nets) {
      expect(r.permanent).toBe(true);
      expect(r.source.endsWith('/'), r.source).toBe(true);
      expect(pages.has(r.source), `${r.source} is a page of the site`).toBe(false);
      expect(pages.has(r.destination), `${r.destination} is not a page of the site`).toBe(true);
    }
  });
});
