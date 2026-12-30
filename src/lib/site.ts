import { PROVINCES, type Province } from './tax/engine';
import { PROVINCE_NAMES_FR, provinceName } from './province-name';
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

/** The share image of every page, in its language: the home page's first screen with its example plan, drawn from the
 *  built site by scripts/og-image.mjs (1200 x 630). Base.astro gives it to Open Graph and X, Article.astro to the
 *  Article markup. */
export const SHARE_IMAGE = { en: '/og-image.png', fr: '/og-image-fr.png' } as const;

/** The structured-data identities every page refers to (Organization and WebSite nodes, in src/layouts/Base.astro). */
export const ORG_ID = `${SITE.url}/#organization`;
export const WEBSITE_ID = `${SITE.url}/#website`;

/** Who writes the guides, as /about/ says it (first name and role only, published with the owner's agreement,
 *  v12.1). The Article markup's author (src/lib/schema.ts). To stop naming him, change it here and on /about/. */
export const AUTHOR = { name: 'Ismail', jobTitle: { en: 'Accounting student', fr: 'Étudiant en comptabilité' } } as const;

/** The site's description in a language. */
export const siteDescription = (lang: Lang) => copy(lang).description(CURRENT_YEAR);

/** The account a page or a plan is about. It sets the accent colour only (see `[data-world]` in src/styles/global.css). */
export type World = 'sun' | 'pine' | 'lake' | 'maple' | 'paper';

const TERMS_CHECKED_ON = '2026-12-30';

/** The owner's verified Wealthsimple referral link. Keep rel="sponsored". */
export const REFERRAL = {
  href: 'https://www.wealthsimple.com/invite/E7IMSP',
  rel: 'sponsored noopener noreferrer',
  /** Since December 17, 2026 each bonus (the new client's and the referrer's, drawn separately) is a random amount in this
   *  range (terms, "Determination of Bonus Amount"). The flat $25 promotion closed on December 16, 2026. */
  bonusMin: 10,
  bonusMax: 5_000,
  /** What most bonuses are, and their share: "Approximately 89% of Bonuses will be $10 or $15". */
  bonusUsual: [10, 15] as const,
  bonusUsualShare: 0.89,
  minDeposit: 100,
  fundingDays: 30,
  holdDays: 180,
  /** From the day a bonus is issued, the client has this long to reveal it in the app and have a Wealthsimple chequing account, or it expires (terms, "Reveal" and "Application of Bonus"). */
  claimDays: 90,
  /** The code can be entered in the app before the first deposit or up to this many days after it (terms, "Establishment of Referral Relationship"). */
  codeDays: 7,
  /** After that, Wealthsimple's support may add the referral, but can't promise it once this many days have passed since the first deposit ("Confirm your referral"). */
  supportDays: 30,
  /** Wealthsimple reimburses another institution's transfer-out fee only when a single account transfer is at least this much (terms: "equal to or greater than $25,000 in a single account transfer"). */
  transferFeeRefundMin: 25_000,
  /** Yearly management fee of a managed portfolio, by client tier: Generation "as low as 0.2%", Core 0.50% (Wealthsimple's managed-investing fee schedule, plus the funds' own MER). */
  managedFeeMin: 0.002,
  managedFeeMax: 0.005,
  /** Currency conversion fee on trading US-listed securities from a Canadian-dollar self-directed account: "1.5%" /
   *  « 1,5 % » in Wealthsimple's self-directed fee schedule (tradeFeesUrl, both languages, read 2026-12-09). Said in the
   *  fine print after the closing band's button, in the fees answer and on /disclosure/. Crypto's fee (0.5% plus a spread)
   *  is not said: the site sends no one to crypto. */
  usTradeFxFee: 0.015,
  /** Wealthsimple's fee schedules, managed investing, in each language. Re-read with the terms (feesCheckedOn). */
  feesUrl: 'https://www.wealthsimple.com/en-ca/legal/fees/invest',
  feesUrlFr: 'https://www.wealthsimple.com/fr-ca/legal/fees/invest',
  /** The day the managed-investing fee schedules were last read, as YYYY-MM-DD. */
  feesCheckedOn: '2026-12-08',
  /** Wealthsimple's self-directed (Trade) fee schedule, in each language: the source of usTradeFxFee. */
  tradeFeesUrl: 'https://www.wealthsimple.com/en-ca/legal/fees/trade',
  tradeFeesUrlFr: 'https://www.wealthsimple.com/fr-ca/legal/fees/trade',
  /** The day the self-directed fee schedules were last read, as YYYY-MM-DD. */
  tradeFeesCheckedOn: '2026-12-09',
  termsUrl: 'https://help.wealthsimple.com/hc/en-ca/articles/59924120241307-Wealthsimple-Variable-Referral-Rewards-Promotion',
  /** The same article in Wealthsimple's French help centre. */
  termsUrlFr: 'https://help.wealthsimple.com/hc/fr-ca/articles/59924120241307',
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

/** CDIC covers the cash in Wealthsimple's Registered Savings Accounts up to $100,000 per account holder, per category,
 *  counted across all of them together ("How we keep your money safe", read 2026-12-08). Said in the Wealthsimple questions. */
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

/** English slug of each province page. Written once, in src/lib/i18n/routes.ts. */
export const PROVINCE_SLUGS: Record<Province, string> = PROVINCE_SLUGS_EN;

/** Province and territory names in each language: src/lib/province-name.ts. */
export { PROVINCE_NAMES_FR, provinceName };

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
