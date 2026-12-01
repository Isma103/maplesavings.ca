// Regression tests from the Codex financial review and its independent validation (2026-12-01).
import { describe, expect, it } from 'vitest';
import { bracketTax, calculateTax, deductionSavings } from '../src/lib/tax/engine';
import { BRACKETS } from '../src/lib/tax/brackets';

const near = (a: number, b: number, tol = 0.02) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);

describe('PEI low-income tax reduction', () => {
  it('2026: $17,000 of interest leaves no PEI tax, before or after a $1,000 deduction', () => {
    // PEI basic 17,000 x 9.5% = 1,615 - 15,000 x 9.5% = 190; reduction 350 (net income under 23,000) -> 0
    const input = { year: 2026, province: 'PE', employmentIncome: 0, otherIncome: 17000 } as const;
    expect(calculateTax(input).provincial.net).toBe(0);
    expect(calculateTax({ ...input, deductions: 1000 }).provincial.net).toBe(0);
    // so a deduction saves only federal tax: 76.72 (17,000 - 16,452 = 548 x 14%)
    near(deductionSavings(input, 1000), 76.72, 0.02);
  });
  it('2024: phases out at 5% over $21,500 (net income $25,000 -> $175 reduction)', () => {
    const r = calculateTax({ year: 2024, province: 'PE', employmentIncome: 0, otherIncome: 25000 });
    near(r.provincial.reduction, 350 - 0.05 * 3500, 0.01);
  });
  it('2026: a PEI senior gets $250 more (reduction $600 below $23,000)', () => {
    const r = calculateTax({ year: 2026, province: 'PE', employmentIncome: 0, otherIncome: 22000, age65: true });
    // basic 22,000 x 9.5% = 2,090 - 15,000 x 9.5% = 665 >= 600
    expect(r.provincial.reduction).toBe(600);
  });
  it('2026: no reduction once net income passes $30,000', () => {
    expect(calculateTax({ year: 2026, province: 'PE', employmentIncome: 0, otherIncome: 31000 }).provincial.reduction).toBe(0);
  });
});

describe('bracket data corrections', () => {
  it('BC 2025 matches the CRA BC428: $50,000 taxable -> $2,549.04 before credits', () => {
    near(bracketTax(50000, BRACKETS[2025].BC.brackets), 49279 * 0.0506 + 721 * 0.077, 0.01);
    expect(BRACKETS[2025].BC.bpa).toBe(12932);
  });
  it('PEI 2026 top bracket: 19% to $200,000, 20% above', () => {
    const b = BRACKETS[2026].PE.brackets;
    near(bracketTax(200000, b) - bracketTax(199900, b), 19, 0.001);
    near(bracketTax(200100, b) - bracketTax(200000, b), 20, 0.001);
  });
});
