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
    before: 'This is our referral link: MapleSavings earns a bonus if you open and fund an account through it.',
    /** The terms in one paragraph, after the closing band's button. */
    finePrint: (r: R, F: Formatter) => `If you’re new to Wealthsimple, you and MapleSavings can each get a cash bonus after you deposit ${F.money(r.minDeposit)} or more from outside Wealthsimple into a self-directed, managed, crypto or chequing account within ${r.fundingDays} days (what you withdraw in those ${r.fundingDays} days is subtracted). Each bonus is a random amount from ${F.money(r.bonusMin)} to ${F.money(r.bonusMax)}, and about ${F.pct(r.bonusUsualShare)} are ${F.money(r.bonusUsual[0])} or ${F.money(r.bonusUsual[1])}. You have ${r.claimDays} days after it’s issued to reveal it in the app and have a Wealthsimple chequing account to receive it, and it must stay at Wealthsimple ${r.holdDays} days. Wealthsimple’s terms say referrals are for friends and family the referrer knows personally. This link is public, so Wealthsimple can withhold or take back a bonus. Don’t count on one. Opening is free; managed portfolios charge ${F.pct(r.managedFeeMin)} to ${F.pct(r.managedFeeMax)} a year plus fund costs, and buying US-listed shares from a Canadian-dollar account costs a ${F.pct(r.usTradeFxFee)} currency conversion fee.`,
    /** The sentence right after a button; the conditions follow it. */
    lead: (r: R, F: Formatter) => `If you’re new to Wealthsimple and deposit ${F.money(r.minDeposit)} or more from outside Wealthsimple within ${r.fundingDays} days into a self-directed, managed, crypto or chequing account, you and MapleSavings can each get a cash bonus. The amount is random, usually ${F.money(r.bonusUsual[0])} or ${F.money(r.bonusUsual[1])}. Don’t count on it: Wealthsimple can withhold or take back a bonus.`,
    conditions: (r: R, F: Formatter) => [
      'You need to be new to Wealthsimple, a Canadian resident and the age of majority in your province.',
      `The ${r.fundingDays} days start when you sign up with the link, or when you enter the code in the app (deposits made in the ${r.codeDays} days before you enter it count too). Money you take back out in that time is subtracted from the ${F.money(r.minDeposit)}.`,
      // Terms: a "Promotional Account" is Wealthsimple Trade, Crypto, Managed Investing or Chequing. Wealthsimple has
      // not said the Registered Savings Account is excluded, only left it off the list: say no more than that.
      `The ${F.money(r.minDeposit)} has to go into an account type Wealthsimple’s terms list: self-directed investing (Wealthsimple Trade), managed investing, crypto or chequing. Its Registered Savings Account, the cash-only option for an RRSP, TFSA or FHSA, isn’t on that list.`,
      `Each bonus is a random amount from ${F.money(r.bonusMin)} to ${F.money(r.bonusMax)}. About ${F.pct(r.bonusUsualShare)} are ${F.money(r.bonusUsual[0])} or ${F.money(r.bonusUsual[1])}, and yours can differ from ours.`,
      `You have ${r.claimDays} days after the bonus is issued to reveal it in the Wealthsimple app and have a Wealthsimple chequing account to receive it, or it expires. It then has to stay at Wealthsimple for ${r.holdDays} days.`,
      'Wealthsimple’s terms say referrals are for friends and family the referrer knows personally. This link is public, so Wealthsimple can withhold or take back a bonus. Don’t count on one.',
      `Opening an account is free. Managed portfolios charge a yearly management fee of ${F.pct(r.managedFeeMin)} to ${F.pct(r.managedFeeMax)} of the balance, depending on your Wealthsimple client status, plus the funds’ own costs. In a self-directed account, buying US-listed shares from a Canadian-dollar account costs a ${F.pct(r.usTradeFxFee)} currency conversion fee.`,
      `If you move an existing RRSP, TFSA or FHSA from another bank or broker, that institution may charge a transfer-out fee. Wealthsimple reimburses it only when a single account transfer is ${F.money(r.transferFeeRefundMin)} or more.`,
      'The bonus doesn’t change your tax saving, which is the same at any bank or investing app.',
      'Wealthsimple’s terms say a bonus like this has tax implications in most cases and that it issues no tax slip for a bonus paid to a non-registered account, so any reporting is up to you.',
    ],
    disclosureShort: 'MapleSavings earns a referral bonus if you open and fund a Wealthsimple account through our link. It costs you nothing and never changes a calculation.',
    /** Plain answers about Wealthsimple for someone about to open their first account. */
    faq: (r: R, F: Formatter): { q: string; a: string }[] => [
      { q: 'What is Wealthsimple?', a: 'A Canadian online investing company with an app and website. You can open an RRSP (Registered Retirement Savings Plan), an FHSA (First Home Savings Account) or a TFSA (Tax-Free Savings Account) there without visiting a branch.' },
      { q: 'Is my money protected?', a: `Investment accounts are held by Wealthsimple Investments Inc., a member of the Canadian Investment Regulatory Organization (CIRO), and protected by the Canadian Investor Protection Fund (CIPF), within its limits, if the firm fails. Cash in a Registered Savings Account is covered by CDIC instead: up to ${F.money(r.cdicLimit)} in total across all your Registered Savings Accounts, held in trust with CDIC member institutions (Wealthsimple itself isn’t a bank or a CDIC member). Neither covers investment losses, and crypto isn’t covered.` },
      { q: 'Do I need a lot of money or investing experience?', a: `No. There’s no fee to open an account and you choose how much to add. In a self-directed account you can leave the money as cash while you learn, but buying US-listed shares from a Canadian-dollar account costs a ${F.pct(r.usTradeFxFee)} currency conversion fee. If you want help, a managed portfolio picks and manages the investments for you, for a yearly management fee of ${F.pct(r.managedFeeMin)} to ${F.pct(r.managedFeeMax)} of the balance plus the funds’ own costs. For the referral bonus, the ${F.money(r.minDeposit)} has to go into a self-directed, managed, crypto or chequing account; Wealthsimple’s terms don’t list its Registered Savings Account.` },
      { q: 'How does the referral bonus work?', a: `If you’re new to Wealthsimple, sign up through our link, then deposit or transfer at least ${F.money(r.minDeposit)} from outside Wealthsimple into a self-directed, managed, crypto or chequing account within ${r.fundingDays} days; what you take back out in those ${r.fundingDays} days is subtracted. You and MapleSavings can then each get a cash bonus, drawn at random from ${F.money(r.bonusMin)} to ${F.money(r.bonusMax)}: about ${F.pct(r.bonusUsualShare)} are ${F.money(r.bonusUsual[0])} or ${F.money(r.bonusUsual[1])}. You have ${r.claimDays} days after it’s issued to reveal yours in the app and have a Wealthsimple chequing account to receive it, and it has to stay at Wealthsimple for ${r.holdDays} days. Wealthsimple’s terms say referrals are for friends and family the referrer knows personally. This link is public, so Wealthsimple can withhold or take back a bonus. Don’t count on one. If you transfer an account from another institution, it may charge a transfer-out fee, which Wealthsimple reimburses only for a single account transfer of ${F.money(r.transferFeeRefundMin)} or more. Wealthsimple’s terms apply and can change.` },
      { q: 'Can I sign up in the Wealthsimple app instead?', a: `Yes. In the app, tap the gift icon, then Invite friends, then Enter referral code, and type our code, ${r.code}. Enter it before your first deposit or within ${r.codeDays} days after it. After that, you’d have to ask Wealthsimple’s support to add the referral, which it can’t promise once ${r.supportDays} days have passed since your first deposit. The same conditions apply.` },
      { q: 'Do I have to use Wealthsimple?', a: 'No. Most banks and investing apps offer RRSPs, FHSAs and TFSAs, and the tax rules are the same wherever you open one. Our referral link goes to Wealthsimple, and we earn a referral bonus if you open and fund an account through it.' },
    ],
  },
};

export type Copy = typeof en;
