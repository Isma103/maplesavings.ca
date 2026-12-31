// The FHSA and RRSP calculators' answer (src/components/SavingsCalculator.astro: /fhsa-calculator/, /rrsp-calculator/,
// the 13 province pages, and their French twins), worked out by one function: at build time for the example the
// page's HTML shows, and in the browser on every change (src/scripts/savings-calculator.ts). The two can't differ,
// so the figures a crawler reads are the ones a visitor sees before typing (TS-01, 2026-12-09).
import { calculateTax, deductionSavings, marginalRate, quebecWorkerDeduction, type Province, type TaxInput, type TaxResult } from './tax/engine';
import { rrspDeductible } from './fhsa';
import type { Year } from './tax/params';
import type { Copy } from '../copy/savings-calculator.en';

export interface SavingsInput {
  year: Year;
  province: Province;
  income: number;
  other: number;
  /** What goes into the RRSP, and the RRSP deduction limit the visitor gave (null: not given). */
  rrspIn: number;
  roomLimit: number | null;
  /** What goes into the FHSA (0 when the account is off), at most $16,000 (a year's room and a year carried forward). */
  fhsaAmt: number;
  /** The income field holds a figure (an income of 0 that was typed is an answer too). */
  incomeTyped: boolean;
}

/** The sentence under the saving: which one, and its figures (src/copy/savings-calculator.*.ts, savingsLine). */
export type SavingsLine =
  | { kind: 'empty' } | { kind: 'zero' } | { kind: 'none' } | { kind: 'over' } | { kind: 'noTax' } | { kind: 'noRoom' }
  | { kind: 'back'; cents: number };

export interface Savings {
  base: TaxInput;
  before: TaxResult;
  after: TaxResult;
  /** The part of the RRSP deposit deductible this year, and the part carried to a later year. */
  rrspAmt: number;
  rrspLater: number;
  /** Each saving rounded once; every total shown is derived from the rounded pieces. */
  fhsaSave: number;
  rrspSave: number;
  total: number;
  fedSave: number;
  provSave: number;
  taxBefore: number;
  taxAfter: number;
  /** The income tax after the deposits in its two parts; the second is derived, so the lines add up. */
  fedTax: number;
  provTax: number;
  /** What goes in (FHSA + RRSP deposit), what is deducted this year, and what it costs after the saving. */
  contrib: number;
  deducted: number;
  netCost: number;
  mBefore: number;
  mAfter: number;
  /** Income tax after the deposits, and before them, as shares of income (0 without income). */
  avgAfter: number;
  avgNow: number;
  /** Quebec's deduction for workers (0 elsewhere): the chart and the rates move by it. */
  qcDed: number;
  /** Income and other income add up to more than 0. */
  hasIncome: boolean;
  line: SavingsLine;
  /** The question over the bracket chart: nothing saved, each dollar saves `cents`, or the next dollar is taxed at it. */
  ladder: { kind: 'nothing' | 'each' | 'next'; cents: number };
  /** The bar under the saving: what the visitor pays and what comes back, as shares of the deposit in percent. */
  bar: { you: number; back: number };
}

export function savings(i: SavingsInput): Savings {
  const { year, province, income: inc, other: oth, rrspIn, roomLimit, fhsaAmt } = i;
  const { deductible: rrspAmt, carriedForward: rrspLater } = rrspDeductible(rrspIn, roomLimit);
  const base: TaxInput = { year, province, employmentIncome: inc, otherIncome: oth };
  const qcDed = province === 'QC' ? quebecWorkerDeduction(year, inc) : 0;
  const before = calculateTax(base);
  // FHSA first (it's the better account for buyers), then the RRSP on top of it
  const fhsaSave = Math.round(deductionSavings(base, fhsaAmt));
  // Each saving is rounded on its own, so the two together could pass the rounded tax by a dollar: never more than the tax
  const rrspSave = Math.min(Math.round(deductionSavings({ ...base, deductions: fhsaAmt }, rrspAmt)), Math.max(0, Math.round(before.incomeTax) - fhsaSave));
  const after = calculateTax({ ...base, deductions: fhsaAmt + rrspAmt });
  const total = fhsaSave + rrspSave;
  const fedSave = Math.round(before.federal.net - after.federal.net);
  const taxAfter = Math.round(before.incomeTax) - total;
  const fedTax = Math.min(Math.round(after.federal.net), taxAfter);
  const deducted = fhsaAmt + rrspAmt;
  const contrib = fhsaAmt + rrspIn;
  const taxBefore = Math.round(before.incomeTax);
  const mBefore = marginalRate(base);
  const mAfter = marginalRate({ ...base, deductions: deducted });
  const hasIncome = inc + oth > 0;
  const overIncome = contrib > inc + oth && hasIncome;
  const noRoom = rrspIn > 0 && rrspAmt === 0 && roomLimit !== null && fhsaAmt === 0;
  const line: SavingsLine = !hasIncome
    ? { kind: i.incomeTyped ? 'zero' : 'empty' }
    : contrib <= 0 ? { kind: 'none' }
      : overIncome ? { kind: 'over' }
        : taxBefore === 0 ? { kind: 'noTax' }
          : noRoom ? { kind: 'noRoom' }
            : { kind: 'back', cents: Math.round((total / contrib) * 100) };
  // A deposit that saves nothing while there is tax (no RRSP room left): the question is about the next dollar
  const byNext = contrib <= 0 || (total === 0 && taxBefore > 0);
  const cents = Math.round((byNext ? mBefore : total / contrib) * 100);
  const share = (v: number) => (contrib > 0 ? (Math.max(0, v) / contrib) * 100 : 0);
  return {
    base, before, after, rrspAmt, rrspLater, fhsaSave, rrspSave, total, fedSave, provSave: total - fedSave,
    taxBefore, taxAfter, fedTax, provTax: taxAfter - fedTax, contrib, deducted, netCost: contrib - total, mBefore, mAfter,
    avgAfter: hasIncome ? taxAfter / (inc + oth) : 0,
    avgNow: hasIncome ? taxBefore / (inc + oth) : 0,
    qcDed, hasIncome, line,
    ladder: { kind: cents <= 0 ? 'nothing' : byNext ? 'next' : 'each', cents },
    bar: { you: share(contrib - total), back: share(total) },
  };
}

/** The calculator's script words (src/copy/savings-calculator.*.ts, `script`). */
type Words = Copy['script'];
/** How figures are written in the page's language (the build's formatter or the browser's, the same functions). */
interface Fmt { fmt$: (n: number) => string; fmtPct: (n: number, digits?: number) => string }

/** The sentence under the saving, for `line` (the build and the script print the same one). */
export function savingsLineText(s: Words, line: SavingsLine, a: Fmt & { fhsaOn: boolean; year: number; rrspIn: number; contrib: number }): string {
  switch (line.kind) {
    case 'empty': return s.savingsLine.empty;
    case 'zero': return s.savingsLine.zero(a.fmt$(0), a.year);
    case 'none': return s.savingsLine.none(a.fhsaOn);
    case 'over': return s.savingsLine.over;
    case 'noTax': return s.savingsLine.noTax(a.year);
    case 'noRoom': return s.savingsLine.noRoom({ amt: a.fmt$(a.rrspIn), year: a.year, buffer: a.fmt$(2000), penalty: a.fmtPct(0.01) });
    case 'back': return s.savingsLine.back(line.cents);
  }
}

/** The question over the bracket chart. */
export function ladderQuestionText(s: Words, l: Savings['ladder']): string {
  return l.kind === 'nothing' ? s.ladderQuestion.nothing : l.kind === 'next' ? s.ladderQuestion.next(l.cents) : s.ladderQuestion.each(l.cents);
}
