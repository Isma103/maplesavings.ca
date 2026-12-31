// The capital gains tax calculator (src/pages/capital-gains.astro, and /fr/gain-en-capital/ in French).
// `en` is what the page prints at build time; `enScript` is what its script writes once someone types,
// kept apart so the browser loads only the script's words. No figure is typed here: the page passes the
// inclusion rate, the limits and the dates, formatted in the page's language.
import type { Province } from '../lib/tax/engine';
import { PAIR } from './accounts.en';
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
  /** What a capital gain is, then the rule. */
  lede: 'A capital gain is the profit when you sell shares, a property or something else for more than you paid. Half is taxed.',
  form: {
    label: 'Your gain',
    gain: 'Your gain',
    gainHint: 'sale price minus what you paid and fees',
    income: 'Your other income this year',
    incomeHint: 'before tax: salary and anything else',
    province: 'Province or territory',
    more: 'More options',
    moreEmpty: 'An RRSP or FHSA deposit',
    rrsp: 'Money you put into an RRSP or FHSA this year',
    rrspHint: 'lowers the tax',
    /** What the two accounts are, under the field that first names them. A getter, so the page's script does not carry the sentence (./accounts.en.ts). */
    get rrspAbout() { return PAIR; },
    rrspNote: (x: X) => `Assumes you have the room. FHSA: ${x.fhsa.annual} a year, up to ${x.fhsa.withCarry} with unused room from earlier years. RRSP: your limit is on your latest Notice of Assessment from the CRA.`,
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
    rrspSave: 'Tax your RRSP or FHSA deposit saves',
    fine: (x: X) => `Estimates only. Results may differ from your official CRA assessment. One person, no spouse. Rates checked ${x.ratesChecked}.`,
    fineLink: 'Our method',
  },
  /** The card under the answer, beside the referral button: what a TFSA does to a gain, as information, never an
   *  instruction to hold anything anywhere. */
  next: {
    title: 'Where a gain is made changes the tax',
    button: 'Open a TFSA at Wealthsimple',
    more: 'See how much TFSA room you have',
    body: 'The tax above is for an ordinary account. In a TFSA (Tax-Free Savings Account), a gain is generally not taxed, within your limit.',
  },
  faqTitle: 'Capital gains questions',
  faq: (x: X) => [
    { q: 'How are capital gains taxed in Canada?', a: `<ul><li>Half of the gain is added to your income for the year: the ${x.inclusion} inclusion rate.</li><li>It is taxed at your marginal rate (the tax rate on your last dollars of income).</li><li>So a ${x.faq.exGain} gain adds ${x.faq.exTaxable} to your taxable income.</li></ul><p>In a TFSA, an RRSP (a retirement account) or an FHSA (an account for a first home), a gain is not taxed when it happens.</p>` },
    { q: 'Is the capital gains inclusion rate going up?', a: `<p>No. It stays at ${x.inclusion} for individuals. The federal government proposed two-thirds on gains above ${x.faq.threshold}, deferred it in ${x.faq.deferred}, then cancelled it on ${x.faq.cancelled}.</p>` },
    { q: 'Can an RRSP contribution reduce tax on a capital gain?', a: '<p>Yes, if you have the room. Money put into an RRSP or FHSA comes off your income, which includes the taxable half of the gain, so it lowers the tax at your marginal rate. The calculator shows the effect.</p>' },
    // The flipping rule: CRA, "Residential Property Flipping Rule" (page date 2024-10-21, read 2026-12-08), for sales from January 1, 2023
    { q: 'Is the sale of my home taxed?', a: '<p>Usually not. The gain on a home you lived in for every year you owned it is generally not taxed (the principal residence exemption). You still report the sale.</p><p>If you owned it for less than 365 days in a row, the whole profit is generally taxed as business income (<a href="https://www.canada.ca/en/revenue-agency/programs/about-canada-revenue-agency-cra/federal-government-budgets/residential-property-flipping-rule.html">the CRA’s property flipping rule</a>).</p><p>Not if a life event caused the sale, such as a death, a new child, a separation, a serious illness, a lost job or a move for work.</p>' },
  ],
  /** Where to go next, beside the questions. Keys are English paths. */
  more: [
    { href: '/rrsp-calculator/', label: 'What an RRSP deduction takes off your tax' },
    { href: '/tfsa-calculator/', label: 'TFSA room calculator' },
    { href: '/blog/marginal-tax-rate-explained/', label: 'Marginal tax rate, explained' },
  ],
};

export type Copy = typeof en;

/** What the page's script writes. Amounts arrive formatted in the page's language. */
export const enScript = {
  filled: 'Your income and province are filled in from earlier in this visit. They stay on this device.',
  /** Beside the "Example" label while the figures are the page's own example: what they are worked out for. */
  example: (e: Omit<GainExample, 'tax' | 'keep'>) => `${aOrAn(e.gainAmount) === 'an' ? 'An' : 'A'} ${e.gain} gain on ${aOrAn(e.incomeAmount)} ${e.income} salary ${inProvince(e.code, e.name)}, ${e.year}.`,
  /** Under the answer when the figure typed is a loss; `years` is how far back a net capital loss can be carried. */
  loss: (years: number) => `A capital loss isn’t taxed. Report it: a net capital loss can be used against taxable capital gains of the ${years} previous years or any later year. Losses on personal things, such as a car or furniture, don’t count.`,
  /** Under the answer for a gain: what the figure is, then `cents` of each dollar of gain that go to tax. */
  gain: (cents: number) => `The income tax this gain adds for the year: about ${cents}¢ of every dollar of gain.`,
  empty: 'Enter a gain to see the tax.',
  /** The phone results bar's label. */
  peek: 'Tax on your gain',
  /** Said once by screen readers, a moment after the last change: the tax on the gain and what is left. */
  announce: (tax: string, keep: string) => `Tax on your gain: ${tax}. You keep ${keep}.`,
  /** The closed fold's summary once a deposit is typed. */
  recap: (amount: string) => `RRSP or FHSA ${amount}`,
};

export type ScriptCopy = typeof enScript;
