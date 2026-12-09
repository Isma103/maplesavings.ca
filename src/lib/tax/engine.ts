import { BRACKETS, type Bracket } from './brackets';
import { PARAMS, ONTARIO_LIFT, QUEBEC_WORKER_RATE, type Year } from './params';

export const PROVINCES = ['AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'NT', 'NU', 'ON', 'PE', 'QC', 'SK', 'YT'] as const;
export type Province = (typeof PROVINCES)[number];

export const PROVINCE_NAMES: Record<Province, string> = {
  AB: 'Alberta', BC: 'British Columbia', MB: 'Manitoba', NB: 'New Brunswick', NL: 'Newfoundland and Labrador',
  NS: 'Nova Scotia', NT: 'Northwest Territories', NU: 'Nunavut', ON: 'Ontario', PE: 'Prince Edward Island',
  QC: 'Quebec', SK: 'Saskatchewan', YT: 'Yukon',
};

export interface TaxInput {
  year: Year;
  province: Province;
  /** T4 employment income. Drives CPP/QPP, EI, QPIP and the Canada employment amount. */
  employmentIncome: number;
  /** Other fully taxable income with no payroll contributions: interest, rental, pension, etc. */
  otherIncome?: number;
  /** Taxable capital gains are 50% of the gain; pass the full gain here. */
  capitalGains?: number;
  /** Deductions from total income (RRSP, FHSA, union dues, child care, moving...). */
  deductions?: number;
  /** Extra non-refundable credit amounts (not tax), applied at each level's lowest rate. */
  extraFederalCreditAmounts?: number;
  extraProvincialCreditAmounts?: number;
  /** Non-refundable credits already expressed as tax (donations, Quebec tuition at 8%), applied with the other credits. */
  federalCreditTax?: number;
  provincialCreditTax?: number;
  /** Dividend tax credits: applied after credits and the Ontario surtax, before reductions and the Ontario health premium. */
  federalDividendCredit?: number;
  provincialDividendCredit?: number;
  /** 65 or older at year end (PEI low-income reduction add-on) */
  age65?: boolean;
  /** Quebec only: eligible work income for the deduction for workers (employment income plus net income from a
   *  business you actively carry on). Unset means employment income alone, which is right for an employee. */
  quebecWorkIncome?: number;
}

export interface Payroll {
  cppBase: number; // credit-eligible part of the first CPP/QPP contribution
  cppEnhanced: number; // deductible enhanced part (first additional)
  cpp2: number; // second additional, deductible
  ei: number;
  qpip: number;
  total: number;
}

export interface TaxResult {
  totalIncome: number;
  netIncome: number;
  taxableIncome: number;
  federal: { basic: number; credits: number; dividendCredit: number; abatement: number; net: number };
  provincial: { basic: number; credits: number; surtax: number; dividendCredit: number; healthPremium: number; reduction: number; net: number };
  payroll: Payroll;
  incomeTax: number;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Tax on income from a bracket schedule, before credits. */
export function bracketTax(income: number, brackets: readonly Bracket[]): number {
  let tax = 0;
  for (let i = 0; i < brackets.length; i++) {
    const [lower, rate] = brackets[i];
    const upper = i + 1 < brackets.length ? brackets[i + 1][0] : Infinity;
    if (income <= lower) break;
    tax += (Math.min(income, upper) - lower) * rate;
  }
  return tax;
}

/** Marginal statutory rate at a given income in a schedule. */
export function statutoryRate(income: number, brackets: readonly Bracket[]): number {
  let rate = brackets[0][1];
  for (const [lower, r] of brackets) if (income > lower) rate = r;
  return rate;
}

export function payroll(year: Year, province: Province, employmentIncome: number): Payroll {
  const p = PARAMS[year];
  const e = Math.max(0, employmentIncome);
  const qc = province === 'QC';
  const pensionable = Math.max(0, Math.min(e, p.cpp.ympe) - p.cpp.exemption);
  const rate = qc ? p.qpp.rate : p.cpp.rate;
  const enhancedRate = qc ? p.qpp.enhancedRate : p.cpp.enhancedRate;
  const cppBase = pensionable * (rate - enhancedRate);
  const cppEnhanced = pensionable * enhancedRate;
  const cpp2 = Math.max(0, Math.min(e, p.cpp.yampe) - p.cpp.ympe) * p.cpp.cpp2Rate;
  const ei = Math.min(e, p.ei.maxInsurable) * (qc ? p.ei.quebecRate : p.ei.rate);
  const qpip = qc ? Math.min(e, p.qpip.maxInsurable) * p.qpip.rate : 0;
  return { cppBase, cppEnhanced, cpp2, ei, qpip, total: cppBase + cppEnhanced + cpp2 + ei + qpip };
}

function federalBpa(year: Year, netIncome: number): number {
  const { bpaMax, bpaMin, bpaPhaseOut: [from, to] } = PARAMS[year].federal;
  if (netIncome <= from) return bpaMax;
  if (netIncome >= to) return bpaMin;
  return bpaMax - ((bpaMax - bpaMin) * (netIncome - from)) / (to - from);
}

/** Provincial BPA, with the Yukon (mirrors federal), Manitoba (2025+, $200k-$400k) and Nova Scotia (2024) phase-outs */
function provincialBpa(year: Year, province: Province, bpa: number, netIncome: number): number {
  if (province === 'YT') return federalBpa(year, netIncome);
  const ns = PARAMS[year].nsBpa;
  if (province === 'NS' && ns) {
    // TD1NS-WS 2024 line 1: 8,481 + (75,000 - taxable income) x 6%, the supplement at most 3,000 and never below 0.
    // Taxable income equals net income in this engine.
    return ns.base + Math.min(ns.supplement, Math.max(0, ns.rate * (ns.threshold - netIncome)));
  }
  if (province === 'MB' && year >= 2025 && netIncome > 200000) {
    return Math.max(0, bpa - (Math.min(netIncome, 400000) - 200000) * (bpa / 200000));
  }
  return bpa;
}

function ontarioHealthPremium(taxable: number): number {
  if (taxable <= 20000) return 0;
  if (taxable <= 36000) return Math.min(300, 0.06 * (taxable - 20000));
  if (taxable <= 48000) return Math.min(450, 300 + 0.06 * (taxable - 36000));
  if (taxable <= 72000) return Math.min(600, 450 + 0.25 * (taxable - 48000));
  if (taxable <= 200000) return Math.min(750, 600 + 0.25 * (taxable - 72000));
  return Math.min(900, 750 + 0.25 * (taxable - 200000));
}

/** Quebec's deduction for workers for a given eligible work income (QUEBEC_WORKER_RATE of it, capped). */
export function quebecWorkerDeduction(year: Year, workIncome: number): number {
  return Math.min(Math.max(0, workIncome) * QUEBEC_WORKER_RATE, PARAMS[year].quebecWorkerDeductionMax);
}

/** Full income tax calculation for one person. */
export function calculateTax(input: TaxInput): TaxResult {
  return compute(input).result;
}

/** calculateTax, plus total income tax before rounding to the cent (for marginal rates: see marginalRate). */
function compute(input: TaxInput): { result: TaxResult; raw: number } {
  const { year, province } = input;
  const p = PARAMS[year];
  const fedSchedule = BRACKETS[year].federal;
  const provSchedule = BRACKETS[year][province];

  const employment = Math.max(0, input.employmentIncome);
  const taxableGains = Math.max(0, input.capitalGains ?? 0) * 0.5;
  const totalIncome = employment + Math.max(0, input.otherIncome ?? 0) + taxableGains;
  const pay = payroll(year, province, employment);
  const netIncome = Math.max(0, totalIncome - (input.deductions ?? 0) - pay.cppEnhanced - pay.cpp2);
  const taxableIncome = netIncome;

  // Federal
  const fedLow = fedSchedule.brackets[0][1];
  const fedCreditBase =
    federalBpa(year, netIncome) +
    Math.min(employment, p.federal.canadaEmploymentAmount) +
    pay.cppBase + pay.ei + pay.qpip +
    (input.extraFederalCreditAmounts ?? 0);
  const fedBasic = bracketTax(taxableIncome, fedSchedule.brackets);
  const fedCredits = Math.min(fedBasic, fedCreditBase * fedLow + Math.max(0, input.federalCreditTax ?? 0));
  let fedNet = fedBasic - fedCredits;
  const fedDtc = Math.min(fedNet, Math.max(0, input.federalDividendCredit ?? 0));
  fedNet -= fedDtc;
  const abatement = province === 'QC' ? fedNet * p.federal.quebecAbatement : 0;
  fedNet -= abatement;

  // Provincial / territorial
  const provLow = provSchedule.brackets[0][1];
  // Quebec taxes a smaller base: the deduction for workers (6% of eligible work income, capped), which counts
  // net self-employment income as well as employment income (Revenu Québec line 201; audit 2026-12-08, S2-T01)
  const provTaxable = province === 'QC'
    ? Math.max(0, taxableIncome - quebecWorkerDeduction(year, input.quebecWorkIncome ?? employment))
    : taxableIncome;
  const provBpa = provincialBpa(year, province, provSchedule.bpa, netIncome);
  const provCreditBase =
    provBpa +
    (province === 'QC' ? 0 : pay.cppBase + pay.ei) +
    (province === 'YT' ? Math.min(employment, p.federal.canadaEmploymentAmount) : 0) +
    (input.extraProvincialCreditAmounts ?? 0);
  const provBasic = bracketTax(provTaxable, provSchedule.brackets);
  const provCredits = Math.min(provBasic, provCreditBase * provLow + Math.max(0, input.provincialCreditTax ?? 0));
  const provAfterCredits = provBasic - provCredits;

  // Order follows the provincial 428 forms: credits -> Ontario surtax -> dividend tax credit
  // -> low-income reductions -> Ontario health premium (which no credit can reduce).
  let surtax = 0, healthPremium = 0, reduction = 0;
  if (province === 'ON') {
    const [t1, t2] = p.ontario.surtax;
    surtax = 0.2 * Math.max(0, provAfterCredits - t1) + 0.36 * Math.max(0, provAfterCredits - t2);
  }
  const withSurtax = provAfterCredits + surtax;
  const provDtc = Math.min(withSurtax, Math.max(0, input.provincialDividendCredit ?? 0));
  const beforeReduction = withSurtax - provDtc;
  if (province === 'ON') {
    reduction = Math.min(beforeReduction, Math.max(0, 2 * p.ontario.reductionPersonal - beforeReduction));
    // LIFT credit (single filer): 5.05% of employment income up to $875, less 5% of net income over $32,500
    const lift = Math.max(0, Math.min(ONTARIO_LIFT.max, employment * ONTARIO_LIFT.rate) - ONTARIO_LIFT.reduction * Math.max(0, netIncome - ONTARIO_LIFT.threshold));
    reduction += Math.min(beforeReduction - reduction, lift);
    healthPremium = ontarioHealthPremium(taxableIncome);
  }
  if (province === 'BC') {
    const { max, threshold, rate } = p.bcReduction;
    reduction = Math.min(beforeReduction, Math.max(0, max - rate * Math.max(0, netIncome - threshold)));
  }
  if (province === 'PE' && p.peiLowIncome) {
    // PEI low-income tax reduction (single filer, no dependants)
    const { base, threshold, rate } = p.peiLowIncome;
    reduction = Math.min(beforeReduction, Math.max(0, base + (input.age65 ? 250 : 0) - rate * Math.max(0, netIncome - threshold)));
  }
  const provNet = beforeReduction - reduction + healthPremium;

  const result: TaxResult = {
    totalIncome: round2(totalIncome),
    netIncome: round2(netIncome),
    taxableIncome: round2(taxableIncome),
    federal: { basic: round2(fedBasic), credits: round2(fedCredits), dividendCredit: round2(fedDtc), abatement: round2(abatement), net: round2(fedNet) },
    provincial: {
      basic: round2(provBasic), credits: round2(provCredits), surtax: round2(surtax), dividendCredit: round2(provDtc),
      healthPremium: round2(healthPremium), reduction: round2(reduction), net: round2(provNet),
    },
    payroll: pay,
    incomeTax: round2(fedNet + provNet),
  };
  return { result, raw: fedNet + provNet };
}

/**
 * Combined marginal rate on the next dollar of ordinary income,
 * measured on a $100 step so surtaxes, BPA phase-out and premiums are included.
 * The step is measured on tax before rounding to the cent: a cent of rounding on a $100 step moves the
 * rate by 0.01 point, which showed Quebec's 36.1175% as 36.11% on some pages and 36.12% on others (G6).
 */
export function marginalRate(input: TaxInput, step = 100): number {
  const base = compute(input).raw;
  const more = compute({ ...input, otherIncome: (input.otherIncome ?? 0) + step }).raw;
  return (more - base) / step;
}

/** Tax saved by a deduction (RRSP, FHSA...) of `amount`, bracket-crossing aware. */
export function deductionSavings(input: TaxInput, amount: number): number {
  const before = calculateTax(input).incomeTax;
  const after = calculateTax({ ...input, deductions: (input.deductions ?? 0) + amount }).incomeTax;
  return round2(before - after);
}

/**
 * Statutory federal + provincial bracket rates at a taxable income (for bracket charts).
 * @param quebecDeduction Quebec only: the person's deduction for workers (quebecWorkerDeduction()). Quebec taxes
 *   taxable income less that deduction, so each Quebec threshold is reached that much later. Leave it at 0 for the
 *   published (statutory) thresholds, as a guide table should show.
 */
export function statutoryRates(year: Year, province: Province, taxable: number, quebecDeduction = 0) {
  const qc = province === 'QC';
  const fed = statutoryRate(taxable, BRACKETS[year].federal.brackets) * (qc ? 1 - PARAMS[year].federal.quebecAbatement : 1);
  const prov = statutoryRate(qc ? taxable - Math.max(0, quebecDeduction) : taxable, BRACKETS[year][province].brackets);
  return { federal: fed, provincial: prov, combined: fed + prov };
}

/**
 * The combined (federal + provincial) bracket schedule, merged on every threshold, in taxable income.
 * @param quebecDeduction Quebec only, as in statutoryRates: moves each Quebec threshold up by the person's
 *   deduction for workers, so the schedule shows where their own rate changes (audit 2026-12-08, S2-T06).
 */
export function combinedBrackets(year: Year, province: Province, quebecDeduction = 0) {
  const fed = BRACKETS[year].federal.brackets;
  const shift = province === 'QC' ? Math.max(0, quebecDeduction) : 0;
  const prov = BRACKETS[year][province].brackets.map(([lower]) => (lower > 0 ? lower + shift : 0));
  const cuts = [...new Set([...fed.map((b) => b[0]), ...prov])].sort((a, b) => a - b);
  return cuts.map((lower, i) => ({
    lower,
    upper: i + 1 < cuts.length ? cuts[i + 1] : Infinity,
    ...statutoryRates(year, province, lower + 0.01, shift),
  }));
}

/**
 * A deduction's saving taken apart for a worked example: the slices of taxable income it removes, each at its
 * combined bracket rate (the same bands as combinedBrackets, Quebec's moved by the person's deduction for workers
 * on their employment income, as the calculators' chart does), and what the brackets alone don't explain (credits
 * and premiums that change with income, such as Ontario's health premium). `total` is deductionSavings().
 */
export function savingsBreakdown(input: TaxInput, amount: number) {
  const { year, province } = input;
  const top = calculateTax(input).taxableIncome;
  const bottom = Math.max(0, top - amount);
  const qcDed = province === 'QC' ? quebecWorkerDeduction(year, input.employmentIncome ?? 0) : 0;
  const slices = combinedBrackets(year, province, qcDed)
    .filter((b) => b.upper > bottom && b.lower < top)
    .map((b) => {
      const lower = Math.max(b.lower, bottom), upper = Math.min(b.upper, top);
      return { lower, upper, amount: upper - lower, federal: b.federal, provincial: b.provincial, combined: b.combined, saved: (upper - lower) * b.combined };
    })
    .reverse(); // from the top of taxable income down, the order a deduction removes it
  const total = deductionSavings(input, amount);
  const brackets = slices.reduce((s, x) => s + x.saved, 0);
  return { taxable: top, after: bottom, slices, brackets, other: total - brackets, total };
}

/**
 * The low-income tax reductions the engine leaves out (Ontario, BC and PEI are modelled; /methodology/), with the
 * net income below which each can still apply to a single person. From the CRA's 2025 provincial forms (read
 * 2026-12-08): reduction less a share of net income over a base amount.
 *   NL428 (5001-C 2025): $997 less 16% over $23,928 -> ends at $30,159.
 *   NS428 (5003-C 2025): $300 less 5% over $15,000 -> ends at $21,000.
 *   NB428 (5004-C 2025): $802 less 3% over $21,920 -> ends at $48,653 (the form's own "less than $48,653").
 * Each is rounded up to the next $1,000 and then some, because the 2026 base amounts are indexed and not all
 * published; the note that uses this names no figure. A spouse or dependant raises every range (NB: $75,387 of
 * family income), which a one-person estimate can't see.
 */
export const LOW_INCOME_REDUCTION_LEFT_OUT: Readonly<Partial<Record<Province, number>>> = { NL: 32000, NS: 22000, NB: 50000 };

/**
 * True when a result should say that the province's low-income tax reduction, which can cut provincial tax
 * further (sometimes to zero), is left out of the estimate (audit 2026-12-08, S2-T08). Pass net income.
 */
export function omitsLowIncomeReduction(province: Province, netIncome: number): boolean {
  const below = LOW_INCOME_REDUCTION_LEFT_OUT[province];
  return below !== undefined && netIncome < below;
}
