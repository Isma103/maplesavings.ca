// The homepage plan: a few beginner facts in, one plain recommendation out.
// Pure and framework-free so it is unit-tested (tests/plan.test.ts). All tax figures come from
// the shared engine; the account logic matches the long-standing quick estimate and account finder.
import { calculateTax, deductionSavings, marginalRate, quebecWorkerDeduction, statutoryRates, type Province } from './tax/engine';
import { CURRENT_YEAR, PARAMS, RRSP_FIRST_RATE, rrspDollarLimit } from './tax/params';
import { simulate } from './invest';
import { tfsaRoom as tfsaRoomFor, TFSA_LIMITS } from './tfsa';

/** The combined (federal + provincial) bracket rate from which the plan puts an RRSP before a TFSA for a retirement
 *  saver; under it, a TFSA comes first. The home FAQ, the TFSA calculator and the limits guide quote it. Defined in
 *  src/lib/tax/params.ts, so the savings calculator reads the same figure without loading the plan. */
export { RRSP_FIRST_RATE };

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
  /** Year of birth, when the saver gives it. A TFSA plan then counts the room built up since 18,
   *  on the assumption that nothing has been put in so far. Unset means only this year's new room
   *  is counted, because room from earlier years cannot be seen. */
  birthYear?: number;
  /** Today, for the year whose TFSA and FHSA room is counted (see `roomYear`). Unset means the site's tax year. */
  now?: Date;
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
  /** TFSA room the plan counts for this year: the estimate from the birth year, or this year's new room. */
  tfsaRoom: number;
  /** The birth year was given, so room from earlier years is counted. */
  tfsaRoomKnown: boolean;
  /** First year with TFSA room (the year the saver turns 18, 2009 at the earliest), when the birth year is known. */
  tfsaSince: number | null;
  /** The calendar year whose TFSA and FHSA room the plan counts (see `roomYear`). */
  roomYear: number;
  /** New TFSA room for that year. */
  tfsaNew: number;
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
}

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

/** The last year with a published TFSA dollar limit. */
export const LAST_ROOM_YEAR = Math.max(...Object.keys(TFSA_LIMITS).map(Number));

/**
 * The year whose TFSA and FHSA room the plan counts. New room arrives on January 1, before the new
 * year's tax tables are in the engine, so from January 1 the visitor's clock decides, as it does on
 * the TFSA calculator and the FHSA room card: never before the site's tax year, never past the last
 * published TFSA limit. Tax figures stay on CURRENT_YEAR's rates. Without a date it is the tax year.
 */
export function roomYear(now?: Date): number {
  return now ? clamp(now.getFullYear(), CURRENT_YEAR, LAST_ROOM_YEAR) : CURRENT_YEAR;
}

export function buildPlan(input: PlanInput): Plan {
  const year = CURRENT_YEAR;
  const L = PARAMS[year].limits;
  const R = roomYear(input.now);
  const tfsaNew = TFSA_LIMITS[R];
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
  // A TFSA takes this year's new room for certain. Room from earlier years depends on the saver's
  // age and history, so it is only counted once the birth year is given.
  const tfsaEst = input.birthYear === undefined ? null : tfsaRoomFromBirthYear(input.birthYear, R);
  const tfsaRoomKnown = tfsaEst !== null;
  const tfsaRoom = tfsaEst ? tfsaEst.room : tfsaNew;

  // Deductible split: FHSA first (up to its room) for an eligible first-home saver, the rest in an RRSP.
  const fhsaAmt = fhsaEligible ? Math.min(amount, fhsaRoom) : 0;
  const rrspAmt = Math.min(amount - fhsaAmt, rrspRoom);
  const fhsaSave = Math.round(deductionSavings(base, fhsaAmt));
  const rrspSave = Math.round(deductionSavings({ ...base, deductions: fhsaAmt }, rrspAmt));
  const taxSaved = fhsaSave + rrspSave;
  const rateBefore = marginalRate(base);
  const rateAfter = marginalRate({ ...base, deductions: fhsaAmt + rrspAmt });
  // Quebec's thresholds apply to income after the deduction for workers (S2-T06). Every Quebec rate is at least
  // 25.69%, so this never changes the choice below; it keeps `bracket` true for a Quebec saver.
  const bracket = statutoryRates(year, input.province, before.taxableIncome, quebecWorkerDeduction(year, income)).combined;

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
  else kind = bracket < RRSP_FIRST_RATE ? 'compare' : 'rrsp';
  const taxAfter = Math.max(0, before.incomeTax - taxSaved);

  // What the plan leads with. Only this part is promised in the headline.
  const lead: Lead = kind === 'fhsa' ? 'fhsa' : kind === 'rrsp' ? 'rrsp' : 'tfsa';
  const leadAmt = lead === 'fhsa' ? fhsaAmt : lead === 'rrsp' ? rrspAmt : Math.min(amount, tfsaRoom);
  const leadSave = lead === 'fhsa' ? fhsaSave : lead === 'rrsp' ? rrspSave : 0;
  const afterLead = lead === 'tfsa' ? before : calculateTax({ ...base, deductions: leadAmt });
  const leadFedSave = Math.round(before.federal.net - afterLead.federal.net);

  return {
    kind, fhsaBlocked, fhsaFull, rrspFull, rrspRoomKnown, tfsaRoom, tfsaRoomKnown, tfsaSince: tfsaEst ? tfsaEst.since : null, roomYear: R, tfsaNew, noTax,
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
  };
}

/** TFSA room in `year` for someone who has lived in Canada since 18 and never contributed. Null when the birth year is not usable. */
export function tfsaRoomFromBirthYear(birthYear: number, year: number = CURRENT_YEAR): { room: number; since: number } | null {
  if (!Number.isFinite(birthYear) || birthYear < 1900 || birthYear > year) return null;
  const r = tfsaRoomFor({ year, birthYear, contributed: 0, withdrawnBefore: 0, withdrawnThisYear: 0 });
  return r.eligible ? { room: r.room, since: r.startYear } : { room: 0, since: r.startYear };
}

/**
 * What an account can take: now, and as the years go by. A picture of several years of saving may
 * only count deposits that fit these rules (owner's report, 2026-12-02: the FHSA picture showed
 * $80,000 going into an account that holds $40,000).
 */
export interface RoomRule {
  /** Room in the first year. Infinity when it is not known and the plan assumes there is enough (an RRSP without a limit). */
  first: number;
  /** New room that arrives in a later year; `i` is 1 for the second year of saving. */
  refill: (i: number) => number;
  /** The most unused room that carries into the next year. */
  carryMax: number;
  /** The most the account takes in a lifetime. */
  lifetime: number;
}

/**
 * The room rules of the account a plan leads with.
 * - FHSA: $8,000 of new room a year, at most $8,000 of unused room carried forward, $40,000 in a
 *   lifetime (CRA, "Contributing to your FHSA"). Deposits made before today are not known here.
 * - RRSP: new room is 18% of the previous year's earned income up to the yearly maximum (CRA,
 *   "How contributions affect your RRSP deduction limit"). Income is taken to stay the same, with no
 *   pension adjustment. Later years use the latest published maximum.
 * - TFSA: the yearly dollar limit (CRA, "The TFSA dollar limit"), from the year the saver turns 18
 *   when the birth year is known. Later years use the latest published limit.
 */
export function roomRule(input: PlanInput, plan: Plan): RoomRule {
  const L = PARAMS[CURRENT_YEAR].limits;
  if (plan.lead === 'fhsa') {
    const first = input.fhsaRoom === undefined ? L.fhsaAnnual : clamp(input.fhsaRoom, 0, L.fhsaAnnual + L.fhsaCarryForwardMax);
    return { first, refill: () => L.fhsaAnnual, carryMax: L.fhsaCarryForwardMax, lifetime: L.fhsaLifetime };
  }
  if (plan.lead === 'rrsp') {
    const fresh = rrspNewRoom(input.income);
    return { first: plan.rrspRoomKnown ? Math.max(0, input.rrspRoom as number) : Infinity, refill: () => fresh, carryMax: Infinity, lifetime: Infinity };
  }
  const since = plan.tfsaSince ?? 0;
  return {
    first: plan.tfsaRoom,
    refill: (i) => (plan.roomYear + i >= since ? TFSA_LIMITS[Math.min(plan.roomYear + i, LAST_ROOM_YEAR)] : 0),
    carryMax: Infinity,
    lifetime: Infinity,
  };
}

/** New RRSP room a year of this earned income creates for the year after: 18%, up to that year's published maximum
 *  (the plan's note names the same year and figure), in whole dollars. */
export function rrspNewRoom(income: number): number {
  return Math.floor(Math.min(0.18 * clamp(income, 0, 5_000_000), rrspDollarLimit(CURRENT_YEAR + 1)));
}

/** What goes into the account in each year when `perYear` is put aside and only what fits is counted. */
export function depositsByYear(perYear: number, years: number, rule: RoomRule): number[] {
  const out: number[] = [];
  let room = rule.first;
  let left = rule.lifetime;
  for (let i = 0; i < years; i++) {
    const d = Math.max(0, Math.min(perYear, room, left));
    out.push(d);
    left -= d;
    // Room that was only assumed is not assumed to be left over for the next year.
    const unused = Number.isFinite(room) ? Math.min(rule.carryMax, room - d) : 0;
    room = unused + rule.refill(i + 1);
  }
  return out;
}

/** Example yearly returns for growth pictures. Illustrations only: never a forecast. */
export const GROWTH_RATES = { low: 0.03, mid: 0.05, high: 0.07 } as const;

export interface ProjectionPoint { year: number; deposits: number; low: number; mid: number; high: number }
export interface Projection extends ProjectionPoint {
  points: ProjectionPoint[];
  /** What goes in during each year, once the account's room is applied. */
  byYear: number[];
  /** What was asked for: the yearly amount times the years. */
  asked: number;
  /** The account's room held some of it back. */
  capped: boolean;
}

/**
 * What regular savings could become: deposits at the end of each month (or year) for `years`,
 * at the three example rates, compounded yearly. Year 0 is the starting point (all zeros).
 * With a room rule, a year's deposits stop once that year's room is used; the balance keeps growing.
 */
export function projectSavings(perYear: number, cadence: Cadence, years: number, rule?: RoomRule): Projection {
  const n = clamp(Math.round(years), 1, 60);
  const byYear = rule ? depositsByYear(perYear, n, rule) : Array.from({ length: n }, () => perYear);
  const capped = byYear.some((d) => d < perYear - 1e-6);
  const run = (rate: number) => simulate({
    startingAmount: 0, contributionAmount: cadence === 'month' ? perYear / 12 : perYear,
    contributionFreq: cadence === 'month' ? 'monthly' : 'annually', contributionTiming: 'end',
    annualRate: rate, compoundFreq: 'annually', years: n, targetAmount: 0, totalMonths: n * 12,
    // Only passed when a limit bites, so an unlimited picture is the plain calculation the growth calculator also makes.
    yearlyCaps: capped ? byYear : undefined,
  }).yearly;
  const [lo, mid, hi] = [run(GROWTH_RATES.low), run(GROWTH_RATES.mid), run(GROWTH_RATES.high)];
  const points: ProjectionPoint[] = [{ year: 0, deposits: 0, low: 0, mid: 0, high: 0 }];
  let deposits = 0;
  for (let i = 0; i < n; i++) {
    deposits += mid[i].deposit;
    points.push({ year: i + 1, deposits, low: lo[i].balance, mid: mid[i].balance, high: hi[i].balance });
  }
  return { ...points[points.length - 1], points, byYear, asked: perYear * n, capped };
}
