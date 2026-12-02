// The homepage plan: a few beginner facts in, one plain recommendation out.
// Pure and framework-free so it is unit-tested (tests/plan.test.ts). All tax figures come from
// the shared engine; the account logic matches the long-standing quick estimate and account finder.
import { calculateTax, deductionSavings, marginalRate, statutoryRates, type Province } from './tax/engine';
import { CURRENT_YEAR, PARAMS } from './tax/params';
import { simulate } from './invest';

export type Goal = 'home' | 'retire' | 'flex';
export type Cadence = 'month' | 'year';
/** fhsa: FHSA (topped up with an RRSP above its room). rrsp: RRSP. compare: TFSA first, RRSP worth comparing. tfsa: TFSA. */
export type PlanKind = 'fhsa' | 'rrsp' | 'compare' | 'tfsa';
/** The account the money goes into first. */
export type Lead = 'fhsa' | 'rrsp' | 'tfsa';

export interface PlanInput {
  goal: Goal;
  /** Lived in a home owned by you or your spouse/common-law partner since Jan 1 four years ago (home goal only). */
  ownedRecently?: boolean;
  income: number;
  province: Province;
  /** What they could put in over a year. */
  amount: number;
  /** FHSA participation room for the year, when the saver already has an FHSA and knows the figure.
   *  Unset means a new account, which has the annual limit. */
  fhsaRoom?: number;
  /** RRSP deduction limit, when known (it is on the Notice of Assessment). Unset means unknown,
   *  so every RRSP figure must be presented as conditional on having the room. */
  rrspRoom?: number;
}

export interface Plan {
  kind: PlanKind;
  /** Why the FHSA was ruled out, when it was. */
  fhsaBlocked: boolean;
  /** Eligible for an FHSA but it has no room left this year. */
  fhsaFull: boolean;
  /** Saving for retirement, RRSP limit known and nil. */
  rrspFull: boolean;
  rrspRoomKnown: boolean;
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
  /** Average tax saved per dollar contributed (taxSaved / amount): what the copy quotes. */
  perDollar: number;
  /** Part of the deductible amount saved nothing this year (tax already at zero): it can be deducted later. */
  unusedDeduction: boolean;

  /** The account the plan leads with, the part of the amount it takes this year, and what that part
   *  alone takes off income tax (0 for a TFSA). This is what the headline quotes: it never counts
   *  an RRSP top-up whose room the saver has not confirmed. */
  lead: Lead;
  leadAmt: number;
  leadSave: number;
  leadPerDollar: number;
  /** Income tax after the lead account's deduction only. */
  taxAfterLead: number;
  /** Federal part of leadSave; the provincial part is leadSave - leadFedSave. */
  leadFedSave: number;
  /** What is left of the amount once the lead account's room is used. */
  restAmt: number;
  /** The lead account's deduction alone brings income tax to zero (or there was none to begin with), so part of it waits for a later year. */
  leadUnused: boolean;
  /** An RRSP top-up after the FHSA would bring income tax to zero with deduction left over. */
  restUnused: boolean;

  /** Illustration: the amount saved at each year end for 10 years at a hypothetical 5% return. */
  growth: { years: number; rate: number; deposits: number; value: number };
}

export const GROWTH_ILLUSTRATION = { years: 10, rate: 0.05 } as const;

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

export function buildPlan(input: PlanInput): Plan {
  const year = CURRENT_YEAR;
  const L = PARAMS[year].limits;
  const income = clamp(input.income, 0, 5_000_000);
  const amount = Math.max(0, input.amount);
  const base = { year, province: input.province, employmentIncome: income };
  const before = calculateTax(base);
  const noTax = before.incomeTax < 1;
  const fhsaEligible = input.goal === 'home' && input.ownedRecently === false;
  const fhsaBlocked = input.goal === 'home' && input.ownedRecently === true;

  // Room. A new FHSA has the annual limit; an existing one has what CRA shows, at most the annual
  // limit plus the carry-forward. An unknown RRSP limit is treated as enough, and labelled as such.
  const fhsaRoom = input.fhsaRoom === undefined ? L.fhsaAnnual : clamp(input.fhsaRoom, 0, L.fhsaAnnual + L.fhsaCarryForwardMax);
  const rrspRoomKnown = input.rrspRoom !== undefined;
  const rrspRoom = rrspRoomKnown ? Math.max(0, input.rrspRoom as number) : Infinity;
  const fhsaFull = fhsaEligible && fhsaRoom <= 0;

  // Deductible split: FHSA first (up to its room) for an eligible first-home saver, the rest in an RRSP.
  const fhsaAmt = fhsaEligible ? Math.min(amount, fhsaRoom) : 0;
  const rrspAmt = Math.min(amount - fhsaAmt, rrspRoom);
  const fhsaSave = Math.round(deductionSavings(base, fhsaAmt));
  const rrspSave = Math.round(deductionSavings({ ...base, deductions: fhsaAmt }, rrspAmt));
  const taxSaved = fhsaSave + rrspSave;
  const rateBefore = marginalRate(base);
  const rateAfter = marginalRate({ ...base, deductions: fhsaAmt + rrspAmt });
  const bracket = statutoryRates(year, input.province, before.taxableIncome).combined;

  // RRSP-or-TFSA-first is decided on the combined federal + provincial bracket rate, which only
  // changes at published bracket thresholds. Point marginal rates and even average savings jump
  // back and forth inside bands such as the Ontario health premium's $600 steps (tax review
  // 2026-12-01, finding 19), which would flip the advice between neighbouring incomes.
  const perDollar = amount > 0 ? taxSaved / amount : 0;
  const rrspFull = input.goal === 'retire' && rrspRoomKnown && rrspRoom <= 0;
  let kind: PlanKind;
  // An eligible first-home saver starts with the FHSA even with no tax to lower this year: its room
  // only starts once the account is open, and the deduction can be claimed in a later year (tax
  // review 2026-12-01; CRA, "Tax deductions for FHSA contributions").
  if (fhsaEligible && !fhsaFull) kind = 'fhsa';
  else if (noTax) kind = 'tfsa';
  else if (input.goal === 'flex' || fhsaBlocked || fhsaFull || rrspFull) kind = 'tfsa';
  else kind = bracket < 0.25 ? 'compare' : 'rrsp';
  const taxAfter = Math.max(0, before.incomeTax - taxSaved);

  // What the plan leads with. Only this part is promised in the headline.
  const lead: Lead = kind === 'fhsa' ? 'fhsa' : kind === 'rrsp' ? 'rrsp' : 'tfsa';
  const leadAmt = lead === 'fhsa' ? fhsaAmt : lead === 'rrsp' ? rrspAmt : amount;
  const leadSave = lead === 'fhsa' ? fhsaSave : lead === 'rrsp' ? rrspSave : 0;
  const afterLead = lead === 'tfsa' ? before : calculateTax({ ...base, deductions: leadAmt });
  const leadFedSave = Math.round(before.federal.net - afterLead.federal.net);

  const sim = simulate({
    startingAmount: 0, contributionAmount: amount, contributionFreq: 'annually', contributionTiming: 'end',
    annualRate: GROWTH_ILLUSTRATION.rate, compoundFreq: 'annually', years: GROWTH_ILLUSTRATION.years, targetAmount: 0,
    totalMonths: GROWTH_ILLUSTRATION.years * 12,
  });

  return {
    kind, fhsaBlocked, fhsaFull, rrspFull, rrspRoomKnown, noTax,
    taxBefore: before.incomeTax,
    taxAfter,
    fhsaAmt, rrspAmt, fhsaSave, rrspSave, taxSaved,
    rateBefore, rateAfter, bracket, perDollar,
    unusedDeduction: !noTax && taxAfter < 1 && amount > 0 && rateAfter < 0.005,
    lead, leadAmt, leadSave,
    leadPerDollar: leadAmt > 0 ? leadSave / leadAmt : 0,
    taxAfterLead: Math.max(0, before.incomeTax - leadSave),
    leadFedSave,
    restAmt: amount - leadAmt,
    leadUnused: lead !== 'tfsa' && leadAmt > 0 && before.incomeTax - leadSave < 1,
    restUnused: lead === 'fhsa' && rrspAmt > 0 && taxAfter < 1,
    growth: { years: GROWTH_ILLUSTRATION.years, rate: GROWTH_ILLUSTRATION.rate, deposits: sim.totalContributions, value: sim.endBalance },
  };
}

/** Example yearly returns for growth pictures. Illustrations only: never a forecast. */
export const GROWTH_RATES = { low: 0.03, mid: 0.05, high: 0.07 } as const;

export interface ProjectionPoint { year: number; deposits: number; low: number; mid: number; high: number }
export interface Projection extends ProjectionPoint { points: ProjectionPoint[] }

/**
 * What regular savings could become: deposits at the end of each month (or year) for `years`,
 * at the three example rates, compounded yearly. Year 0 is the starting point (all zeros).
 */
export function projectSavings(perYear: number, cadence: Cadence, years: number): Projection {
  const n = clamp(Math.round(years), 1, 60);
  const run = (rate: number) => simulate({
    startingAmount: 0, contributionAmount: cadence === 'month' ? perYear / 12 : perYear,
    contributionFreq: cadence === 'month' ? 'monthly' : 'annually', contributionTiming: 'end',
    annualRate: rate, compoundFreq: 'annually', years: n, targetAmount: 0, totalMonths: n * 12,
  }).yearly;
  const [lo, mid, hi] = [run(GROWTH_RATES.low), run(GROWTH_RATES.mid), run(GROWTH_RATES.high)];
  const points: ProjectionPoint[] = [{ year: 0, deposits: 0, low: 0, mid: 0, high: 0 }];
  let deposits = 0;
  for (let i = 0; i < n; i++) {
    deposits += mid[i].deposit;
    points.push({ year: i + 1, deposits, low: lo[i].balance, mid: mid[i].balance, high: hi[i].balance });
  }
  return { ...points[points.length - 1], points };
}
