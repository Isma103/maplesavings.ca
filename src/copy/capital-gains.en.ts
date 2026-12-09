// The capital gains tax calculator (src/pages/capital-gains.astro, and /fr/gain-en-capital/ in French).
// `en` is what the page prints at build time; `enScript` is what its script writes once someone types,
// kept apart so the browser loads only the script's words. No figure is typed here: the page passes the
// inclusion rate, the limits and the dates, formatted in the page's language.
import type { Province } from '../lib/tax/engine';
import { aOrAn, inProvince } from './example-words.en';

/** The calculator's example (TS-01): the gain and the salary (as numbers for "a" or "an", and written out), the tax
 *  the gain adds and what is kept, the province and the tax year. */
export interface GainExample { gainAmount: number; gain: string; incomeAmount: number; income: string; tax: string; keep: string; code: Province; name: string; year: number }

export interface CgArgs {
  /** link(lang, englishPath): the address of a page in the page's language. */
  L: (to: string) => string;
  /** The tax year the calculator works out (2026). */
  year: number;
  /** The day the rates were last checked, written out. */
  ratesChecked: string;
  /** The inclusion rate the engine uses, as a percentage ("50%"). */
  inclusion: string;
  /** The year's FHSA room: one year, and one year with the most that can be carried forward. */
  fhsa: { annual: string; withCarry: string };
  /** The FAQ's figures: a worked example, and the 2024 proposal that was cancelled. */
  faq: { exGain: string; exTaxable: string; threshold: string; deferred: string; cancelled: string };
}
type X = CgArgs;

export const en = {
  title: (year: number) => `Capital Gains Tax Calculator Canada ${year}`,
  description: (x: X) => `The tax on a capital gain from stocks, ETFs, crypto or property in any province for ${x.year}, at the ${x.inclusion} inclusion rate, and what an RRSP deduction offsets.`,
  /** The calculator's name: breadcrumbs and structured data. */
  name: 'Capital gains tax calculator',
  h1: 'Capital gains tax calculator',
  lede: 'When you sell for more than you paid, half the profit is taxed at your rate.',
  /** After the lede: the calculator's example, worked out by it (TS-01). */
  answer: (e: GainExample) => `Example: in ${e.year}, ${aOrAn(e.gainAmount)} ${e.gain} capital gain on top of ${aOrAn(e.incomeAmount)} ${e.income} salary ${inProvince(e.code, e.name)} adds about ${e.tax} of income tax, so you keep ${e.keep}.`,
  form: {
    label: 'Your gain',
    gain: 'Your gain',
    gainHint: 'sale price minus cost and fees',
    income: 'Your other income this year',
    incomeHint: 'salary and the rest',
    province: 'Province or territory',
    more: 'More options',
    moreEmpty: 'An RRSP or FHSA deposit',
    rrsp: 'Going into an RRSP or FHSA',
    rrspHint: 'lowers the tax',
    rrspNote: (x: X) => `This assumes you have room for it. An FHSA takes ${x.fhsa.annual} a year (up to ${x.fhsa.withCarry} with unused room), and your RRSP limit is on your Notice of Assessment.`,
  },
  out: {
    label: 'Tax on your gain',
    example: 'Example',
    /** The same label once the visitor has changed a figure (the answer's first line keeps its place, QA-W2-01). */
    yours: 'Your figures',
    slipLabel: 'Tax on your gain',
    gain: 'Your gain',
    tax: 'Tax on it (half the gain is taxed)',
    keep: 'You keep',
    how: 'How it’s worked out',
    taxable: 'The half that’s added to your income',
    rrspSave: 'Tax your RRSP or FHSA deduction saves',
    fine: (x: X) => `An estimate from CRA and Revenu Québec ${x.year} rates, checked ${x.ratesChecked}, for one person (no spouse taken into account), on a gain made outside a registered account. Your CRA assessment may differ. Your numbers stay on this device.`,
    fineLink: 'How we calculate',
  },
  next: {
    title: 'Next time, hold it where gains generally aren’t taxed',
    button: 'Open a TFSA at Wealthsimple',
    more: 'Check your TFSA room first',
    body: 'A gain on investments held inside a TFSA generally isn’t taxed in Canada, as long as what you put in fits your room. This calculator is for gains made outside a registered account.',
  },
  faqTitle: 'Capital gains questions',
  faq: (x: X) => [
    { q: 'How are capital gains taxed in Canada?', a: `<p>Half of a capital gain is added to your income (the ${x.inclusion} inclusion rate) and taxed at your marginal rate. So a ${x.faq.exGain} gain adds ${x.faq.exTaxable} to your taxable income. A gain inside a TFSA, RRSP or FHSA is not taxed when it happens.</p>` },
    { q: 'Is the capital gains inclusion rate going up?', a: `<p>No. The federal government proposed raising the inclusion rate to two-thirds on gains above ${x.faq.threshold}, deferred it in ${x.faq.deferred}, then cancelled it on ${x.faq.cancelled}. The rate stays at ${x.inclusion} for individuals.</p>` },
    { q: 'Can an RRSP contribution reduce tax on a capital gain?', a: '<p>Yes. An RRSP or FHSA deduction lowers your taxable income, including the taxable half of the gain, so it offsets tax at your marginal rate. The calculator shows the effect.</p>' },
    // The flipping rule: CRA, "Residential Property Flipping Rule" (page date 2024-10-21, read 2026-12-08), for sales from January 1, 2023
    { q: 'Is the sale of my home taxed?', a: '<p>Usually not. The principal residence exemption generally shelters the gain on a home you lived in for every year you owned it. You still report the sale on your return. One exception: if you sell a home you owned for less than 365 days in a row, the whole profit is generally taxed as business income and the exemption doesn’t apply, unless the sale was caused by a life event such as a death in the family, a new child in the household, a separation, a serious illness, losing your job or moving for work (<a href="https://www.canada.ca/en/revenue-agency/programs/about-canada-revenue-agency-cra/federal-government-budgets/residential-property-flipping-rule.html">the CRA’s property flipping rule</a>).</p>' },
  ],
  /** Where to go next, beside the questions. Keys are English paths. */
  more: [
    { href: '/rrsp-calculator/', label: 'Offset a gain with an RRSP deduction' },
    { href: '/tfsa-calculator/', label: 'Gains in a TFSA generally aren’t taxed: check your room' },
    { href: '/blog/marginal-tax-rate-explained/', label: 'Marginal tax rate, explained' },
  ],
  cta: {
    title: 'Shelter the next gain',
    body: 'Gains inside a TFSA generally aren’t taxed, and gains inside an RRSP or FHSA aren’t taxed while they stay invested.',
  },
};

export type Copy = typeof en;

/** What the page's script writes. Amounts arrive formatted in the page's language. */
export const enScript = {
  filled: 'Your income and province are filled in from earlier in this visit. They stay on this device.',
  /** Beside the "Example" label while the figures are the page's own example: what they are worked out for. */
  example: (e: Omit<GainExample, 'tax' | 'keep'>) => `${aOrAn(e.gainAmount) === 'an' ? 'An' : 'A'} ${e.gain} gain on ${aOrAn(e.incomeAmount)} ${e.income} salary ${inProvince(e.code, e.name)}, ${e.year}.`,
  /** Under the answer when the figure typed is a loss; `years` is how far back a net capital loss can be carried. */
  loss: (years: number) => `A capital loss isn’t taxed. Report it on your return: a net capital loss can be used against taxable capital gains of the ${years} previous years or any later year. A loss on personal things, such as a car or furniture, can’t be used this way.`,
  /** Under the answer for a gain: `cents` of each dollar of gain go to tax. */
  gain: (cents: number) => `About ${cents}¢ of every dollar of gain goes to tax at your income. Inside a TFSA, RRSP or FHSA the same gain would not be taxed when you make it.`,
  empty: 'Enter a gain to see the tax.',
  /** Said once by screen readers, a moment after the last change: the tax on the gain and what is left. */
  announce: (tax: string, keep: string) => `Tax on your gain: ${tax}. You keep ${keep}.`,
  /** The closed fold's summary once a deposit is typed. */
  recap: (amount: string) => `RRSP or FHSA ${amount}`,
};

export type ScriptCopy = typeof enScript;
