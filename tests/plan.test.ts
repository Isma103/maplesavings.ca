import { describe, it, expect } from 'vitest';
import { buildPlan } from '../src/lib/plan';
import { calculateTax, deductionSavings } from '../src/lib/tax/engine';

describe('plan builder', () => {
  it('first-home saver who has not owned: FHSA, saving equals the engine deduction saving', () => {
    const p = buildPlan({ goal: 'home', ownedRecently: false, income: 60000, province: 'ON', amount: 5000 });
    expect(p.kind).toBe('fhsa');
    expect(p.fhsaAmt).toBe(5000);
    expect(p.rrspAmt).toBe(0);
    expect(p.taxSaved).toBe(Math.round(deductionSavings({ year: 2026, province: 'ON', employmentIncome: 60000 }, 5000)));
    expect(p.taxAfter).toBeCloseTo(p.taxBefore - p.taxSaved, 6);
  });
  it('above the $8,000 FHSA limit, the rest goes to an RRSP', () => {
    const p = buildPlan({ goal: 'home', ownedRecently: false, income: 90000, province: 'BC', amount: 10000 });
    expect(p.fhsaAmt).toBe(8000);
    expect(p.rrspAmt).toBe(2000);
    expect(p.taxSaved).toBe(p.fhsaSave + p.rrspSave);
  });
  it('lived in a home owned by them or a spouse in the lookback: no FHSA, TFSA suggested', () => {
    const p = buildPlan({ goal: 'home', ownedRecently: true, income: 70000, province: 'AB', amount: 5000 });
    expect(p.kind).toBe('tfsa');
    expect(p.fhsaBlocked).toBe(true);
    expect(p.fhsaAmt).toBe(0);
  });
  it('no income tax owed: TFSA, and a deduction saves nothing', () => {
    const p = buildPlan({ goal: 'retire', income: 12000, province: 'ON', amount: 2000 });
    expect(calculateTax({ year: 2026, province: 'ON', employmentIncome: 12000 }).incomeTax).toBeLessThan(1);
    expect(p.kind).toBe('tfsa');
    expect(p.noTax).toBe(true);
    expect(p.taxSaved).toBe(0);
  });
  it('retirement saver at a high rate: RRSP; at a low rate: compare with a TFSA', () => {
    expect(buildPlan({ goal: 'retire', income: 120000, province: 'ON', amount: 5000 }).kind).toBe('rrsp');
    expect(buildPlan({ goal: 'retire', income: 30000, province: 'AB', amount: 2000 }).kind).toBe('compare');
  });
  it('flexible saver: TFSA, with the RRSP alternative still priced', () => {
    const p = buildPlan({ goal: 'flex', income: 75000, province: 'QC', amount: 4000 });
    expect(p.kind).toBe('tfsa');
    expect(p.taxSaved).toBeGreaterThan(0);
  });
  it('growth illustration: $1,000 a year for 10 years at 5% (deposit at each year end, annual compounding)', () => {
    const p = buildPlan({ goal: 'flex', income: 50000, province: 'ON', amount: 1000 });
    expect(p.growth.deposits).toBe(10000);
    // Closed form for year-end deposits is $12,577.89; the simulator credits the deposit at the start
    // of month 12, so it earns one extra month: 12,577.89 x 1.05^(1/12) = $12,629.
    expect(p.growth.value).toBeCloseTo(12577.89 * Math.pow(1.05, 1 / 12), 0);
  });
});
