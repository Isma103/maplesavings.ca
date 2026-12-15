// The guides index (src/pages/blog/index.astro, and /fr/guides/ in French) and the next-step card inside
// the guides written as JSON (src/pages/blog/[slug].astro; their text is in src/content/pages/ and
// src/content/pages/fr/). Years and dates come in as arguments, already written out in the page's language.
import { en as ACCOUNTS } from './accounts.en';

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
    lede: (year: number) => `Short guides for the ${year} tax year. Every rate and limit comes from an official source: the CRA (Canada Revenue Agency), Revenu Québec or a provincial government. Every example uses the same calculations as our calculators.`,
    /** The beginner path, read in order, then the reference pages (audit 2026-12-08, F19). */
    startH: 'Start here',
    startLede: 'New here? The three accounts, each in one sentence:',
    /** Each account in its one plain sentence (./accounts.en.ts): a reader can land here before any other page. */
    accounts: [ACCOUNTS.rrsp, ACCOUNTS.tfsa, ACCOUNTS.fhsa],
    /** Above the list of guides. */
    startOrder: 'These guides explain the basics, in this order.',
    restH: 'Dates, limits and brackets',
    /** Under each guide. `date` is already written out. */
    updated: (date: string) => `Updated ${date}`,
    start: (): GuideEntry[] => [
      { href: '/#which-account', title: 'The three accounts in plain English', blurb: 'What the RRSP, TFSA and FHSA each do, side by side, and which one usually comes first.' },
      { href: '/blog/rrsp-vs-fhsa/', title: 'RRSP vs FHSA', blurb: 'What each account does, which one usually comes first when you’re saving for a first home, and whether you can use both.' },
      { href: '/blog/marginal-tax-rate-explained/', title: 'Marginal tax rate, explained', blurb: 'The tax rate on your last dollars of income: why a higher bracket only raises the tax on the dollars above the line, and what a deduction saves at that rate.' },
      { href: '/blog/rrsp-tax-refund/', title: 'How much tax an RRSP gets you back', blurb: 'The estimated tax an RRSP deposit saves at your income, in every province, and why your refund can be a different amount.' },
      { href: '/blog/how-to-reduce-taxes-canada/', title: 'How to reduce your income tax in Canada', blurb: 'The accounts, deductions and credits that lower your income tax, who can use each one, and worked examples.' },
    ],
    guides: (x: X): GuideEntry[] => [
      { href: '/blog/rrsp-deadline/', title: 'The RRSP deadline, explained', blurb: `What has to happen by ${x.rrspDue}, which tax year a deposit counts for, and what happens if you miss it.` },
      { href: '/blog/tax-filing-deadline/', title: 'The tax filing deadline', blurb: `When your ${x.year} return and any tax you still owe are due, the dates for the self-employed and for Quebec, instalments, and what filing late costs.` },
      { href: '/blog/fhsa-deadline/', title: 'The FHSA deadline, explained', blurb: `What has to happen by ${x.fhsaDue}, why room only starts in the year the account is opened, and what happens if you miss it.` },
      { href: '/blog/rrsp-tfsa-fhsa-limits/', title: 'RRSP, TFSA and FHSA limits', blurb: 'The RRSP, TFSA and FHSA limits by year, with the deadlines that go with them, in one table.' },
      { href: '/blog/tax-brackets-canada-2027/', title: brackets(2027), blurb: `The ${2027} federal brackets and the provinces and territories that have published theirs, beside ${2026}. Quebec’s are not out yet.` },
      { href: '/blog/tax-brackets-canada-2026/', title: brackets(2026), blurb: `Every ${2026} federal bracket, each province’s lowest and top rate, and a link to its full brackets.` },
      { href: '/blog/tax-brackets-canada-2025/', title: brackets(2025), blurb: `Last year’s rates, for filing or comparing your ${2025} return.` },
    ],
  },
  /** The card a JSON guide shows where its body says <!--next-step-->. */
  nextStep: {
    title: 'No RRSP or FHSA yet?',
    button: 'Open a Wealthsimple account',
    open: 'The account has to be open before a deposit can count, and FHSA room only starts the year you open your first one.',
    first: 'An FHSA is only for first-time home buyers.',
    marginal: 'An RRSP or FHSA deposit only lowers your tax once the money is in the account, and only if your income is high enough to pay income tax and you have the room.',
    plan: 'Not sure which? Build my plan',
    save: 'See what a deposit would save you',
  },
  /** Under every guide: the official pages it rests on (src/copy/guide-sources.ts), who wrote it and how it was
   *  checked (src/components/GuideSources.astro). `name` is AUTHOR.name (src/lib/site.ts), `method` the link
   *  to the methodology page in the page's language, `date` the day the pages were read, written out. */
  sources: {
    h: 'Sources and who wrote this',
    read: (date: string) => `The official pages this guide relies on, read ${date}:`,
    note: (x: { name: string; method: string }) => `Written by ${x.name}, an accounting student in Quebec who runs MapleSavings. He isn’t a financial adviser or a tax professional. The figures come from the same tax engine as our calculators, and the rules are checked against the pages above: <a href="${x.method}">how we calculate</a> explains the method and its limits. This guide is general information, not advice for your situation.`,
    /** The note of a guide to a year the calculators don't work out yet: `year` that year, `calcYear` theirs. */
    noteAhead: (x: { name: string; method: string; year: number; calcYear: number }) => `Written by ${x.name}, an accounting student in Quebec who runs MapleSavings. He isn’t a financial adviser or a tax professional. The ${x.year} figures are taken from the official pages above; our calculators stay on ${x.calcYear} until Quebec has published its ${x.year} figures. <a href="${x.method}">How we calculate</a> explains the method and its limits. This guide is general information, not advice for your situation.`,
  },
};

export type Copy = typeof en;
