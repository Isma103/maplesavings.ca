import { describe, expect, it } from 'vitest';
import { estimateRefund, type RefundInput } from '../src/lib/tax/refund';
import { calculateTax, deductionSavings } from '../src/lib/tax/engine';

const blank: RefundInput = {
  year: 2026, province: 'ON', employment: 0, selfEmployment: 0, pension: 0, governmentBenefits: 0, rrspWithdrawals: 0,
  interestOther: 0, rental: 0, eligibleDividends: 0, capitalGains: 0, rrsp: 0, fhsa: 0, otherDeductions: 0,
  age65: false, disability: false, tuition: 0, medical: 0, donations: 0, withheld: 0,
};
const near = (a: number, b: number, tol = 0.5) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);

describe('refund estimator', () => {
  it('matches the core engine for a plain employee, and withheld = tax gives no refund', () => {
    const tax = calculateTax({ year: 2026, province: 'ON', employmentIncome: 75000 }).incomeTax;
    const r = estimateRefund({ ...blank, employment: 75000, withheld: tax });
    near(r.incomeTax, tax, 0.02);
    near(r.refund, 0, 0.02);
  });
  it('an RRSP contribution raises the refund by exactly the deduction savings', () => {
    const save = deductionSavings({ year: 2026, province: 'ON', employmentIncome: 75000 }, 5000);
    const a = estimateRefund({ ...blank, employment: 75000, withheld: 15000 });
    const b = estimateRefund({ ...blank, employment: 75000, withheld: 15000, rrsp: 5000 });
    near(b.refund - a.refund, save, 0.01);
  });
  it('self-employed CPP is both halves: (60,000 - 3,500) x 11.9% = 6,723.50', () => {
    near(estimateRefund({ ...blank, province: 'AB', selfEmployment: 60000 }).selfEmployedCpp, 6723.5, 0.01);
  });
  it('$20,000 of eligible dividends alone in Ontario: credits wipe out income tax but not the $300 health premium', () => {
    // Grossed up 27,600. Federal 3,864 - 2,303.28 BPA credit - 4,145.46 DTC -> 0.
    // Ontario 1,393.80 - 655.94 = 737.86, less 2,760 DTC -> 0; then health premium 300 (ON428 line 89 order).
    const r = estimateRefund({ ...blank, eligibleDividends: 20000 });
    near(r.federalTax, 0, 0.01);
    near(r.provincialTax, 300, 0.01);
    near(r.incomeTax, 300, 0.01);
  });
  it('Alberta donations: 60% on the first $200 and 21% above; federal 14% and 29%', () => {
    const a = estimateRefund({ ...blank, province: 'AB', employment: 90000 });
    const b = estimateRefund({ ...blank, province: 'AB', employment: 90000, donations: 1200 });
    // federal 200 x 14% + 1,000 x 29% = 318; Alberta 200 x 60% + 1,000 x 21% = 330
    near(a.federalTax - b.federalTax, 318, 0.5);
    near(a.provincialTax - b.provincialTax, 330, 0.5);
  });
  it('federal 33% applies only to gifts matching income above $258,482', () => {
    // Taxable income ~270,000 (no payroll on other income); 11,518 above the threshold.
    const a = estimateRefund({ ...blank, province: 'AB', interestOther: 270000 });
    const b = estimateRefund({ ...blank, province: 'AB', interestOther: 270000, donations: 20200 });
    // 200 x 14% + 11,518 x 33% + 8,482 x 29% = 28 + 3,800.94 + 2,459.78 = 6,288.72
    near(a.federalTax - b.federalTax, 6288.72, 0.5);
  });
  it('PEI 2026 donations over $200 use 20%', () => {
    const a = estimateRefund({ ...blank, province: 'PE', interestOther: 250000 });
    const b = estimateRefund({ ...blank, province: 'PE', interestOther: 250000, donations: 10200 });
    near(a.provincialTax - b.provincialTax, 200 * 0.095 + 10000 * 0.2, 0.5); // 2,019
  });
  it('Quebec tuition is an 8% provincial credit: $10,000 of fees cuts Quebec tax by $800', () => {
    const a = estimateRefund({ ...blank, province: 'QC', employment: 50000 });
    const b = estimateRefund({ ...blank, province: 'QC', employment: 50000, tuition: 10000 });
    near(a.provincialTax - b.provincialTax, 800, 0.01);
  });
  it('Quebec tuition cannot push provincial tax below zero', () => {
    const r = estimateRefund({ ...blank, province: 'QC', employment: 18000, tuition: 10000 });
    expect(r.provincialTax).toBe(0);
  });
  it('the age amount phases out at 15% of net income over $46,432', () => {
    const r1 = estimateRefund({ ...blank, province: 'AB', pension: 45000, age65: true });
    const r0 = estimateRefund({ ...blank, province: 'AB', pension: 45000 });
    // full age amount 9,208 x (14% + 8%) = 2,025.76 less tax
    near(r0.incomeTax - r1.incomeTax, 9208 * 0.22, 0.5);
  });
});
