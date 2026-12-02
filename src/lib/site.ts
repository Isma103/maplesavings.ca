import { PROVINCES, PROVINCE_NAMES, type Province } from './tax/engine';

export const SITE = {
  name: 'MapleSavings',
  url: 'https://maplesavings.ca',
  description: 'Free Canadian tax calculators for the 2026 tax year: see what an RRSP or FHSA contribution saves you, your take-home pay, refund and marginal rate in every province.',
  contactEmail: 'contact.maplesavings@gmail.com',
};

/** Colour worlds (see src/styles/global.css). One per account, maple for tax tools, paper for reading. */
export type World = 'sun' | 'pine' | 'lake' | 'maple' | 'paper';
/** The field colour of each world, for <meta name="theme-color">. Keep in step with global.css. */
export const WORLD_COLOURS: Record<World, string> = { sun: '#f8c230', pine: '#136a4c', lake: '#2457c5', maple: '#c03820', paper: '#f6f5f1' };

/** The owner's verified Wealthsimple referral link. Keep rel="sponsored". */
export const REFERRAL = {
  href: 'https://www.wealthsimple.com/invite/E7IMSP',
  rel: 'sponsored noopener noreferrer',
  bonus: 25,
  minDeposit: 100,
  fundingDays: 30,
  holdDays: 180,
  termsUrl: 'https://help.wealthsimple.com/hc/en-ca/articles/19646567019035-Wealthsimple-Referral-Bonus-Promotion-2026',
  termsChecked: 'December 1, 2026',
};

/** One-line referral terms shown under every referral button. Source: REFERRAL.termsUrl. */
export const REFERRAL_FINE_PRINT = `Referral link. If you’re new to Wealthsimple, you and MapleSavings each get $${REFERRAL.bonus} after you deposit $${REFERRAL.minDeposit} or more from outside Wealthsimple within ${REFERRAL.fundingDays} days. It’s paid into a Wealthsimple chequing account and must stay there ${REFERRAL.holdDays} days. Opening is free; managed portfolios charge a yearly fee.`;

/** The same terms in two parts: the sentence everyone should read before the click, then the conditions. */
export const REFERRAL_LEAD = `This is our referral link. If you’re new to Wealthsimple and deposit $${REFERRAL.minDeposit} or more within ${REFERRAL.fundingDays} days, you and MapleSavings each get $${REFERRAL.bonus}.`;
export const REFERRAL_CONDITIONS = [
  'You need to be new to Wealthsimple, a Canadian resident and the age of majority in your province.',
  `The $${REFERRAL.minDeposit} has to come from outside Wealthsimple, within ${REFERRAL.fundingDays} days of signing up.`,
  `The $${REFERRAL.bonus} is paid into a Wealthsimple chequing account and has to stay there for ${REFERRAL.holdDays} days.`,
  'Opening an account is free. Managed portfolios charge a yearly management fee.',
  'The bonus doesn’t change your tax saving, which is the same at any bank or investing app.',
];

export const DISCLOSURE_SHORT =
  'MapleSavings earns a referral bonus if you open a Wealthsimple account through our link. It costs you nothing and never changes a calculation.';

export const PROVINCE_SLUGS: Record<Province, string> = {
  AB: 'alberta', BC: 'bc', MB: 'manitoba', NB: 'new-brunswick', NL: 'newfoundland', NS: 'nova-scotia',
  NT: 'northwest-territories', NU: 'nunavut', ON: 'ontario', PE: 'pei', QC: 'quebec', SK: 'saskatchewan', YT: 'yukon',
};

export const PROVINCE_LINKS = PROVINCES.map((code) => ({ code, name: PROVINCE_NAMES[code], href: `/${PROVINCE_SLUGS[code]}/` }));

export const CALCULATORS = [
  { href: '/', name: 'Your savings plan', short: 'Savings plan', tag: 'maple', blurb: 'One sentence about you: which account to use first, and what it does to your tax.' },
  { href: '/rrsp-calculator/', name: 'RRSP calculator', short: 'RRSP', tag: 'rrsp', blurb: 'What an RRSP contribution takes off your tax, and how much room you have.' },
  { href: '/fhsa-calculator/', name: 'FHSA calculator', short: 'FHSA', tag: 'fhsa', blurb: 'Your FHSA room with carry-forward, and the tax your contribution saves.' },
  { href: '/tfsa-calculator/', name: 'TFSA room calculator', short: 'TFSA', tag: 'tfsa', blurb: 'The room you have built up since you turned 18, and what a withdrawal gives back.' },
  { href: '/take-home-pay/', name: 'Take-home pay', short: 'Take-home pay', tag: 'maple', blurb: 'What lands in your account after tax, CPP or QPP and EI, per year, month and pay cheque.' },
  { href: '/tax-refund/', name: 'Tax refund estimator', short: 'Tax refund', tag: 'maple', blurb: 'Whether you get money back or owe, from what’s on your slips.' },
  { href: '/capital-gains/', name: 'Capital gains tax', short: 'Capital gains', tag: 'maple', blurb: 'Tax on a gain from stocks, ETFs, crypto or property.' },
  { href: '/investment-calculator/', name: 'Investment growth', short: 'Investment growth', tag: 'maple', blurb: 'What regular savings could grow into, or what a goal takes.' },
] as const;

export const NAV = [
  { href: '/#which-account', label: 'The three accounts' },
  { href: '/blog/', label: 'Guides' },
  { href: '/methodology/', label: 'How we calculate' },
];
