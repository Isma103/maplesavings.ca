// The tax refund estimator's answer (src/pages/tax-refund.astro, and /fr/remboursement-impot/), worked out by one
// function: at build time for the example the page's HTML shows, and in the browser on every change. The two can't
// differ, so the figures a crawler reads are the ones a visitor sees before typing (TS-01, 2026-12-09).
import { estimateRefund, type RefundInput, type RefundResult } from './tax/refund';
import { marginalRate, type Province } from './tax/engine';
import { lowIncomeLeftOut } from './low-income-note';
import type { Year } from './tax/params';

export interface RefundView {
  r: RefundResult;
  /** Each line rounded once; `owed` is the sum of the rounded lines. */
  fed: number;
  prov: number;
  se: number;
  owed: number;
  withheld: number;
  /** What the headline answers: the year's tax (nothing withheld typed), a balance owing, or a refund. */
  kind: 'tax' | 'owing' | 'refund';
  /** The headline's figure: the refund or balance, or the year's tax. */
  amount: number;
  avg: number;
  marg: number;
  /** The province's low-income reduction, left out of the estimate, can matter here (src/lib/low-income-note.ts). */
  lowIncome: boolean;
}

export function refundView(input: RefundInput): RefundView {
  const r = estimateRefund(input);
  const fed = Math.round(r.federalTax), prov = Math.round(r.provincialTax), se = Math.round(r.selfEmployedCpp);
  const owed = fed + prov + se;
  const withheld = Math.round(input.withheld);
  const diff = withheld - owed;
  const kind = withheld <= 0 ? 'tax' : diff < 0 ? 'owing' : 'refund';
  // calculateTax takes the enhanced CPP/QPP and CPP2 deductions off employment income itself: don't pass them twice
  const payDeductions = r.tax.payroll.cppEnhanced + r.tax.payroll.cpp2;
  const marg = marginalRate({ year: input.year, province: input.province, employmentIncome: input.employment, otherIncome: r.tax.totalIncome - input.employment, deductions: r.tax.totalIncome - r.tax.netIncome - payDeductions });
  return {
    r, fed, prov, se, owed, withheld, kind,
    amount: kind === 'tax' ? owed : Math.abs(diff),
    avg: r.incomeTax / (r.tax.totalIncome || 1),
    marg,
    lowIncome: lowIncomeLeftOut(input.province, r.tax.netIncome, prov),
  };
}

/** The estimator's example: a salary and the tax taken off it, nothing else filled in. */
export function exampleInput(year: Year, province: Province, employment: number, withheld: number): RefundInput {
  return {
    year, province, employment, withheld,
    selfEmployment: 0, pension: 0, governmentBenefits: 0, rrspWithdrawals: 0, interestOther: 0, rental: 0, eligibleDividends: 0,
    capitalGains: 0, rrsp: 0, fhsa: 0, otherDeductions: 0, age65: false, disability: false, tuition: 0, medical: 0, donations: 0,
  };
}

/** The examples each language opens on (TS-01): Ontario in English, Quebec in French, the province each page opens
 *  on in Eastern time. Quebec's tax taken off is the T4's box 22 and the RL-1's box E together, so it is higher. */
export const REFUND_EXAMPLES = {
  en: { province: 'ON', pay: 75000, withheld: 14000 },
  fr: { province: 'QC', pay: 75000, withheld: 16500 },
} as const satisfies Record<string, { province: Province; pay: number; withheld: number }>;
