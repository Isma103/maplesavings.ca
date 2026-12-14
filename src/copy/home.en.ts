// The words of the home page (src/pages/index.astro), around the planner. The planner's own words are in
// ./planner.en.ts and ./plan-view.en.ts. French twin: ./home.fr.ts.
// Figures, dates and links come in as arguments, already written in the page's language.
import { PROVINCE_NAMES, type Province } from '../lib/tax/engine';

/** What the account cards quote. */
export interface CardArgs { year: number; fhsaAnnual: string; fhsaLifetime: string; rate: string; rrspMax: string; tfsa: string }
/** What the questions quote. */
export interface FaqArgs {
  year: number; small: string; big: string; income: string; amount: string; p: Province; save: string;
  fhsaDue: string; rrspDue: string; filingDue: string; rrspGuide: string; privacy: string;
  /** The deposit the referral bonus asks for (REFERRAL.minDeposit), written. */
  deposit: string;
  /** The bracket rate from which the plan puts an RRSP first, and the taxable income where Ontario reaches it, rounded (plan-view.ts, rrspFirstFrom). */
  rrspRate: string; rrspFrom: string;
}
type Facts = [string, string][];

export const en = {
  title: 'FHSA, RRSP or TFSA? Which to Open First',
  description: 'Not sure whether to start with an FHSA, RRSP or TFSA? Change a few words in one sentence to see which account fits you and what it could save you in tax.',
  /** The structured data's name for the planner. */
  appName: 'MapleSavings tax savings calculator',
  trust: ['Free', 'No sign-up', 'Private: it runs on your device'],
  h1: 'Your first money plan, in plain English.',
  lede: 'Free calculators for Canadians who have never invested. Change the words in one sentence to see which account fits you and how much less tax you could pay.',
  /** The dated fact beside the card: these follow the big date (Dec 31, Mar 1, Apr 30). */
  fact: {
    fhsa: (a: { year: number; rrspDue: string }) => `is the last day an FHSA deposit counts for ${a.year}. For an RRSP it’s ${a.rrspDue}.`,
    rrsp: (a: { year: number; next: number }) => `is the last day an RRSP deposit counts for ${a.year}. FHSA deposits now count for ${a.next}.`,
    filing: (year: number) => `is the day most ${year} tax returns are due, along with any tax owing.`,
  },
  accounts: {
    eyebrow: 'The three accounts',
    h2: 'Three accounts, in plain English',
    lede: 'Each is a savings account with a tax advantage. You can hold cash or investments in any of them, and open them at any bank or investing app.',
    compare: 'Compare them side by side',
    cards: (a: CardArgs): { id: 'fhsa' | 'rrsp' | 'tfsa'; name: string; full: string; one: string; facts: Facts; link: string }[] => [
      { id: 'fhsa', name: 'FHSA', full: 'First Home Savings Account', one: 'For your first home', facts: [['Tax break today', 'Yes'], ['Taking it out', 'Tax-free for a first home'], [`${a.year} limit`, `${a.fhsaAnnual} a year, ${a.fhsaLifetime} in total`]], link: 'FHSA calculator' },
      { id: 'rrsp', name: 'RRSP', full: 'Registered Retirement Savings Plan', one: 'For retirement', facts: [['Tax break today', 'Yes'], ['Taking it out', 'Taxed as income, often at a lower rate in retirement'], [`${a.year} limit`, `${a.rate} of last year’s earned income, up to ${a.rrspMax}`]], link: 'RRSP calculator' },
      { id: 'tfsa', name: 'TFSA', full: 'Tax-Free Savings Account', one: 'For anything', facts: [['Tax break today', 'No'], ['Taking it out', 'Tax-free, any time, for anything'], [`${a.year} limit`, `${a.tfsa}, plus unused room`]], link: 'TFSA room calculator' },
    ],
  },
  tools: { eyebrow: 'Calculators', h2: 'A calculator for each money question' },
  /** The plain row of calculator links under the first screen (its name for screen readers, and its label). */
  calcRow: 'All calculators',
  provinces: {
    h2: (amount: string) => `What ${amount} saves where you live`,
    text: (a: { year: number; amount: string; income: string }) => `Tax saved in ${a.year} by putting ${a.amount} in an RRSP or FHSA on a ${a.income} salary. Pick your province for its full calculator.`,
  },
  faqLabel: 'Frequently asked questions',
  faqTitle: 'Good questions to ask',
  more: { fhsa: 'The FHSA deadline, explained', rrsp: 'The RRSP deadline, explained', limits: 'RRSP, TFSA and FHSA limits and deadlines', refund: 'How much tax an RRSP gets you back', vsFhsa: 'RRSP or FHSA: which to fill first', all: 'All guides' },
  faq: (a: FaqArgs) => [
    { q: 'I’ve never invested. Where do I start?', a: `<p>Start by deciding what the money is for. Saving for a first home? An FHSA usually comes first. Saving for retirement? An RRSP usually comes first once each extra dollar you earn is taxed at ${a.rrspRate} or more, federal and provincial together. That starts around ${a.rrspFrom} of taxable income in Ontario, Alberta, British Columbia and the territories, and lower in Quebec, the Atlantic provinces, Manitoba and Saskatchewan. Below that, a TFSA usually comes first, and RRSP room you don’t use waits for a later year. The plan at the top of this page checks your province. Want flexibility, or your income is low? A TFSA. You don’t have to invest right away: you can open the account, keep cash in it, and learn as you go.</p>` },
    { q: 'Do I need a lot of money to start?', a: `<p>No. You can open the account first and add money when you can, even a small amount. Opening one at Wealthsimple, where we earn a referral bonus if you sign up through our link, is free, and in a self-directed account you can keep the money as cash while you learn. For the referral bonus, the ${a.deposit} has to go into a self-directed, managed, crypto or chequing account; Wealthsimple’s terms don’t list its Registered Savings Account. The tax rules are the same whether you put in ${a.small} or ${a.big}.</p>` },
    { q: 'How does putting money in an RRSP or FHSA lower my tax?', a: `<p>The amount you put in is subtracted from your income before tax is calculated, so you’re taxed as if you earned less. The saving depends on the tax rate on your last dollars of income. For example, at ${a.income} a year in ${PROVINCE_NAMES[a.p]}, putting in ${a.amount} lowers your ${a.year} tax by about ${a.save}.</p>` },
    { q: 'Is the tax saving the same as a tax refund?', a: '<p>Not exactly. The saving is how much lower your tax bill is. Your refund is the difference between the tax already taken off your pay and what you owe. For most employees, an RRSP or FHSA contribution shows up as a bigger refund when they file.</p>' },
    { q: `What are the deadlines for the ${a.year} tax year?`, a: `<p>FHSA: <strong>${a.fhsaDue}</strong>. <a href="${a.rrspGuide}">RRSP</a>: <strong>${a.rrspDue}</strong>. Your ${a.year} return is due ${a.filingDue}. A TFSA has no deadline.</p>` },
    { q: 'Do I need to open an account with you?', a: '<p>No. MapleSavings is a free set of calculators; you never need an account to use them. You can open an RRSP, FHSA or TFSA at any bank or investing app. Our referral link goes to Wealthsimple, and we earn a referral bonus if you open and fund an account through it.</p>' },
    { q: 'Does MapleSavings see my income?', a: `<p>No. Every calculation runs on your device and nothing you type is sent anywhere. To save you retyping, your numbers are kept in this browser tab during your visit and are gone when you close it. We run no ads or ad trackers and set no cookies of our own. In normal use, Cloudflare, the network the site is served through, sets none either; it may set one security cookie only if its security systems ask your browser to pass a check, as the <a href="${a.privacy}">privacy policy</a> explains.</p>` },
  ],
  cta: { title: 'Ready when you are', body: 'Open an FHSA, RRSP or TFSA online. What you put in an FHSA or RRSP can come off your taxable income when you file; a TFSA gives no deduction, but what it earns is generally not taxed in Canada.' },
};

export type Copy = typeof en;
