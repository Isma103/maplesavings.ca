// The homepage plan builder: four beginner questions in, one plain recommendation out.
// Pure and framework-free so it is unit-tested (tests/plan.test.ts). All tax figures come from
// the shared engine; the account logic matches the long-standing quick estimate and account finder.
import { calculateTax, deductionSavings, marginalRate, statutoryRates, type Province } from './tax/engine';
import { CURRENT_YEAR, PARAMS } from './tax/params';
import { simulate } from './invest';

export type Goal = 'home' | 'retire' | 'flex';
/** fhsa: FHSA (topped up with an RRSP above $8,000). rrsp: RRSP. compare: TFSA first, RRSP worth comparing. tfsa: TFSA. */
export type PlanKind = 'fhsa' | 'rrsp' | 'compare' | 'tfsa';

export interface PlanInput {
  goal: Goal;
  /** Lived in a home owned by you or your spouse/common-law partner since Jan 1 four years ago (home goal only). */
  ownedRecently?: boolean;
  income: number;
  province: Province;
  /** What they could put in for the current tax year. */
  amount: number;
}

export interface Plan {
  kind: PlanKind;
  /** Why the FHSA was ruled out, when it was. */
  fhsaBlocked: boolean;
  noTax: boolean;
  taxBefore: number;
  taxAfter: number;
  fhsaAmt: number;
  rrspAmt: number;
  fhsaSave: number;
  rrspSave: number;
  /** Tax saved if the whole amount went into deductible accounts (FHSA first when eligible, else RRSP). */
  taxSaved: number;
  /** Marginal rate before the contribution (federal + provincial, incl. credits that phase with income). */
  rateBefore: number;
  /** Marginal rate after the contribution. */
  rateAfter: number;
  /** Statutory bracket rate at the current taxable income. */
  bracket: number;
  /** Illustration: the amount saved every year for 10 years at a hypothetical 5% return. */
  growth: { years: number; rate: number; deposits: number; value: number };
}

export const GROWTH_ILLUSTRATION = { years: 10, rate: 0.05 } as const;

export function buildPlan(input: PlanInput): Plan {
  const year = CURRENT_YEAR;
  const income = Math.max(0, Math.min(input.income, 5_000_000));
  const amount = Math.max(0, input.amount);
  const base = { year, province: input.province, employmentIncome: income };
  const before = calculateTax(base);
  const noTax = before.incomeTax < 1;
  const fhsaEligible = input.goal === 'home' && input.ownedRecently === false;
  const fhsaBlocked = input.goal === 'home' && input.ownedRecently === true;

  // Deductible split: FHSA first (up to the annual limit) for an eligible first-home saver, the rest in an RRSP.
  const fhsaAmt = fhsaEligible ? Math.min(amount, PARAMS[year].limits.fhsaAnnual) : 0;
  const rrspAmt = amount - fhsaAmt;
  const fhsaSave = Math.round(deductionSavings(base, fhsaAmt));
  const rrspSave = Math.round(deductionSavings({ ...base, deductions: fhsaAmt }, rrspAmt));
  const taxSaved = fhsaSave + rrspSave;
  const rateBefore = marginalRate(base);
  const rateAfter = marginalRate({ ...base, deductions: amount });
  const bracket = statutoryRates(year, input.province, before.taxableIncome).combined;

  let kind: PlanKind;
  if (noTax) kind = 'tfsa';
  else if (fhsaEligible) kind = 'fhsa';
  else if (input.goal === 'flex' || fhsaBlocked) kind = 'tfsa';
  else kind = rateAfter < 0.25 ? 'compare' : 'rrsp';

  const sim = simulate({
    startingAmount: 0, contributionAmount: amount, contributionFreq: 'annually', contributionTiming: 'beginning',
    annualRate: GROWTH_ILLUSTRATION.rate, compoundFreq: 'annually', years: GROWTH_ILLUSTRATION.years, targetAmount: 0,
    totalMonths: GROWTH_ILLUSTRATION.years * 12,
  });

  return {
    kind, fhsaBlocked, noTax,
    taxBefore: before.incomeTax,
    taxAfter: Math.max(0, before.incomeTax - taxSaved),
    fhsaAmt, rrspAmt, fhsaSave, rrspSave, taxSaved,
    rateBefore, rateAfter, bracket,
    growth: { years: GROWTH_ILLUSTRATION.years, rate: GROWTH_ILLUSTRATION.rate, deposits: sim.totalContributions, value: sim.endBalance },
  };
}
