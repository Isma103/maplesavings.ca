// The province and territory pages (src/pages/[province].astro, and /fr/<slug>/ in French): the page's
// words and each province's notes, as functions of the figures src/lib/provinces.ts computes from the tax
// engine, so no rate, threshold or amount is typed here. The English is exactly what the pages said before
// the site had a French side. The French twin is ./province.fr.ts.
import type { Province } from '../lib/tax/engine';

/** How a figure is written in the page's language (src/lib/provinces.ts, `num`). */
export interface Num {
  /** Whole dollars: "$22,769" / "22 769 $". */
  money(n: number): string;
  /** A rate with a fixed number of decimals, 2 unless given: "5.60%" / "5,60 %". */
  pct(n: number, digits?: number): string;
  /** A rate to two decimals at most, trailing zeros dropped: "8%", "20.5%" / "8 %", "20,5 %". */
  rate(n: number): string;
  /** A rate as cents on each dollar: "3.56¢" / "3,56 ¢". */
  cents(n: number): string;
  /** An income in a short line (the meta description): "$75k" / "75 000 $". */
  short(n: number): string;
}

/** A sentence with links in it, in reading order: text, and links the page renders as <a>. */
export type Part = string | { href: string; text: string };

/** A bracket: [lower threshold, rate]. The last one is open-ended. */
export type Bracket = readonly [number, number];

/** What a province's notes state, all from the engine's data (src/lib/provinces.ts, noteFigures). */
export interface NoteFigures {
  year: number;
  bpa: number;
  /** The province's brackets for `year`, lowest first; `prev` the year before. */
  brackets: readonly Bracket[];
  prev: readonly Bracket[];
  /** BC tax reduction: up to `max`, less `rate` of net income over `threshold`. */
  bc: { max: number; threshold: number; rate: number };
  on: {
    /** The surtax thresholds (on basic Ontario tax) and the rate over each. */
    surtax: readonly [number, number];
    surtaxRates: readonly [number, number];
    /** Ontario's top rate with both surtaxes on it. */
    topWithSurtax: number;
    healthPremiumMax: number;
    /** LIFT credit: up to `max`, less `reduction` of net income over `threshold`; gone at `end`. */
    lift: { max: number; threshold: number; reduction: number; end: number };
  };
  qc: { qpp: number; ei: number; qpip: number; workerRate: number; workerMax: number; abatement: number };
  /** Manitoba's basic personal amount shrinks between these net incomes. */
  mb: { phaseOut: readonly [number, number] };
}

export interface Note { intro: string; notes: string[] }
export type NoteFn = (a: NoteFigures, n: Num) => Note;

/** What the page states about one province, all from the engine (src/lib/provinces.ts, pageFigures). */
export interface PageArgs {
  code: Province;
  /** The province's name in the page's language. */
  name: string;
  year: number;
  /** A territory (its own tax is "territorial"). */
  territory: boolean;
  quebec: boolean;
  bpa: number;
  /** The example income of the questions and its figures. */
  at: { income: number; tax: number; avg: number; marginal: number };
  /** The example RRSP contribution, at the example income, and the tax it saves. */
  save: { amount: number; saved: number };
  /** The deposit the last column of the table is about. */
  column: number;
  /** The top combined marginal rate. */
  top: number;
  /** The federal rates, lowest and highest. */
  fed: { low: number; top: number };
  fhsa: { annual: number; lifetime: number; minAge: number; maxAge: number };
  n: Num;
  /** link(lang, englishPath). */
  L: (to: string) => string;
}
type X = PageArgs;

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const list = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);
const top = (b: readonly Bracket[]) => b[b.length - 1];
const where = (x: X) => `${x.code === 'NT' || x.code === 'YT' ? 'in the' : 'in'} ${x.name}`;
const level = (x: X) => (x.territory ? 'territorial' : 'provincial');
/** "Newfoundland and Labrador" → "Newfoundland & Labrador": titles stay under about 60 characters. */
const short = (x: X) => x.name.replace(' and ', ' & ');
const column = (x: X) => `${x.n.money(x.column)} RRSP saves`;

/** Province-specific rules the calculator models, for the page's tax year. Facts only. */
const notes: Record<Province, NoteFn> = {
  AB: ({ bpa, year, brackets: b }, n) => ({
    intro: `Alberta has the highest basic personal amount of any province (${n.money(bpa)} for ${year}) and an ${n.rate(b[0][1])} bracket on the first ${n.money(b[1][0])} of income, added in 2025.`,
    notes: [`The ${n.rate(b[0][1])} bracket applies to taxable income up to ${n.money(b[1][0])}; the next bracket is ${n.rate(b[1][1])}.`, `Alberta credits, including the basic personal amount, are calculated at ${n.rate(b[0][1])}, the lowest rate.`],
  }),
  BC: ({ year, brackets: b, prev, bc }, n) => ({
    intro: `British Columbia’s lowest rate rose from ${n.pct(prev[0][1])} to ${n.pct(b[0][1])} for ${year}, and its top rate of ${n.rate(top(b)[1])} starts above ${n.money(top(b)[0])}.`,
    notes: [`The BC tax reduction (up to ${n.money(bc.max)} for ${year}) lowers tax for modest incomes. It shrinks by ${n.rate(bc.rate)} of net income over ${n.money(bc.threshold)}, so in that range each RRSP dollar saves an extra ${n.cents(bc.rate)}.`, `BC has ${WORDS[b.length]} brackets, the most of any province after Newfoundland and Labrador.`],
  }),
  MB: ({ bpa, year, brackets: b, mb }, n) => ({
    intro: `Manitoba’s brackets stay at ${n.money(b[1][0])} and ${n.money(b[2][0])} for ${year}: Manitoba stopped indexing them, and its basic personal amount, from 2025.`,
    notes: [`From 2025, Manitoba’s basic personal amount (${n.money(bpa)}) shrinks for net income between ${n.money(mb.phaseOut[0])} and ${n.money(mb.phaseOut[1])}, which raises the marginal rate in that range.`],
  }),
  NB: ({ bpa, year, brackets: b }, n) => ({
    intro: `New Brunswick taxes income in ${WORDS[b.length]} brackets from ${n.rate(b[0][1])} to ${n.rate(top(b)[1])} for ${year}, with a basic personal amount of ${n.money(bpa)}.`,
    notes: [`Credits are calculated at ${n.rate(b[0][1])}, New Brunswick’s lowest rate.`],
  }),
  NL: ({ bpa, year, brackets: b }, n) => ({
    intro: `Newfoundland and Labrador has ${WORDS[b.length]} brackets, from ${n.rate(b[0][1])} up to ${n.rate(top(b)[1])} on income above ${n.money(top(b)[0])}.`,
    notes: [`The basic personal amount is ${n.money(bpa)} for ${year}.`],
  }),
  NS: ({ year, brackets: b }, n) => ({
    intro: `Nova Scotia began indexing its brackets and basic personal amount in 2025. For ${year} the first bracket ends at ${n.money(b[1][0])} and the top rate of ${n.rate(top(b)[1])} starts above ${n.money(top(b)[0])}.`,
    notes: [`Nova Scotia’s second bracket rate of ${n.rate(b[1][1])} starts at a lower income than most provinces, so middle incomes reach a high marginal rate earlier.`],
  }),
  NT: ({ bpa, year, brackets: b }, n) => ({
    intro: `The Northwest Territories has ${WORDS[b.length]} brackets from ${n.rate(b[0][1])} to ${n.rate(top(b)[1])} for ${year} and a basic personal amount of ${n.money(bpa)}.`,
    notes: [`Credits are calculated at ${n.rate(b[0][1])}, the lowest territorial rate.`],
  }),
  NU: ({ bpa, year, brackets: b }, n) => ({
    intro: `Nunavut has the lowest territorial rates in Canada for ${year}: ${n.rate(b[0][1])} to ${n.rate(top(b)[1])}, with a basic personal amount of ${n.money(bpa)}.`,
    notes: ['Because Nunavut’s rates are low, most of an RRSP or FHSA saving in Nunavut comes from the federal side.'],
  }),
  ON: ({ year, brackets: b, on }, n) => ({
    intro: `Ontario’s rates look low on paper, from ${n.rate(b[0][1])} to ${n.rate(top(b)[1])}, but the Ontario surtax, the Ontario Health Premium and the LIFT credit change what each extra dollar costs you.`,
    notes: [
      `The surtax adds ${n.rate(on.surtaxRates[0])} of basic Ontario tax over ${n.money(on.surtax[0])} and ${n.rate(on.surtaxRates[1])} over ${n.money(on.surtax[1])} for ${year}, which turns the ${n.rate(top(b)[1])} top rate into ${n.pct(on.topWithSurtax)}.`,
      `The Ontario Health Premium rises in steps up to ${n.money(on.healthPremiumMax)}, based on taxable income. A deduction that moves you down a step saves part of the premium too.`,
      `The LIFT credit (up to ${n.money(on.lift.max)}) shrinks by ${n.rate(on.lift.reduction)} of net income over ${n.money(on.lift.threshold)}, so between about ${n.money(on.lift.threshold)} and ${n.money(on.lift.end)} each RRSP dollar saves an extra ${n.cents(on.lift.reduction)}.`,
    ],
  }),
  PE: ({ bpa, year, brackets: b }, n) => ({
    intro: `Prince Edward Island taxes income in ${WORDS[b.length]} brackets from ${n.rate(b[0][1])} to ${n.rate(top(b)[1])} for ${year}, with a basic personal amount of ${n.money(bpa)}.`,
    // The bracket below the top one, then the top one
    notes: [`PEI’s ${n.rate(b[b.length - 2][1])} bracket starts at ${n.money(b[b.length - 2][0])} and its ${n.rate(top(b)[1])} top bracket above ${n.money(top(b)[0])}.`],
  }),
  QC: ({ year, brackets: b, qc }, n) => ({
    intro: `Quebec residents file a separate provincial return with Revenu Québec. For ${year} the Quebec rates run from ${n.rate(b[0][1])} to ${n.rate(top(b)[1])}, and federal tax is cut by the ${n.rate(qc.abatement)} Quebec abatement.`,
    notes: [
      `Quebec employees pay QPP (${n.pct(qc.qpp)} for ${year}) instead of CPP, a lower EI rate (${n.pct(qc.ei)}) and QPIP premiums (${n.pct(qc.qpip, 3)}).`,
      `The deduction for workers (${n.rate(qc.workerRate)} of employment income, up to ${n.money(qc.workerMax)} for ${year}) lowers Quebec taxable income only.`,
      'RRSP and FHSA deductions reduce both your federal and your Quebec taxable income.',
    ],
  }),
  SK: ({ bpa, year, brackets: b }, n) => ({
    intro: `Saskatchewan has ${WORDS[b.length]} brackets for ${year}: ${list(b.map(([, r]) => n.rate(r)))}, with a basic personal amount of ${n.money(bpa)}.`,
    notes: [`Saskatchewan’s top rate of ${n.rate(top(b)[1])} starts above ${n.money(top(b)[0])}.`],
  }),
  YT: ({ bpa, year, brackets: b }, n) => ({
    intro: `Yukon’s brackets follow the federal thresholds, and its basic personal amount (${n.money(bpa)} for ${year}) phases out at high incomes exactly like the federal one.`,
    // The bracket below the top one, then the top one
    notes: [`Yukon also gives a Canada employment amount credit at ${n.rate(b[0][1])}.`, `Income between ${n.money(b[b.length - 2][0])} and ${n.money(top(b)[0])} is taxed at ${n.rate(b[b.length - 2][1])} in Yukon, and income above ${n.money(top(b)[0])} at ${n.rate(top(b)[1])}.`],
  }),
};

export const en = {
  // Titles stay under about 60 characters so results show them whole.
  title: (x: X) => {
    const titleName = x.code === 'NL' ? 'Newfoundland' : short(x);
    return `${titleName} ${titleName.length > 18 ? 'Tax' : 'Income Tax'} Calculator ${x.year}`;
  },
  description: (x: X) => `${short(x)} ${x.year} income tax calculator: your tax, marginal rate (${x.n.pct(x.at.marginal, 1)} at ${x.n.short(x.at.income)}) and what an RRSP or FHSA saves you. CRA-checked brackets.`,
  /** The headline; the page puts the year after it. */
  h1: (x: X) => `${x.name} income tax calculator`,
  lede: (x: X) => `Your ${x.year} income tax in ${x.name}, and the tax on your next dollar.`,
  /** A bracket's range in the tables and the first question: "$0 to $54,345", "Over $132,245". */
  range: (from: string, to: string) => `${from} to ${to}`,
  over: (from: string) => `Over ${from}`,
  rates: {
    h: (x: X) => `${x.name} tax rates for ${x.year}`,
    source: (x: X) => `Basic personal amount: ${x.n.money(x.bpa)}. Source: CRA${x.quebec ? ' and Revenu Québec' : ''}, ${x.year}.`,
    income: 'Taxable income',
    rate: 'Rate',
  },
  byIncome: {
    h: 'Tax and marginal rate by income',
    intro: (x: X) => `Employment income, ${x.year}, combined federal and ${level(x)}, after CPP/QPP and EI credits.`,
    income: 'Income',
    tax: 'Income tax',
    marginal: 'Marginal',
    saves: column,
    fhsa: (x: X): Part[] => [
      `An FHSA deposit is a deduction too, so ${x.n.money(x.column)} into an FHSA you deduct for ${x.year} saves the same as the “${column(x)}” column. The FHSA (First Home Savings Account) is for first-time home buyers: up to ${x.n.money(x.fhsa.annual)} a year and ${x.n.money(x.fhsa.lifetime)} in total, and a qualifying withdrawal to buy your first home isn’t taxed. `,
      { href: x.L('/fhsa-calculator/'), text: 'See your FHSA room and saving' },
      '.',
    ],
  },
  specific: {
    h: (x: X) => `What’s specific to ${x.name}`,
    more: (x: X): Part[] => [
      'Want the full picture, including CPP or QPP and EI? Try the ',
      { href: x.L('/take-home-pay/'), text: 'take-home pay calculator' },
      ' or the ',
      { href: x.L('/tax-refund/'), text: 'tax refund estimator' },
      '. Sold investments outside a TFSA, RRSP or FHSA? The ',
      { href: x.L('/capital-gains/'), text: 'capital gains calculator' },
      ` estimates the tax on the gain ${where(x)}.`,
    ],
  },
  notes,
  /** `rows`: the brackets as the table writes them. */
  faq: (x: X, rows: { range: string; rate: string }[]) => {
    const n = x.n;
    return [
      { q: `What are the ${x.name} tax brackets for ${x.year}?`, a: `<p>${rows.map((r) => `${r.range}: ${r.rate}`).join('; ')}. These are added to the federal rates of ${n.rate(x.fed.low)} to ${n.rate(x.fed.top)}.</p>` },
      { q: `What is the marginal tax rate at ${n.money(x.at.income)} ${where(x)}?`, a: `<p>On ${n.money(x.at.income)} of employment income in ${x.year}, the combined federal and ${level(x)} marginal rate is <strong>${n.pct(x.at.marginal)}</strong>. Your total income tax is about ${n.money(x.at.tax)}, an average rate of ${n.pct(x.at.avg, 1)}.</p>` },
      { q: `How much does a ${n.money(x.save.amount)} RRSP contribution save ${where(x)}?`, a: `<p>At ${n.money(x.at.income)} of employment income it lowers your ${x.year} tax by about <strong>${n.money(x.save.saved)}</strong>. Use the calculator above for your own income: the saving depends on which bracket the deduction comes out of.</p>` },
      { q: `What is the top marginal tax rate ${where(x)}?`, a: `<p>The top combined rate for ${x.year} is <strong>${n.pct(x.top)}</strong> on ordinary income such as salary and interest.</p>` },
      { q: `Can I open an FHSA ${where(x)}?`, a: `<p>Yes. The FHSA is a federal account available in every province and territory. If you are a Canadian resident, at least ${x.fhsa.minAge}${x.fhsa.minAge === 19 ? ` (the age of majority ${where(x)})` : ''} when you open it and ${x.fhsa.maxAge} or younger on December 31 of that year, and haven’t lived, this year or in the previous four calendar years, in a home owned by you or your current spouse or common-law partner, you can contribute ${n.money(x.fhsa.annual)} a year, up to ${n.money(x.fhsa.lifetime)}, and deduct it from your income.</p>` },
    ];
  },
  faqTitle: (x: X) => `${x.name} tax questions`,
  faqMore: (x: X) => [
    { href: x.L('/take-home-pay/'), label: 'Take-home pay after tax' },
    { href: x.L('/blog/tax-brackets-canada-2026/'), label: `${x.year} tax brackets for every province` },
    { href: x.L('/rrsp-calculator/'), label: 'RRSP calculator' },
    { href: x.L('/fhsa-calculator/'), label: 'Saving for a first home? FHSA calculator' },
    { href: x.L('/tfsa-calculator/'), label: 'TFSA room calculator' },
    { href: x.L('/blog/marginal-tax-rate-explained/'), label: 'Marginal tax rate, explained' },
  ],
  others: 'Other provinces and territories',
};

export type Copy = typeof en;
