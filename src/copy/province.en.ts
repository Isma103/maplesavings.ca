// The province and territory pages (src/pages/[province].astro, and /fr/<slug>/ in French): the page's
// words and each province's notes, as functions of the figures src/lib/provinces.ts computes from the tax
// engine, so no rate, threshold or amount is typed here. The English is exactly what the pages said before
// the site had a French side. The French twin is ./province.fr.ts.
import type { Province } from '../lib/tax/engine';
import { aOrAn, inProvince, type TaxAnswer } from './example-words.en';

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

/** Take-home pay on the calculator's salary, formatted: the salary less income tax and payroll contributions, which
 *  add up from the same rounded lines (src/lib/take-home-view.ts). */
export interface HomeWords { amount: number; salary: string; net: string; biweekly: string; tax: string; payroll: string }

/** What a province's notes state, all from the engine's data (src/lib/provinces.ts, noteFigures). */
export interface NoteFigures {
  year: number;
  /** The year before `year`, and the basic personal amount then. */
  prevYear: number;
  bpa: number;
  prevBpa: number;
  /** The province's brackets for `year`, lowest first; `prev` the year before. */
  brackets: readonly Bracket[];
  prev: readonly Bracket[];
  /** How much the first bracket line rose from `prevYear` to `year`, as a share (0.02). */
  index: number;
  /** Saskatchewan: the basic personal amount's yearly step on top of indexation, and the years it applies. */
  sk: { step: number; from: number; to: number };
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
  mb: {
    /** Manitoba's basic personal amount shrinks between these net incomes. */
    phaseOut: readonly [number, number];
    /** The first year with the same brackets and basic personal amount as `year`. */
    since: number;
    /** The two thresholds the CRA's rates page prints for `year`, and the year of the latest MB428 form. */
    craPage: readonly [number, number];
    formYear: number;
  };
  /** PEI low-income tax reduction (single filer): `base` less `rate` of net income over `threshold`; gone at `end`. */
  pe: { base: number; threshold: number; rate: number; end: number };
}

/** The official pages a page links as its sources, in its language (src/lib/provinces.ts, SOURCES). */
export interface Sources {
  /** The CRA's rates and brackets for the current tax year, and the page that lists every year. */
  craYear: string;
  craAll: string;
  /** Revenu Québec's income tax rates. */
  rq: string;
  /** The Income Tax Act (Manitoba), C.C.S.M. c. I10 (one bilingual PDF). */
  mbAct: string;
}

/** A line of the worked example: an amount in whole dollars, negative when it takes tax off. `fed`, `prov` and
 *  `total` are the subtotals and the total. */
export interface ExampleLine {
  key: 'fedBasic' | 'fedCredits' | 'abatement' | 'fed' | 'provBasic' | 'provCredits' | 'surtax' | 'reduction' | 'healthPremium' | 'prov' | 'total';
  amount: number;
}

/** Where a province stands among the 13 on a figure: 1 + how many are lower (`low`) and higher (`high`), and the
 *  provinces with the same figure as printed. */
export interface Rank { value: number; low: number; high: number; ties: Province[] }

/** A deduction's saving taken apart (src/lib/provinces.ts, savingSlices), formatted: taxable income before and after,
 *  each slice's size, combined rate and saving, the other lines that move, and the total, all in whole dollars that
 *  add up. */
export interface SlicesWords {
  from: string;
  to: string;
  parts: { amount: string; rate: string; saved: string }[];
  extras: { key: 'healthPremium' | 'reduction'; amount: string }[];
  total: string;
}

export interface Note { intro: string; notes: string[] }
export type NoteFn = (a: NoteFigures, n: Num) => Note;

/** What the page states about one province, all from the engine (src/lib/provinces.ts, pageFigures). */
export interface PageArgs {
  code: Province;
  /** The next year's brackets guide, at this province's section, while the calculators work out an earlier year
   *  (null once they work out that year). */
  ahead: string | null;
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
  /** The income tax on one salary, line by line, and the taxable incomes it is worked out on. */
  example: { salary: number; taxable: number; worker: number; provTaxable: number; abatement: number; lines: ExampleLine[]; tax: number };
  /** How the province compares with the other 12: income tax on the example salary, the lowest combined rate
   *  (`fed` and `prov`: the two lowest rates it adds up) and the top combined rate. */
  compare: { count: number; salary: number; tax: Rank; low: Rank & { fed: number; prov: number }; top: Rank };
  /** Every province's name in the page's language. */
  names: Record<Province, string>;
  src: Sources;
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
/** "2nd", "3rd", "11th". */
const ordinal = (k: number) => `${k}${k % 100 >= 11 && k % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][k % 10] ?? 'th'}`;
/** A province named in a sentence: "the Yukon", "the Northwest Territories", "Alberta". */
const named = (x: X, code: Province) => `${code === 'NT' || code === 'YT' ? 'the ' : ''}${x.names[code]}`;
/** "the lowest", "the 6th lowest", "the 2nd highest (tied with Alberta)": counted from the nearer end. */
const ranked = (x: X, r: Rank) => {
  const low = r.low <= r.high;
  const k = low ? r.low : r.high;
  const tied = r.ties.length ? ` (tied with ${list(r.ties.map((c) => named(x, c)))})` : '';
  return `the ${k === 1 ? '' : `${ordinal(k)} `}${low ? 'lowest' : 'highest'}${tied}`;
};
/** The label of a low-income reduction in the worked example. */
const REDUCTION: Partial<Record<Province, string>> = { ON: 'Ontario tax reduction and LIFT credit', BC: 'BC tax reduction', PE: 'PEI low-income tax reduction' };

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
    intro: `Manitoba’s brackets (${n.money(b[1][0])} and ${n.money(b[2][0])}) and its basic personal amount (${n.money(bpa)}) are the same for ${year} as for ${mb.since}: Manitoba no longer indexes them to inflation.`,
    notes: [
      `From 2025, Manitoba’s basic personal amount (${n.money(bpa)}) shrinks for net income between ${n.money(mb.phaseOut[0])} and ${n.money(mb.phaseOut[1])}, which raises the marginal rate in that range.`,
      `The CRA’s ${year} rates page lists Manitoba’s thresholds as ${n.money(mb.craPage[0])} and ${n.money(mb.craPage[1])}. Manitoba’s Income Tax Act, the CRA’s ${year} payroll formulas (T4127) and its ${mb.formYear} Manitoba tax form (MB428) use ${n.money(b[1][0])} and ${n.money(b[2][0])}, and so do we.`,
    ],
  }),
  NB: ({ bpa, year, brackets: b }, n) => ({
    intro: `New Brunswick taxes income in ${WORDS[b.length]} brackets from ${n.rate(b[0][1])} to ${n.rate(top(b)[1])} for ${year}, with a basic personal amount of ${n.money(bpa)}.`,
    notes: [
      `Credits are calculated at ${n.rate(b[0][1])}, New Brunswick’s lowest rate.`,
      'At lower incomes, the New Brunswick low-income tax reduction can cut provincial tax further, sometimes to zero. The figures on this page and the calculator leave it out.',
    ],
  }),
  NL: ({ bpa, year, brackets: b }, n) => ({
    intro: `Newfoundland and Labrador has ${WORDS[b.length]} brackets, from ${n.rate(b[0][1])} up to ${n.rate(top(b)[1])} on income above ${n.money(top(b)[0])}.`,
    notes: [
      `The basic personal amount is ${n.money(bpa)} for ${year}.`,
      'At lower incomes, the Newfoundland and Labrador low-income tax reduction can cut provincial tax further, sometimes to zero. The figures on this page and the calculator leave it out.',
    ],
  }),
  NS: ({ year, brackets: b }, n) => ({
    intro: `Nova Scotia began indexing its brackets and basic personal amount in 2025. For ${year} the first bracket ends at ${n.money(b[1][0])} and the top rate of ${n.rate(top(b)[1])} starts above ${n.money(top(b)[0])}.`,
    notes: [
      `Nova Scotia’s second bracket rate of ${n.rate(b[1][1])} starts at a lower income than most provinces, so middle incomes reach a high marginal rate earlier.`,
      'At lower incomes, the Nova Scotia low-income tax reduction can cut provincial tax further, sometimes to zero. The figures on this page and the calculator leave it out.',
    ],
  }),
  NT: ({ bpa, year, prevYear, brackets: b, prev, index }, n) => ({
    intro: `The Northwest Territories has ${WORDS[b.length]} brackets from ${n.rate(b[0][1])} to ${n.rate(top(b)[1])} for ${year} and a basic personal amount of ${n.money(bpa)}.`,
    notes: [
      `Credits are calculated at ${n.rate(b[0][1])}, the territory’s lowest rate.`,
      `For ${year} the territory raised its bracket lines and its basic personal amount by ${n.rate(index)}: the first bracket now ends at ${n.money(b[1][0])} (${n.money(prev[1][0])} for ${prevYear}) and the top rate of ${n.rate(top(b)[1])} starts above ${n.money(top(b)[0])}.`,
      northern('the Northwest Territories'),
    ],
  }),
  NU: ({ bpa, year, prevYear, brackets: b, prev, index }, n) => ({
    intro: `Nunavut has the lowest territorial rates in Canada for ${year}: ${n.rate(b[0][1])} to ${n.rate(top(b)[1])}, with a basic personal amount of ${n.money(bpa)}.`,
    notes: [
      'Because Nunavut’s rates are low, most of an RRSP or FHSA saving in Nunavut comes from the federal side.',
      `Nunavut raised its bracket lines and its basic personal amount by ${n.rate(index)} for ${year}: the ${n.rate(b[1][1])} bracket now starts at ${n.money(b[1][0])} (${n.money(prev[1][0])} for ${prevYear}), the ${n.rate(b[2][1])} bracket at ${n.money(b[2][0])} and the ${n.rate(top(b)[1])} top bracket above ${n.money(top(b)[0])}.`,
      northern('Nunavut'),
    ],
  }),
  ON: ({ year, brackets: b, on }, n) => ({
    intro: `Ontario’s rates look low on paper, from ${n.rate(b[0][1])} to ${n.rate(top(b)[1])}, but the Ontario surtax, the Ontario Health Premium and the LIFT credit change what each extra dollar costs you.`,
    notes: [
      `The surtax adds ${n.rate(on.surtaxRates[0])} of basic Ontario tax over ${n.money(on.surtax[0])} and ${n.rate(on.surtaxRates[1])} over ${n.money(on.surtax[1])} for ${year}, which turns the ${n.rate(top(b)[1])} top rate into ${n.pct(on.topWithSurtax)}.`,
      `The Ontario Health Premium rises in steps up to ${n.money(on.healthPremiumMax)}, based on taxable income. A deduction that moves you down a step saves part of the premium too.`,
      `The LIFT credit (up to ${n.money(on.lift.max)}) shrinks by ${n.rate(on.lift.reduction)} of net income over ${n.money(on.lift.threshold)}, so between about ${n.money(on.lift.threshold)} and ${n.money(on.lift.end)} each RRSP dollar saves an extra ${n.cents(on.lift.reduction)}.`,
    ],
  }),
  PE: ({ bpa, year, brackets: b, pe }, n) => ({
    intro: `Prince Edward Island taxes income in ${WORDS[b.length]} brackets from ${n.rate(b[0][1])} to ${n.rate(top(b)[1])} for ${year}, with a basic personal amount of ${n.money(bpa)}.`,
    notes: [
      // The bracket below the top one, then the top one
      `PEI’s ${n.rate(b[b.length - 2][1])} bracket starts at ${n.money(b[b.length - 2][0])} and its ${n.rate(top(b)[1])} top bracket above ${n.money(top(b)[0])}.`,
      `The calculator includes PEI’s low-income tax reduction: up to ${n.money(pe.base)} for a single person, less ${n.rate(pe.rate)} of net income over ${n.money(pe.threshold)}, so it is gone at ${n.money(pe.end)}. In that range each RRSP dollar saves an extra ${n.cents(pe.rate)}.`,
    ],
  }),
  QC: ({ year, brackets: b, qc }, n) => ({
    intro: `Quebec residents file two returns: the federal T1 with the CRA and the TP-1 with Revenu Québec. For ${year} the Quebec rates run from ${n.rate(b[0][1])} to ${n.rate(top(b)[1])}, and federal tax is cut by the ${n.rate(qc.abatement)} Quebec abatement.`,
    notes: [
      `Quebec employees pay QPP (${n.pct(qc.qpp)} for ${year}) instead of CPP, a lower EI rate (${n.pct(qc.ei)}) and QPIP premiums (${n.pct(qc.qpip, 3)}).`,
      `The deduction for workers (${n.rate(qc.workerRate)} of your employment income and net self-employment income, up to ${n.money(qc.workerMax)} for ${year}) lowers Quebec taxable income only.`,
      'RRSP and FHSA deductions reduce both your federal and your Quebec taxable income.',
    ],
  }),
  SK: ({ bpa, prevBpa, year, brackets: b, index, sk }, n) => ({
    intro: `Saskatchewan has ${WORDS[b.length]} brackets for ${year}: ${list(b.map(([, r]) => n.rate(r)))}, with a basic personal amount of ${n.money(bpa)}.`,
    notes: [
      `Saskatchewan’s ${n.rate(b[1][1])} bracket starts at ${n.money(b[1][0])} and its top rate of ${n.rate(top(b)[1])} above ${n.money(top(b)[0])}.`,
      `For ${year} Saskatchewan raised its bracket lines by ${n.rate(index)} and its basic personal amount by more, from ${n.money(prevBpa)} to ${n.money(bpa)}: the Saskatchewan Affordability Act adds ${n.money(sk.step)} a year to it, on top of indexation, for each year from ${sk.from} to ${sk.to}. The amount is a credit at ${n.rate(b[0][1])}, Saskatchewan’s lowest rate.`,
    ],
  }),
  YT: ({ bpa, year, brackets: b }, n) => ({
    intro: `Yukon’s first four brackets follow the federal thresholds, and its basic personal amount (${n.money(bpa)} for ${year}) phases out at high incomes exactly like the federal one.`,
    // The bracket below the top one, then the top one
    notes: [`Yukon also gives a Canada employment amount credit at ${n.rate(b[0][1])}.`, `Income between ${n.money(b[b.length - 2][0])} and ${n.money(top(b)[0])} is taxed at ${n.rate(b[b.length - 2][1])} in Yukon, and income above ${n.money(top(b)[0])} at ${n.rate(top(b)[1])}.`, northern('Yukon')],
  }),
};

/** The northern residents deductions, which the engine leaves out: every place in the three territories is in the
 *  CRA's prescribed northern zone (CRA, "Line 25500 – Northern residents deductions", read 2026-12-09). */
function northern(where: string) {
  return `Every place in ${where} is in a prescribed northern zone, so if you lived there for at least six months in a row you can claim the northern residents deductions (line 25500 of your return), which lower your taxable income. This page and the calculator leave them out, so your tax can be lower than shown.`;
}

/** "$912 at 29.65% ($270), $4,632 at 23.15% ($1,072) and $4,456 at 19.05% ($849)". */
const sliceList = (s: SlicesWords) => list(s.parts.map((p) => `${p.amount} at ${p.rate} (${p.saved})`));
/** The other lines of the tax that move with a deduction, each in its own short sentence. */
const extraWords = (x: X, s: SlicesWords) => s.extras.map((e) => (e.key === 'healthPremium'
  ? ` ${e.amount} more comes from the Ontario Health Premium dropping a step.`
  : ` ${e.amount} more comes from the ${REDUCTION[x.code] ?? 'low-income tax reduction'}.`)).join('');

export const en = {
  // Titles stay under about 60 characters so results show them whole.
  title: (x: X) => {
    const titleName = x.code === 'NL' ? 'Newfoundland' : short(x);
    return `${titleName} ${titleName.length > 18 ? 'Tax' : 'Income Tax'} Calculator ${x.year}`;
  },
  description: (x: X) => `${short(x)} ${x.year} income tax calculator: your tax, marginal rate (${x.n.pct(x.at.marginal, 1)} at ${x.n.short(x.at.income)}) and what an RRSP or FHSA saves you. Official ${x.year} brackets.`,
  /** The headline; the page puts the year after it. */
  h1: (x: X) => `${x.name} income tax calculator`,
  lede: (x: X) => `Your ${x.year} income tax in ${x.name}, and the tax on your next dollar.`,
  /** After the lede: the calculator's example, worked out by it (TS-01). */
  answer: (x: X, e: TaxAnswer) => `Example: on ${aOrAn(e.amount)} ${e.income} salary, ${e.year} income tax ${inProvince(x.code, x.name)} comes to about ${e.tax}, and the next dollar earned is taxed at ${e.marginal}.`,
  /** A bracket's range in the tables and the first question: "$0 to $54,345", "Over $132,245". */
  range: (from: string, to: string) => `${from} to ${to}`,
  over: (from: string) => `Over ${from}`,
  rates: {
    h: (x: X) => `${x.name} tax rates for ${x.year}`,
    /** Linked: Quebec's rates are Revenu Québec's, Manitoba's come from its Act (the CRA's page differs: see the notes). */
    source: (x: X): Part[] => {
      const bpa = `Basic personal amount: ${x.n.money(x.bpa)}. `;
      if (x.quebec) return [`${bpa}Source: `, { href: x.src.rq, text: 'Revenu Québec, income tax rates' }, `, ${x.year}.`];
      if (x.code === 'MB') return [`${bpa}Sources: `, { href: x.src.mbAct, text: 'The Income Tax Act (Manitoba)' }, ` and the CRA’s ${x.year} payroll formulas (T4127).`];
      return [`${bpa}Source: `, { href: x.src.craYear, text: `the CRA’s ${x.year} tax rates and income brackets` }, '.'];
    },
    income: 'Taxable income',
    rate: 'Rate',
  },
  /** Quebec only: federal and Quebec bracket rates side by side (search wave 1, item 6). */
  combined: {
    h: (x: X) => `Combined federal and Quebec tax rates for ${x.year}`,
    intro: (x: X, abatement: string) => `The federal and Quebec bracket rates on each extra dollar of taxable income, added together. Federal rates are shown after the ${abatement} refundable Quebec abatement, which lowers basic federal tax for Quebec residents (line 44000 of the federal return).`,
    caption: (x: X) => `Combined federal and Quebec marginal tax rates, ${x.year}`,
    income: 'Taxable income',
    fed: 'Federal',
    prov: 'Quebec',
    total: 'Combined',
    /** `from`, `to`: where the federal basic personal amount shrinks; `extra`: the percentage points that adds there
     *  (written without a % sign, "0.25"), all from params.ts (wave-1 tax review F2). */
    note: (x: X, w: { rate: string; max: string; from: string; to: string; extra: string }): Part[] => [
      `Bracket rates on taxable income only. Between ${w.from} and ${w.to} the federal basic personal amount shrinks as income rises, which adds about ${w.extra} percentage points to the rate (the table of tax by income on this page includes it). Income-tested benefits and credits, such as the GST/HST credit, the Canada child benefit, the solidarity tax credit and the work premium, are left out. Quebec taxes income after its deduction for workers (${w.rate} of work income, up to ${w.max} in ${x.year}), so for an employee each Quebec bracket starts up to ${w.max} higher. Sources: `,
      { href: x.src.craYear, text: `the CRA’s ${x.year} rates` }, ' and ', { href: x.src.rq, text: 'Revenu Québec, income tax rates' }, '.',
    ],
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
  /** What an RRSP deposit saves at two salaries (src/lib/provinces.ts, rrspTable; search wave 2, item 8). `r.year` is
   *  the tax year the RRSP deadline belongs to and `r.due` that deadline, written out. */
  rrsp: {
    h: (x: X) => `RRSP tax savings ${where(x)}: what a deposit saves`,
    /** The deadline sentence, shown until the deadline has passed (a dated text on the page). */
    deadline: (r: { year: number; due: string }) => `For your ${r.year} return, deposits made by ${r.due} count.`,
    intro: (x: X) => `The table shows the tax an RRSP deposit saves one person with employment income only ${where(x)}, and what the deposit really costs once that saving is counted. These are estimates of tax saved, not refund amounts: your refund also depends on how much tax was taken off your pay. Each row assumes you have the RRSP room for the deposit.`,
    caption: (x: X, year: number) => `Estimated tax saved by an RRSP deposit ${where(x)}, ${year} tax year`,
    deposit: 'RRSP deposit',
    saved: 'Tax saved',
    cost: 'Real cost',
    /** The row that heads each salary's deposits. */
    group: (salary: string, amount: number) => `On ${aOrAn(amount)} ${salary} salary`,
    /** Under the table: one row worked out, slice by slice. */
    /** `shift`: Quebec's deduction for workers at that salary, which moves each Quebec bracket line up (else null). */
    explain: (x: X, e: SlicesWords & { salary: string; amount: number; deposit: string; shift: string | null }) => `How the ${e.deposit} row on ${aOrAn(e.amount)} ${e.salary} salary adds up: the deposit lowers taxable income from ${e.from} (the salary less the deduction for enhanced ${x.quebec ? 'QPP' : 'CPP'} contributions) to ${e.to}${e.shift ? ` (Quebec taxes that income after the ${e.shift} deduction for workers, so each Quebec bracket line falls ${e.shift} higher)` : ''}. Each slice it removes saves the combined federal and ${level(x)} rate that slice was taxed at, from the top down: ${sliceList(e)}.${extraWords(x, e)} That makes ${e.total}, with each part rounded to the dollar so the parts add up.`,
    more: (x: X): Part[] => [
      'Real cost: the deposit minus the tax it saves. ',
      { href: x.L('/rrsp-calculator/'), text: 'Work out your own deposit in the RRSP calculator' },
      ', or see ',
      { href: x.L('/blog/rrsp-tax-refund/'), text: 'what a deposit saves in every province' },
      '.',
    ],
  },
  specific: {
    h: (x: X) => `What’s specific to ${named(x, x.code)}`,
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
  /** The income tax on one salary, worked out line by line (src/lib/provinces.ts, workedExample). */
  example: {
    h: (x: X) => `Worked example: a ${x.n.money(x.example.salary)} salary`,
    intro: (x: X) => {
      const e = x.example;
      const n = x.n;
      const qc = x.quebec ? `, and ${n.money(e.provTaxable)} for Quebec tax after the deduction for workers (${n.money(e.worker)})` : '';
      return `A ${n.money(e.salary)} salary in ${x.year}, with no other income or deductions. After the deduction for enhanced ${x.quebec ? 'QPP' : 'CPP'} contributions, taxable income is ${n.money(e.taxable)}${qc}. Amounts are in whole dollars, rounded so the lines add up to the totals.`;
    },
    line: (x: X, key: ExampleLine['key']): string => {
      const e = x.example;
      const n = x.n;
      switch (key) {
        case 'fedBasic': return `Federal tax on ${n.money(e.taxable)}`;
        case 'fedCredits': return 'Federal credits';
        case 'abatement': return `Quebec abatement (${n.rate(e.abatement)} of federal tax)`;
        case 'fed': return 'Federal tax';
        case 'provBasic': return `${x.name} tax on ${n.money(e.provTaxable)}`;
        case 'provCredits': return `${x.name} credits`;
        case 'surtax': return 'Ontario surtax';
        case 'reduction': return REDUCTION[x.code] ?? 'Low-income tax reduction';
        case 'healthPremium': return 'Ontario Health Premium';
        case 'prov': return `${x.name} tax`;
        case 'total': return 'Income tax';
      }
    },
    /** What the credit lines count, as calculateTax counts them for an employee. */
    credits: (x: X) => {
      const n = x.n;
      const fed = n.rate(x.compare.low.fed);
      const prov = n.rate(x.compare.low.prov);
      if (x.quebec) return `Federal credits are the basic personal amount, the Canada employment amount and QPP, EI and QPIP contributions, at ${fed}. The Quebec credit is the basic personal amount, at ${prov}.`;
      if (x.code === 'YT') return `Credits are the basic personal amount, the Canada employment amount and CPP and EI contributions, at each government’s lowest rate (${fed} federal, ${prov} territorial).`;
      return `Credits are the basic personal amount and CPP and EI contributions, at each government’s lowest rate (${fed} federal, ${prov} ${level(x)}). Federal credits also count the Canada employment amount.`;
    },
  },
  /** How the province compares with the other 12 (src/lib/provinces.ts, comparison). */
  compare: {
    h: (x: X) => `How ${named(x, x.code)} compares`,
    items: (x: X) => {
      const c = x.compare;
      const n = x.n;
      const parts = x.quebec
        ? `${n.rate(c.low.fed)} federal less the Quebec abatement, plus ${n.rate(c.low.prov)} for Quebec`
        : `${n.rate(c.low.fed)} federal plus ${n.rate(c.low.prov)} ${level(x)}`;
      return [
        `Income tax on a ${n.money(c.salary)} salary: ${n.money(c.tax.value)}, ${ranked(x, c.tax)} of the ${c.count} provinces and territories.`,
        `Combined rate in the lowest brackets: ${n.pct(c.low.value)} (${parts}), ${ranked(x, c.low)}.`,
        `Top combined rate: ${n.pct(c.top.value)}, ${ranked(x, c.top)}.`,
      ];
    },
  },
  /** `rows`: the brackets as the table writes them; `s`: the example deposit's saving taken apart. */
  faq: (x: X, rows: { range: string; rate: string }[], s: SlicesWords, h: HomeWords) => {
    const n = x.n;
    // One slice: "5,000 × 29.65% = $1,483"; more: each slice with its rate
    const how = s.parts.length === 1
      ? `the deposit comes off income taxed at ${s.parts[0].rate} combined (${s.parts[0].amount} × ${s.parts[0].rate} = ${s.parts[0].saved})`
      : `the deposit comes off income taxed at more than one combined rate: ${sliceList(s)}`;
    return [
      { q: `What are the ${x.name} tax brackets for ${x.year}?`, a: `<p>${rows.map((r) => `${r.range}: ${r.rate}`).join('; ')}. These are added to the federal rates of ${n.rate(x.fed.low)} to ${n.rate(x.fed.top)}.</p>` },
      { q: `What is the marginal tax rate at ${n.money(x.at.income)} ${where(x)}?`, a: `<p>On ${n.money(x.at.income)} of employment income in ${x.year}, the combined federal and ${level(x)} marginal rate is <strong>${n.pct(x.at.marginal)}</strong>. Your total income tax is about ${n.money(x.at.tax)}, an average rate of ${n.pct(x.at.avg, 1)}.</p>` },
      { q: `How much does a ${n.money(x.save.amount)} RRSP contribution save ${where(x)}?`, a: `<p>At ${n.money(x.at.income)} of employment income it lowers your ${x.year} tax by about <strong>${n.money(x.save.saved)}</strong>: ${how}.${extraWords(x, s)} Use the calculator above for your own income: the saving depends on which bracket the deduction comes out of.</p>` },
      { q: `What is the top marginal tax rate ${where(x)}?`, a: `<p>The top combined rate for ${x.year} is <strong>${n.pct(x.top)}</strong> on ordinary income such as salary and interest.</p>` },
      { q: `Can I open an FHSA ${where(x)}?`, a: `<p>Yes. The FHSA is a federal account available in every province and territory. If you are a Canadian resident, at least ${x.fhsa.minAge}${x.fhsa.minAge === 19 ? ` (the age of majority ${where(x)})` : ''} when you open it and ${x.fhsa.maxAge} or younger on December 31 of that year, and haven’t lived, this year or in the previous four calendar years, in a home owned by you or your current spouse or common-law partner, you can contribute ${n.money(x.fhsa.annual)} a year, up to ${n.money(x.fhsa.lifetime)}, and deduct it from your income.</p>` },
      { q: `How much is ${h.salary} a year after tax ${where(x)}?`, a: `<p>About <strong>${h.net}</strong> a year in ${x.year}, or ${h.biweekly} every two weeks, for one employee with no other income: the ${h.salary} salary less ${h.tax} of federal and ${level(x)} income tax and ${h.payroll} of ${x.quebec ? 'QPP contributions and EI and QPIP premiums' : 'CPP contributions and EI premiums'}. <a href="${x.L('/take-home-pay/')}">The take-home pay calculator</a> works it out for any salary, a month and per pay.</p>` },
    ];
  },
  faqTitle: (x: X) => `${x.name} tax questions`,
  faqMore: (x: X) => [
    { href: x.L('/take-home-pay/'), label: 'Take-home pay after tax' },
    // The guide of the year the page shows, so its address and its label move together (SEO-W3-04)
    { href: x.L(`/blog/tax-brackets-canada-${x.year}/`), label: `${x.year} tax brackets for every province` },
    // The next year's, published before the calculators can use it; the province's name stays out of the link text,
    // so this page stays the one for "<province> tax brackets" (SEO-W3-01, overlap map)
    ...(x.ahead ? [{ href: x.ahead, label: `The ${x.year + 1} brackets published so far` }] : []),
    { href: x.L('/rrsp-calculator/'), label: 'RRSP calculator' },
    // The RRSP season's two guides, from the pages Search Console shows for "rrsp calculator <province>" (TS-08)
    { href: x.L('/blog/rrsp-deadline/'), label: 'The RRSP deadline, explained' },
    { href: x.L('/blog/rrsp-tax-refund/'), label: 'How much tax an RRSP gets you back' },
    { href: x.L('/fhsa-calculator/'), label: 'Saving for a first home? FHSA calculator' },
    { href: x.L('/tfsa-calculator/'), label: 'TFSA room calculator' },
    { href: x.L('/blog/marginal-tax-rate-explained/'), label: 'Marginal tax rate, explained' },
  ],
  others: 'Other provinces and territories',
};

export type Copy = typeof en;
