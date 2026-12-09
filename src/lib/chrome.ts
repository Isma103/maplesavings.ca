// One import for the shared components and layouts: the site's data (./site), the language helpers
// (./i18n), the dates (./updated) and the words of the chrome (../copy/chrome.*.ts).
//
// Why one module: Astro inlines each page's CSS in an order computed from the position of every import
// in the module graph (a component's <style> is its last import). Giving a component with a <style> one
// more import moves its CSS within every page that uses it, which changes the English pages
// (scripts/compare-dist.mjs reports it). So a component swaps an import it already had for this one,
// and a component that had none takes it with `await import('../lib/chrome')` (dynamic imports are not
// counted). The same holds for a page with its own <style>: load its copy with `await import()`.
import { en as chromeEn } from '../copy/chrome.en';
import { fr as chromeFr } from '../copy/chrome.fr';
import { en as menuEn } from '../copy/menu.en';
import { fr as menuFr } from '../copy/menu.fr';
import type { Lang } from './i18n';

export * from './site';
export { langOf, link, alternate, englishPath, pickLang, HTML_LANG, OG_LOCALE, type Lang } from './i18n';
export { formatter } from './i18n/format';
export { UPDATED, FR_LAUNCH, dateIn } from './updated';
export { CURRENT_YEAR, YEARS } from './tax/params';
export { faqLd, authorLd, appLd } from './schema';

/** The words of the header, footer, page tops, cards and 404 page, in a language. */
export const chromeCopy = (lang: Lang) => (lang === 'fr' ? chromeFr : chromeEn);
/** The phone menu button's name (open / close), in a language. */
export const menuCopy = (lang: Lang) => (lang === 'fr' ? menuFr : menuEn);
