import { describe, expect, it } from 'vitest';
import { simulate, solve, type InvestParams } from '../src/lib/invest';

const base: InvestParams = { startingAmount: 10000, contributionAmount: 0, contributionFreq: 'monthly', contributionTiming: 'end', annualRate: 0.06, compoundFreq: 'annually', years: 10, targetAmount: 100000 };

describe('investment engine', () => {
  it('annual compounding with no contributions equals P(1+r)^n', () => {
    const r = simulate({ ...base, totalMonths: 120 });
    expect(r.endBalance).toBeCloseTo(10000 * 1.06 ** 10, 2);
  });
  it('monthly contributions at month end match the annuity formula with monthly compounding', () => {
    const r = simulate({ ...base, startingAmount: 0, contributionAmount: 500, compoundFreq: 'monthly', totalMonths: 120 });
    const i = 0.06 / 12;
    expect(r.endBalance).toBeCloseTo(500 * ((1 + i) ** 120 - 1) / i, 1);
    expect(r.totalContributions).toBe(60000);
  });
  it('solving for the contribution reaches the target', () => {
    const s = solve('contributeamount', base);
    expect(s.achievable).toBe(true);
    if (s.achievable) expect(Math.abs(s.endBalance - 100000)).toBeLessThan(1);
  });
  it('solving for time returns whole months that reach the target', () => {
    const s = solve('investlength', { ...base, contributionAmount: 1000 });
    expect(s.achievable && s.endBalance >= 99000).toBe(true);
  });
  it('never asks for a negative return: deposits that already reach the goal need none (QA 5)', () => {
    const s = solve('returnrate', { ...base, contributionAmount: 500, years: 25, targetAmount: 100000 });
    expect(s.achievable && s.alreadyMet).toBe(true);
    if (s.achievable) {
      expect(s.solvedValue).toBe(0);
      expect(s.totalInterest).toBe(0);
      expect(s.endBalance).toBe(10000 + 500 * 12 * 25);
    }
  });
  it('solves for the return when growth is needed', () => {
    const s = solve('returnrate', { ...base, contributionAmount: 200, years: 10, targetAmount: 60000 });
    expect(s.achievable).toBe(true);
    if (s.achievable) {
      expect(s.solvedValue).toBeGreaterThan(0);
      expect(s.alreadyMet).toBeFalsy();
      expect(Math.abs(s.endBalance - 60000)).toBeLessThan(1);
    }
  });
  it('reports unreachable goals', () => {
    expect(solve('investlength', { ...base, startingAmount: 0, contributionAmount: 0, annualRate: 0 }).achievable).toBe(false);
  });
});
