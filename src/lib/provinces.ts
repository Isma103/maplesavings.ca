// The province and territory pages (src/pages/[province].astro, and /fr/<slug>/ in French) and the bracket
// guides (src/components/BracketsGuide.astro and the two guide pages): their figures, computed once from the
// tax engine, and their words in the page's language (src/copy/province.*.ts, src/copy/brackets.*.ts).
// No figure is typed into the copy: every rate, threshold and amount the pages state is read here.
import { calculateTax, combinedBrackets, deductionSavings, marginalRate, quebecWorkerDeduction, savingsBreakdown, statutoryRates, PROVINCES, type Province } from './tax/engine';
import { BRACKETS } from './tax/brackets';
import { CURRENT_YEAR, DEADLINES, PARAMS, ONTARIO_LIFT, QUEBEC_WORKER_RATE, SK_BPA_STEP, YEARS, type Year } from './tax/params';
import { link, type Lang } from './i18n';
import { formatter } from './i18n/format';
import { provinceName, provinceLinks, PROVINCE_SLUGS } from './site';
import { GUIDE_2027 } from './tax/brackets-2027';
import { chromeCopy } from './chrome';
import { savings } from './savings-view';
import { takeHome } from './take-home-view';
import { pick, type DatedText } from './dated';
import { en as provinceEn, type Num, type NoteFigures, type Note, type PageArgs, type Part, type Sources, type ExampleLine, type Rank, type SlicesWords, type HomeWords } from '../copy/province.en';
import { fr as provinceFr } from '../copy/province.fr';
import { en as bracketsEn, type GuideFigures } from '../copy/brackets.en';
import { fr as bracketsFr } from '../copy/brackets.fr';

export type { Num, Note, Part };

const NBSP = ' ';
// Half up from the value as printed, not as stored: 0.2965 is 0.29649999… in floating point, and `toFixed` alone wrote
// it "29.6%" in one table and "29.7%" (through the formatter) in the sentence above it (wave-1 tax review F5).
const fixed = (n: number, digits: number) => (Math.round(n * 100 * 10 ** digits + 1e-6) / 10 ** digits).toFixed(digits);
/** Two decimals at most, trailing zeros dropped: 0.08 → "8", 0.205 → "20.5", 0.1405 → "14.05". */
const trimmed = (n: number) => fixed(n, 2).replace(/\.?0+$/, '');

// English is exactly what the pages printed before they had a French side (their own `money` and `pct`);
// French writes the same digits the French way, so both languages always show the same figures.
const NUM: Record<Lang, Num> = {
  en: {
    money: (n) => `$${Math.round(n).toLocaleString('en-CA')}`,
    pct: (n, digits = 2) => `${fixed(n, digits)}%`,
    rate: (n) => `${trimmed(n)}%`,
    cents: (n) => `${trimmed(n)}¢`,
    short: (n) => `$${Math.round(n / 1000)}k`,
  },
  fr: {
    money: (n) => formatter('fr').money(n),
    pct: (n, digits = 2) => `${fixed(n, digits).replace('.', ',')}${NBSP}%`,
    rate: (n) => `${trimmed(n).replace('.', ',')}${NBSP}%`,
    cents: (n) => `${trimmed(n).replace('.', ',')}${NBSP}¢`,
    short: (n) => formatter('fr').money(n),
  },
};
/** How the province pages and bracket guides write a figure in a language. */
export const num = (lang: Lang): Num => NUM[lang];

/** The tax year the province pages show (the year of the brackets they read). */
// The rates year and the one before it, from params.ts (the January tax-year update moves both)
const YEAR: Year = CURRENT_YEAR;
const PREV = (CURRENT_YEAR - 1) as Year;

/** The official pages the province pages and bracket guides link as their sources, in each language, all read
 *  2026-12-08 (docs/TAX-SOURCES.md). `craYear` is the CRA's page for the current tax year, the year the province
 *  pages show: check it again at each tax-year update. `craAll` lists every year, so the guides keep a stable link.
 *  Manitoba's Income Tax Act is one bilingual PDF (its HTML pages answer "File not found"). */
export const SOURCES: Record<Lang, Sources> = {
  en: {
    craYear: 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/tax-rates-brackets/current-year.html',
    craAll: 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/tax-rates-brackets/all-years.html',
    rq: 'https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/',
    mbAct: 'https://web2.gov.mb.ca/laws/statutes/ccsm/_pdf.php?cap=i10',
  },
  fr: {
    craYear: 'https://www.canada.ca/fr/agence-revenu/services/impot/particuliers/taux-imposition-tranches-revenu/annee-en-cours.html',
    craAll: 'https://www.canada.ca/fr/agence-revenu/services/impot/particuliers/taux-imposition-tranches-revenu/toutes-annees.html',
    rq: 'https://www.revenuquebec.ca/fr/citoyens/declaration-de-revenus/produire-votre-declaration-de-revenus/taux-dimposition/',
    mbAct: 'https://web2.gov.mb.ca/laws/statutes/ccsm/_pdf.php?cap=i10',
  },
};

/** Manitoba's two thresholds as the CRA's rates pages print them: "Last year" (2025) and "Current year" (2026, page
 *  date 2026-06-25), both read 2026-12-08. They are the 2024 thresholds raised 1.2%, an indexation Manitoba cancelled:
 *  its Income Tax Act, s. 4.1(2), keeps 47,000 and 100,000 "for the 2024 taxation year and each subsequent taxation
 *  year", and so do the CRA's own payroll formulas (T4127, 2026) and its 2025 MB428. The engine uses the Act
 *  (BRACKETS); the pages say why they differ from the CRA page they link. */
export const MB_CRA_PAGE: Partial<Record<Year, readonly [number, number]>> = { 2025: [47564, 101200], 2026: [47564, 101200] };
/** The latest Manitoba MB428 the CRA has published (5007-c-25e.pdf, read 2026-12-08: 47,000 and 100,000; the 2026
 *  form, 5007-c-26e.pdf, returned 404). */
export const MB428_YEAR = 2025;

/** The first year from which a province's brackets and basic personal amount are the same as `year`'s. */
function unchangedSince(code: Province, year: Year): number {
  const key = (y: Year) => JSON.stringify(BRACKETS[y][code]);
  let since: number = year;
  for (const y of [...YEARS].reverse()) {
    if (y >= year) continue;
    if (key(y) !== key(year)) break;
    since = y;
  }
  return since;
}

// Rules the engine writes into its code rather than reading from PARAMS (src/lib/tax/engine.ts): the same
// numbers, so the notes say what the calculator does. Move them with the engine.
const ENGINE = {
  /** provincialBpa(): Manitoba's basic personal amount shrinks between these net incomes (from 2025). */
  manitobaPhaseOut: [200_000, 400_000] as const,
  /** calculateTax(): the Ontario surtax rates, on basic Ontario tax over PARAMS.ontario.surtax. */
  ontarioSurtaxRates: [0.2, 0.36] as const,
  /** ontarioHealthPremium(): the taxable income above which it starts, and its top step. */
  ontarioHealthPremiumFrom: 20_000,
  ontarioHealthPremiumMax: 900,
  /** calculateTax(): Quebec's deduction for workers, as a share of employment and net self-employment income
   *  (capped by PARAMS): the engine's own constant. */
  quebecWorkerRate: QUEBEC_WORKER_RATE,
};

/** What a province's notes state, from the engine's data. */
export function noteFigures(code: Province): NoteFigures {
  const p = PARAMS[YEAR];
  const on = BRACKETS[YEAR].ON.brackets;
  const [s1, s2] = ENGINE.ontarioSurtaxRates;
  const pe = p.peiLowIncome ?? { base: 0, threshold: 0, rate: 0 };
  const b = BRACKETS[YEAR][code].brackets;
  const prev = BRACKETS[PREV][code].brackets;
  return {
    year: YEAR,
    prevYear: PREV,
    bpa: BRACKETS[YEAR][code].bpa,
    prevBpa: BRACKETS[PREV][code].bpa,
    brackets: b,
    prev,
    // How much the first bracket line moved from last year, as a share (0.02 for 2%): the indexation a note states
    // (tests/province-rrsp.test.ts holds every line and the basic personal amount to it where a note says so)
    index: b[1][0] / prev[1][0] - 1,
    sk: { step: SK_BPA_STEP.amount, from: SK_BPA_STEP.from, to: SK_BPA_STEP.to },
    bc: p.bcReduction,
    on: {
      surtax: p.ontario.surtax,
      surtaxRates: ENGINE.ontarioSurtaxRates,
      topWithSurtax: on[on.length - 1][1] * (1 + s1 + s2),
      healthPremiumFrom: ENGINE.ontarioHealthPremiumFrom,
      healthPremiumMax: ENGINE.ontarioHealthPremiumMax,
      lift: { max: ONTARIO_LIFT.max, threshold: ONTARIO_LIFT.threshold, reduction: ONTARIO_LIFT.reduction, end: ONTARIO_LIFT.threshold + ONTARIO_LIFT.max / ONTARIO_LIFT.reduction },
    },
    qc: { qpp: p.qpp.rate, ei: p.ei.quebecRate, qpip: p.qpip.rate, workerRate: ENGINE.quebecWorkerRate, workerMax: p.quebecWorkerDeductionMax, abatement: p.federal.quebecAbatement },
    mb: { phaseOut: ENGINE.manitobaPhaseOut, since: unchangedSince('MB', YEAR), craPage: MB_CRA_PAGE[YEAR] ?? BRACKETS[YEAR].MB.brackets.slice(1, 3).map(([lo]) => lo) as unknown as readonly [number, number], formYear: MB428_YEAR },
    // calculateTax(): the PEI low-income tax reduction for a single filer, gone where `rate` of the income over
    // `threshold` has used up `base`
    pe: { ...pe, end: pe.rate ? pe.threshold + pe.base / pe.rate : pe.threshold },
  };
}

/** Province-specific rules the calculator models, for the pages' tax year, in a language. Facts only. */
export function provinceNotes(lang: Lang, code: Province): Note {
  return (lang === 'fr' ? provinceFr : provinceEn).notes[code](noteFigures(code), num(lang));
}

/** The example incomes of the table "Tax and marginal rate by income". */
const INCOMES = [30000, 50000, 75000, 100000, 150000, 250000];
/** The examples of the questions: the income of the marginal rate (its question is worded with it), and an RRSP
 *  contribution, worked out at the salary the page's calculator opens on (CALC_INCOME). */
const EXAMPLE = { income: 75000, rrsp: 5000 };
/** The salary the calculator on a province page opens with, and answers in the page's HTML (TS-01). */
export const CALC_INCOME = 60000;
/** The deposit the table's last column is about. */
const COLUMN = 1000;
/** An FHSA can be opened up to the year you turn 71 (you must be 71 or younger on December 31). */
const FHSA_MAX_AGE = 71;
/** An FHSA is a contract: the minimum age is 18, or 19 where that is the age of majority. */
const MAJORITY_19: readonly Province[] = ['BC', 'NB', 'NL', 'NS', 'NT', 'NU', 'YT'];
/** The salary of the worked example and of the comparison between the 13: one of the table's incomes. */
export const SALARY = 50000;

/** Whole dollars for `items` that add up to `target`: each rounded, then any dollar left over moved to the line
 *  it changes least (largest remainder), so no line is more than a dollar from its own value. */
function roundTo<K extends string>(items: [K, number][], target: number): { key: K; amount: number }[] {
  const lines = items.filter(([, v]) => v !== 0).map(([key, v]) => ({ key, v, amount: Math.round(v) }));
  let diff = target - lines.reduce((s, l) => s + l.amount, 0);
  while (diff !== 0 && lines.length) {
    const step = Math.sign(diff);
    const best = lines.reduce((b, l) => (Math.abs(l.amount + step - l.v) < Math.abs(b.amount + step - b.v) ? l : b));
    best.amount += step;
    diff -= step;
  }
  return lines.map(({ key, amount }) => ({ key, amount }));
}

/**
 * The income tax on SALARY, line by line, as the page prints it, in whole dollars that add up on screen: the
 * federal lines to federal tax (the engine's, rounded), the provincial lines to the rest of the total, and the
 * total to the table's SALARY row (Math.round of the engine's figure, as the table prints it). Lines the engine
 * leaves at zero are left out.
 */
export function workedExample(code: Province) {
  const t = calculateTax({ year: YEAR, province: code, employmentIncome: SALARY });
  const F = t.federal;
  const P = t.provincial;
  const total = Math.round(t.incomeTax);
  const fed = Math.round(F.net);
  const lines: ExampleLine[] = [
    ...roundTo([['fedBasic', F.basic], ['fedCredits', -F.credits], ['abatement', -F.abatement]], fed),
    { key: 'fed', amount: fed },
    ...roundTo([['provBasic', P.basic], ['provCredits', -P.credits], ['surtax', P.surtax], ['reduction', -P.reduction], ['healthPremium', P.healthPremium]], total - fed),
    { key: 'prov', amount: total - fed },
    { key: 'total', amount: total },
  ];
  // Quebec taxes a smaller base: the deduction for workers (calculateTax, ENGINE.quebecWorkerRate)
  const worker = code === 'QC' ? Math.min(SALARY * ENGINE.quebecWorkerRate, PARAMS[YEAR].quebecWorkerDeductionMax) : 0;
  return { salary: SALARY, taxable: t.taxableIncome, worker, provTaxable: t.taxableIncome - worker, abatement: PARAMS[YEAR].federal.quebecAbatement, lines, tax: t.incomeTax };
}

/** The same three figures for all 13, computed once: income tax on SALARY, and the lowest and top combined rates. */
let ALL: Record<Province, { tax: number; low: number; top: number }> | undefined;
function allProvinces() {
  ALL ??= Object.fromEntries(PROVINCES.map((p) => [p, {
    tax: calculateTax({ year: YEAR, province: p, employmentIncome: SALARY }).incomeTax,
    // The rate on the first dollars of the lowest brackets: Quebec's federal rate net of the abatement
    low: statutoryRates(YEAR, p, 1).combined,
    top: marginalRate({ year: YEAR, province: p, employmentIncome: 0, otherIncome: 2000000 }),
  }])) as Record<Province, { tax: number; low: number; top: number }>;
  return ALL;
}

/** Where a province stands among the 13 on a figure, compared as the page prints it (`key`). */
function rankOf(code: Province, pick: (f: { tax: number; low: number; top: number }) => number, key: (v: number) => number): Rank {
  const all = allProvinces();
  const v = key(pick(all[code]));
  const others = PROVINCES.filter((p) => p !== code);
  return {
    value: pick(all[code]),
    low: 1 + others.filter((p) => key(pick(all[p])) < v).length,
    high: 1 + others.filter((p) => key(pick(all[p])) > v).length,
    ties: others.filter((p) => key(pick(all[p])) === v),
  };
}

/** How a province compares with the other 12: dollars compared to the dollar, rates to two decimals of a percent. */
export function comparison(code: Province) {
  const dollars = (v: number) => Math.round(v);
  const rate = (v: number) => Math.round(v * 10000);
  const fedLow = BRACKETS[YEAR].federal.brackets[0][1];
  return {
    count: PROVINCES.length,
    salary: SALARY,
    tax: rankOf(code, (f) => f.tax, dollars),
    low: { ...rankOf(code, (f) => f.low, rate), fed: fedLow, prov: BRACKETS[YEAR][code].brackets[0][1] },
    top: rankOf(code, (f) => f.top, rate),
  };
}

/** Every figure a province page shows, from the engine. */
export function pageFigures(code: Province) {
  const sched = BRACKETS[YEAR][code];
  const fed = BRACKETS[YEAR].federal.brackets;
  const rows = sched.brackets.map(([lower, rate], i) => ({ lower, upper: sched.brackets[i + 1]?.[0], rate }));
  const byIncome = INCOMES.map((inc) => {
    const base = { year: YEAR, province: code, employmentIncome: inc };
    const t = calculateTax(base);
    return { inc, tax: t.incomeTax, avg: t.incomeTax / inc, marginal: marginalRate(base), rrsp1000: deductionSavings(base, COLUMN) };
  });
  const at = byIncome.find((r) => r.inc === EXAMPLE.income)!;
  return {
    code,
    year: YEAR,
    territory: code === 'NT' || code === 'NU' || code === 'YT',
    quebec: code === 'QC',
    bpa: sched.bpa,
    rows,
    byIncome,
    at: { income: at.inc, tax: at.tax, avg: at.avg, marginal: at.marginal },
    save: { amount: EXAMPLE.rrsp, income: CALC_INCOME, saved: deductionSavings({ year: YEAR, province: code, employmentIncome: CALC_INCOME }, EXAMPLE.rrsp) },
    column: COLUMN,
    top: marginalRate({ year: YEAR, province: code, employmentIncome: 0, otherIncome: 2000000 }),
    fed: { low: fed[0][1], top: fed[fed.length - 1][1] },
    fhsa: { annual: PARAMS[YEAR].limits.fhsaAnnual, lifetime: PARAMS[YEAR].limits.fhsaLifetime, minAge: MAJORITY_19.includes(code) ? 19 : 18, maxAge: FHSA_MAX_AGE },
    example: workedExample(code),
    compare: comparison(code),
  };
}

/** Everything a province page says, in a language: the template only places it. */
/** A rate to four decimals at most, trailing zeros dropped ("17.1175%", "11.69%"): a combined Quebec rate is exact. */
const rate4 = (lang: Lang, n: number) => { const s = String(+(n * 100).toFixed(4)); return lang === 'fr' ? `${s.replace('.', ',')}${NBSP}%` : `${s}%`; };

/**
 * What the federal basic personal amount's phase-out adds to a Quebec resident's marginal rate between its two
 * thresholds, as a share: the amount falls from bpaMax to bpaMin across the range, the credit is worth the lowest
 * federal rate, and the Quebec abatement takes its share off (engine.ts, federalBpa and calculateTax). The bracket
 * table leaves it out; its note says how much it is (wave-1 tax review F2).
 */
export function bpaStep(year: Year): number {
  const { bpaMax, bpaMin, bpaPhaseOut: [from, to], quebecAbatement } = PARAMS[year].federal;
  return ((bpaMax - bpaMin) / (to - from)) * BRACKETS[year].federal.brackets[0][1] * (1 - quebecAbatement);
}
/** Percentage points to two decimals, no % sign ("0.25" / "0,25"). */
const points = (lang: Lang, share: number) => { const s = (Math.round(share * 1e4 + 1e-6) / 100).toFixed(2); return lang === 'fr' ? s.replace('.', ',') : s; };

/** Quebec's page: the federal and Quebec bracket rates side by side, on the published thresholds (no deduction for
 *  workers: a guide table shows the law's lines; `left` says how far that deduction moves them for an employee).
 *  Under the table come its sources, then, in a fold, what bracket rates leave out (`left`). */
function quebecCombined(lang: Lang, x: PageArgs) {
  const t = (lang === 'fr' ? provinceFr : provinceEn);
  const n = num(lang);
  const P = PARAMS[YEAR];
  const [from, to] = P.federal.bpaPhaseOut;
  return {
    h: t.combined.h(x),
    intro: t.combined.intro(x, n.rate(P.federal.quebecAbatement)),
    caption: t.combined.caption(x),
    th: { income: t.combined.income, fed: t.combined.fed, prov: t.combined.prov, total: t.combined.total },
    rows: combinedBrackets(YEAR, 'QC', 0).map((b) => ({
      range: b.upper === Infinity ? t.over(n.money(b.lower)) : t.range(n.money(b.lower), n.money(b.upper)),
      fed: rate4(lang, b.federal), prov: rate4(lang, b.provincial), total: rate4(lang, b.combined),
    })),
    sources: t.combined.sources(x),
    left: {
      h: t.combined.left.h,
      items: t.combined.left.items(x, { rate: n.rate(QUEBEC_WORKER_RATE), max: n.money(P.quebecWorkerDeductionMax), from: n.money(from), to: n.money(to), extra: points(lang, bpaStep(YEAR)) }),
    },
  };
}

/** The calculator's example on a province page: the figures its answer panel opens with (src/lib/savings-view.ts). */
export function calcExample(code: Province) {
  return savings({ year: YEAR, province: code, income: CALC_INCOME, other: 0, rrspIn: 0, roomLimit: null, fhsaAmt: 0, incomeTyped: true });
}

/** The tax year of the RRSP table: the year the RRSP deadline belongs to (DEADLINES.taxYear), not YEAR, so from
 *  January 1 to the deadline the table still answers for the return deposits can go on (search wave 2, item 8). */
const RRSP_YEAR = DEADLINES.taxYear as Year;
/** The RRSP table on every province page: these deposits at these salaries, and the row its sentence works out. */
export const RRSP_TABLE = { salaries: [60000, 80000], amounts: [1000, 2500, 5000, 10000], explain: { salary: 60000, amount: 10000 } } as const;

/** One part of a saving the brackets alone don't explain: a premium that drops a step, a reduction that grows. */
export interface SavingExtra { key: 'healthPremium' | 'reduction'; amount: number }
/** A deduction's saving, slice by slice, in whole dollars that add up to the rounded total (savingsBreakdown). */
export interface SavingSlices {
  /** Taxable income before and after the deduction. */
  from: number;
  to: number;
  /** Each slice of income the deduction removes, top down: its size, its combined rate and what it saves. */
  slices: { amount: number; rate: number; saved: number }[];
  extras: SavingExtra[];
  total: number;
}

/**
 * Why a deduction saves what it saves: the slices of taxable income it removes, each at its combined bracket rate,
 * and the lines of the tax that move besides the brackets (Ontario's health premium dropping a step, a low-income
 * reduction growing). Every part is in whole dollars, rounded so the parts add up to the rounded total, and the build
 * fails if something else moves (a credit phasing out) that the words don't name.
 */
export function savingSlices(code: Province, year: Year, salary: number, amount: number): SavingSlices {
  const input = { year, province: code, employmentIncome: salary };
  const b = savingsBreakdown(input, amount);
  const before = calculateTax(input), after = calculateTax({ ...input, deductions: amount });
  const extras: [SavingExtra['key'], number][] = [
    ['healthPremium', before.provincial.healthPremium - after.provincial.healthPremium],
    ['reduction', after.provincial.reduction - before.provincial.reduction],
  ];
  const named = extras.reduce((s, [, v]) => s + v, 0);
  if (Math.abs(b.other - named) > 0.05) throw new Error(`provinces: a ${salary} salary in ${code} less ${amount} saves ${b.other.toFixed(2)} beyond its brackets, not only a premium or a reduction; name it in savingSlices`);
  const total = Math.round(b.total);
  const parts = roundTo([...b.slices.map((s, i) => [`s${i}`, s.saved] as [string, number]), ...extras.filter(([, v]) => Math.abs(v) >= 0.005)], total);
  const by = Object.fromEntries(parts.map((p) => [p.key, p.amount]));
  return {
    from: Math.round(b.taxable),
    to: Math.round(b.after),
    // Slice sizes in whole dollars that add up to the deposit (the bands' own edges are whole dollars)
    slices: b.slices.map((s, i) => ({ amount: Math.round(s.amount), rate: s.combined, saved: by[`s${i}`] ?? 0 })),
    extras: extras.filter(([k]) => by[k] !== undefined).map(([key]) => ({ key, amount: by[key] })),
    total,
  };
}

/** The RRSP table: what each deposit saves at each salary, for RRSP_YEAR, and what it really costs (the deposit
 *  less the saving, from the rounded saving so each row adds up on screen). */
export function rrspTable(code: Province) {
  const groups = RRSP_TABLE.salaries.map((salary) => ({
    salary,
    rows: RRSP_TABLE.amounts.map((amount) => {
      const saved = Math.round(deductionSavings({ year: RRSP_YEAR, province: code, employmentIncome: salary }, amount));
      return { amount, saved, cost: amount - saved };
    }),
  }));
  const { salary, amount } = RRSP_TABLE.explain;
  // Quebec taxes that income after the deduction for workers, so its bracket lines sit that much higher (savingsBreakdown)
  const shift = code === 'QC' ? quebecWorkerDeduction(RRSP_YEAR, salary) : 0;
  return { year: RRSP_YEAR, due: DEADLINES.rrsp.date, groups, explain: { salary, amount, shift, ...savingSlices(code, RRSP_YEAR, salary, amount) } };
}

export function provinceView(lang: Lang, code: Province) {
  const t = lang === 'fr' ? provinceFr : provinceEn;
  const n = num(lang);
  const f = pageFigures(code);
  const F = formatter(lang);
  const names = Object.fromEntries(PROVINCES.map((p) => [p, provinceName(lang, p)])) as Record<Province, string>;
  const x: PageArgs = {
    ...f, name: provinceName(lang, code), names, src: SOURCES[lang], n, L: (to) => link(lang, to),
    // The next year's brackets guide at this province's own section, while the calculators are on an earlier year
    ahead: GUIDE_2027 ? link(lang, `${GUIDE_2027}#${PROVINCE_SLUGS[code]}`) : null,
  };
  // A credit or reduction takes dollars off: "−$2,950" (a minus sign, U+2212)
  const signed = (v: number) => (v < 0 ? `−${n.money(-v)}` : n.money(v));
  const rows = f.rows.map((r) => ({ range: r.upper ? t.range(n.money(r.lower), n.money(r.upper)) : t.over(n.money(r.lower)), rate: n.pct(r.rate) }));
  // The other provinces, in the alphabetical order of the page's language
  const others = provinceLinks(lang).filter((p) => p.code !== code);
  if (lang === 'fr') others.sort((a, b) => a.name.localeCompare(b.name, 'fr-CA'));
  // A saving taken apart, written out: the slices, the other lines that move, the total
  const words = (s: SavingSlices): SlicesWords => ({
    from: n.money(s.from), to: n.money(s.to),
    parts: s.slices.map((p) => ({ amount: n.money(p.amount), rate: n.rate(p.rate), saved: n.money(p.saved) })),
    extras: s.extras.map((e) => ({ key: e.key, amount: n.money(e.amount) })),
    total: n.money(s.total),
  });
  const rt = rrspTable(code);
  const deadlineText: DatedText[] = [{ until: rt.due, text: t.rrsp.deadline({ year: rt.year, due: F.longDate(rt.due) }) }];
  // Take-home pay on the calculator's salary, for the question that leads to the take-home page (search wave 2, item 11)
  const homeWords = (h: ReturnType<typeof takeHome>): HomeWords => ({
    amount: h.salary, salary: n.money(h.salary), net: n.money(h.net), biweekly: n.money(h.biweekly), tax: n.money(h.tax), payroll: n.money(h.payroll),
  });
  return {
    year: f.year,
    name: x.name,
    title: t.title(x),
    description: t.description(x),
    h1: t.h1(x),
    lede: t.lede(x),
    combined: code === 'QC' ? quebecCombined(lang, x) : null,
    calcIncome: CALC_INCOME,
    crumbs: [{ href: link(lang, '/'), label: chromeCopy(lang).article.home }, { label: x.name }],
    rates: { h: t.rates.h(x), intro: t.rates.intro, source: t.rates.source(x), income: t.rates.income, rate: t.rates.rate, rows },
    byIncome: {
      h: t.byIncome.h,
      intro: t.byIncome.intro(x),
      th: { income: t.byIncome.income, tax: t.byIncome.tax, marginal: t.byIncome.marginal, saves: t.byIncome.saves(x) },
      rows: f.byIncome.map((r) => ({ inc: n.money(r.inc), tax: n.money(r.tax), marginal: n.pct(r.marginal, 1), saves: n.money(r.rrsp1000) })),
      fhsa: t.byIncome.fhsa(x),
    },
    rrsp: {
      h: t.rrsp.h(x),
      intro: t.rrsp.intro,
      // Under the table: the room every row assumes, then the deadline sentence, which holds until the RRSP deadline
      // and is then hidden by the page's script (src/scripts/dated.ts)
      after: t.rrsp.after,
      deadline: deadlineText,
      deadlineNow: pick(deadlineText)?.text ?? '',
      caption: t.rrsp.caption(x, rt.year),
      th: { deposit: t.rrsp.deposit, saved: t.rrsp.saved, cost: t.rrsp.cost },
      groups: rt.groups.map((g) => ({ label: t.rrsp.group(n.money(g.salary), g.salary), rows: g.rows.map((r) => ({ amount: n.money(r.amount), saved: n.money(r.saved), cost: n.money(r.cost) })) })),
      // One row worked out, in a fold: its label, then the working as a sum whose rounded lines add up to the row's saving
      explain: {
        h: t.rrsp.explain.h({ salary: n.money(rt.explain.salary), amount: rt.explain.salary, deposit: n.money(rt.explain.amount) }),
        note: t.rrsp.explain.note(x, { shift: rt.explain.shift ? n.money(rt.explain.shift) : null, ...words(rt.explain) }),
        rows: [
          ...words(rt.explain).parts.map((p) => ({ label: t.rrsp.explain.slice(p.amount, p.rate), amount: p.saved, total: false })),
          ...words(rt.explain).extras.map((p) => ({ label: t.rrsp.explain.extra(x, p.key), amount: p.amount, total: false })),
          { label: t.rrsp.saved, amount: n.money(rt.explain.total), total: true },
        ],
      },
    },
    specific: { h: t.specific.h, amount: t.specific.amount, who: t.specific.who, ...t.notes[code](noteFigures(code), n), more: t.specific.more(x) },
    example: {
      h: t.example.h(x),
      intro: t.example.intro(x),
      rows: f.example.lines.map((l) => ({ label: t.example.line(x, l.key), amount: signed(l.amount), total: l.key === 'fed' || l.key === 'prov' || l.key === 'total' })),
      credits: t.example.credits(x),
    },
    compare: { h: t.compare.h(x), items: t.compare.items(x) },
    faq: t.faq(x, rows, words(savingSlices(code, YEAR, CALC_INCOME, EXAMPLE.rrsp)), homeWords(takeHome(YEAR, code, CALC_INCOME))),
    faqTitle: t.faqTitle,
    faqMore: t.faqMore(x),
    others: { h: t.others, links: others },
  };
}

/** The words of the bracket guides, in a language. */
export const bracketsCopy = (lang: Lang) => (lang === 'fr' ? bracketsFr : bracketsEn);

/** What a bracket guide's questions state, from the engine's data. */
export function guideFigures(year: Year): GuideFigures {
  const fed = BRACKETS[year].federal.brackets;
  return { year, count: fed.length, low: fed[0][1], top: fed[fed.length - 1][1], bpa: PARAMS[year].federal.bpaMax, abatement: PARAMS[year].federal.quebecAbatement };
}

/** A bracket guide's worked example: federal tax on `income` across the first two brackets, each line in whole
 *  dollars and the total their sum, so the table adds up on screen (2025: 57,375 × 14.5% = 8,319.375 → 8,319 and
 *  42,625 × 20.5% = 8,738.125 → 8,738, total 17,057; the unrounded 17,057.50 printed as 17,058). */
export function guideExample(year: Year, income = 100000) {
  const fed = BRACKETS[year].federal.brackets;
  const t1 = fed[1][0];
  const lines = [Math.round(t1 * fed[0][1]), Math.round((income - t1) * fed[1][1])] as const;
  return { income, t1, rates: [fed[0][1], fed[1][1]] as const, lines, total: lines[0] + lines[1] };
}

/** The sources line under a bracket guide's provincial table, linked, in a language: the CRA and Revenu Québec,
 *  and Manitoba's Act with the CRA page's other figures (MB_CRA_PAGE). */
export function guideSources(lang: Lang, year: Year): Part[] {
  const mb = BRACKETS[year].MB.brackets;
  return bracketsCopy(lang).prov.sources({ year, mb: [mb[1][0], mb[2][0]], since: unchangedSince('MB', year), cra: MB_CRA_PAGE[year], payrollYear: YEAR, formYear: MB428_YEAR, src: SOURCES[lang] }, num(lang));
}

/** A bracket guide page's title, description, headline and questions, in a language. */
export function guidePage(lang: Lang, year: Year) {
  const t = bracketsCopy(lang).page;
  return { title: t.title(year), eyebrow: t.eyebrow(year), description: t.description(year), h1: t.h1(year), faq: t.faq(guideFigures(year), num(lang)) };
}
