// Two languages, one site. The language of a page is its URL: English at the root (where it has always
// been), French under /fr/. Nothing is stored on the device and nobody is redirected by their browser's
// language: a link is the only thing that changes language (docs/DECISIONS.md, 2026-12-08, "French").
import { ROUTES } from './routes';

export type Lang = 'en' | 'fr';
export const LANGS: readonly Lang[] = ['en', 'fr'];

/** What goes in <html lang>, hreflang and structured data. */
export const HTML_LANG: Record<Lang, string> = { en: 'en-CA', fr: 'fr-CA' };
export const OG_LOCALE: Record<Lang, string> = { en: 'en_CA', fr: 'fr_CA' };

/** The language of a path: French under /fr/, English everywhere else. */
export const langOf = (pathname: string): Lang => (pathname === '/fr' || pathname.startsWith('/fr/') ? 'fr' : 'en');

/** The language of the page a browser script runs on. */
export const pageLang = (): Lang => (typeof document !== 'undefined' && document.documentElement.lang.toLowerCase().startsWith('fr') ? 'fr' : 'en');

const FR_TO_EN = new Map(Object.entries(ROUTES).map(([en, fr]) => [fr, en]));

/** Split "/path/?q#h" into the path and the rest. */
function split(to: string): [string, string] {
  const i = to.search(/[?#]/);
  return i < 0 ? [to, ''] : [to.slice(0, i), to.slice(i)];
}

/**
 * The address of a page in a language, from its English path (the key every link in the code uses):
 * `link('fr', '/fhsa-calculator/#room')` is `/fr/calculateur-celiapp/#room`. A path with no French
 * page stops the build, so a French page can never link to an English one by accident.
 */
export function link(lang: Lang, to: string): string {
  if (lang === 'en' || !to.startsWith('/')) return to;
  const [path, rest] = split(to);
  const fr = ROUTES[path];
  if (!fr) throw new Error(`i18n: no French page for ${path} (add it to src/lib/i18n/routes.ts)`);
  return fr + rest;
}

/** The English path of any page path, in either language (undefined when the path is not a page). */
export function englishPath(pathname: string): string | undefined {
  if (langOf(pathname) === 'en') return pathname in ROUTES ? pathname : undefined;
  return FR_TO_EN.get(pathname);
}

/** The same page in the other language, or undefined when it has none (the 404 page). */
export function alternate(pathname: string): { lang: Lang; href: string } | undefined {
  const en = englishPath(pathname);
  if (!en) return undefined;
  return langOf(pathname) === 'en' ? { lang: 'fr', href: ROUTES[en] } : { lang: 'en', href: en };
}

/** Pick the copy for a language. `fr` must have the shape of `en`, so a missing French string is a type error. */
export const pickLang = <T>(lang: Lang, en: T, fr: T): T => (lang === 'fr' ? fr : en);
