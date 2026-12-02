// The two RRSP guides (/blog/rrsp-deadline/ and /blog/rrsp-tax-refund/) print figures worked out by
// the engine at build time. These pin the figures the tax review checked by hand (fact sheet B7,
// 2026-12-02), and the cases the refund guide explains in words, so a change to the engine that
// would make the guides' sentences wrong fails here first.
import { describe, expect, it } from 'vitest';
import { deductionSavings, type Province } from '../src/lib/tax/engine';
import { DEADLINES } from '../src/lib/tax/params';
import { sixtiethDay } from '../src/lib/dated';
import { estimateRefund, type RefundInput } from '../src/lib/tax/refund';
import { solve } from '../src/lib/invest';

const saved = (province: Province, income: number, amount = 5000) =>
  deductionSavings({ year: 2026, province, employmentIncome: income }, amount);

describe('RRSP guides: tax saved by a $5,000 deposit in 2026', () => {
  it('matches the hand-checked figures', () => {
    expect(saved('ON', 60000)).toBeCloseTo(1216.78, 2);
    expect(saved('AB', 150000)).toBeCloseTo(1800, 2);
    expect(saved('ON', 40000)).toBeCloseTo(1352.5, 2);
    expect(saved('BC', 40000)).toBeCloseTo(1158, 2);
    expect(saved('QC', 80000)).toBeCloseTo(1805.87, 2);
  });
  it('at $60,000 in Ontario it saves less than the marginal rate suggests (a bracket line)', () => {
    expect(saved('ON', 60000)).toBeLessThan(0.2965 * 5000);
  });
  it('in Ontario, $75,000 saves more than $90,000 (the health premium steps down)', () => {
    expect(saved('ON', 75000)).toBeGreaterThan(saved('ON', 90000));
  });
  it('an income too low to be taxed saves nothing now', () => {
    expect(saved('ON', 15000, 2000)).toBe(0);
  });
});

describe('RRSP deadline for the 2026 tax year', () => {
  it('is Monday, March 1, 2027: day 60, not moved by a weekend', () => {
    expect(sixtiethDay(2027)).toBe('2027-03-01');
    expect(DEADLINES.rrsp.date).toBe('2027-03-01');
    expect(new Date('2027-03-01T00:00:00Z').getUTCDay()).toBe(1);
  });
  it('last year day 60 was a Sunday, which is why the 2025 deadline was March 2, 2026', () => {
    expect(sixtiethDay(2026)).toBe('2026-03-01');
    expect(new Date('2026-03-01T00:00:00Z').getUTCDay()).toBe(0);
  });
});

// Tax review of v6 (2026-12-02): figures worked out by hand that the guides and calculators print

describe('v6 tax review: hand-checked figures', () => {
  it('Ontario $5,000 deposits: the premium step at $75,000, the plain rate at $80,000 and $90,000, and $30,000', () => {
    expect(saved('ON', 75000)).toBeCloseTo(1632.5, 2);
    expect(saved('ON', 80000)).toBeCloseTo(1482.5, 2); // the RRSP calculator's example
    expect(saved('ON', 90000)).toBeCloseTo(1482.5, 2);
    expect(saved('ON', 30000)).toBeCloseTo(715.9, 2);
    expect(saved('QC', 60000)).toBeCloseTo(1516, 2);
  });
  it('the refund guide example: Ontario, $75,000, $14,000 taken off', () => {
    const zero = { selfEmployment: 0, pension: 0, governmentBenefits: 0, rrspWithdrawals: 0, interestOther: 0, rental: 0, eligibleDividends: 0, capitalGains: 0, rrsp: 0, fhsa: 0, otherDeductions: 0, age65: false, disability: false, tuition: 0, medical: 0, donations: 0 };
    const base: RefundInput = { ...zero, year: 2026, province: 'ON', employment: 75000, withheld: 14000 };
    const r = estimateRefund(base);
    expect(r.federalTax).toBeCloseTo(8258.6, 1);
    expect(r.provincialTax).toBeCloseTo(4446.06, 1);
    const d = estimateRefund({ ...base, rrsp: 5000 });
    expect(d.federalTax).toBeCloseTo(7233.6, 1);
    expect(d.provincialTax).toBeCloseTo(3838.56, 1);
  });
  it('the growth calculator link for the HalfTheTime video asks about $246 a month', () => {
    const r = solve('contributeamount', { startingAmount: 0, contributionAmount: 0, contributionFreq: 'monthly', contributionTiming: 'end', annualRate: 0.05, compoundFreq: 'annually', years: 20, targetAmount: 100000 });
    expect(r.achievable && r.solvedValue).toBeCloseTo(246.42, 1);
  });
});
