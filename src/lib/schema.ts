// Structured data shared by the calculator pages. Only facts that are true of every visit: free,
// no account, runs in the browser. No ratings or reviews (we have none).
import { SITE } from './site';

export function appLd(name: string, path: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name,
    description,
    url: new URL(path, SITE.url).href,
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    isAccessibleForFree: true,
    inLanguage: 'en-CA',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'CAD' },
    publisher: { '@type': 'Organization', name: 'MapleSavings', url: SITE.url },
  };
}

/** Home → this page, for Base (markup) and Masthead (what a visitor sees). */
export const calcCrumbs = (label: string) => [{ href: '/', label: 'Home' }, { label }];
