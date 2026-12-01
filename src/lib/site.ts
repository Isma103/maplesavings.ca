import { PROVINCES, PROVINCE_NAMES, type Province } from './tax/engine';

export const SITE = {
  name: 'MapleSavings',
  url: 'https://maplesavings.ca',
  description: 'Free Canadian tax calculators for the 2026 tax year: see what an RRSP or FHSA contribution saves you, your take-home pay, refund and marginal rate in every province.',
  contactEmail: 'contact.maplesavings@gmail.com',
};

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
export const REFERRAL_FINE_PRINT = `Referral link. If you’re new to Wealthsimple, you and MapleSavings each get ${REFERRAL.bonus} after you deposit ${REFERRAL.minDeposit}+ from outside Wealthsimple within ${REFERRAL.fundingDays} days. It’s paid into a Wealthsimple chequing account and must stay there ${REFERRAL.holdDays} days. Opening is free; managed portfolios charge a yearly fee.`;

export const DISCLOSURE_SHORT =
  'MapleSavings earns a referral bonus if you open a Wealthsimple account through our link. It costs you nothing and never changes a calculation.';

export const PROVINCE_SLUGS: Record<Province, string> = {
  AB: 'alberta', BC: 'bc', MB: 'manitoba', NB: 'new-brunswick', NL: 'newfoundland', NS: 'nova-scotia',
  NT: 'northwest-territories', NU: 'nunavut', ON: 'ontario', PE: 'pei', QC: 'quebec', SK: 'saskatchewan', YT: 'yukon',
};

export const PROVINCE_LINKS = PROVINCES.map((code) => ({ code, name: PROVINCE_NAMES[code], href: `/${PROVINCE_SLUGS[code]}/` }));

export const CALCULATORS = [
  { href: '/', name: 'RRSP + FHSA tax savings', short: 'Tax savings', blurb: 'See what this year’s contributions take off your tax bill, bracket by bracket.' },
  { href: '/rrsp-calculator/', name: 'RRSP calculator', short: 'RRSP', blurb: 'Your RRSP deduction limit, tax refund and the cost of each contribution after tax.' },
  { href: '/fhsa-calculator/', name: 'FHSA calculator', short: 'FHSA', blurb: 'Contribution room, carry-forward and the tax your FHSA deduction saves.' },
  { href: '/take-home-pay/', name: 'Take-home pay', short: 'Take-home pay', blurb: 'Net pay after tax, CPP or QPP, EI and QPIP, per year, month and pay cheque.' },
  { href: '/tax-refund/', name: 'Tax refund estimator', short: 'Tax refund', blurb: 'Estimate your refund or balance owing with income, deductions and credits.' },
  { href: '/capital-gains/', name: 'Capital gains tax', short: 'Capital gains', blurb: 'Tax on a gain from stocks, ETFs, crypto or property at the 50% inclusion rate.' },
  { href: '/investment-calculator/', name: 'Investment growth', short: 'Investment growth', blurb: 'Compound growth with regular contributions, and what a target takes.' },
] as const;

export const NAV = [
  { href: '/#which-account', label: 'Which account?' },
  { href: '/rrsp-calculator/', label: 'RRSP' },
  { href: '/fhsa-calculator/', label: 'FHSA' },
  { href: '/take-home-pay/', label: 'Take-home pay' },
  { href: '/tax-refund/', label: 'Tax refund' },
  { href: '/blog/', label: 'Guides' },
];
