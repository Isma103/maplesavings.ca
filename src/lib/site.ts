import { PROVINCES, PROVINCE_NAMES, type Province } from './tax/engine';

export const SITE = {
  name: 'MapleSavings',
  url: 'https://maplesavings.ca',
  description: 'Free Canadian tax calculators for the 2026 tax year: see what an RRSP or FHSA contribution saves you, your take-home pay, refund and marginal rate in every province.',
  contactEmail: 'contact@maplesavings.ca',
};

/** The account a page or a plan is about. It sets the accent colour only (see `[data-world]` in src/styles/global.css). */
export type World = 'sun' | 'pine' | 'lake' | 'maple' | 'paper';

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
  termsUrl: 'https://help.wealthsimple.com/hc/en-ca/articles/19646567019035-Wealthsimple-Referral-Bonus-Promotion-2026',
  termsChecked: 'December 8, 2026',
};

/** The code in the link, for anyone who signs up in the Wealthsimple app instead of through the link.
 *  It can be entered in the app (gift icon, Invite friends, Enter referral code) before the first deposit,
 *  or within 7 days after it; after that, Wealthsimple asks you to contact its support. Sources: the terms
 *  ("Establishment of Referral Relationship") and Wealthsimple's "Confirm your referral" (updated
 *  November 26, 2026), both read December 8, 2026. */
export const REFERRAL_CODE = REFERRAL.href.slice(REFERRAL.href.lastIndexOf('/') + 1);

/** The disclosure itself, said before every referral button, in the same block (Ad Standards' disclosure
 *  guidelines: before the link). Short, so the button stays on a phone's screen; the terms follow the button. */
export const REFERRAL_BEFORE = 'This is our referral link: MapleSavings earns a bonus if you open and fund an account through it.';

/** The referral terms in one paragraph, shown after the closing band's button. Source: REFERRAL.termsUrl. */
export const REFERRAL_FINE_PRINT = `If you’re new to Wealthsimple, you and MapleSavings each get $${REFERRAL.bonus} after you deposit $${REFERRAL.minDeposit} or more from outside Wealthsimple within ${REFERRAL.fundingDays} days and leave it there. It’s paid into a Wealthsimple chequing account (if you don’t have one, you have ${REFERRAL.chequingDays} days from Wealthsimple’s notice to open one) and must stay at Wealthsimple ${REFERRAL.holdDays} days. Opening is free; managed portfolios charge a yearly fee.`;

/** The same terms in two parts: the sentence shown right after the button, then the conditions. */
export const REFERRAL_LEAD = `If you’re new to Wealthsimple and deposit $${REFERRAL.minDeposit} or more from outside Wealthsimple within ${REFERRAL.fundingDays} days, you and MapleSavings each get $${REFERRAL.bonus}.`;
export const REFERRAL_CONDITIONS = [
  'You need to be new to Wealthsimple, a Canadian resident and the age of majority in your province.',
  `The ${REFERRAL.fundingDays} days start when you sign up with the link, or when you enter the code in the app (deposits made in the 7 days before you enter it count too). Money you take back out in that time is subtracted from the $${REFERRAL.minDeposit}.`,
  `The $${REFERRAL.bonus} is paid into a Wealthsimple chequing account and has to stay at Wealthsimple for ${REFERRAL.holdDays} days. If you don’t have a chequing account, you have ${REFERRAL.chequingDays} days from Wealthsimple’s notice to open one, or the bonus is forfeited.`,
  'Opening an account is free. Managed portfolios charge a yearly management fee.',
  'The bonus doesn’t change your tax saving, which is the same at any bank or investing app.',
  'Wealthsimple’s terms say a bonus like this has tax implications in most cases and that it issues no tax slip for a bonus paid to a non-registered account, so any reporting is up to you.',
];

export const DISCLOSURE_SHORT =
  'MapleSavings earns a referral bonus if you open a Wealthsimple account through our link. It costs you nothing and never changes a calculation.';

export const PROVINCE_SLUGS: Record<Province, string> = {
  AB: 'alberta', BC: 'bc', MB: 'manitoba', NB: 'new-brunswick', NL: 'newfoundland', NS: 'nova-scotia',
  NT: 'northwest-territories', NU: 'nunavut', ON: 'ontario', PE: 'pei', QC: 'quebec', SK: 'saskatchewan', YT: 'yukon',
};

export const PROVINCE_LINKS = PROVINCES.map((code) => ({ code, name: PROVINCE_NAMES[code], href: `/${PROVINCE_SLUGS[code]}/` }));

/** The first four are the plan and the three accounts; the rest are about pay, tax and growth. The header groups them that way. */
export const ACCOUNT_TOOLS = 4;
export const CALCULATORS = [
  { href: '/', name: 'Your savings plan', short: 'Savings plan', tag: 'maple', blurb: 'One sentence about you: which account to use first, and what it does to your tax.' },
  { href: '/fhsa-calculator/', name: 'FHSA calculator', short: 'FHSA', tag: 'fhsa', blurb: 'Your FHSA room with carry-forward, and the tax your contribution saves.' },
  { href: '/rrsp-calculator/', name: 'RRSP calculator', short: 'RRSP', tag: 'rrsp', blurb: 'What an RRSP contribution takes off your tax, and how much room you have.' },
  { href: '/tfsa-calculator/', name: 'TFSA room calculator', short: 'TFSA', tag: 'tfsa', blurb: 'Your room since you turned 18, and what a withdrawal gives back.' },
  { href: '/take-home-pay/', name: 'Take-home pay', short: 'Take-home pay', tag: 'maple', blurb: 'What lands in your account after tax, CPP or QPP, and EI.' },
  { href: '/tax-refund/', name: 'Tax refund estimator', short: 'Tax refund', tag: 'maple', blurb: 'Whether you get money back or owe, from what’s on your slips.' },
  { href: '/capital-gains/', name: 'Capital gains tax', short: 'Capital gains', tag: 'maple', blurb: 'Tax on a gain from stocks, ETFs, crypto or property.' },
  { href: '/investment-calculator/', name: 'Investment growth', short: 'Investment growth', tag: 'maple', blurb: 'What regular savings could grow into, or what a goal takes.' },
] as const;

export const NAV = [
  { href: '/#which-account', label: 'The three accounts' },
  { href: '/blog/', label: 'Guides' },
  { href: '/methodology/', label: 'How we calculate' },
];

/** Plain answers about Wealthsimple for someone about to open their first account. Every claim is from
 *  Wealthsimple's published terms (checked December 1 and 8, 2026) or CRA rules. Shown beside every next-step button. */
export const WEALTHSIMPLE_FAQ: { q: string; a: string }[] = [
  { q: 'What is Wealthsimple?', a: 'A Canadian online investing company with an app and website. You can open an RRSP, FHSA or TFSA there without visiting a branch.' },
  { q: 'Is my money protected?', a: 'Investment accounts are held by Wealthsimple Investments Inc., a member of the Canadian Investment Regulatory Organization (CIRO), and protected by the Canadian Investor Protection Fund (CIPF), within its limits, if the firm fails. Cash in a Registered Savings Account is covered by CDIC instead, up to $100,000, through partner banks. Neither covers investment losses, and crypto isn’t covered.' },
  { q: 'Do I need a lot of money or investing experience?', a: 'No. There’s no fee to open an account, you choose how much to add, and you can keep it as cash while you learn. If you want help, a managed portfolio picks and manages the investments for you, for a yearly management fee.' },
  { q: 'How does the $25 bonus work?', a: `If you’re new to Wealthsimple, sign up through our link and deposit or transfer at least $${REFERRAL.minDeposit} from outside Wealthsimple within ${REFERRAL.fundingDays} days, and don’t take it back out, you and MapleSavings each get $${REFERRAL.bonus}. It’s paid into a Wealthsimple chequing account (you have ${REFERRAL.chequingDays} days to open one if you don’t have it) and has to stay at Wealthsimple for ${REFERRAL.holdDays} days. Wealthsimple’s terms apply and can change.` },
  { q: 'Can I sign up in the Wealthsimple app instead?', a: `Yes. In the app, tap the gift icon, then Invite friends, then Enter referral code, and type our code, ${REFERRAL_CODE}. Enter it before your first deposit or within 7 days after it. After that, you’d have to ask Wealthsimple’s support to add the referral, which it can’t promise once 30 days have passed since your first deposit. The same conditions apply.` },
  { q: 'Do I have to use Wealthsimple?', a: 'No. Most banks and investing apps offer RRSPs, FHSAs and TFSAs, and the tax rules are the same wherever you open one. We point to Wealthsimple because it’s simple to start online, and we say clearly that we earn a referral bonus.' },
];
