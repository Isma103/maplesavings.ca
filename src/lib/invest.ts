// Compound growth engine, ported from MapleSavings v1 (month-by-month simulation with an
// effective monthly rate, so any compounding frequency works with monthly contributions).
import { en as durationEn, type Copy as DurationWords } from '../copy/invest-duration.en';

export type Compound = 'annually' | 'semiannually' | 'quarterly' | 'monthly' | 'daily' | 'continuously';
export type Mode = 'endamount' | 'contributeamount' | 'returnrate' | 'startingamount' | 'investlength';

/**
 * How the yearly return is compounded when nothing else is chosen: once a year. The return a visitor types is a
 * yearly rate, the way the FP Canada / IQPF projection guidelines quote theirs (6.3% for Canadian shares in 2026), so
 * a 6% return grows $10,000 to $17,908 in 10 years. Compounding 6% monthly (0.5% a month) would quietly turn it into
 * 6.17% a year (audit 2026-12-08, S2-T04). The plan's growth picture uses the same convention.
 */
export const DEFAULT_COMPOUND: Compound = 'annually';

export interface InvestParams {
  startingAmount: number;
  contributionAmount: number;
  contributionFreq: 'monthly' | 'annually';
  contributionTiming: 'beginning' | 'end';
  annualRate: number;
  /** Unset: DEFAULT_COMPOUND. */
  compoundFreq?: Compound;
  years: number;
  targetAmount: number;
}

export interface Row { year: number; deposit: number; interest: number; balance: number }
export interface SimResult { endBalance: number; startingAmount: number; totalContributions: number; totalInterest: number; yearly: Row[] }
export type Solved = (SimResult & { totalMonths: number; solvedValue: number; achievable: true; alreadyMet?: boolean }) | { achievable: false };

const COMPOUND_N: Record<string, number> = { annually: 1, semiannually: 2, quarterly: 4, monthly: 12, daily: 365 };

export function effectiveMonthlyRate(annualRate: number, compound: Compound = DEFAULT_COMPOUND) {
  if (compound === 'continuously') return Math.exp(annualRate / 12) - 1;
  const n = COMPOUND_N[compound] ?? 12;
  return Math.pow(1 + annualRate / n, n / 12) - 1;
}

/** What `start` grows to in `years` at `annualRate`, with no deposits: the same arithmetic as the calculator. */
export function growth(start: number, annualRate: number, years: number, compound: Compound = DEFAULT_COMPOUND): number {
  return start * Math.pow(1 + effectiveMonthlyRate(annualRate, compound), Math.max(0, Math.round(years * 12)));
}

/**
 * @param p.yearlyCaps the most that can be deposited in each year (index 0 is the first year), for an
 *   account with contribution room. Deposits in a year stop once its cap is reached; the balance
 *   keeps earning. Years past the end of the list take nothing. Omit for no limit.
 */
export function simulate(p: InvestParams & { totalMonths: number; yearlyCaps?: readonly number[] }): SimResult {
  const r = effectiveMonthlyRate(p.annualRate, p.compoundFreq);
  let balance = p.startingAmount, totalContributions = 0, totalInterest = 0;
  const yearly: Row[] = [];
  const months = Math.max(0, Math.round(p.totalMonths));
  for (let m = 1; m <= months; m++) {
    const y = Math.ceil(m / 12);
    const row = yearly[y - 1] ?? (yearly[y - 1] = { year: y, deposit: 0, interest: 0, balance: 0 });
    // A yearly deposit goes in on the first month of each year when made at the start of the period (so it earns
    // the whole year), and on the last month when made at the end (audit 2026-12-08, S2-T03).
    const contribMonth = p.contributionFreq === 'annually'
      ? (p.contributionTiming === 'beginning' ? m % 12 === 1 : m % 12 === 0)
      : true;
    let deposit = contribMonth && p.contributionAmount > 0 ? p.contributionAmount : 0;
    if (p.yearlyCaps && deposit) deposit = Math.min(deposit, Math.max(0, (p.yearlyCaps[y - 1] ?? 0) - row.deposit));
    if (p.contributionTiming === 'beginning' && deposit) { balance += deposit; totalContributions += deposit; }
    const interest = balance * r;
    balance += interest; totalInterest += interest;
    if (p.contributionTiming === 'end' && deposit) { balance += deposit; totalContributions += deposit; }
    row.deposit += deposit; row.interest += interest; row.balance = balance;
  }
  return { endBalance: balance, startingAmount: p.startingAmount, totalContributions, totalInterest, yearly };
}

function bisect(fn: (x: number) => number, lo: number, hi: number, target: number, tol: number, maxIter: number, maxHi?: number): number | null {
  if (fn(lo) >= target) return lo;
  let vHi = fn(hi), guard = 0;
  while (vHi < target && guard < 60) {
    if (maxHi !== undefined && hi >= maxHi) return null;
    hi = maxHi !== undefined ? Math.min(hi * 2 + 1, maxHi) : hi * 2 + 1;
    vHi = fn(hi); guard++;
  }
  if (vHi < target) return null;
  for (let i = 0; i < maxIter; i++) {
    const mid = (lo + hi) / 2, v = fn(mid);
    if (Math.abs(v - target) < tol) return mid;
    if (v < target) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

export function solve(mode: Mode, p: InvestParams): Solved {
  const months = p.years * 12;
  const run = (over: Partial<InvestParams> & { totalMonths?: number }) => simulate({ ...p, totalMonths: months, ...over });
  if (mode === 'endamount') { const r = run({}); return { ...r, totalMonths: months, solvedValue: r.endBalance, achievable: true }; }
  if (mode === 'contributeamount') {
    const s = bisect((c) => run({ contributionAmount: c }).endBalance, 0, Math.max(1000, p.targetAmount), p.targetAmount, 0.5, 100, 1e9);
    return s === null ? { achievable: false } : { ...run({ contributionAmount: s }), totalMonths: months, solvedValue: s, achievable: true };
  }
  if (mode === 'returnrate') {
    // If the deposits reach the goal with no growth at all, no return is needed and none is invented.
    const flat = run({ annualRate: 0 });
    if (flat.endBalance >= p.targetAmount) return { ...flat, totalMonths: months, solvedValue: 0, achievable: true, alreadyMet: true };
    const s = bisect((r) => run({ annualRate: r }).endBalance, 0, 1, p.targetAmount, 0.5, 100, 10);
    return s === null ? { achievable: false } : { ...run({ annualRate: s }), totalMonths: months, solvedValue: s, achievable: true };
  }
  if (mode === 'startingamount') {
    const s = bisect((x) => run({ startingAmount: x }).endBalance, 0, Math.max(1000, p.targetAmount), p.targetAmount, 0.5, 100, 1e9);
    return s === null ? { achievable: false } : { ...run({ startingAmount: s }), totalMonths: months, solvedValue: s, achievable: true };
  }
  const s = bisect((m) => run({ totalMonths: m }).endBalance, 0, 600, p.targetAmount, 1, 100, 1200);
  if (s === null) return { achievable: false };
  const m = Math.round(s);
  return { ...run({ totalMonths: m }), totalMonths: m, solvedValue: m, achievable: true };
}

/** A number of months in whole years and months, in words: "2 years 3 months", or with the French words
 *  (src/copy/invest-duration.fr.ts, which only French pages fetch) "2 ans et 3 mois". */
export function yearsMonths(totalMonths: number, words: DurationWords = durationEn) {
  const m = Math.max(0, Math.round(totalMonths)), y = Math.floor(m / 12), r = m % 12;
  return words.duration(y, r);
}
