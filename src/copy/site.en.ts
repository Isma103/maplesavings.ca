// The words of the site's shared data (src/lib/site.ts): what each calculator is called, the main
// navigation, and everything the site says about the Wealthsimple referral. No figure is typed here:
// the bonus, the deposit, the days and the code come in as `r` (from REFERRAL in src/lib/site.ts) and are
// written with `F` (formatter(lang)), so both languages always state the same terms.
// The French twin is ./site.fr.ts; TypeScript refuses it if it lacks anything this file has.
import type { Formatter } from '../lib/i18n/format';

/** The referral terms and other figures the copy states, all from src/lib/site.ts. */
export interface ReferralFigures {
  /** The bonus is drawn at random between these (dollars); most are one of `bonusUsual`, `bonusUsualShare` of them. */
  bonusMin: number;
  bonusMax: number;
  bonusUsual: readonly [number, number];
  bonusUsualShare: number;
  minDeposit: number;
  fundingDays: number;
  holdDays: number;
  /** Days from the bonus being issued to reveal it and have a chequing account. */
  claimDays: number;
  /** Days after the first deposit during which the code can still be entered in the app. */
  codeDays: number;
  /** Days after the first deposit after which Wealthsimple's support can't promise to add a referral. */
  supportDays: number;
  /** The referral code (E7IMSP). */
  code: string;
  /** CDIC coverage of the cash in all of a person's Registered Savings Accounts together (dollars). */
  cdicLimit: number;
  /** A single account transfer of at least this much gets the other institution's transfer-out fee reimbursed (dollars). */
  transferFeeRefundMin: number;
  /** Yearly management fee of a managed portfolio, lowest and highest client status (shares: 0.002 is 0.2%). */
  managedFeeMin: number;
  managedFeeMax: number;
  /** Currency conversion fee on US-listed shares bought from a Canadian-dollar self-directed account (share). */
  usTradeFxFee: number;
}
type R = ReferralFigures;

/** The calculators, keyed by their English path (the header, footer and 404 page list them in this order). */
const calculators = {
  '/': { name: 'Your savings plan', short: 'Savings plan', blurb: 'One sentence about you: which account your plan starts with, and what it does to your tax.' },
  '/fhsa-calculator/': { name: 'FHSA calculator', short: 'FHSA', blurb: 'How much you can put in an FHSA, the first-home account, and the tax it saves.' },
  '/rrsp-calculator/': { name: 'RRSP calculator', short: 'RRSP', blurb: 'What money put in an RRSP, the retirement account, takes off your tax.' },
  '/tfsa-calculator/': { name: 'TFSA room calculator', short: 'TFSA', blurb: 'How much you can put in a TFSA, the tax-free savings account.' },
  '/take-home-pay/': { name: 'Take-home pay', short: 'Take-home pay', blurb: 'Your pay after income tax, pension contributions (CPP or QPP) and employment insurance.' },
  '/tax-refund/': { name: 'Tax refund estimator', short: 'Tax refund', blurb: 'Whether you get money back or owe, from what’s on your slips.' },
  '/capital-gains/': { name: 'Capital gains tax', short: 'Capital gains', blurb: 'Tax on a gain from stocks, ETFs, crypto or property.' },
  '/investment-calculator/': { name: 'Investment growth', short: 'Investment growth', blurb: 'What regular savings could grow into, or what a goal takes.' },
};

export const en = {
  /** The site's description (SITE.description). */
  description: (year: number) => `Free Canadian tax calculators for the ${year} tax year: see what an RRSP or FHSA contribution saves you, your take-home pay, refund and marginal rate in every province.`,
  calculators,
  nav: { accounts: 'The three accounts', guides: 'Guides', method: 'How we calculate' },
  referral: {
    /** Said before every referral button, in the same block (Ad Standards' disclosure guidelines: before the link). */
    before: 'Referral link: MapleSavings earns a bonus if you open and fund an account.',
    /** The sentence right after a button; the conditions follow it. */
    lead: (r: R, F: Formatter) => `New clients: ${F.money(r.minDeposit)}+ in an eligible account within ${r.fundingDays} days can earn us each a cash bonus, usually ${F.money(r.bonusUsual[0])} or ${F.money(r.bonusUsual[1])}. Don’t count on it.`,
    conditions: (r: R, F: Formatter) => [
      'New to Wealthsimple, a Canadian resident, and the age of majority in your province.',
      `The ${r.fundingDays} days start when you sign up with the link or enter the code (deposits in the ${r.codeDays} days before that count too). Money you take out in that time is subtracted.`,
      // Terms: a "Promotional Account" is Wealthsimple Trade, Crypto, Managed Investing or Chequing. Wealthsimple has
      // not said the Registered Savings Account is excluded, only left it off the list: say no more than that.
      `The ${F.money(r.minDeposit)} comes from outside Wealthsimple and goes into a self-directed, managed, crypto or chequing account. Wealthsimple’s terms don’t list its cash-only Registered Savings Account.`,
      `Each bonus is a random amount from ${F.money(r.bonusMin)} to ${F.money(r.bonusMax)}. About ${F.pct(r.bonusUsualShare)} are ${F.money(r.bonusUsual[0])} or ${F.money(r.bonusUsual[1])}, and yours can differ from ours.`,
      `Reveal it in the app within ${r.claimDays} days after it’s issued, with a Wealthsimple chequing account to receive it, or it expires. It then has to stay at Wealthsimple for ${r.holdDays} days.`,
      'Wealthsimple’s terms say referrals are for friends and family the referrer knows personally. This link is public, so Wealthsimple can withhold or take back a bonus. Don’t count on one.',
      'Wealthsimple’s terms say a bonus like this has tax implications in most cases. It issues no tax slip for one paid to a non-registered account.',
    ],
    disclosureShort: 'We earn a referral bonus if you open and fund a Wealthsimple account through our link. It never changes a calculation.',
    /** Plain answers about Wealthsimple for someone about to open their first account. An answer of several lines is
     *  drawn as rows, "Label: text" (WealthsimpleQuestions.astro). */
    faq: (r: R, F: Formatter): { q: string; a: string }[] => [
      { q: 'What is Wealthsimple?', a: 'A Canadian online investing company, with an app and a website. It offers RRSPs (retirement), FHSAs (first home) and TFSAs (tax-free savings), with no branch to visit.' },
      { q: 'Is my money protected?', a: `Investments: protected by the Canadian Investor Protection Fund (CIPF), within its limits, if the firm fails.\nCash: in Registered Savings Accounts, covered by CDIC, up to ${F.money(r.cdicLimit)} in total, through CDIC member institutions (Wealthsimple isn’t one).\nNot covered: investment losses and crypto.` },
      { q: 'What does it cost?', a: `Opening: free.\nManaged for you: ${F.pct(r.managedFeeMin)} to ${F.pct(r.managedFeeMax)} a year, plus the funds’ own costs.\nUS shares: Buying US-listed shares from a Canadian-dollar account costs ${F.pct(r.usTradeFxFee)} in currency conversion.\nMoving in: the other institution may charge a fee. Wealthsimple reimburses it only for a single transfer of ${F.money(r.transferFeeRefundMin)} or more.` },
      { q: 'Do I need a lot of money or investing experience?', a: 'No. You choose how much to add. You can hold cash while you learn, or have a portfolio managed for you for a yearly fee.' },
      { q: 'Do I have to use Wealthsimple?', a: 'No. Most banks and investing apps offer RRSPs, FHSAs and TFSAs, and the tax rules are the same everywhere.' },
    ],
  },
};

export type Copy = typeof en;
