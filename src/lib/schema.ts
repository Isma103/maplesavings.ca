// Structured data shared by the calculator pages. Only facts that are true of every visit: free,
// no account, runs in the browser. No ratings or reviews (we have none).
import { SITE, ORG_ID, AUTHOR } from './site';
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
    publisher: { '@type': 'Organization', '@id': ORG_ID, name: 'MapleSavings' },
  };
}

/** An answer's HTML as plain text for search engines: a closing paragraph, list item or heading, or a line
 *  break, becomes a space, so two paragraphs never run together ("…absorb it.You also…"). */
export function plainAnswer(html: string): string {
  return html
    .replace(/<\/(p|li|h\d|dd|dt)>\s*/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    // Ordinary spaces and line breaks only: the non-breaking spaces French puts before « : ; ? ! % $ » stay
    .replace(/[ \t\r\n]+/g, ' ')
    .trim();
}

/** FAQPage markup for questions shown on the page (answers may hold HTML). Use it on every page with
 *  questions, so the stripping is the same everywhere; scripts/check-dist.mjs rejects joined sentences. */
export function faqLd(items: { q: string; a: string }[], lang: Lang = 'en') {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: HTML_LANG[lang],
    mainEntity: items.map((f) => ({ '@type': 'Question', name: plainAnswer(f.q), acceptedAnswer: { '@type': 'Answer', text: plainAnswer(f.a) } })),
  };
}

/** The guides' author: the one person who runs the site, by first name, as /about/ says (src/lib/site.ts, AUTHOR). */
export function authorLd(lang: Lang = 'en') {
  return { '@type': 'Person', name: AUTHOR.name, jobTitle: AUTHOR.jobTitle[lang], url: new URL(link(lang, '/about/'), SITE.url).href, worksFor: { '@id': ORG_ID } };
}

/** Home → this page, for Base (markup) and Masthead (what a visitor sees). */
export const calcCrumbs = (label: string, lang: Lang = 'en') => [{ href: link(lang, '/'), label: (lang === 'fr' ? fr : en).article.home }, { label }];
