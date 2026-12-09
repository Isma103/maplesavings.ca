// The bracket guides (/blog/tax-brackets-canada-2025/ and -2026/, src/components/BracketsGuide.astro, and
// /fr/guides/paliers-imposition-canada-<year>/ in French). Every figure comes in from the bracket tables and
// the engine, written with `n` (src/lib/provinces.ts, `num`). The English is exactly what the guides said
// before the site had a French side. Entries with links or emphasis are HTML (rendered with set:html).
// The French twin is ./brackets.fr.ts.
import type { Num } from './province.en';

/** What a guide's questions state (src/lib/provinces.ts, guideFigures). */
export interface GuideFigures {
  year: number;
  /** How many federal brackets, and the lowest and highest federal rates. */
  count: number;
  low: number;
  top: number;
  /** The federal basic personal amount. */
  bpa: number;
  /** The Quebec abatement (share of federal tax). */
  abatement: number;
}

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

export const en = {
  /** `rq`: the year's rates were checked against Revenu Québec too. */
  intro: (year: number, rq: boolean) => `Canada taxes income in brackets: each rate applies only to the slice of income inside its band, never to your whole income. Federal tax is calculated first, then your province or territory adds its own brackets on top. Here are all the ${year} rates, checked against the CRA${rq ? ' and Revenu Québec' : ''}.`,
  range: (from: string, to: string) => `${from} to ${to}`,
  over: (from: string) => `Over ${from}`,
  fed: {
    h: (year: number) => `${year} federal tax brackets`,
    income: 'Taxable income',
    rate: 'Federal rate',
    bpa: (x: { year: number; max: number; min: number; from: number; to: number; low: number }, n: Num) => `The federal basic personal amount for ${x.year} is <strong>${n.money(x.max)}</strong>. It is a credit worth ${n.rate(x.low)} of that amount, so the first ${n.money(x.max)} of income is effectively tax-free federally. It shrinks to ${n.money(x.min)} for net income between ${n.money(x.from)} and ${n.money(x.to)}.`,
  },
  example: {
    h: (income: string) => `How the brackets work: ${income} of taxable income`,
    aria: (income: string) => `Federal tax on ${income}`,
    first: (amount: string, rate: string) => `First ${amount} × ${rate}`,
    next: (amount: string, rate: string) => `Next ${amount} × ${rate}`,
    total: 'Federal tax before credits',
    after: (threshold: string, rate: string) => `Only the dollars above ${threshold} are taxed at ${rate}. Credits, starting with the basic personal amount, then reduce this figure, and provincial tax is added on top.`,
  },
  changed: {
    h: (prev: number, year: number) => `What changed from ${prev} to ${year}`,
    hidden: 'What changed',
    lowest: 'Lowest federal rate',
    starts: (bracket: number) => `Bracket ${bracket} starts at`,
    bpa: 'Basic personal amount',
    /** 2026 only: the cut of the lowest rate on `cut` (a date in words), and how much the thresholds rose. */
    note2026: (x: { year: number; prev: number; low: number; prevLow: number; cut: string; indexed: number }, n: Num) => `The lowest federal rate fell to ${n.rate(x.low)} on ${x.cut}, so ${x.prev} used a blended ${n.rate(x.prevLow)} for the year. ${x.year} is the first full year at ${n.rate(x.low)}. Thresholds rose ${n.rate(x.indexed)} with inflation.`,
  },
  prov: {
    h: (year: number) => `Provincial and territorial rates for ${year}`,
    intro: (fedTop: string, abatement: string) => `The top combined rate adds the top federal rate (${fedTop}) to the province’s own, including Ontario’s surtax and Quebec’s ${abatement} federal abatement.`,
    name: 'Province or territory',
    low: 'Lowest rate',
    top: 'Top rate',
    topFrom: 'Top rate starts',
    combined: 'Top combined',
  },
  rrsp: {
    h: 'How RRSP and FHSA contributions use the brackets',
    p: (x: { year: number; income: number; amount: number; saved: number; plan: string }, n: Num) => `A deduction comes off the top of your income, where your rate is highest. In Ontario, someone earning ${n.money(x.income)} in ${x.year} who contributes ${n.money(x.amount)} to an RRSP saves about <strong>${n.money(x.saved)}</strong> in tax, because those dollars come out of the highest federal and Ontario bands you reach. <a href="${x.plan}">Run your own numbers</a>.`,
  },
  next: {
    title: 'No RRSP or FHSA yet?',
    button: 'Open a Wealthsimple account',
    more: 'See what a deposit would save you',
    body: 'The deduction only exists once the money is in an RRSP or FHSA, and it only lowers your tax if your income is high enough to pay income tax and you have the room. An FHSA is only for first-time home buyers.',
  },
  /** The link to the other year's guide. */
  toNext: (year: number, href: string) => `<strong>Filing for ${year}?</strong> See the <a href="${href}">${year} tax brackets</a>.`,
  toPrev: (year: number, href: string) => `Looking for last year? See the <a href="${href}">${year} tax brackets</a>.`,
  /** The guide pages themselves (src/pages/blog/tax-brackets-canada-<year>.astro). */
  page: {
    title: (year: number) => `Canada Tax Brackets ${year}: Federal & Provinces`,
    eyebrow: (year: number) => `Tax brackets ${year}`,
    description: (year: number) => `All ${year} Canadian income tax brackets: federal rates, every province and territory, basic personal amounts and top combined rates, checked against the CRA.`,
    h1: (year: number) => `Canada tax brackets ${year}: federal and provincial rates`,
    faq: (g: GuideFigures, n: Num) => [
      { q: `What are the federal tax brackets for ${g.year}?`, a: `<p>See the table above: ${WORDS[g.count]} federal brackets from ${n.rate(g.low)} to ${n.rate(g.top)}. Each rate applies only to income inside its band.</p>` },
      { q: 'Is the basic personal amount a deduction?', a: `<p>No. It is a non-refundable credit: the amount is multiplied by the lowest federal rate and subtracted from your tax. For ${g.year} the federal amount is ${n.money(g.bpa)}.</p>` },
      { q: 'Do provincial taxes apply on top of federal tax?', a: `<p>Yes. Your province or territory has its own brackets and credits, calculated on the same taxable income and added to your federal tax. Quebec residents file a separate provincial return and get a ${n.rate(g.abatement)} reduction of federal tax.</p>` },
      { q: 'Does moving into a higher bracket mean I take home less?', a: '<p>No. A higher rate only applies to the dollars above the threshold, so earning more always leaves you with more after tax.</p>' },
    ],
  },
};

export type Copy = typeof en;
