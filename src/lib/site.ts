import { PROVINCES, PROVINCE_NAMES, type Province } from './tax/engine';
import { CURRENT_YEAR } from './tax/params';
import { link, type Lang } from './i18n';
import { formatter } from './i18n/format';
import { PROVINCE_SLUGS_EN } from './i18n/routes';
import { en as siteEn, type ReferralFigures } from '../copy/site.en';
import { fr as siteFr } from '../copy/site.fr';

const copy = (lang: Lang) => (lang === 'fr' ? siteFr : siteEn);

export const SITE = {
  name: 'MapleSavings',
  url: 'https://maplesavings.ca',
  description: siteEn.description(CURRENT_YEAR),
  contactEmail: 'contact@maplesavings.ca',
};

/** The site's description in a language. */
export const siteDescription = (lang: Lang) => copy(lang).description(CURRENT_YEAR);

/** The account a page or a plan is about. It sets the accent colour only (see `[data-world]` in src/styles/global.css). */
export type World = 'sun' | 'pine' | 'lake' | 'maple' | 'paper';

const TERMS_CHECKED_ON = '2026-12-08';

/** The owner's verified Wealthsimple referral link. Keep rel="sponsored". */
export const REFERRAL = {
  href: 'https://www.wealthsimple.com/invite/E7IMSP',
  rel: 'sponsored noopener noreferrer',
  bonus: 25,
  minDeposit: 100,
  fundingDays: 30,
  holdDays: 180,
  /** A client without a Wealthsimple chequing account has this long, from Wealthsimple's first notice, to open one, or the bonus is forfeited (terms, "Application of Bonus"). */
  chequingDays: 90,
  /** The code can be entered in the app before the first deposit or up to this many days after it (terms, "Establishment of Referral Relationship"). */
  codeDays: 7,
  /** After that, Wealthsimple's support may add the referral, but can't promise it once this many days have passed since the first deposit ("Confirm your referral"). */
  supportDays: 30,
  termsUrl: 'https://help.wealthsimple.com/hc/en-ca/articles/19646567019035-Wealthsimple-Referral-Bonus-Promotion-2026',
  /** The same article in Wealthsimple's French help centre. */
  termsUrlFr: 'https://help.wealthsimple.com/hc/fr-ca/articles/19646567019035',
  /** The day the terms were last read, as YYYY-MM-DD; `termsChecked` is that day in English words. */
  termsCheckedOn: TERMS_CHECKED_ON,
  termsChecked: formatter('en').longDate(TERMS_CHECKED_ON),
};

/** The code in the link, for anyone who signs up in the Wealthsimple app instead of through the link.
 *  It can be entered in the app (gift icon, Invite friends, Enter referral code) before the first deposit,
 *  or within 7 days after it; after that, Wealthsimple asks you to contact its support. Sources: the terms
 *  ("Establishment of Referral Relationship") and Wealthsimple's "Confirm your referral" (updated
 *  November 26, 2026), both read December 8, 2026. */
export const REFERRAL_CODE = REFERRAL.href.slice(REFERRAL.href.lastIndexOf('/') + 1);

/** CDIC covers eligible deposits up to $100,000 per category, per member institution (cdic.ca). Said in the Wealthsimple questions. */
export const CDIC_LIMIT = 100_000;

const FIGURES: ReferralFigures = { ...REFERRAL, code: REFERRAL_CODE, cdicLimit: CDIC_LIMIT };

/** Everything the site says about the referral, in a language, with the figures from REFERRAL. */
export function referralCopy(lang: Lang) {
  const r = copy(lang).referral;
  const F = formatter(lang);
  return {
    /** The disclosure itself, said before every referral button, in the same block (Ad Standards' disclosure
     *  guidelines: before the link). Short, so the button stays on a phone's screen; the terms follow the button. */
    before: r.before,
    /** The referral terms in one paragraph, shown after the closing band's button. Source: REFERRAL.termsUrl. */
    finePrint: r.finePrint(FIGURES, F),
    /** The same terms in two parts: the sentence shown right after the button, then the conditions. */
    lead: r.lead(FIGURES, F),
    conditions: r.conditions(FIGURES, F),
    disclosureShort: r.disclosureShort,
    /** Plain answers about Wealthsimple for someone about to open their first account. Every claim is from
     *  Wealthsimple's published terms (checked December 1 and 8, 2026) or CRA rules. Shown beside every next-step button. */
    faq: r.faq(FIGURES, F),
    /** Wealthsimple's terms, in the page's language. */
    termsUrl: lang === 'fr' ? REFERRAL.termsUrlFr : REFERRAL.termsUrl,
    /** The day the terms were checked, in words: "December 8, 2026" / "8 décembre 2026". */
    termsChecked: F.longDate(REFERRAL.termsCheckedOn),
  };
}

// The English named exports every page used before the site had a French side. Pages that have been
// made bilingual call referralCopy(lang) instead; these stay for the ones that have not, yet.
const REFERRAL_EN = referralCopy('en');
export const REFERRAL_BEFORE = REFERRAL_EN.before;
export const REFERRAL_FINE_PRINT = REFERRAL_EN.finePrint;
export const REFERRAL_LEAD = REFERRAL_EN.lead;
export const REFERRAL_CONDITIONS = REFERRAL_EN.conditions;
export const DISCLOSURE_SHORT = REFERRAL_EN.disclosureShort;
export const WEALTHSIMPLE_FAQ: { q: string; a: string }[] = REFERRAL_EN.faq;

/** English slug of each province page. Written once, in src/lib/i18n/routes.ts. */
export const PROVINCE_SLUGS: Record<Province, string> = PROVINCE_SLUGS_EN;

/** Province and territory names in French (the names the Government of Canada and Quebec use). */
export const PROVINCE_NAMES_FR: Record<Province, string> = {
  AB: 'Alberta', BC: 'Colombie-Britannique', MB: 'Manitoba', NB: 'Nouveau-Brunswick', NL: 'Terre-Neuve-et-Labrador',
  NS: 'Nouvelle-Écosse', NT: 'Territoires du Nord-Ouest', NU: 'Nunavut', ON: 'Ontario', PE: 'Île-du-Prince-Édouard',
  QC: 'Québec', SK: 'Saskatchewan', YT: 'Yukon',
};
export const provinceName = (lang: Lang, code: Province) => (lang === 'fr' ? PROVINCE_NAMES_FR : PROVINCE_NAMES)[code];

/** Every province and territory page, named and linked in a language. */
export const provinceLinks = (lang: Lang) => PROVINCES.map((code) => ({ code, name: provinceName(lang, code), href: link(lang, `/${PROVINCE_SLUGS[code]}/`) })).sort((a, b) => (lang === 'fr' ? a.name.localeCompare(b.name, 'fr-CA') : 0));
export const PROVINCE_LINKS = provinceLinks('en');

/** The first four are the plan and the three accounts; the rest are about pay, tax and growth. The header groups them that way. */
export const ACCOUNT_TOOLS = 4;
const CALCULATOR_LIST = [
  { href: '/', tag: 'maple' },
  { href: '/fhsa-calculator/', tag: 'fhsa' },
  { href: '/rrsp-calculator/', tag: 'rrsp' },
  { href: '/tfsa-calculator/', tag: 'tfsa' },
  { href: '/take-home-pay/', tag: 'maple' },
  { href: '/tax-refund/', tag: 'maple' },
  { href: '/capital-gains/', tag: 'maple' },
  { href: '/investment-calculator/', tag: 'maple' },
] as const;

export interface Calculator { href: string; name: string; short: string; tag: 'maple' | 'fhsa' | 'rrsp' | 'tfsa'; blurb: string }
/** The calculators, named and linked in a language. */
export const calculators = (lang: Lang): Calculator[] =>
  CALCULATOR_LIST.map((c) => ({ href: link(lang, c.href), ...copy(lang).calculators[c.href], tag: c.tag }));
export const CALCULATORS = calculators('en');

/** The header's links after the calculators menu. */
export const nav = (lang: Lang) => {
  const t = copy(lang).nav;
  return [
    { href: link(lang, '/#which-account'), label: t.accounts },
    { href: link(lang, '/blog/'), label: t.guides },
    { href: link(lang, '/methodology/'), label: t.method },
  ];
};
export const NAV = nav('en');

/** Plain answers about Wealthsimple for someone about to open their first account, in a language. */
export const wealthsimpleFaq = (lang: Lang) => referralCopy(lang).faq;
