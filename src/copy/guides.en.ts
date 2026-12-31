// The guides index (src/pages/blog/index.astro, and /fr/guides/ in French) and the next-step card inside
// the guides written as JSON (src/pages/blog/[slug].astro; their text is in src/content/pages/ and
// src/content/pages/fr/). Years and dates come in as arguments, already written out in the page's language.
import { en as ACCOUNTS, TFSA_IS } from './accounts.en';

export interface GuidesIndexArgs {
  /** The tax year the guides are written for. */
  year: number;
  /** The RRSP and FHSA deadlines, as a day and month ("March 1", "December 31"). */
  rrspDue: string;
  fhsaDue: string;
}
type X = GuidesIndexArgs;

/** One guide in the list, keyed by its English path (the page turns it into the address in its language). */
export interface GuideEntry { href: string; title: string; blurb: string }
/** The two bracket guides are one page per tax year; the year is in their address. */
const brackets = (year: number) => `Canada tax brackets ${year}`;

export const en = {
  index: {
    title: 'Canadian Tax and Savings Guides',
    description: 'Plain-language guides for Canadians: RRSP, TFSA and FHSA limits and deadlines, tax brackets, marginal rates and how to lower your tax bill.',
    h1: 'Canadian tax, explained plainly',
    lede: (year: number) => `Guides for the ${year} tax year, with figures from official sources: the CRA (Canada Revenue Agency), Revenu Québec and provincial governments.`,
    /** The beginner path, read in order, then the reference pages (audit 2026-12-08, F19). */
    startH: 'Start here',
    startLede: 'New here? The three accounts, in brief:',
    /** Each account in its short definition (./accounts.en.ts): a reader can land here before any other page. */
    accounts: [ACCOUNTS.is.rrsp, TFSA_IS, ACCOUNTS.is.fhsa],
    /** Above the list of guides. */
    startOrder: 'Read these in order:',
    restH: 'Dates, limits and brackets',
    start: (): GuideEntry[] => [
      { href: '/#which-account', title: 'The three accounts in plain English', blurb: 'Side by side, and which one usually comes first.' },
      { href: '/blog/rrsp-vs-fhsa/', title: 'RRSP vs FHSA', blurb: 'For a first home: which comes first, and using both.' },
      { href: '/blog/marginal-tax-rate-explained/', title: 'Marginal tax rate, explained', blurb: 'The rate on your last dollars of income.' },
      { href: '/blog/rrsp-tax-refund/', title: 'How much tax an RRSP gets you back', blurb: 'Estimated savings by income and province.' },
      { href: '/blog/how-to-reduce-taxes-canada/', title: 'How to reduce your income tax in Canada', blurb: 'Accounts, deductions and credits, with examples.' },
    ],
    guides: (x: X): GuideEntry[] => [
      { href: '/blog/rrsp-deadline/', title: 'The RRSP deadline, explained', blurb: `What has to happen by ${x.rrspDue}.` },
      { href: '/blog/tax-filing-deadline/', title: 'The tax filing deadline', blurb: `Every date for your ${x.year} return, and the cost of filing late.` },
      { href: '/blog/fhsa-deadline/', title: 'The FHSA deadline, explained', blurb: `What has to happen by ${x.fhsaDue}.` },
      { href: '/blog/rrsp-tfsa-fhsa-limits/', title: 'RRSP, TFSA and FHSA limits', blurb: 'By year, in one table.' },
      { href: '/blog/tax-brackets-canada-2027/', title: brackets(2027), blurb: 'Federal and provincial, except Quebec’s, not out yet.' },
      { href: '/blog/tax-brackets-canada-2026/', title: brackets(2026), blurb: 'Federal, and each province’s lowest and top rate.' },
      { href: '/blog/tax-brackets-canada-2025/', title: brackets(2025), blurb: `For your ${2025} return.` },
    ],
  },
  /** The card a JSON guide shows where its body says <!--next-step-->. */
  nextStep: {
    title: 'No RRSP or FHSA yet?',
    button: 'Open a Wealthsimple account',
    open: 'FHSA room only starts the year you open your first one.',
    first: 'An FHSA is only for first-time home buyers.',
    marginal: 'An RRSP or FHSA deposit only lowers your tax once the money is in the account.',
    plan: 'Not sure which? Build my plan',
    save: 'See what a deposit would save you',
  },
  /** Under every guide: the official pages it rests on (src/copy/guide-sources.ts), who wrote it and how it was
   *  checked (src/components/GuideSources.astro). `name` is AUTHOR.name (src/lib/site.ts), `method` the link
   *  to the methodology page in the page's language, `date` the day the pages were read, written out. */
  sources: {
    h: 'Sources and who wrote this',
    read: (date: string) => `The official pages this guide relies on, read ${date}:`,
    note: (x: { name: string; method: string }) => [
      `Written by ${x.name}, an accounting student in Quebec, not a financial adviser or a tax professional. General information, not advice for your situation.`,
      `The figures come from the same tax engine as our calculators: <a href="${x.method}">how we calculate</a>.`,
    ],
    /** The note of a guide to a year the calculators don't work out yet: `year` that year, `calcYear` theirs. */
    noteAhead: (x: { name: string; method: string; year: number; calcYear: number }) => [
      `Written by ${x.name}, an accounting student in Quebec, not a financial adviser or a tax professional. General information, not advice for your situation.`,
      `The ${x.year} figures come from the pages above; our calculators stay on ${x.calcYear} until Quebec has published its ${x.year} figures: <a href="${x.method}">how we calculate</a>.`,
    ],
  },
};

export type Copy = typeof en;
