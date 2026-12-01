// Beginner and low-income scenarios: no negative tax, no savings where there is no tax to reduce.
import { describe, expect, it } from 'vitest';
import { calculateTax, deductionSavings, marginalRate, PROVINCES } from '../src/lib/tax/engine';

describe('low incomes', () => {
  it('a part-time student earning $12,000 owes no income tax anywhere, so a contribution saves $0', () => {
    for (const province of PROVINCES) {
      const base = { year: 2026 as const, province, employmentIncome: 12000 };
      expect(calculateTax(base).incomeTax).toBe(0);
      expect(deductionSavings(base, 2000)).toBe(0);
    }
  });
  it('federal tax is zero below the basic personal amount plus credits', () => {
    // $16,452 BPA + $1,501 CEA + CPP/EI credits: an employee at $17,000 owes no federal tax
    expect(calculateTax({ year: 2026, province: 'AB', employmentIncome: 17000 }).federal.net).toBe(0);
  });
  it('tax and savings are never negative, and savings never exceed the contribution', () => {
    for (const province of PROVINCES) {
      for (const income of [0, 5000, 18000, 25000, 32000, 45000]) {
        const base = { year: 2026 as const, province, employmentIncome: income };
        const t = calculateTax(base);
        expect(t.incomeTax).toBeGreaterThanOrEqual(0);
        const s = deductionSavings(base, 5000);
        expect(s).toBeGreaterThanOrEqual(0);
        expect(s).toBeLessThanOrEqual(5000 * 0.6);
        expect(s).toBeLessThanOrEqual(t.incomeTax + 0.01);
      }
    }
  });
  it('Ontario at $30,000: LIFT and the tax reduction wipe out Ontario tax, leaving only federal savings', () => {
    // LIFT max $875 (5.05% x 30,000 = 1,515, capped), net income under $32,500 so no clawback
    const r = calculateTax({ year: 2026, province: 'ON', employmentIncome: 30000 });
    expect(r.provincial.net - r.provincial.healthPremium).toBeLessThanOrEqual(0.01);
    const m = marginalRate({ year: 2026, province: 'ON', employmentIncome: 30000 });
    // federal 14% only, plus the 6% health premium band ($20k-$25k is below; at $30k the premium is capped at $300)
    expect(m).toBeCloseTo(0.14, 2);
  });
});
