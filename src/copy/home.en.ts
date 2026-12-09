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
  provinces: {
    h2: (amount: string) => `What ${amount} saves where you live`,
    text: (a: { year: number; amount: string; income: string }) => `Tax saved in ${a.year} by putting ${a.amount} in an RRSP or FHSA on a ${a.income} salary. Pick your province for its full calculator.`,
  },
  faqLabel: 'Frequently asked questions',
  faqTitle: 'Good questions to ask',
  more: { fhsa: 'The FHSA deadline, explained', rrsp: 'The RRSP deadline, explained', limits: 'RRSP, TFSA and FHSA limits and deadlines', all: 'All guides' },
  faq: (a: FaqArgs) => [
    { q: 'I’ve never invested. Where do I start?', a: '<p>Start by deciding what the money is for. Saving for a first home? An FHSA usually comes first. Saving for retirement with a decent income? An RRSP lowers your tax now. Want flexibility, or your income is low? A TFSA. You don’t have to invest right away: you can open the account, keep cash in it, and learn as you go.</p>' },
    { q: 'Do I need a lot of money to start?', a: `<p>No. You can open the account first and add money when you can, even a small amount. Opening one at Wealthsimple, where we earn a referral bonus if you sign up through our link, is free, and you can keep it as cash while you learn. The tax rules are the same whether you put in ${a.small} or ${a.big}.</p>` },
    { q: 'How does putting money in an RRSP or FHSA lower my tax?', a: `<p>The amount you put in is subtracted from your income before tax is calculated, so you’re taxed as if you earned less. The saving depends on the tax rate on your last dollars of income. For example, at ${a.income} a year in ${PROVINCE_NAMES[a.p]}, putting in ${a.amount} lowers your ${a.year} tax by about ${a.save}.</p>` },
    { q: 'Is the tax saving the same as a tax refund?', a: '<p>Not exactly. The saving is how much lower your tax bill is. Your refund is the difference between the tax already taken off your pay and what you owe. For most employees, an RRSP or FHSA contribution shows up as a bigger refund when they file.</p>' },
    { q: `What are the deadlines for the ${a.year} tax year?`, a: `<p>FHSA: <strong>${a.fhsaDue}</strong>. <a href="${a.rrspGuide}">RRSP</a>: <strong>${a.rrspDue}</strong>. Your ${a.year} return is due ${a.filingDue}. A TFSA has no deadline.</p>` },
    { q: 'Do I need to open an account with you?', a: '<p>No. MapleSavings is a free set of calculators; you never need an account to use them. You can open an RRSP, FHSA or TFSA at any bank or investing app. We suggest Wealthsimple because it’s easy to start online, and we earn a referral bonus if you use our link.</p>' },
    { q: 'Does MapleSavings see my income?', a: `<p>No. Every calculation runs on your device and nothing you type is sent anywhere. To save you retyping, your numbers are kept in this browser tab during your visit and are gone when you close it. We run no ads or ad trackers and set no cookies of our own. Cloudflare, which protects the site from bots, sets one security cookie; the <a href="${a.privacy}">privacy policy</a> explains it.</p>` },
  ],
  cta: { title: 'Ready when you are', body: 'Open an FHSA, RRSP or TFSA online in a few minutes, keep it as cash while you learn, and claim the tax break when you file.' },
};

export type Copy = typeof en;
