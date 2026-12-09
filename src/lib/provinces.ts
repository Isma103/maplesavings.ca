// The province and territory pages (src/pages/[province].astro, and /fr/<slug>/ in French) and the bracket
// guides (src/components/BracketsGuide.astro and the two guide pages): their figures, computed once from the
// tax engine, and their words in the page's language (src/copy/province.*.ts, src/copy/brackets.*.ts).
// No figure is typed into the copy: every rate, threshold and amount the pages state is read here.
import { calculateTax, deductionSavings, marginalRate, type Province } from './tax/engine';
import { BRACKETS } from './tax/brackets';
import { PARAMS, ONTARIO_LIFT, type Year } from './tax/params';
import { link, type Lang } from './i18n';
import { formatter } from './i18n/format';
import { provinceName, provinceLinks } from './site';
import { chromeCopy } from './chrome';
import { en as provinceEn, type Num, type NoteFigures, type Note, type PageArgs, type Part } from '../copy/province.en';
import { fr as provinceFr } from '../copy/province.fr';
import { en as bracketsEn, type GuideFigures } from '../copy/brackets.en';
import { fr as bracketsFr } from '../copy/brackets.fr';

export type { Num, Note, Part };

const NBSP = ' ';
const fixed = (n: number, digits: number) => (n * 100).toFixed(digits);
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
const YEAR: Year = 2026;
const PREV: Year = 2025;

// Rules the engine writes into its code rather than reading from PARAMS (src/lib/tax/engine.ts): the same
// numbers, so the notes say what the calculator does. Move them with the engine.
const ENGINE = {
  /** provincialBpa(): Manitoba's basic personal amount shrinks between these net incomes (from 2025). */
  manitobaPhaseOut: [200_000, 400_000] as const,
  /** calculateTax(): the Ontario surtax rates, on basic Ontario tax over PARAMS.ontario.surtax. */
  ontarioSurtaxRates: [0.2, 0.36] as const,
  /** ontarioHealthPremium(): its top step. */
  ontarioHealthPremiumMax: 900,
  /** calculateTax(): Quebec's deduction for workers, as a share of employment income (capped by PARAMS). */
  quebecWorkerRate: 0.06,
};

/** What a province's notes state, from the engine's data. */
export function noteFigures(code: Province): NoteFigures {
  const p = PARAMS[YEAR];
  const on = BRACKETS[YEAR].ON.brackets;
  const [s1, s2] = ENGINE.ontarioSurtaxRates;
  return {
    year: YEAR,
    bpa: BRACKETS[YEAR][code].bpa,
    brackets: BRACKETS[YEAR][code].brackets,
    prev: BRACKETS[PREV][code].brackets,
    bc: p.bcReduction,
    on: {
      surtax: p.ontario.surtax,
      surtaxRates: ENGINE.ontarioSurtaxRates,
      topWithSurtax: on[on.length - 1][1] * (1 + s1 + s2),
      healthPremiumMax: ENGINE.ontarioHealthPremiumMax,
      lift: { max: ONTARIO_LIFT.max, threshold: ONTARIO_LIFT.threshold, reduction: ONTARIO_LIFT.reduction, end: ONTARIO_LIFT.threshold + ONTARIO_LIFT.max / ONTARIO_LIFT.reduction },
    },
    qc: { qpp: p.qpp.rate, ei: p.ei.quebecRate, qpip: p.qpip.rate, workerRate: ENGINE.quebecWorkerRate, workerMax: p.quebecWorkerDeductionMax, abatement: p.federal.quebecAbatement },
    mb: { phaseOut: ENGINE.manitobaPhaseOut },
  };
}

/** Province-specific rules the calculator models, for the pages' tax year, in a language. Facts only. */
export function provinceNotes(lang: Lang, code: Province): Note {
  return (lang === 'fr' ? provinceFr : provinceEn).notes[code](noteFigures(code), num(lang));
}

/** The example incomes of the table "Tax and marginal rate by income". */
const INCOMES = [30000, 50000, 75000, 100000, 150000, 250000];
/** The example of the questions: an income, and an RRSP contribution at that income. */
const EXAMPLE = { income: 75000, rrsp: 5000 };
/** The deposit the table's last column is about. */
const COLUMN = 1000;
/** An FHSA can be opened up to the year you turn 71 (you must be 71 or younger on December 31). */
const FHSA_MAX_AGE = 71;
/** An FHSA is a contract: the minimum age is 18, or 19 where that is the age of majority. */
const MAJORITY_19: readonly Province[] = ['BC', 'NB', 'NL', 'NS', 'NT', 'NU', 'YT'];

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
    save: { amount: EXAMPLE.rrsp, saved: deductionSavings({ year: YEAR, province: code, employmentIncome: EXAMPLE.income }, EXAMPLE.rrsp) },
    column: COLUMN,
    top: marginalRate({ year: YEAR, province: code, employmentIncome: 0, otherIncome: 2000000 }),
    fed: { low: fed[0][1], top: fed[fed.length - 1][1] },
    fhsa: { annual: PARAMS[YEAR].limits.fhsaAnnual, lifetime: PARAMS[YEAR].limits.fhsaLifetime, minAge: MAJORITY_19.includes(code) ? 19 : 18, maxAge: FHSA_MAX_AGE },
  };
}

/** Everything a province page says, in a language: the template only places it. */
export function provinceView(lang: Lang, code: Province) {
  const t = lang === 'fr' ? provinceFr : provinceEn;
  const n = num(lang);
  const f = pageFigures(code);
  const x: PageArgs = { ...f, name: provinceName(lang, code), n, L: (to) => link(lang, to) };
  const rows = f.rows.map((r) => ({ range: r.upper ? t.range(n.money(r.lower), n.money(r.upper)) : t.over(n.money(r.lower)), rate: n.pct(r.rate) }));
  // The other provinces, in the alphabetical order of the page's language
  const others = provinceLinks(lang).filter((p) => p.code !== code);
  if (lang === 'fr') others.sort((a, b) => a.name.localeCompare(b.name, 'fr-CA'));
  return {
    year: f.year,
    name: x.name,
    title: t.title(x),
    description: t.description(x),
    h1: t.h1(x),
    lede: t.lede(x),
    crumbs: [{ href: link(lang, '/'), label: chromeCopy(lang).article.home }, { label: x.name }],
    rates: { h: t.rates.h(x), source: t.rates.source(x), income: t.rates.income, rate: t.rates.rate, rows },
    byIncome: {
      h: t.byIncome.h,
      intro: t.byIncome.intro(x),
      th: { income: t.byIncome.income, tax: t.byIncome.tax, marginal: t.byIncome.marginal, saves: t.byIncome.saves(x) },
      rows: f.byIncome.map((r) => ({ inc: n.money(r.inc), tax: n.money(r.tax), marginal: n.pct(r.marginal, 1), saves: n.money(r.rrsp1000) })),
      fhsa: t.byIncome.fhsa(x),
    },
    specific: { h: t.specific.h(x), ...t.notes[code](noteFigures(code), n), more: t.specific.more(x) },
    faq: t.faq(x, rows),
    faqTitle: t.faqTitle(x),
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

/** A bracket guide page's title, description, headline and questions, in a language. */
export function guidePage(lang: Lang, year: Year) {
  const t = bracketsCopy(lang).page;
  return { title: t.title(year), eyebrow: t.eyebrow(year), description: t.description(year), h1: t.h1(year), faq: t.faq(guideFigures(year), num(lang)) };
}
