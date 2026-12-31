// The referral disclosure (src/pages/disclosure.astro, and /fr/divulgation/ in French). Every term of the
// bonus comes from REFERRAL (src/lib/site.ts) through `x`, so this page, the buttons' fine print and the
// French page always state the same offer. Entries with links or emphasis are HTML (rendered with set:html).
import type { Formatter } from '../lib/i18n/format';

export interface DisclosureArgs {
  /** link(lang, englishPath). */
  L: (to: string) => string;
  F: Formatter;
  /** The bonus is drawn at random between these (dollars); most are one of `bonusUsual`, `bonusUsualShare` of them. */
  bonusMin: number;
  bonusMax: number;
  bonusUsual: readonly [number, number];
  bonusUsualShare: number;
  minDeposit: number;
  fundingDays: number;
  /** Days from the bonus being issued to reveal it and have a chequing account. */
  claimDays: number;
  holdDays: number;
  codeDays: number;
  code: string;
  /** The day the terms were checked, written out. */
  checked: string;
  /** Wealthsimple's terms, and its own referral arrangement disclosure, in the page's language. */
  termsUrl: string;
  arrangementUrl: string;
  /** From REFERRAL: the transfer-out fee rule, the managed-portfolio fee range, the currency fee on US trades, and
   *  Wealthsimple's fee schedule in each language with the day it was read (YYYY-MM-DD). */
  transferFeeRefundMin: number;
  managedFeeMin: number;
  managedFeeMax: number;
  usTradeFxFee: number;
  feesUrl: string;
  feesUrlFr: string;
  feesCheckedOn: string;
  /** The self-directed fee schedule (the currency fee's source), in each language, and the day it was read. */
  tradeFeesUrl: string;
  tradeFeesUrlFr: string;
  tradeFeesCheckedOn: string;
}
type X = DisclosureArgs;
const out = (href: string, text: string) => `<a href="${href}" rel="noopener noreferrer" target="_blank">${text}</a>`;

export const en = {
  title: 'Referral Disclosure',
  description: 'How MapleSavings earns money: a Wealthsimple referral link. What it pays, the conditions, and why it never affects our calculations.',
  h1: 'Referral disclosure',
  eyebrow: 'Disclosure',
  quote: 'If you open and fund a Wealthsimple account through our link, it can pay us a bonus, and one to you.',
  offer: {
    h: 'The current offer',
    lead: (x: X) => `From Wealthsimple’s terms, checked ${x.checked}. To qualify, the new client:`,
    /** The offer at a glance: what, then how much. */
    rows: (x: X): [string, string][] => [
      ['Bonus', `Random, ${x.F.money(x.bonusMin)} to ${x.F.money(x.bonusMax)} each`],
      ['Usual bonus', `${x.F.money(x.bonusUsual[0])} or ${x.F.money(x.bonusUsual[1])} (about ${x.F.pct(x.bonusUsualShare)})`],
      ['Deposit', `${x.F.money(x.minDeposit)}+ within ${x.fundingDays} days`],
      ['Guaranteed', 'No'],
    ],
    conditions: (x: X) => [
      `is new to Wealthsimple, a Canadian resident and the age of majority, and signs up through the link (or enters our code, <strong>${x.code}</strong>, in the app before their first deposit or within ${x.codeDays} days after it),`,
      `deposits or transfers at least ${x.F.money(x.minDeposit)} from outside Wealthsimple into a self-directed (Wealthsimple Trade), managed investing, crypto or chequing account within ${x.fundingDays} days, net of anything they take back out in that time, and`,
      `reveals the bonus in the app, with a Wealthsimple chequing account to receive it, within ${x.claimDays} days after it is issued. It must then stay at Wealthsimple for ${x.holdDays} days.`,
    ],
    // Terms: a "Promotional Account" is Wealthsimple Trade, Crypto, Managed Investing or Chequing. Wealthsimple has not said
    // the Registered Savings Account is excluded, only left it off the list: say no more than that (as src/copy/site.en.ts).
    accounts: 'Wealthsimple’s Registered Savings Account, the cash-only option for an RRSP, TFSA or FHSA, isn’t on that list.',
    transfer: (x: X) => `If you move an existing account from another institution, it may charge a transfer-out fee. Wealthsimple reimburses it only for a single account transfer of ${x.F.money(x.transferFeeRefundMin)} or more.`,
    fees: (x: X) => `Opening an account is free. Managed portfolios cost ${x.F.pct(x.managedFeeMin)} to ${x.F.pct(x.managedFeeMax)} of the balance a year, depending on your client status, plus the funds’ own costs (${out(x.feesUrl, 'fee schedule')}, checked ${x.F.longDate(x.feesCheckedOn)}). In a self-directed account, buying US-listed shares from a Canadian-dollar account costs ${x.F.pct(x.usTradeFxFee)} in currency conversion (${out(x.tradeFeesUrl, 'self-directed fee schedule')}, checked ${x.F.longDate(x.tradeFeesCheckedOn)}).`,
    person: (x: X) => `The referrer’s bonus goes to Ismail, the one person who runs MapleSavings (see <a href="${x.L('/about/')}">About</a>). Wealthsimple shows a new client the name of the person who referred them, and shows the referrer the first name of each person who signs up through the link or code (see the <a href="${x.L('/privacy/')}">privacy policy</a>).`,
    tax: 'Wealthsimple’s terms say a bonus like this has tax implications in most cases. It issues no tax slip for a bonus paid to a non-registered account, so any reporting is up to you.',
    /** The rule new in the terms of December 17, 2026, said plainly: a reader should not count on the bonus. */
    permitted: 'Wealthsimple’s terms say referrals are for friends and family the referrer knows personally. It may disqualify a referrer who doesn’t follow its rules and withhold or take back the reward. This link is public, so don’t count on a bonus.',
    /** The fold with the conditions, and the one with the fees. */
    more: 'Who runs this, and who sees what',
    feesH: 'Wealthsimple’s fees',
    conditionsH: 'All the conditions',
    change: (x: X) => `Wealthsimple can change or end the offer at any time. Its own terms always apply: ${out(x.termsUrl, 'Wealthsimple Variable Referral Rewards Promotion terms')}.`,
  },
  unchanged: {
    h: 'What the referral does not change',
    items: [
      'Our calculations come from official sources. Wealthsimple does not see, supply or review them.',
      'You never need an account to use a calculator, and the tax saving is the same at any provider.',
      'We pass nothing you type to Wealthsimple. The link holds only our referral code.',
    ],
  },
  independent: {
    h: 'We are independent',
    p: 'MapleSavings is not owned by, affiliated with or endorsed by Wealthsimple, the Canada Revenue Agency or Revenu Québec. It is not registered as a dealer or adviser with any securities regulator. Opinions here are our own. Nothing on this site is investment, tax or legal advice. Compare providers: fees, accounts offered, how your money is protected (CIPF for investment accounts, CDIC for eligible deposits) and how easy their app is for you.',
    reason: (x: X) => `We earn a bonus when you open and fund an account through our link, so we have a reason to point you to Wealthsimple. No tax figure on this site depends on where you open an account. Wealthsimple publishes its own ${out(x.arrangementUrl, 'referral arrangement disclosure')}.`,
    trademark: 'Wealthsimple is a registered trademark of Wealthsimple Technologies Inc.',
    sponsored: 'Referral links on this site are marked with <code>rel="sponsored"</code> for search engines.',
  },
};

export type Copy = typeof en;
