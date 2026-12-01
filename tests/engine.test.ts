// Hand-calculated scenarios for the 2026 tax engine. Every expected value is worked out
// in the comments from the official parameters in src/lib/tax/params.ts and brackets.ts.
import { describe, expect, it } from 'vitest';
import { calculateTax, deductionSavings, marginalRate, bracketTax, payroll, combinedBrackets } from '../src/lib/tax/engine';
import { BRACKETS } from '../src/lib/tax/brackets';

const near = (actual: number, expected: number, tol = 0.05) => expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tol);

describe('payroll 2026', () => {
  it('CPP, CPP2 and EI for a $75,000 Ontario employee', () => {
    const p = payroll(2026, 'ON', 75000);
    near(p.cppBase, 71100 * 0.0495); // 3,519.45
    near(p.cppEnhanced, 711);
    near(p.cpp2, 16); // (75,000 - 74,600) x 4%
    near(p.ei, 1123.07); // 68,900 x 1.63%
    expect(p.qpip).toBe(0);
  });
  it('maximums match CRA published maximums', () => {
    const p = payroll(2026, 'ON', 200000);
    near(p.cppBase + p.cppEnhanced, 4230.45);
    near(p.cpp2, 416);
    near(p.ei, 1123.07);
  });
  it('Quebec uses QPP 6.30%, EI 1.30% and QPIP 0.430% (Revenu Québec maximums)', () => {
    const p = payroll(2026, 'QC', 200000);
    near(p.cppBase + p.cppEnhanced, 4479.3);
    near(p.ei, 895.7);
    near(p.qpip, 442.9);
  });
});

describe('income tax 2026', () => {
  it('Ontario employee at $75,000', () => {
    // Net income 75,000 - 711 - 16 = 74,273
    // Federal: 8,193.22 + 15,750 x 20.5% = 11,421.97; credits (16,452 + 1,501 + 3,519.45 + 1,123.07) x 14% = 3,163.37 -> 8,258.60
    // Ontario: 2,721.50 + 20,382 x 9.15% = 4,586.45; credits (12,989 + 3,519.45 + 1,123.07) x 5.05% = 890.39 -> 3,696.06
    //   no surtax (< 5,818), no reduction, health premium 750 -> 4,446.06
    const r = calculateTax({ year: 2026, province: 'ON', employmentIncome: 75000 });
    near(r.netIncome, 74273);
    near(r.federal.net, 8258.6);
    near(r.provincial.net, 4446.06);
    near(r.incomeTax, 12704.66, 0.1);
  });
  it('Quebec employee at $75,000 gets the 16.5% abatement', () => {
    // Federal 11,421.97 - (16,452 + 1,501 + 3,768.30 + 895.70 + 322.50) x 14% = 8,210.44; abatement 1,354.72 -> 6,855.72
    // Quebec taxable income is 74,273 - 1,450 (deduction for workers, 6% capped) = 72,823
    // Quebec: 7,608.30 + 18,478 x 19% = 11,119.12; credits 18,952 x 14% = 2,653.28 -> 8,465.84
    const r = calculateTax({ year: 2026, province: 'QC', employmentIncome: 75000 });
    near(r.federal.abatement, 1354.72);
    near(r.federal.net, 6855.72);
    near(r.provincial.net, 8465.84);
  });
  it('federal basic personal amount phases out above $181,440', () => {
    // BPA at 220,000 = 16,452 - 1,623 x (38,560 / 77,042) = 15,639.68; credit x 14% = 2,189.56
    const r = calculateTax({ year: 2026, province: 'AB', employmentIncome: 0, otherIncome: 220000 });
    near(r.federal.credits, 15639.68 * 0.14, 0.1);
  });
  it('Ontario surtax applies above $5,818 of basic Ontario tax', () => {
    const r = calculateTax({ year: 2026, province: 'ON', employmentIncome: 0, otherIncome: 150000 });
    expect(r.provincial.surtax).toBeGreaterThan(0);
  });
});

describe('provincial credits and reductions', () => {
  it('Ontario LIFT credit at $40,000 employment income', () => {
    // Net 40,000 - 365 = 39,635. ON basic 2,001.57; credits (12,989 + 1,806.75 + 652) x 5.05% = 780.11 -> 1,221.46
    // LIFT = 875 - 5% x (39,635 - 32,500) = 518.25 -> 703.21; health premium min(450, 300 + 6% x 3,635) = 450 -> 1,153.21
    const r = calculateTax({ year: 2026, province: 'ON', employmentIncome: 40000 });
    near(r.provincial.reduction, 518.25);
    near(r.provincial.net, 1153.21, 0.1);
  });
  it('RRSP $1,000 at $40,000 in Ontario saves 24.05% (14% + 5.05% + 5% LIFT; health premium stays at its $450 cap)', () => {
    near(deductionSavings({ year: 2026, province: 'ON', employmentIncome: 40000 }, 1000), 240.5, 0.1);
  });
  it('BC tax reduction at $35,000 net income', () => {
    // 690 - 3.56% x (35,000 - 25,570) = 354.29
    near(calculateTax({ year: 2026, province: 'BC', employmentIncome: 0, otherIncome: 35000 }).provincial.reduction, 354.29);
  });
  it('Yukon basic personal amount phases out like the federal one, and Yukon gives the employment amount', () => {
    const hi = calculateTax({ year: 2026, province: 'YT', employmentIncome: 0, otherIncome: 300000 });
    near(hi.provincial.credits, 14829 * 0.064, 0.1);
    const emp = calculateTax({ year: 2026, province: 'YT', employmentIncome: 60000 });
    const p = payroll(2026, 'YT', 60000);
    near(emp.provincial.credits, (16452 + 1501 + p.cppBase + p.ei) * 0.064, 0.1);
  });
  it('Manitoba basic personal amount halves at $300,000 and is gone at $400,000 (2025+)', () => {
    near(calculateTax({ year: 2026, province: 'MB', employmentIncome: 0, otherIncome: 300000 }).provincial.credits, 7890 * 0.108, 0.1);
    near(calculateTax({ year: 2026, province: 'MB', employmentIncome: 0, otherIncome: 450000 }).provincial.credits, 0, 0.1);
    near(calculateTax({ year: 2024, province: 'MB', employmentIncome: 0, otherIncome: 450000 }).provincial.credits, 15780 * 0.108, 0.1);
  });
});

describe('deduction savings', () => {
  it('RRSP $5,000 at $75,000 in Ontario includes the health premium step', () => {
    // Federal saves 5,000 x 20.5% = 1,025. Ontario saves 5,000 x 9.15% = 457.50 plus the
    // health premium dropping from 750 to 600 at 69,273 net income: 607.50. Total 1,632.50.
    near(deductionSavings({ year: 2026, province: 'ON', employmentIncome: 75000 }, 5000), 1632.5);
  });
  it('FHSA $8,000 at $120,000 in BC crosses both federal and BC brackets', () => {
    // Federal 2,955 x 26% + 5,045 x 20.5% = 1,802.53; BC 4,352 x 12.29% + 3,648 x 10.5% = 917.90
    near(deductionSavings({ year: 2026, province: 'BC', employmentIncome: 0, otherIncome: 120000 }, 8000), 2720.43, 0.1);
  });
  it('a deduction never saves more than the tax owed', () => {
    const s = deductionSavings({ year: 2026, province: 'ON', employmentIncome: 20000 }, 20000);
    const t = calculateTax({ year: 2026, province: 'ON', employmentIncome: 20000 }).incomeTax;
    expect(s).toBeLessThanOrEqual(t + 0.01);
  });
});

describe('marginal rates', () => {
  it('Ontario top marginal rate is 53.53%', () => {
    // 33% federal + 13.16% x 1.56 (surtax) = 53.53%
    near(marginalRate({ year: 2026, province: 'ON', employmentIncome: 0, otherIncome: 400000 }), 0.5353, 0.0005);
  });
  it('Alberta top marginal rate is 48%', () => {
    near(marginalRate({ year: 2026, province: 'AB', employmentIncome: 0, otherIncome: 400000 }), 0.48, 0.0005);
  });
  it('Quebec top marginal rate is 53.31% (33% x 83.5% + 25.75%)', () => {
    near(marginalRate({ year: 2026, province: 'QC', employmentIncome: 0, otherIncome: 400000 }), 0.533055, 0.0005);
  });
});

describe('bracket helpers', () => {
  it('bracketTax equals the sum of each band', () => {
    near(bracketTax(100000, BRACKETS[2026].federal.brackets), 58523 * 0.14 + (100000 - 58523) * 0.205);
  });
  it('combined brackets cover every threshold once and end open', () => {
    const c = combinedBrackets(2026, 'ON');
    expect(c[0].lower).toBe(0);
    expect(c.at(-1)!.upper).toBe(Infinity);
    for (let i = 1; i < c.length; i++) expect(c[i].lower).toBe(c[i - 1].upper);
  });
});
