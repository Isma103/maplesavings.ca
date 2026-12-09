// The investment growth calculator (src/pages/investment-calculator.astro, and /fr/calculateur-placement/
// in French). Entries that hold figures are functions of `x`, with every figure already written out by
// formatter(lang); entries with links or emphasis are HTML, rendered with set:html. What the page's
// script writes as the visitor changes the plan (and the answer's labels) is in ./invest-script.en.ts.
import type { Mode } from '../lib/invest';

/** The calculator's example (TS-01): what is there to start, what is added each month, the yearly return assumed,
 *  the years, and the balance the calculator works out, all written out in the page's language. */
export interface GrowthExample { start: string; add: string; rate: string; years: number; end: string }

export interface InvestArgs {
  /** link(lang, englishPath): the address of a page in the page's language. */
  L: (to: string) => string;
  /** The tax year the limits are for (CURRENT_YEAR). */
  year: number;
  /** The compound-growth example (src/lib/invest-example.ts): the yearly return, the amount, and what it grows to after
   *  `y1` and `y2` years at the page's defaults (to the nearest $100); then monthly compounding of the same return: the
   *  step it adds each month and what that comes to over a year. */
  ex: { rate: string; start: string; y1: number; at1: string; y2: number; at2: string; monthlyStep: string; monthlyYear: string };
  /** The projection assumption guidelines of the Institute of Financial Planning and FP Canada: their year, the page in the page's language, and the yearly returns they assume for bonds and Canadian shares. */
  pag: { year: number; href: string; bonds: string; shares: string };
  /** This year's TFSA limit, the first year of TFSA room, the FHSA's yearly and lifetime limits, the RRSP's share of earned income and its dollar limit, written out. */
  tfsa: string;
  tfsaFirst: number;
  fhsaAnnual: string;
  fhsaLifetime: string;
  rrspRate: string;
  rrspDollar: string;
}
type X = InvestArgs;

export const en = {
  title: 'Compound Interest & Investment Calculator',
  description: 'Compound interest calculator for Canadians: project your balance, or solve for the monthly saving, return, starting amount or time you need to reach a goal.',
  /** The calculator's name in the breadcrumb and the structured data. */
  name: 'Investment growth calculator',
  h1: 'Investment growth calculator',
  lede: 'What regular saving could grow to. The return is an assumption, not a promise.',
  /** After the lede: the calculator's example, worked out by it (TS-01). */
  answer: (e: GrowthExample) => `Example: ${e.start} to start and ${e.add} a month comes to about ${e.end} after ${e.years} years, if it grows ${e.rate} a year.`,
  /** Beside the "Example" label on the answer. */
  exampleLine: (e: Omit<GrowthExample, 'end'>) => `${e.start} to start, ${e.add} a month, ${e.rate} a year for ${e.years} years.`,
  form: {
    label: 'Your plan',
    target: 'Your goal',
    start: 'What you start with',
    /** Followed by "each month" or "each year" (./invest-script.en.ts), in its own element. */
    add: 'What you add',
    rate: 'Yearly return you assume',
    years: 'For how many years',
    goal: 'Work backwards from a goal',
    goalEmpty: 'How much to add, or how long it takes',
    modes: 'What to work out',
    /** The buttons of "Work backwards from a goal", in the order they are shown. */
    modeButtons: {
      contributeamount: 'How much to put in', investlength: 'How long it takes', returnrate: 'The return I’d need',
      startingamount: 'What to start with', endamount: 'Back to what it grows to',
    } as Record<Mode, string>,
    more: 'More options',
    moreEmpty: 'How often you add, compounding, timing',
    freq: 'You add money every',
    freqOptions: { monthly: 'Month', annually: 'Year' },
    comp: 'Compounding',
    /** The script names a changed setting on the closed fold from this text (invest-script: compounding). */
    compOptions: { annually: 'Yearly', semiannually: 'Twice a year', quarterly: 'Quarterly', monthly: 'Monthly', daily: 'Daily', continuously: 'Continuously' },
    timing: 'You add money at the',
    timingOptions: { end: 'End of each period', beginning: 'Start of each period' },
  },
  out: {
    label: 'Result',
    example: 'Example',
    /** The same label once the visitor has changed a figure (the answer's first line keeps its place, QA-W2-01). */
    yours: 'Your figures',
    /** [Brackets] mark the link to the plan, which the page draws itself. */
    fine: 'An illustration at a steady return. Real investments go up and down, can lose value, and are never guaranteed. It doesn’t check how much a TFSA, RRSP or FHSA has room for; [your plan] does. Your numbers stay on this device.',
  },
  /** `table`: the scrolling table's name for screen readers. */
  schedule: { summary: 'Year-by-year schedule', table: 'Balance year by year', year: 'Year', added: 'Added', growth: 'Growth', balance: 'Balance' },
  nextStep: {
    title: 'Where it grows matters',
    button: 'Open a Wealthsimple account',
    more: 'Which account first? Build my plan',
    body: 'Inside a TFSA, growth like this generally isn’t taxed in Canada, as long as what you put in fits your room. An RRSP or FHSA gives you a deduction on the way in instead: RRSP withdrawals are taxed, and FHSA withdrawals are tax-free only toward a first home.',
  },
  faqTitle: 'Investing questions',
  faq: (x: X) => [
    { q: 'How does compound growth work?', a: `<p>Your returns earn returns of their own. With a ${x.ex.rate} yearly return, ${x.ex.start} grows to about ${x.ex.at1} in ${x.ex.y1} years and ${x.ex.at2} in ${x.ex.y2}, without adding anything. Regular contributions speed this up: each one starts earning once it is in the account.</p><p>The return you set is a yearly rate. As the calculator opens, money invested for a full year grows by exactly that rate, and money added during the year earns a share of it for the months it is invested. Under “More options” you can compound more often: ${x.ex.rate} compounded monthly means ${x.ex.monthlyStep} a month, which comes to about ${x.ex.monthlyYear} a year.</p>` },
    { q: 'What return should I assume?', a: `<p>No return is guaranteed. For long-term projections, the <a href="${x.pag.href}" rel="noopener noreferrer" target="_blank">${x.pag.year} guidelines</a> that the Institute of Financial Planning and FP Canada publish for financial planners assume ${x.pag.bonds} a year for bonds and ${x.pag.shares} for Canadian shares, before fees. A mix of the two falls in between, with more ups and downs the more shares it holds, and fees lower what you keep. Try a few rates to see the range; this calculator does not predict markets.</p>` },
    { q: 'Does this include tax?', a: '<p>No. In a TFSA, growth generally isn’t taxed in Canada. In an RRSP or FHSA it is tax-sheltered while invested. In a regular account you may owe tax on interest, dividends and capital gains each year, which would lower the result.</p>' },
    { q: 'Can I put this much into a TFSA, RRSP or FHSA?', a: `<p>Only up to your room, and this calculator doesn’t check it. A TFSA gets ${x.tfsa} of new room for ${x.year}, plus room you haven’t used since ${x.tfsaFirst} or the year you turned 18, whichever is later, for the years you lived in Canada. An FHSA takes ${x.fhsaAnnual} a year and ${x.fhsaLifetime} in a lifetime. An RRSP takes ${x.rrspRate} of what you earned the year before, up to ${x.rrspDollar} for ${x.year}, plus unused room. <a href="${x.L('/#plan')}">Your plan</a> counts only what fits, and the <a href="${x.L('/tfsa-calculator/')}">TFSA</a>, <a href="${x.L('/fhsa-calculator/')}">FHSA</a> and <a href="${x.L('/rrsp-calculator/')}">RRSP</a> calculators work out your room.</p>` },
  ],
  more: (x: X) => [
    { href: x.L('/tfsa-calculator/'), label: 'Check your TFSA room' },
    { href: x.L('/blog/rrsp-tfsa-fhsa-limits/'), label: 'RRSP, TFSA and FHSA limits' },
    { href: x.L('/#plan'), label: 'Which account first? Build my plan' },
    { href: x.L('/capital-gains/'), label: 'Capital gains tax outside a TFSA or RRSP' },
  ],
  cta: {
    title: 'Let it grow in a TFSA',
    body: 'Inside a TFSA, growth like this generally isn’t taxed in Canada, as long as what you put in fits your room. Opening an account takes a few minutes online.',
  },
};

export type Copy = typeof en;
