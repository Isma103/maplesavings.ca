// The figures of the growth calculator's "How does compound growth work?" answer, worked out by the
// calculator's own engine with the page's default settings, so the answer says what the calculator does
// (audit 2026-12-08, S2-T04). tests/invest-example.test.ts checks them by hand.
import { simulate, type Compound } from './invest';

/** The example: $10,000 at 6% a year, nothing added, after 10 and 20 years. */
export const EXAMPLE = { rate: 0.06, start: 10_000, y1: 10, y2: 20 } as const;
/** The page's settings under "More options" when it opens: money added monthly, at the end of each period, compounded yearly. */
export const PAGE_DEFAULTS = { contributionFreq: 'monthly', contributionTiming: 'end', compoundFreq: 'annually' } as const;

const grow = (months: number, compoundFreq: Compound) => simulate({
  ...PAGE_DEFAULTS, compoundFreq, startingAmount: EXAMPLE.start, contributionAmount: 0, annualRate: EXAMPLE.rate,
  years: months / 12, targetAmount: 0, totalMonths: months,
}).endBalance;

export function compoundExample() {
  const nearest100 = (n: number) => Math.round(n / 100) * 100;
  /** What one year of monthly compounding comes to, as a yearly rate. */
  const monthlyYear = grow(12, 'monthly') / EXAMPLE.start - 1;
  return {
    /** The balance after `y1` and `y2` years at the page's defaults, to the nearest $100. */
    at1: nearest100(grow(EXAMPLE.y1 * 12, PAGE_DEFAULTS.compoundFreq)),
    at2: nearest100(grow(EXAMPLE.y2 * 12, PAGE_DEFAULTS.compoundFreq)),
    /** What the page's default does to money left in for a full year, as a yearly rate: the rate typed. */
    yearlyYear: grow(12, PAGE_DEFAULTS.compoundFreq) / EXAMPLE.start - 1,
    /** Monthly compounding: the step it adds each month, and what that comes to over a year. */
    monthlyStep: (1 + monthlyYear) ** (1 / 12) - 1,
    monthlyYear,
  };
}
