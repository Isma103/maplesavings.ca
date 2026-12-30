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
  quote: 'Some links on MapleSavings are Wealthsimple referral links. If you open and fund an account through one and meet Wealthsimple’s conditions, Wealthsimple can pay a bonus to the person who runs MapleSavings (see below) and one to you. That is how this free site is funded.',
  offer: {
    h: 'The current offer',
    lead: (x: X) => `Under Wealthsimple’s referral promotion terms (checked ${x.checked}), the referrer and the new client can each receive a <strong>cash bonus of a random amount, from ${x.F.money(x.bonusMin)} to ${x.F.money(x.bonusMax)}</strong>. About ${x.F.pct(x.bonusUsualShare)} of bonuses are ${x.F.money(x.bonusUsual[0])} or ${x.F.money(x.bonusUsual[1])}. To qualify, the new client:`,
    conditions: (x: X) => [
      `is new to Wealthsimple, signs up through the referral link (or enters our referral code, <strong>${x.code}</strong>, in the Wealthsimple app before their first deposit or within ${x.codeDays} days after it), and is a Canadian resident of the age of majority,`,
      `deposits or transfers at least ${x.F.money(x.minDeposit)} from outside Wealthsimple into a self-directed (Wealthsimple Trade), managed investing, crypto or chequing account within ${x.fundingDays} days, net of anything they take back out in that time, and`,
      `reveals the bonus in the Wealthsimple app and has a Wealthsimple chequing account to receive it within ${x.claimDays} days after it is issued (after that it expires). The bonus must stay at Wealthsimple for ${x.holdDays} days.`,
    ],
    // Terms: a "Promotional Account" is Wealthsimple Trade, Crypto, Managed Investing or Chequing. Wealthsimple has not said
    // the Registered Savings Account is excluded, only left it off the list: say no more than that (as src/copy/site.en.ts).
    accounts: 'Self-directed, managed investing, crypto and chequing are the four account types Wealthsimple’s terms list. Its Registered Savings Account, the cash-only option for an RRSP, TFSA or FHSA, isn’t on that list.',
    transfer: (x: X) => `If you move an existing RRSP, TFSA or FHSA from another bank or broker, that institution may charge a transfer-out fee. Wealthsimple reimburses it only when a single account transfer is ${x.F.money(x.transferFeeRefundMin)} or more.`,
    fees: (x: X) => `Opening an account is free. Managed portfolios charge a yearly management fee of ${x.F.pct(x.managedFeeMin)} to ${x.F.pct(x.managedFeeMax)} of the balance, depending on your Wealthsimple client status, plus the funds’ own costs (see ${out(x.feesUrl, 'Wealthsimple’s fee schedule')}, checked ${x.F.longDate(x.feesCheckedOn)}). In a self-directed account, buying US-listed shares from a Canadian-dollar account costs a ${x.F.pct(x.usTradeFxFee)} currency conversion fee (see ${out(x.tradeFeesUrl, 'Wealthsimple’s self-directed fee schedule')}, checked ${x.F.longDate(x.tradeFeesCheckedOn)}).`,
    person: (x: X) => `Under those terms the referrer is a person, not a company. MapleSavings is run by one person, Ismail (see <a href="${x.L('/about/')}">About</a>), who receives the referrer’s bonus. Wealthsimple shows a new client the name of the person who referred them and, in the same way, shows the referrer the first name of each person who signs up through the link or code (see the <a href="${x.L('/privacy/')}">privacy policy</a>).`,
    tax: 'Wealthsimple’s terms also say that a bonus like this has tax implications in most cases and that Wealthsimple issues no tax slip for a bonus paid to a non-registered account, so any reporting is up to you.',
    /** The rule new in the terms of December 17, 2026, said plainly: a reader should not count on the bonus. */
    permitted: 'Wealthsimple’s terms say referrals are for friends and family the referrer knows personally, and that it may disqualify a referrer who doesn’t follow its rules and withhold or take back the reward. This link is public, so don’t count on a bonus when you decide whether to open an account.',
    change: (x: X) => `Wealthsimple can change or end the offer at any time. Its own terms always apply: ${out(x.termsUrl, 'Wealthsimple Variable Referral Rewards Promotion terms')}.`,
  },
  unchanged: {
    h: 'What the referral does not change',
    items: [
      'Calculations are produced by our own engine from official sources (the CRA, Revenu Québec and provincial governments). Wealthsimple does not see, supply or review them.',
      'You never need an account to use any calculator. The tax savings we show apply at any provider that offers RRSPs and FHSAs.',
      'We don’t pass anything you type to Wealthsimple. The only thing in the link is our referral code.',
    ],
  },
  independent: {
    h: 'We are independent',
    p: 'MapleSavings is not owned by, affiliated with or endorsed by Wealthsimple, the Canada Revenue Agency or Revenu Québec, and is not registered as a dealer or adviser with any securities regulator. Opinions on this site are our own, not Wealthsimple’s. Compare providers and choose what suits you. What differs between them is mainly fees (to open an account, to trade, to transfer out, and the yearly fee for managed portfolios), which accounts they offer, whether you can hold cash, how your money is protected (the Canadian Investor Protection Fund, CIPF, for investment accounts; the Canada Deposit Insurance Corporation, CDIC, for eligible deposits) and how easy their app is for you. The tax saving is the same everywhere. Nothing on this site is investment, tax or legal advice.',
    reason: (x: X) => `Because we earn a bonus when you open and fund an account through our link, we have a reason to point you to Wealthsimple. That is why no tax figure on this site depends on where you open an account. Wealthsimple publishes its own ${out(x.arrangementUrl, 'referral arrangement disclosure')}.`,
    trademark: 'Wealthsimple is a registered trademark of Wealthsimple Technologies Inc.',
    sponsored: 'Referral links on this site are marked with <code>rel="sponsored"</code> for search engines.',
  },
};

export type Copy = typeof en;
