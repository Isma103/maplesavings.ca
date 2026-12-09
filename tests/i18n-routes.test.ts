// The route map (src/lib/i18n/routes.ts) against the files: every English page has a French address,
// every French address is unique and under /fr/, every French route file is a thin wrapper of the right
// English page, and scripts/fr-pending.json lists exactly the English pages whose French page is not
// written yet (scripts/check-dist.mjs holds the build to the same list).
import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { ROUTES, PROVINCE_SLUGS_EN, PROVINCE_SLUGS_FR, GUIDE_SLUGS } from '../src/lib/i18n/routes';
import { englishPath } from '../src/lib/i18n';

const PAGES = new URL('../src/pages/', import.meta.url);
const files = readdirSync(PAGES, { recursive: true }).map((f) => f.split('\\').join('/')).filter((f) => f.endsWith('.astro'));
const pathOf = (file: string) => '/' + file.replace(/index\.astro$/, '').replace(/\.astro$/, '/');

/** Every English page, found the way the sitemap finds them: page files, province pages, JSON guides. */
function englishPages(): string[] {
  const out = files.filter((f) => !f.startsWith('fr/') && !f.includes('[') && f !== '404.astro').map(pathOf);
  out.push(...Object.values(PROVINCE_SLUGS_EN).map((s) => `/${s}/`));
  const content = readdirSync(new URL('../src/content/pages/', import.meta.url));
  out.push(...content.filter((f) => /^blog__.+\.json$/.test(f)).map((f) => `/blog/${f.slice(6, -5)}/`));
  return out.sort();
}

const DYNAMIC_FR = new Set(['fr/[province].astro', 'fr/guides/[slug].astro']);
const frFiles = files.filter((f) => f.startsWith('fr/'));

describe('route map', () => {
  it('every English page has exactly one French address, and every key is an English page', () => {
    expect(Object.keys(ROUTES).sort()).toEqual(englishPages());
  });

  it('French addresses are unique, under /fr/, with a trailing slash, and without accents', () => {
    const fr = Object.values(ROUTES);
    expect(new Set(fr).size).toBe(fr.length);
    for (const p of fr) {
      expect(p, p).toMatch(/^\/fr\/([a-z0-9-]+\/)*$/);
    }
    expect(Object.keys(PROVINCE_SLUGS_FR).sort()).toEqual(Object.keys(PROVINCE_SLUGS_EN).sort());
    expect(Object.keys(GUIDE_SLUGS).every((s) => ROUTES[`/blog/${s}/`])).toBe(true);
  });

  it('every file under src/pages/fr/ is a French address, rendering its English page', () => {
    const french = new Set(Object.values(ROUTES));
    for (const file of frFiles) {
      if (file.includes('[')) {
        expect(DYNAMIC_FR.has(file), `${file}: a new dynamic French route must be listed in src/lib/i18n/built.ts and here`).toBe(true);
        continue;
      }
      const frPath = pathOf(file);
      expect(french.has(frPath), `${file} → ${frPath} is not in src/lib/i18n/routes.ts`).toBe(true);
      // A thin wrapper: imports the English page file and renders it
      const src = readFileSync(new URL(file, PAGES), 'utf8');
      const imp = src.match(/import\s+\w+\s+from\s+'([^']+\.astro)'/);
      expect(imp, `${file} should import its English page`).toBeTruthy();
      const target = new URL(imp![1], new URL(file, PAGES)).href.slice(PAGES.href.length);
      expect(pathOf(target), `${file} renders ${target}`).toBe(englishPath(frPath));
    }
  });
});

describe('scripts/fr-pending.json', () => {
  const pending: string[] = JSON.parse(readFileSync(new URL('../scripts/fr-pending.json', import.meta.url), 'utf8'));
  const built = new Set(frFiles.filter((f) => !f.includes('[')).map(pathOf));
  const dynamic = (frPath: string) =>
    (frFiles.includes('fr/[province].astro') && Object.values(PROVINCE_SLUGS_FR).some((s) => frPath === `/fr/${s}/`)) ||
    (frFiles.includes('fr/guides/[slug].astro') && frPath.startsWith('/fr/guides/') && frPath !== '/fr/guides/' &&
      existsSync(new URL(`../src/content/pages/fr/blog__${Object.keys(GUIDE_SLUGS).find((k) => `/fr/guides/${GUIDE_SLUGS[k]}/` === frPath)}.json`, import.meta.url)));

  it('lists English pages only, once each', () => {
    expect(new Set(pending).size).toBe(pending.length);
    for (const p of pending) expect(ROUTES[p], `${p} is not an English page`).toBeTruthy();
  });

  it('lists exactly the English pages whose French page is not written yet', () => {
    for (const [en, fr] of Object.entries(ROUTES)) {
      const written = built.has(fr) || dynamic(fr);
      expect(pending.includes(en), `${en} (${fr}) ${written ? 'has a French page: remove it from the list' : 'has no French page: list it'}`).toBe(!written);
    }
  });
});
