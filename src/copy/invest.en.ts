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
  /** What the calculator shows, then that the return is the visitor's own example: never a claim about returns. */
  lede: 'See what regular savings could grow to. You choose the yearly return (what the money earns in a year): an example, not a forecast.',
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
      startingamount: 'What to start with', endamount: 'Back to what it could grow to',
    } as Record<Mode, string>,
    more: 'More options',
    moreEmpty: 'How often you add, compounding, timing',
    freq: 'You add money every',
    freqOptions: { monthly: 'Month', annually: 'Year' },
    comp: 'Compounding (how often growth is added)',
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
    /** Under the big figure, whatever question is being worked out: the figure is an illustration, said before the sum. */
    sub: 'An illustration, not a forecast: it assumes the same return every year.',
    /** [Brackets] mark the link to the plan, which the page draws itself. */
    fine: 'Estimates only. Investments can lose value; returns aren’t guaranteed. Left out: fees, tax, inflation and account limits (see [your plan]).',
  },
  /** `table`: the scrolling table's name for screen readers. */
  schedule: { summary: 'Year-by-year table', table: 'Balance year by year', year: 'Year', added: 'Added', growth: 'Growth', balance: 'Balance' },
  /** The card under the answer, beside the referral button: what a TFSA does to growth, as information, never an
   *  instruction to open one and never a claim about returns. */
  nextStep: {
    title: 'Where the money is held changes the tax',
    button: 'Open a Wealthsimple account',
    more: 'Which account first? Build my plan',
    body: 'In a TFSA (Tax-Free Savings Account), growth is generally not taxed in Canada, as long as your deposits fit your limit.',
  },
  faqTitle: 'Investing questions',
  faq: (x: X) => [
    { q: 'How does compound growth work?', a: `<p>What your money earns is added to it, then earns too. At a steady ${x.ex.rate} a year, ${x.ex.start} would grow to about ${x.ex.at1} in ${x.ex.y1} years and ${x.ex.at2} in ${x.ex.y2}, with nothing added.</p><p>The return is a yearly rate; money added during the year earns its share. Under “More options” you can compound more often: ${x.ex.rate} compounded monthly is ${x.ex.monthlyStep} a month, about ${x.ex.monthlyYear} a year.</p>` },
    { q: 'What return should I assume?', a: `<p>No return is guaranteed. For long-term projections, the <a href="${x.pag.href}" rel="noopener noreferrer" target="_blank">${x.pag.year} guidelines</a> of the Institute of Financial Planning and FP Canada assume, before fees:</p><ul><li><strong>Bonds:</strong> ${x.pag.bonds} a year.</li><li><strong>Canadian shares:</strong> ${x.pag.shares} a year, with more ups and downs.</li></ul><p>A mix falls in between. Fees lower what you keep.</p>` },
    { q: 'Does this include tax?', a: '<p>No. The tax depends on the account:</p><ul><li><strong>TFSA:</strong> growth generally isn’t taxed in Canada.</li><li><strong>RRSP (Registered Retirement Savings Plan) or FHSA (First Home Savings Account):</strong> not taxed while it stays in the account.</li><li><strong>Regular account:</strong> you may owe tax each year on interest, dividends and capital gains.</li></ul>' },
    { q: 'Can I put this much into a TFSA, RRSP or FHSA?', a: `<p>Only up to your room (each account’s limit), which this calculator doesn’t check:</p><ul><li><strong><a href="${x.L('/tfsa-calculator/')}">TFSA</a>:</strong> ${x.tfsa} for ${x.year}, plus room unused since ${x.tfsaFirst} or the year you turned 18, whichever is later, for the years you lived in Canada.</li><li><strong><a href="${x.L('/fhsa-calculator/')}">FHSA</a>:</strong> ${x.fhsaAnnual} a year, ${x.fhsaLifetime} in a lifetime.</li><li><strong><a href="${x.L('/rrsp-calculator/')}">RRSP</a>:</strong> ${x.rrspRate} of what you earned the year before, up to ${x.rrspDollar} for ${x.year}, plus unused room.</li></ul><p><a href="${x.L('/#plan')}">Your plan</a> counts only what fits.</p>` },
  ],
  more: (x: X) => [
    { href: x.L('/tfsa-calculator/'), label: 'Check your TFSA room' },
    { href: x.L('/blog/rrsp-tfsa-fhsa-limits/'), label: 'RRSP, TFSA and FHSA limits' },
    { href: x.L('/#plan'), label: 'Which account first? Build my plan' },
    { href: x.L('/capital-gains/'), label: 'Capital gains tax outside a TFSA or RRSP' },
  ],
};

export type Copy = typeof en;
