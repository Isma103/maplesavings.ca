// The guides index (src/pages/blog/index.astro, and /fr/guides/ in French) and the next-step card inside
// the guides written as JSON (src/pages/blog/[slug].astro; their text is in src/content/pages/ and
// src/content/pages/fr/). Years and dates come in as arguments, already written out in the page's language.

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
    lede: (year: number) => `Short, accurate guides for the ${year} tax year. Every figure comes from the CRA or Revenu Québec, and every example from the same engine that runs our calculators.`,
    /** Under each guide. `date` is already written out. */
    updated: (date: string) => `Updated ${date}`,
    guides: (x: X): GuideEntry[] => [
      { href: '/blog/rrsp-deadline/', title: 'The RRSP deadline, explained', blurb: `What has to happen by ${x.rrspDue}, which tax year a deposit counts for, and what happens if you miss it.` },
      { href: '/blog/rrsp-tax-refund/', title: 'How much tax an RRSP gets you back', blurb: 'What a deposit saves at your income, in every province, and why your refund can be different.' },
      { href: '/blog/fhsa-deadline/', title: 'The FHSA deadline, explained', blurb: `What has to happen by ${x.fhsaDue}, why opening the account early gives you room, and what happens if you miss it.` },
      { href: '/blog/rrsp-tfsa-fhsa-limits/', title: 'RRSP, TFSA and FHSA limits', blurb: 'This year’s and next year’s limits for all three accounts, and the deadlines for this tax year, in one table.' },
      { href: '/blog/tax-brackets-canada-2026/', title: brackets(2026), blurb: `Every federal, provincial and territorial rate for ${2026}, with the top combined rate in each province.` },
      { href: '/blog/rrsp-vs-fhsa/', title: 'RRSP vs FHSA', blurb: 'Which account to fill first when you’re saving for a home, and how to use both.' },
      { href: '/blog/marginal-tax-rate-explained/', title: 'Marginal tax rate, explained', blurb: 'Why your next dollar is taxed differently from your average dollar, and why it matters for every deduction.' },
      { href: '/blog/how-to-reduce-taxes-canada/', title: 'How to reduce your income tax in Canada', blurb: 'The deductions and credits that actually move your tax bill, in order of impact.' },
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
    plan: 'Not sure which? Make a plan first',
    save: 'See what a deposit would save you',
  },
};

export type Copy = typeof en;
