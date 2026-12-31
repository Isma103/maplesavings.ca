// The bracket guides (/blog/tax-brackets-canada-2025/ and -2026/, src/components/BracketsGuide.astro, and
// /fr/guides/paliers-imposition-canada-<year>/ in French). Every figure comes in from the bracket tables and
// the engine, written with `n` (src/lib/provinces.ts, `num`). The English is exactly what the guides said
// before the site had a French side. Entries with links or emphasis are HTML (rendered with set:html).
// The French twin is ./brackets.fr.ts.
import type { Num, Part, Sources } from './province.en';
import { RRSP_IS, FHSA_GLOSS } from './accounts.en';

/** The sources line under the provincial table: what Manitoba's Act keeps and what the CRA's page prints
 *  (src/lib/provinces.ts, guideSources). */
export interface GuideSources {
  year: number;
  /** Manitoba's thresholds (the Act's), the first year they applied, and the CRA rates page's figures for `year`. */
  mb: readonly [number, number];
  since: number;
  cra?: readonly [number, number];
  /** The years of the CRA's payroll formulas (T4127) and Manitoba form (MB428) that use the Act's figures. */
  payrollYear: number;
  formYear: number;
  src: Sources;
}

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
  /** The short answer. `f`: the lowest federal rate and the top of its band, the top rate and where it starts, already
   *  written (a rate and a threshold in the first 100 words; wave-1 SEO review S9). */
  intro: (year: number, f: { low: string; lowTo: string; top: string; topFrom: string }) => `In ${year}, federal rates run from ${f.low} on the first ${f.lowTo} of taxable income to ${f.top} above ${f.topFrom}.`,
  /** Under the federal table: what taxable income and a bracket are. */
  how: 'Taxable income is your income after deductions. Each rate applies only to the part of it inside its bracket.',
  range: (from: string, to: string) => `${from} to ${to}`,
  over: (from: string) => `Over ${from}`,
  fed: {
    h: (year: number) => `${year} federal tax brackets`,
    income: 'Taxable income',
    rate: 'Federal rate',
    bpa: (x: { year: number; max: number; min: number; from: number; to: number; low: number }, n: Num): [string, string][] => [
      ['Basic personal amount', `<strong>${n.money(x.max)}</strong> for ${x.year}. It gives a credit (an amount taken off your tax) worth ${n.rate(x.low)} of it, so in effect the first ${n.money(x.max)} of income is not taxed federally.`],
      ['High incomes', `It shrinks above ${n.money(x.from)} of net income, down to ${n.money(x.min)} from ${n.money(x.to)}.`],
    ],
  },
  example: {
    h: (income: string) => `How the brackets work: ${income} of taxable income`,
    aria: (income: string) => `Federal tax on ${income}`,
    first: (amount: string, rate: string) => `First ${amount} × ${rate}`,
    next: (amount: string, rate: string) => `Next ${amount} × ${rate}`,
    total: 'Federal tax before credits',
    after: (threshold: string, rate: string) => `Only the dollars above ${threshold} are taxed at ${rate}. Credits then reduce this figure, and your province adds its own tax, with its own brackets.`,
  },
  changed: {
    h: (prev: number, year: number) => `What changed from ${prev} to ${year}`,
    hidden: 'What changed',
    lowest: 'Lowest federal rate',
    starts: (bracket: number) => `Bracket ${bracket} starts at`,
    bpa: 'Basic personal amount',
    /** 2026 only: the cut of the lowest rate on `cut` (a date in words), and how much the thresholds rose. */
    note2026: (x: { year: number; prev: number; low: number; prevLow: number; cut: string; indexed: number }, n: Num): [string, string][] => [
      ['Lowest rate', `Fell to ${n.rate(x.low)} on ${x.cut}. For ${x.prev}, one blended rate of ${n.rate(x.prevLow)} covers the whole year. ${x.year} is the first full year at ${n.rate(x.low)}.`],
      ['Thresholds', `The incomes where each bracket starts rose ${n.rate(x.indexed)} with inflation.`],
    ],
  },
  prov: {
    h: (year: number) => `Provincial and territorial rates for ${year}`,
    intro: (fedTop: string, abatement: string): [string, string][] => [
      ['Top combined', `The rate on the last dollars of the highest incomes: the top federal rate (${fedTop}) plus the province’s own.`],
      ['It includes', `Ontario’s surtax (a tax on tax) and the ${abatement} Quebec abatement (a reduction of federal tax for Quebec residents).`],
    ],
    name: 'Province or territory',
    low: 'Lowest rate',
    top: 'Top rate',
    /** Under the top rate: the income it starts at. */
    topFrom: (from: string) => `from ${from}`,
    combined: 'Top combined',
    /** Linked; Manitoba's thresholds come from its Act, not from the CRA page (audit 2026-12-08, F03, TS-02). */
    sources: (x: GuideSources, n: Num): Part[] => [
      'Sources: ',
      { href: x.src.craAll, text: 'the CRA’s tax rates and income brackets' },
      ' for federal, provincial and territorial rates, and ',
      { href: x.src.rq, text: 'Revenu Québec’s income tax rates' },
      ' for Quebec.',
      ' Manitoba: ',
      { href: x.src.mbAct, text: 'its Income Tax Act' },
      ` has kept its thresholds at ${n.money(x.mb[0])} and ${n.money(x.mb[1])} since ${x.since}, as the CRA’s ${x.payrollYear} payroll formulas (T4127) and its ${x.formYear} Manitoba form (MB428) do.`,
      ...(x.cra ? [` The CRA’s ${x.year} rates page lists ${n.money(x.cra[0])} and ${n.money(x.cra[1])}.`] : []),
    ],
  },
  rrsp: {
    h: 'How RRSP and FHSA contributions use the brackets',
    what: `${RRSP_IS} Money put into one, or into ${FHSA_GLOSS}, is deducted: subtracted from your income before tax is worked out.`,
    p: (x: { year: number; income: number; amount: number; saved: number }, n: Num): [string, string][] => [
      ['Which dollars', 'It comes off the top of your income, where your rate is highest.'],
      [`Example, Ontario, ${x.year}`, `Someone earning ${n.money(x.income)} who puts ${n.money(x.amount)} into an RRSP saves about <strong>${n.money(x.saved)}</strong> in tax.`],
      ['What it takes', 'Your income has to be high enough to pay income tax, and you need the room (the most you can put in and deduct).'],
    ],
  },
  next: {
    title: 'No RRSP or FHSA yet?',
    button: 'Open a Wealthsimple account',
    more: 'See what a deposit would save you',
    body: 'An RRSP (retirement) or FHSA (first home) deposit only lowers your tax once the money is in the account.',
  },
  /** The link to the other year's guide. */
  toNext: (year: number, href: string) => `<strong>Filing for ${year}?</strong> See the <a href="${href}">${year} tax brackets</a>.`,
  toPrev: (year: number, href: string) => `Looking for last year? See the <a href="${href}">${year} tax brackets</a>.`,
  /** The 2026 guide's link to the next year's, whose federal and most provincial figures are out (src/lib/tax/brackets-2027.ts). */
  // Pay uses all of the year's brackets, Quebec's included once Revenu Québec publishes them; the guide has only the
  // ones published so far (tax review of wave 3, #7)
  toLater: (year: number, href: string) => `Pay from January ${year} uses the ${year} brackets: see the <a href="${href}">${year} tax brackets guide</a>.`,
  /** The guide pages themselves (src/pages/blog/tax-brackets-canada-<year>.astro). */
  page: {
    title: (year: number) => `Canada Tax Brackets ${year}: Federal & Provinces`,
    eyebrow: (year: number) => `Tax brackets ${year}`,
    // 155 characters at most (check-dist fails above 158, where search results cut it; Ahrefs audit 2026-12-09)
    description: (year: number) => `${year} Canadian tax brackets: every federal bracket, and each province and territory’s lowest, top and top combined rates, with a link to its full brackets.`,
    h1: (year: number) => `Canada tax brackets ${year}: federal and provincial rates`,
    faq: (g: GuideFigures, n: Num) => [
      { q: `What are the federal tax brackets for ${g.year}?`, a: `<p>See the table above: ${WORDS[g.count]} federal brackets from ${n.rate(g.low)} to ${n.rate(g.top)}. Each rate applies only to the income inside its bracket.</p>` },
      { q: 'Is the basic personal amount a deduction?', a: `<p>No. A deduction is subtracted from your income. The basic personal amount is a non-refundable credit: the amount, multiplied by the lowest federal rate, is subtracted from your tax.</p><p>It can bring your tax down to zero, but no lower. For ${g.year} the federal amount is ${n.money(g.bpa)}.</p>` },
      { q: 'Do provincial taxes apply on top of federal tax?', a: `<p>Yes. Your province or territory has its own brackets and credits, calculated on the same taxable income and added to your federal tax.</p><p>Quebec residents file a separate provincial return and get a ${n.rate(g.abatement)} reduction of federal tax.</p>` },
      { q: 'Does moving into a higher bracket mean I take home less?', a: '<p>No. A higher rate only applies to the dollars above the threshold, so earning more leaves you with more after income tax.</p><p>Benefits based on income, such as the Canada child benefit, can shrink as income rises. That is a separate effect.</p>' },
    ],
  },
};

export type Copy = typeof en;
