// The capital gains calculator's answer (src/pages/capital-gains.astro, and /fr/gain-en-capital/), worked out by one
// function: at build time for the example the page's HTML shows, and in the browser on every change. The two can't
// differ, so the figures a crawler reads are the ones a visitor sees before typing (TS-01, 2026-12-09).
import { calculateTax, deductionSavings, type Province } from './tax/engine';
import type { Year } from './tax/params';

export interface Gains {
  /** The tax the gain adds, in whole dollars, and what is left of the gain after it. */
  tax: number;
  keep: number;
  /** The part of the gain that is taxed (the inclusion rate calculateTax applies). */
  taxable: number;
  /** What an RRSP deduction saves with the gain counted (0 without one). */
  rrspSave: number;
  /** Cents of each dollar of gain that go to tax. */
  cents: number;
}

export function gains(year: Year, province: Province, gain: number, income: number, rrsp = 0): Gains {
  const base = { year, province, employmentIncome: income, deductions: rrsp };
  const without = calculateTax(base).incomeTax;
  const withGain = calculateTax({ ...base, capitalGains: gain }).incomeTax;
  const tax = Math.round(withGain - without);
  return {
    tax,
    keep: gain - tax,
    taxable: gain / 2,
    rrspSave: rrsp > 0 ? deductionSavings({ ...base, deductions: 0, capitalGains: gain }, rrsp) : 0,
    cents: gain ? Math.round((tax / gain) * 100) : 0,
  };
}
