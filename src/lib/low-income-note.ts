// When the take-home pay and refund calculators say that a provincial low-income tax reduction is left out.
// The engine models the low-income reductions of Ontario, BC and PEI, but not those of Newfoundland and
// Labrador, Nova Scotia and New Brunswick (/methodology/ says so; audit 2026-12-08, S2-T08). At a low income
// those reductions can cut provincial tax to zero, so an estimate without them can overstate it there.
// Which provinces, and up to what net income, is the engine's call (omitsLowIncomeReduction in tax/engine.ts);
// this adds only that a result with no provincial tax left has nothing for a reduction to cut.
// Sources (read 2026-12-08): NL Reg. 18/26 (2026 reduction $842); canada.ca/nb-tax-info (New Brunswick low
// income tax reduction, 2025 return); Nova Scotia's reduction ends around $21,000 of taxable income in 2025
// (EY tax alert on the 2025-26 Nova Scotia budget, a secondary source). The note names no figure, because
// the 2026 thresholds are not all published.
import { omitsLowIncomeReduction, type Province } from './tax/engine';

/** True when a result should carry the note: a left-out province, a low net income, and provincial tax to cut. */
export function lowIncomeLeftOut(province: Province, netIncome: number, provincialTax: number): boolean {
  return provincialTax > 0 && omitsLowIncomeReduction(province, netIncome);
}
