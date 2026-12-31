// The words of the home page (src/pages/index.astro), around the planner. The planner's own words are in
// ./planner.en.ts and ./plan-view.en.ts. French twin: ./home.fr.ts.
// Figures, dates and links come in as arguments, already written in the page's language.
import { PROVINCE_NAMES, type Province } from '../lib/tax/engine';

/** What the questions quote. */
export interface FaqArgs {
  year: number; small: string; big: string; income: string; amount: string; p: Province; save: string;
  fhsaDue: string; rrspDue: string; filingDue: string; rrspGuide: string; privacy: string;
  /** The deposit the referral bonus asks for (REFERRAL.minDeposit), written. */
  deposit: string;
  /** The bracket rate from which the plan puts an RRSP first, and the taxable income where Ontario reaches it, rounded (plan-view.ts, rrspFirstFrom). */
  rrspRate: string; rrspFrom: string;
}

export const en = {
  title: 'FHSA, RRSP or TFSA? Which to Open First',
  description: 'Not sure whether to start with an FHSA, RRSP or TFSA? Change a few words in one sentence to see which account fits you and what it could save you in tax.',
  /** The structured data's name for the planner. */
  appName: 'MapleSavings tax savings calculator',
  trust: ['Free', 'No sign-up', 'Private: stays on your device'],
  h1: 'Your first money plan, in plain English.',
  lede: 'See which account your plan could start with, and the tax it could save.',
  /** The dated fact beside the card: these follow the big date (Dec 31, Mar 1, Apr 30). */
  fact: {
    fhsa: (a: { year: number; rrspDue: string }) => `is the last day for ${a.year} FHSA (first home) deposits. RRSP (retirement): ${a.rrspDue}.`,
    rrsp: (a: { year: number; next: number }) => `is the last day for ${a.year} RRSP (retirement) deposits. FHSA (first home) deposits now count for ${a.next}.`,
    filing: (year: number) => `is the day most ${year} tax returns, and any tax owing, are due.`,
  },
  accounts: {
    eyebrow: 'The three accounts',
    h2: 'Three accounts, in plain English',
    compare: 'Compare them side by side',
    cards: (): { id: 'fhsa' | 'rrsp' | 'tfsa'; name: string; full: string; one: string; link: string }[] => [
      { id: 'fhsa', name: 'FHSA', full: 'First Home Savings Account', one: 'For your first home', link: 'FHSA calculator' },
      { id: 'rrsp', name: 'RRSP', full: 'Registered Retirement Savings Plan', one: 'For retirement', link: 'RRSP calculator' },
      { id: 'tfsa', name: 'TFSA', full: 'Tax-Free Savings Account', one: 'For anything', link: 'TFSA room calculator' },
    ],
  },
  tools: { eyebrow: 'Calculators', h2: 'More calculators' },
  provinces: {
    h2: (amount: string) => `What ${amount} saves where you live`,
    text: (a: { year: number; amount: string; income: string }) => `Estimated ${a.year} tax saved with ${a.amount} in an RRSP or FHSA, on a ${a.income} salary.`,
  },
  faqLabel: 'Frequently asked questions',
  faqTitle: 'Good questions to ask',
  more: { fhsa: 'The FHSA deadline, explained', rrsp: 'The RRSP deadline, explained', limits: 'RRSP, TFSA and FHSA limits and deadlines', refund: 'How much tax an RRSP gets you back', vsFhsa: 'RRSP or FHSA: which to fill first', all: 'All guides' },
  faq: (a: FaqArgs) => [
    { q: 'I’ve never invested. Where do I start?', a: `<p>It depends on your goal:</p><ul><li><strong>First home:</strong> usually an FHSA.</li><li><strong>Retirement:</strong> usually an RRSP once your next dollar is taxed at ${a.rrspRate} or more. That starts around ${a.rrspFrom} of taxable income in Ontario, Alberta, British Columbia and the territories, and lower elsewhere. Below that, usually a TFSA.</li><li><strong>Anything else:</strong> a TFSA.</li></ul><p>Nothing has to be invested right away: an account can hold cash.</p>` },
    { q: 'Do I need a lot of money to start?', a: `<p>No. An account can be opened first and money added later. The tax rules are the same for ${a.small} or ${a.big}.</p>` },
    { q: 'How does putting money in an RRSP or FHSA lower my tax?', a: `<p>It comes off your income before tax, as if you earned less. At ${a.income} a year in ${PROVINCE_NAMES[a.p]}, putting in ${a.amount} lowers your ${a.year} tax by about ${a.save}.</p>` },
    { q: 'Is the tax saving the same as a tax refund?', a: '<p>No. The saving is how much less tax you owe. A refund is the tax already taken off your pay, minus what you owe. For most employees, an RRSP or FHSA deposit makes the refund bigger.</p>' },
    { q: `What are the deadlines for the ${a.year} tax year?`, a: `<ul><li>FHSA: <strong>${a.fhsaDue}</strong></li><li><a href="${a.rrspGuide}">RRSP</a>: <strong>${a.rrspDue}</strong></li><li>Your ${a.year} return: <strong>${a.filingDue}</strong></li><li>TFSA: no deadline</li></ul>` },
    { q: 'Do I need to open an account with you?', a: '<p>No. The calculators are free and need no account, and any bank or investing app can open an RRSP, FHSA or TFSA. Our referral link goes to Wealthsimple, and we earn a bonus if you open and fund an account through it.</p>' },
    { q: 'Does MapleSavings see my income?', a: `<p>No. Everything runs on your device, and your numbers are gone when you close the tab. We run no ads or ad trackers and set no cookies of our own. Cloudflare, which serves the site, may set one security cookie only if it asks your browser to pass a check: see the <a href="${a.privacy}">privacy policy</a>.</p>` },
  ],
};

export type Copy = typeof en;
