// The capital gains tax calculator (src/pages/capital-gains.astro, and /fr/gain-en-capital/ in French).
// `en` is what the page prints at build time; `enScript` is what its script writes once someone types,
// kept apart so the browser loads only the script's words. No figure is typed here: the page passes the
// inclusion rate, the limits and the dates, formatted in the page's language.
import type { Province } from '../lib/tax/engine';
import { en as ACCOUNTS } from './accounts.en';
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
  /** What the calculator works out and what a capital gain is, then the rule (plain-language pass, 2026-12-14). */
  lede: 'This calculator estimates the income tax on a capital gain: the profit when you sell something, such as shares or a property, for more than you paid. Half of the gain is added to your income for the year and taxed with it.',
  /** After the lede: the calculator's example, worked out by it (TS-01). */
  answer: (e: GainExample) => `Example: in ${e.year}, ${aOrAn(e.gainAmount)} ${e.gain} capital gain on top of ${aOrAn(e.incomeAmount)} ${e.income} salary ${inProvince(e.code, e.name)} adds about ${e.tax} of income tax, so you keep ${e.keep}.`,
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
    get rrspAbout() { return ACCOUNTS.pair; },
    rrspNote: (x: X) => `This assumes you have room for it. An FHSA takes ${x.fhsa.annual} a year (up to ${x.fhsa.withCarry} with unused room from earlier years). Your RRSP limit is on your Notice of Assessment, the summary the CRA sends after you file.`,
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
    fine: (x: X) => `An estimate for one person (no spouse taken into account), on a gain made outside a registered account (the three main ones are described below). It uses the ${x.year} rates of the CRA (Canada Revenue Agency) and Revenu Québec, checked ${x.ratesChecked}. Your CRA assessment may differ. Your numbers stay on this device.`,
    fineLink: 'How we calculate',
  },
  /** The card under the answer, beside the referral button: what the three accounts are and what they do to a gain,
   *  as information, never an instruction to hold anything anywhere. `body` is one short paragraph per entry; the
   *  accounts' sentences are the site's own (./accounts.en.ts), said here because this is the first text of the page
   *  that explains them. */
  next: {
    title: 'Where a gain is made changes the tax',
    button: 'Open a TFSA at Wealthsimple',
    more: 'See how much TFSA room you have',
    // A function on purpose: the page's script imports `enScript` from this file, and a value read from another
    // module at the top level (ACCOUNTS.tfsa as a plain property) would keep the whole page copy in the script.
    body: () => [
      ACCOUNTS.tfsa,
      ACCOUNTS.rrsp,
      ACCOUNTS.fhsa,
      'A gain made inside one of these accounts is generally not taxed when you make it, as long as what you put in fits your room (each account’s limit). This calculator is for gains made outside them.',
    ],
  },
  faqTitle: 'Capital gains questions',
  faq: (x: X) => [
    { q: 'How are capital gains taxed in Canada?', a: `<p>Half of a capital gain is added to your income for the year: that share is the ${x.inclusion} inclusion rate. It is taxed at your marginal rate (the tax rate on your last dollars of income). So a ${x.faq.exGain} gain adds ${x.faq.exTaxable} to your taxable income. A gain inside a TFSA, RRSP or FHSA is not taxed when it happens.</p>` },
    { q: 'Is the capital gains inclusion rate going up?', a: `<p>No. The federal government proposed raising the inclusion rate (the share of a gain that is taxed) to two-thirds on gains above ${x.faq.threshold}, deferred it in ${x.faq.deferred}, then cancelled it on ${x.faq.cancelled}. The rate stays at ${x.inclusion} for individuals.</p>` },
    { q: 'Can an RRSP contribution reduce tax on a capital gain?', a: '<p>Yes, if you have the room. Money you put into an RRSP or FHSA is subtracted from your income, and that income includes the taxable half of the gain. So it lowers the tax at your marginal rate (the tax rate on your last dollars of income). The calculator shows the effect.</p>' },
    // The flipping rule: CRA, "Residential Property Flipping Rule" (page date 2024-10-21, read 2026-12-08), for sales from January 1, 2023
    { q: 'Is the sale of my home taxed?', a: '<p>Usually not. Under the principal residence exemption, the gain on a home you lived in for every year you owned it is generally not taxed. You still report the sale on your return.</p><p>One exception: if you sell a home you owned for less than 365 days in a row, the whole profit is generally taxed as business income and the exemption doesn’t apply. That rule is set aside when the sale was caused by a life event such as a death in the family, a new child in the household, a separation, a serious illness, losing your job or moving for work (<a href="https://www.canada.ca/en/revenue-agency/programs/about-canada-revenue-agency-cra/federal-government-budgets/residential-property-flipping-rule.html">the CRA’s property flipping rule</a>).</p>' },
  ],
  /** Where to go next, beside the questions. Keys are English paths. */
  more: [
    { href: '/rrsp-calculator/', label: 'What an RRSP deduction takes off your tax' },
    { href: '/tfsa-calculator/', label: 'Gains in a TFSA generally aren’t taxed: see your room' },
    { href: '/blog/marginal-tax-rate-explained/', label: 'Marginal tax rate, explained' },
  ],
  /** The closing band, beside the referral button: a statement, not an instruction. */
  cta: {
    title: 'Where gains generally aren’t taxed',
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
  /** Under the answer for a gain: what the figure is, then `cents` of each dollar of gain that go to tax. */
  gain: (cents: number) => `This is the extra income tax the gain adds for the year. About ${cents}¢ of every dollar of gain goes to tax at your level of income.`,
  empty: 'Enter a gain to see the tax.',
  /** Said once by screen readers, a moment after the last change: the tax on the gain and what is left. */
  announce: (tax: string, keep: string) => `Tax on your gain: ${tax}. You keep ${keep}.`,
  /** The closed fold's summary once a deposit is typed. */
  recap: (amount: string) => `RRSP or FHSA ${amount}`,
};

export type ScriptCopy = typeof enScript;
