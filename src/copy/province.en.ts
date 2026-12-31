// The province and territory pages (src/pages/[province].astro, and /fr/<slug>/ in French): the page's
// words and each province's notes, as functions of the figures src/lib/provinces.ts computes from the tax
// engine, so no rate, threshold or amount is typed here. The French twin is ./province.fr.ts.
//
// Written for a reader who has never heard of these things (the plain-language pass of 2026-12-14): the answer
// first, short sentences, and each hard word said plainly the first time the page uses it. An RRSP and an FHSA get
// their one sentence from ./accounts.en.ts where the page first speaks of them, a TFSA its short gloss. Titles,
// descriptions, the headline and the questions are tuned for search and stay as they are until 2027-02-01.
import type { Province } from '../lib/tax/engine';
import { en as ACCOUNTS } from './accounts.en';
import { aOrAn } from './example-words.en';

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
    /** The taxable income above which the health premium starts, and its top step. */
    healthPremiumFrom: number;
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

/** A rule that moves the tax besides the brackets, in three parts the page sets side by side: its name, how much, and
 *  whose tax it touches. */
export interface Rule { name: string; amount: string; who: string }
export interface Note { intro: string; rules?: Rule[]; notes: string[] }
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
  /** The example RRSP contribution, at the salary the page's calculator opens on, and the tax it saves. */
  save: { amount: number; income: number; saved: number };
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
/** The pension plan an employee of the province pays into: the Quebec Pension Plan in Quebec, the Canada Pension Plan elsewhere. */
const pension = (x: X) => (x.quebec ? 'QPP' : 'CPP');
/** The same, with its name said once: where the page first speaks of it (the RRSP row worked out). */
const pensionNamed = (x: X) => (x.quebec ? 'QPP (Quebec Pension Plan)' : 'CPP (Canada Pension Plan)');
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

/** Province-specific rules the calculator models, for the page's tax year. Facts only, each from the engine's data
 *  and its sources (docs/TAX-SOURCES.md): the plain-language pass reworded them and changed no figure or condition. */
const notes: Record<Province, NoteFn> = {
  AB: ({ bpa, year, brackets: b }, n) => ({
    intro: `Alberta has the highest basic personal amount of any province (${n.money(bpa)} for ${year}). Since 2025 it also has an ${n.rate(b[0][1])} bracket on the first ${n.money(b[1][0])} of income.`,
    notes: [
      `The ${n.rate(b[0][1])} rate applies to taxable income up to ${n.money(b[1][0])}. The next bracket is taxed at ${n.rate(b[1][1])}.`,
      `Alberta works out its credits, including the basic personal amount, at ${n.rate(b[0][1])}, its lowest rate.`,
    ],
  }),
  BC: ({ year, brackets: b, prev, bc }, n) => ({
    intro: `British Columbia’s lowest rate rose from ${n.pct(prev[0][1])} to ${n.pct(b[0][1])} for ${year}. Its top rate, ${n.rate(top(b)[1])}, applies above ${n.money(top(b)[0])}.`,
    rules: [{
      name: 'BC tax reduction', amount: `Up to ${n.money(bc.max)} for ${year}, less ${n.rate(bc.rate)} of net income over ${n.money(bc.threshold)}`,
      who: `Modest incomes. While it shrinks, each dollar put into an RRSP saves an extra ${n.cents(bc.rate)}.`,
    }],
    notes: [
      `BC has ${WORDS[b.length]} brackets, the most of any province after Newfoundland and Labrador.`,
    ],
  }),
  MB: ({ bpa, year, brackets: b, mb }, n) => ({
    intro: `Manitoba’s bracket thresholds (${n.money(b[1][0])} and ${n.money(b[2][0])}) and its basic personal amount (${n.money(bpa)}) are the same for ${year} as for ${mb.since}: Manitoba no longer raises them with inflation.`,
    notes: [
      `Since 2025, Manitoba’s basic personal amount (${n.money(bpa)}) shrinks as net income rises from ${n.money(mb.phaseOut[0])} to ${n.money(mb.phaseOut[1])}. That raises the marginal rate in that range.`,
      `The CRA’s ${year} rates page lists other thresholds: ${n.money(mb.craPage[0])} and ${n.money(mb.craPage[1])}. Manitoba’s Income Tax Act, the CRA’s ${year} payroll formulas (T4127) and its ${mb.formYear} Manitoba form (MB428) use ${n.money(b[1][0])} and ${n.money(b[2][0])}, and so do we.`,
    ],
  }),
  NB: ({ bpa, year, brackets: b }, n) => ({
    intro: `New Brunswick taxes income in ${WORDS[b.length]} brackets, from ${n.rate(b[0][1])} to ${n.rate(top(b)[1])} for ${year}, with a basic personal amount of ${n.money(bpa)}.`,
    rules: [lowIncome('New Brunswick')],
    notes: [
      `New Brunswick works out its credits at ${n.rate(b[0][1])}, its lowest rate.`,
    ],
  }),
  NL: ({ bpa, year, brackets: b }, n) => ({
    intro: `Newfoundland and Labrador has ${WORDS[b.length]} brackets, from ${n.rate(b[0][1])} up to ${n.rate(top(b)[1])} on income above ${n.money(top(b)[0])}.`,
    rules: [lowIncome('Newfoundland and Labrador')],
    notes: [
      `The basic personal amount is ${n.money(bpa)} for ${year}.`,
    ],
  }),
  NS: ({ year, brackets: b }, n) => ({
    intro: `Nova Scotia began raising its brackets and its basic personal amount with inflation in 2025. For ${year} the first bracket ends at ${n.money(b[1][0])}, and the top rate, ${n.rate(top(b)[1])}, applies above ${n.money(top(b)[0])}.`,
    rules: [lowIncome('Nova Scotia')],
    notes: [
      `Nova Scotia’s second rate, ${n.rate(b[1][1])}, starts at a lower income than in most provinces. Middle incomes reach a high marginal rate sooner there.`,
    ],
  }),
  NT: ({ bpa, year, prevYear, brackets: b, prev, index }, n) => ({
    intro: `The Northwest Territories has ${WORDS[b.length]} brackets, from ${n.rate(b[0][1])} to ${n.rate(top(b)[1])} for ${year}, and a basic personal amount of ${n.money(bpa)}.`,
    notes: [
      `Credits are calculated at ${n.rate(b[0][1])}, the territory’s lowest rate.`,
      `For ${year} the territory raised its brackets and its basic personal amount by ${n.rate(index)}. The first bracket now ends at ${n.money(b[1][0])} (${n.money(prev[1][0])} for ${prevYear}), and the top rate, ${n.rate(top(b)[1])}, applies above ${n.money(top(b)[0])}.`,
      northern('the Northwest Territories'),
    ],
  }),
  NU: ({ bpa, year, prevYear, brackets: b, prev, index }, n) => ({
    intro: `Nunavut has the lowest territorial rates in Canada for ${year}: ${n.rate(b[0][1])} to ${n.rate(top(b)[1])}, with a basic personal amount of ${n.money(bpa)}.`,
    notes: [
      'Nunavut’s rates are low, so most of the tax an RRSP or FHSA deposit saves in Nunavut is federal tax.',
      `Nunavut raised its brackets and its basic personal amount by ${n.rate(index)} for ${year}. The ${n.rate(b[1][1])} bracket now starts at ${n.money(b[1][0])} (${n.money(prev[1][0])} for ${prevYear}) and the top bracket, ${n.rate(top(b)[1])}, above ${n.money(top(b)[0])}.`,
      northern('Nunavut'),
    ],
  }),
  ON: ({ year, brackets: b, on }, n) => ({
    intro: `Ontario’s rates run from ${n.rate(b[0][1])} to ${n.rate(top(b)[1])}. Three other rules change the tax on each extra dollar:`,
    rules: [
      { name: 'Ontario surtax (a tax on tax)', amount: `${n.rate(on.surtaxRates[0])} of basic Ontario tax over ${n.money(on.surtax[0])}, plus ${n.rate(on.surtaxRates[1])} of it over ${n.money(on.surtax[1])} (${year})`, who: `Higher incomes. With both, the top rate of ${n.rate(top(b)[1])} becomes ${n.pct(on.topWithSurtax)}.` },
      { name: 'Ontario Health Premium', amount: `Up to ${n.money(on.healthPremiumMax)}, rising in steps with taxable income`, who: `Taxable income over ${n.money(on.healthPremiumFrom)}. A deposit that lowers it by a step saves part of the premium.` },
      { name: 'LIFT credit (Low-income Individuals and Families Tax credit)', amount: `Up to ${n.money(on.lift.max)}, less ${n.rate(on.lift.reduction)} of net income over ${n.money(on.lift.threshold)}`, who: `Net income under about ${n.money(on.lift.end)}. From ${n.money(on.lift.threshold)}, each dollar put into an RRSP saves an extra ${n.cents(on.lift.reduction)}.` },
    ],
    notes: [
    ],
  }),
  PE: ({ bpa, year, brackets: b, pe }, n) => ({
    intro: `Prince Edward Island taxes income in ${WORDS[b.length]} brackets, from ${n.rate(b[0][1])} to ${n.rate(top(b)[1])} for ${year}, with a basic personal amount of ${n.money(bpa)}.`,
    rules: [{
      name: 'PEI low-income tax reduction', amount: `Up to ${n.money(pe.base)} for a single person, less ${n.rate(pe.rate)} of net income over ${n.money(pe.threshold)}`,
      who: `Net income under ${n.money(pe.end)}. From ${n.money(pe.threshold)}, each dollar put into an RRSP saves an extra ${n.cents(pe.rate)}.`,
    }],
    notes: [
      // The bracket below the top one, then the top one
      `PEI’s ${n.rate(b[b.length - 2][1])} bracket starts at ${n.money(b[b.length - 2][0])}, and its top bracket, ${n.rate(top(b)[1])}, above ${n.money(top(b)[0])}.`,
    ],
  }),
  QC: ({ year, brackets: b, qc }, n) => ({
    intro: `Quebec residents file two tax returns: the federal T1 with the Canada Revenue Agency (CRA) and the TP-1 with Revenu Québec. For ${year} Quebec’s rates run from ${n.rate(b[0][1])} to ${n.rate(top(b)[1])}. The Quebec abatement lowers their federal tax by ${n.rate(qc.abatement)}.`,
    notes: [
      `Quebec employees pay into the QPP (${n.pct(qc.qpp)} for ${year}) instead of the Canada Pension Plan (CPP), a lower EI (Employment Insurance) rate (${n.pct(qc.ei)}), and the Quebec Parental Insurance Plan (QPIP, ${n.pct(qc.qpip, 3)}).`,
      `The deduction for workers (${n.rate(qc.workerRate)} of your employment income and net self-employment income, up to ${n.money(qc.workerMax)} for ${year}) counts for Quebec tax only.`,
      'An RRSP or FHSA deduction counts for both federal tax and Quebec tax.',
    ],
  }),
  SK: ({ bpa, prevBpa, year, brackets: b, index, sk }, n) => ({
    intro: `Saskatchewan has ${WORDS[b.length]} brackets for ${year}: ${list(b.map(([, r]) => n.rate(r)))}, with a basic personal amount of ${n.money(bpa)}.`,
    notes: [
      `Saskatchewan’s ${n.rate(b[1][1])} bracket starts at ${n.money(b[1][0])}, and its top rate, ${n.rate(top(b)[1])}, applies above ${n.money(top(b)[0])}.`,
      `For ${year} Saskatchewan raised its brackets by ${n.rate(index)}, and its basic personal amount from ${n.money(prevBpa)} to ${n.money(bpa)}: the Saskatchewan Affordability Act adds ${n.money(sk.step)} a year, on top of inflation, for each year from ${sk.from} to ${sk.to}.`,
      `The basic personal amount gives a credit at ${n.rate(b[0][1])}, Saskatchewan’s lowest rate.`,
    ],
  }),
  YT: ({ bpa, year, brackets: b }, n) => ({
    intro: `Yukon’s first four brackets use the federal thresholds. Its basic personal amount (${n.money(bpa)} for ${year}) shrinks at high incomes, exactly as the federal one does.`,
    notes: [
      `Yukon also gives a credit for the Canada employment amount, at ${n.rate(b[0][1])}.`,
      // The bracket below the top one, then the top one
      `Income between ${n.money(b[b.length - 2][0])} and ${n.money(top(b)[0])} is taxed at ${n.rate(b[b.length - 2][1])} in Yukon, and income above ${n.money(top(b)[0])} at ${n.rate(top(b)[1])}.`,
      northern('Yukon'),
    ],
  }),
};

/** The northern residents deductions, which the engine leaves out: every place in the three territories is in the
 *  CRA's prescribed northern zone (CRA, "Line 25500 – Northern residents deductions", read 2026-12-09). */
function northern(where: string) {
  return `Lived in ${where} permanently for at least six months in a row? You can claim the northern residents deductions (line 25500). They are left out here, so your tax can be lower than shown.`;
}

/** A low-income tax reduction the engine leaves out (New Brunswick, Newfoundland and Labrador, Nova Scotia; audit
 *  S2-T08): the reduction only ever lowers provincial tax, so the tax shown can only be too high. */
function lowIncome(province: string): Rule {
  return { name: `${province} low-income tax reduction (left out here)`, amount: 'Cuts provincial tax further, sometimes to zero', who: 'Lower incomes: your tax can be lower than shown.' };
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
  /** What the page works out, in one sentence, with the marginal rate said in plain words the first time. */
  lede: (x: X) => `See your ${x.year} income tax, and how much of your next dollar goes to it.`,
  /** A bracket's range in the tables and the first question: "$0 to $54,345", "Over $132,245". */
  range: (from: string, to: string) => `${from} to ${to}`,
  over: (from: string) => `Over ${from}`,
  rates: {
    h: (x: X) => `${x.name} tax rates for ${x.year}`,
    /** Above the table: how to read it. A bracket and taxable income are said in plain words here, their first use. */
    intro: 'Each rate applies only to the taxable income (the income you pay tax on) inside its bracket. Federal tax is added on top.',
    /** Under the table. The basic personal amount is a credit at the lowest rate, so in effect that much income pays
     *  no provincial tax; "generally", because Manitoba's and the Yukon's shrink at high incomes (see their notes).
     *  Linked: Quebec's rates are Revenu Québec's, Manitoba's come from its Act (the CRA's page differs: see the notes). */
    source: (x: X): Part[] => {
      const bpa = `Basic personal amount: ${x.n.money(x.bpa)}, generally free of ${level(x)} tax. `;
      if (x.quebec) return [`${bpa}Source: `, { href: x.src.rq, text: 'Revenu Québec' }, `, ${x.year}.`];
      if (x.code === 'MB') return [`${bpa}Sources: `, { href: x.src.mbAct, text: 'The Income Tax Act (Manitoba)' }, `, CRA payroll formulas (T4127), ${x.year}.`];
      return [`${bpa}Source: Canada Revenue Agency (CRA), `, { href: x.src.craYear, text: `${x.year} rates` }, '.'];
    },
    income: 'Taxable income',
    rate: 'Rate',
  },
  /** Quebec only: federal and Quebec bracket rates side by side (search wave 1, item 6). */
  combined: {
    h: (x: X) => `Combined federal and Quebec tax rates for ${x.year}`,
    intro: (_x: X, abatement: string) => `Federal rates are after the ${abatement} refundable Quebec abatement (line 44000).`,
    caption: (x: X) => `Combined federal and Quebec marginal tax rates, ${x.year}`,
    income: 'Taxable income',
    fed: 'Federal',
    prov: 'Quebec',
    total: 'Combined',
    /** Under the table: where the two sets of rates come from. */
    sources: (x: X): Part[] => ['Sources: ', { href: x.src.craYear, text: `CRA, ${x.year}` }, ' and ', { href: x.src.rq, text: 'Revenu Québec' }, '.'],
    /** What bracket rates alone do not count, in a fold under the sources: the table's heading and its first sentence
     *  are true without it. `from`, `to`: where the federal basic personal amount shrinks; `extra`: the percentage
     *  points that adds there (written without a % sign, "0.25"), all from params.ts (wave-1 tax review F2). */
    left: {
      h: 'What these rates leave out',
      items: (x: X, w: { rate: string; max: string; from: string; to: string; extra: string }) => [
        `Between ${w.from} and ${w.to}, the federal basic personal amount shrinks as income rises, which adds about ${w.extra} percentage points. The table of tax by income counts it.`,
        'Benefits and credits that depend on your income, such as the Canada Groceries and Essentials Benefit (formerly the GST/HST credit), the Canada child benefit, the solidarity tax credit and the work premium.',
        `Quebec’s deduction for workers (${w.rate} of work income, up to ${w.max} in ${x.year}): for an employee, each Quebec bracket starts up to ${w.max} higher.`,
      ],
    },
  },
  byIncome: {
    h: 'Tax and marginal rate by income',
    /** Above the table: whose tax it is, and the column a reader may not know. */
    intro: (x: X) => `Federal and ${level(x)} income tax together, salary income only. Marginal rate: the tax on your next dollar.`,
    income: 'Income',
    tax: 'Income tax',
    marginal: 'Marginal rate',
    saves: column,
    /** Under the table: what its last column is. The card above says what an RRSP is; the FHSA gets its short gloss here. */
    fhsa: (x: X): Part[] => [
      `Last column: estimated tax saved by ${x.n.money(x.column)} put into an RRSP or ${ACCOUNTS.gloss.fhsa}. `,
      { href: x.L('/fhsa-calculator/'), text: 'FHSA calculator' },
    ],
  },
  /** What an RRSP deposit saves at two salaries (src/lib/provinces.ts, rrspTable; search wave 2, item 8). `r.year` is
   *  the tax year the RRSP deadline belongs to and `r.due` that deadline, written out. */
  rrsp: {
    h: (x: X) => `RRSP tax savings ${where(x)}`,
    /** Above the table: what it shows, and that its figures are estimated savings, never refund amounts. */
    intro: 'Estimated tax saved, not refund amounts, salary income only.',
    /** Under the table: the room every row assumes, and what the last column is. The deadline sentence follows it. */
    after: 'Assumes enough RRSP room (the most you can put in and deduct).',
    /** The deadline sentence, shown until the deadline has passed (a dated text on the page). */
    deadline: (r: { year: number; due: string }) => `For your ${r.year} tax return, deposits made by ${r.due} count.`,
    caption: (x: X, year: number) => `Estimated tax saved by an RRSP deposit ${where(x)}, ${year} tax year`,
    deposit: 'RRSP deposit',
    saved: 'Tax saved',
    cost: 'Real cost',
    /** The row that heads each salary's deposits. */
    group: (salary: string, amount: number) => `On ${aOrAn(amount)} ${salary} salary`,
    /** In a fold under the table: one row worked out as a sum, a line per slice (`slice`) and per other part of the tax
     *  that moves (`extra`), down to the saving (`saved`). `h` is the fold's label, `note` where the slices come from.
     *  `shift`: Quebec's deduction for workers at that salary, which moves each Quebec bracket up (else null). */
    explain: {
      h: (e: { salary: string; amount: number; deposit: string }) => `How ${e.deposit} on ${aOrAn(e.amount)} ${e.salary} salary adds up`,
      note: (x: X, e: SlicesWords & { shift: string | null }) => `The deposit takes taxable income from ${e.from} (salary less the deduction for enhanced ${pensionNamed(x)} contributions) to ${e.to}. Rates are federal and ${level(x)} together; lines are rounded to add up.${e.shift ? ` Quebec’s worker deduction starts each bracket ${e.shift} higher.` : ''}`,
      slice: (amount: string, rate: string) => `${amount} at ${rate}`,
      extra: (x: X, key: SlicesWords['extras'][number]['key']) => (key === 'healthPremium' ? 'Ontario Health Premium, a step lower' : REDUCTION[x.code] ?? 'Low-income tax reduction'),
    },
  },
  specific: {
    h: 'Rules and example',
    /** Beside each rule's two parts. */
    amount: 'How much',
    who: 'Who',
    /** The other calculators. */
    more: (x: X): Part[] => [
      'Also: ',
      { href: x.L('/take-home-pay/'), text: 'take-home pay calculator' },
      ', ',
      { href: x.L('/tax-refund/'), text: 'tax refund estimator' },
      ' and ',
      { href: x.L('/capital-gains/'), text: 'capital gains calculator' },
      '.',
    ],
  },
  notes,
  /** The income tax on one salary, worked out line by line (src/lib/provinces.ts, workedExample). */
  example: {
    h: (x: X) => `Worked example: a ${x.n.money(x.example.salary)} salary`,
    intro: (x: X) => {
      const e = x.example;
      const n = x.n;
      const qc = x.quebec ? ` For Quebec tax: ${n.money(e.provTaxable)}, after the deduction for workers (${n.money(e.worker)}).` : '';
      return `For ${x.year}, with no other income or deductions. Taxable income is ${n.money(e.taxable)}: the salary less the deduction for enhanced ${pension(x)} contributions.${qc} Rounded so that the lines add up.`;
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
      if (x.quebec) return `Federal credits: the basic personal amount, the Canada employment amount and QPP, EI and QPIP contributions, at ${fed}. Quebec credit: the basic personal amount, at ${prov}.`;
      if (x.code === 'YT') return `Credits: the basic personal amount, the Canada employment amount, and CPP and EI (Employment Insurance) contributions, at each government’s lowest rate (${fed} federal, ${prov} territorial).`;
      return `Credits: the basic personal amount, CPP and EI (Employment Insurance) contributions and, federally, the Canada employment amount, at each government’s lowest rate (${fed} federal, ${prov} ${level(x)}).`;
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
    const together = `federal and ${level(x)} together`;
    // One slice: "$5,000 × 29.65% = $1,483"; more: each slice with its rate
    const how = s.parts.length === 1
      ? `It comes off income taxed at ${s.parts[0].rate}, ${together} (${s.parts[0].amount} × ${s.parts[0].rate} = ${s.parts[0].saved})`
      : `It comes off income taxed at more than one rate, ${together}: ${sliceList(s)}`;
    // The FHSA's minimum age: 18, or 19 where that is the age of majority
    const age = `${x.fhsa.minAge}${x.fhsa.minAge === 19 ? ` (the age of majority ${where(x)})` : ''}`;
    // Each answer starts with the answer. The questions are tuned for search: they stay as they are.
    return [
      { q: `What are the ${x.name} tax brackets for ${x.year}?`, a: `<p>${WORDS[rows.length][0].toUpperCase()}${WORDS[rows.length].slice(1)} brackets: from <strong>${rows[0].rate}</strong> (${rows[0].range}) to <strong>${rows[rows.length - 1].rate}</strong> (${rows[rows.length - 1].range.toLowerCase()} of taxable income). The table above lists them all. Federal tax is added on top, from ${n.rate(x.fed.low)} to ${n.rate(x.fed.top)}.</p>` },
      { q: `What is the marginal tax rate at ${n.money(x.at.income)} ${where(x)}?`, a: `<p><strong>${n.pct(x.at.marginal)}</strong> in ${x.year}, ${together}, for a person whose only income is a ${n.money(x.at.income)} salary. That is the tax rate on the last dollars. On the whole salary, income tax is about ${n.money(x.at.tax)}, an average rate of ${n.pct(x.at.avg, 1)}.</p>` },
      { q: `How much does a ${n.money(x.save.amount)} RRSP contribution save ${where(x)}?`, a: `<p>About <strong>${n.money(x.save.saved)}</strong> in ${x.year} tax, for a person whose only income is a ${n.money(x.save.income)} salary and who has the RRSP room.</p><p>${how}.${extraWords(x, s)}</p>` },
      { q: `What is the top marginal tax rate ${where(x)}?`, a: `<p><strong>${n.pct(x.top)}</strong> in ${x.year}, ${together}, on ordinary income such as salary and interest. It applies only to the top slice of a high income.</p>` },
      { q: `Can I open an FHSA ${where(x)}?`, a: `<p>Yes, if you qualify. The FHSA (First Home Savings Account) is a federal account, offered in every province and territory. You can open one if:</p><ul><li>you are a Canadian resident;</li><li>you are at least ${age} when you open it and ${x.fhsa.maxAge} or younger on December 31 of that year;</li><li>you have not lived, this year or in the previous four calendar years, in a home owned by you or your current spouse or common-law partner.</li></ul><p>You can put in ${n.money(x.fhsa.annual)} a year, up to ${n.money(x.fhsa.lifetime)} in total, and deduct it from your income.</p>` },
      { q: `How much is ${h.salary} a year after tax ${where(x)}?`, a: `<p>About <strong>${h.net}</strong> in ${x.year}, or ${h.biweekly} every two weeks, for one employee with no other income. That is after income tax and ${x.quebec ? 'QPP contributions and EI and QPIP premiums' : 'CPP contributions and EI premiums'}. <a href="${x.L('/take-home-pay/')}">Take-home pay for any salary</a>.</p>` },
    ];
  },
  faqTitle: 'Tax questions',
  faqMore: (x: X) => [
    { href: x.L('/take-home-pay/'), label: 'Take-home pay calculator' },
    // The guide of the year the page shows, so its address and its label move together (SEO-W3-04)
    { href: x.L(`/blog/tax-brackets-canada-${x.year}/`), label: `${x.year} brackets, every province` },
    // The next year's, published before the calculators can use it; the province's name stays out of the link text,
    // so this page stays the one for "<province> tax brackets" (SEO-W3-01, overlap map)
    ...(x.ahead ? [{ href: x.ahead, label: `${x.year + 1} brackets so far` }] : []),
    // The RRSP season's two guides, from the pages Search Console shows for "rrsp calculator <province>" (TS-08)
    { href: x.L('/blog/rrsp-deadline/'), label: 'The RRSP deadline' },
    { href: x.L('/blog/rrsp-tax-refund/'), label: 'RRSP savings, every province' },
    { href: x.L('/tfsa-calculator/'), label: 'TFSA room calculator' },
  ],
  others: 'Other provinces and territories',
};

export type Copy = typeof en;
