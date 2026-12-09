// Which French pages the build makes: the route files under src/pages/fr/, read by Vite at build time
// (import.meta.glob, so build-time code only: Base.astro and sitemap.xml.ts, never a browser script).
// The French site is written page by page; until every page has its French twin, the sitemap and the
// hreflang links must only name French pages that exist. scripts/check-dist.mjs checks the result
// against the built files and against scripts/fr-pending.json.
import { ROUTES, PROVINCE_SLUGS_FR, GUIDE_SLUGS } from './routes';

const FILES = Object.keys(import.meta.glob('/src/pages/fr/**/*.astro'));
const FRENCH_GUIDE_JSON = Object.keys(import.meta.glob('/src/content/pages/fr/blog__*.json'));

/** Route files with a [parameter]: the French pages each one builds. A new one must be taught here. */
const DYNAMIC: Record<string, () => string[]> = {
  '/src/pages/fr/[province].astro': () => Object.values(PROVINCE_SLUGS_FR).map((s) => `/fr/${s}/`),
  // Guides written as JSON: one French page per French JSON file (src/content/pages/fr/blog__<english slug>.json).
  '/src/pages/fr/guides/[slug].astro': () => FRENCH_GUIDE_JSON.map((f) => `/fr/guides/${GUIDE_SLUGS[f.match(/blog__(.+)\.json$/)![1]]}/`),
};

/** "/src/pages/fr/a-propos.astro" → "/fr/a-propos/"; "/src/pages/fr/index.astro" → "/fr/". */
export const pathOfFile = (file: string) => file.replace(/^\/src\/pages/, '').replace(/index\.astro$/, '').replace(/\.astro$/, '/');

function builtPaths(): Set<string> {
  const out = new Set<string>();
  const french = new Set(Object.values(ROUTES));
  for (const file of FILES) {
    const paths = file.includes('[') ? DYNAMIC[file]?.() : [pathOfFile(file)];
    if (!paths) throw new Error(`i18n: ${file} has a [parameter]; list the pages it builds in src/lib/i18n/built.ts`);
    for (const p of paths) {
      if (!french.has(p)) throw new Error(`i18n: ${file} builds ${p}, which is not a French path in src/lib/i18n/routes.ts`);
      out.add(p);
    }
  }
  return out;
}

/** The French paths the build makes. */
export const FRENCH_BUILT: ReadonlySet<string> = builtPaths();

/** Whether a French path is built (an English path always is). */
export const isBuilt = (path: string) => !path.startsWith('/fr/') || FRENCH_BUILT.has(path);
