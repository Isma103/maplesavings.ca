// Every page of the site, as its English path and its French path. This is the one place a French
// address is written: links are built from it (`link()` in ./index.ts), the language switch and the
// hreflang pairs read it, the sitemap lists both sides, and tests/i18n-routes.test.ts and
// scripts/check-dist.mjs fail when a page is built in one language and not the other.
//
// French slugs use the words people search with in Quebec (REER, CELI, CELIAPP, salaire net), without
// accents so the addresses survive being typed or pasted anywhere.
import type { Province } from '../tax/engine';

/** English slug of each province page (the same values as PROVINCE_SLUGS in ../site.ts, which reads this). */
export const PROVINCE_SLUGS_EN: Record<Province, string> = {
  AB: 'alberta', BC: 'bc', MB: 'manitoba', NB: 'new-brunswick', NL: 'newfoundland', NS: 'nova-scotia',
  NT: 'northwest-territories', NU: 'nunavut', ON: 'ontario', PE: 'pei', QC: 'quebec', SK: 'saskatchewan', YT: 'yukon',
};
export const PROVINCE_SLUGS_FR: Record<Province, string> = {
  AB: 'alberta', BC: 'colombie-britannique', MB: 'manitoba', NB: 'nouveau-brunswick', NL: 'terre-neuve-et-labrador', NS: 'nouvelle-ecosse',
  NT: 'territoires-du-nord-ouest', NU: 'nunavut', ON: 'ontario', PE: 'ile-du-prince-edouard', QC: 'quebec', SK: 'saskatchewan', YT: 'yukon',
};

/** Guides: English slug under /blog/ → French slug under /fr/guides/. */
export const GUIDE_SLUGS: Record<string, string> = {
  'fhsa-deadline': 'date-limite-celiapp',
  'rrsp-deadline': 'date-limite-reer',
  'tax-filing-deadline': 'date-limite-impot',
  'rrsp-tax-refund': 'remboursement-impot-reer',
  'rrsp-tfsa-fhsa-limits': 'plafonds-reer-celi-celiapp',
  'tax-brackets-canada-2025': 'paliers-imposition-canada-2025',
  'tax-brackets-canada-2026': 'paliers-imposition-canada-2026',
  'tax-brackets-canada-2027': 'paliers-imposition-canada-2027',
  'how-to-reduce-taxes-canada': 'reduire-ses-impots-canada',
  'marginal-tax-rate-explained': 'taux-marginal-imposition',
  'rrsp-vs-fhsa': 'reer-ou-celiapp',
};

const PAGES: Record<string, string> = {
  '/': '/fr/',
  '/fhsa-calculator/': '/fr/calculateur-celiapp/',
  '/rrsp-calculator/': '/fr/calculateur-reer/',
  '/tfsa-calculator/': '/fr/calculateur-celi/',
  '/take-home-pay/': '/fr/salaire-net/',
  '/tax-refund/': '/fr/remboursement-impot/',
  '/capital-gains/': '/fr/gain-en-capital/',
  '/investment-calculator/': '/fr/calculateur-placement/',
  '/blog/': '/fr/guides/',
  '/about/': '/fr/a-propos/',
  '/methodology/': '/fr/methodologie/',
  '/disclosure/': '/fr/divulgation/',
  '/privacy/': '/fr/confidentialite/',
  '/terms/': '/fr/conditions/',
};

/** English path → French path, for every page. */
export const ROUTES: Record<string, string> = {
  ...PAGES,
  ...Object.fromEntries(Object.entries(GUIDE_SLUGS).map(([en, fr]) => [`/blog/${en}/`, `/fr/guides/${fr}/`])),
  ...Object.fromEntries((Object.keys(PROVINCE_SLUGS_EN) as Province[]).map((c) => [`/${PROVINCE_SLUGS_EN[c]}/`, `/fr/${PROVINCE_SLUGS_FR[c]}/`])),
};
