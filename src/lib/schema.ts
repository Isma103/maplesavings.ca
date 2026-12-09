// Structured data shared by the calculator pages. Only facts that are true of every visit: free,
// no account, runs in the browser. No ratings or reviews (we have none).
import { SITE } from './site';
import { link, HTML_LANG, type Lang } from './i18n';
import { en } from '../copy/chrome.en';
import { fr } from '../copy/chrome.fr';

/** `path` is the page's English path; in French the markup gives the French address and language. */
export function appLd(name: string, path: string, description: string, lang: Lang = 'en') {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name,
    description,
    url: new URL(link(lang, path), SITE.url).href,
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Any',
    browserRequirements: lang === 'fr' ? 'Nécessite JavaScript' : 'Requires JavaScript',
    isAccessibleForFree: true,
    inLanguage: HTML_LANG[lang],
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'CAD' },
    publisher: { '@type': 'Organization', name: 'MapleSavings', url: SITE.url },
  };
}

/** Home → this page, for Base (markup) and Masthead (what a visitor sees). */
export const calcCrumbs = (label: string, lang: Lang = 'en') => [{ href: link(lang, '/'), label: (lang === 'fr' ? fr : en).article.home }, { label }];
