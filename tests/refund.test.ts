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
  it('$20,000 of eligible dividends alone in Ontario is taxed lightly thanks to the dividend tax credit', () => {
    const r = estimateRefund({ ...blank, eligibleDividends: 20000 });
    expect(r.incomeTax).toBeLessThan(300);
    expect(r.dividendCredit).toBeGreaterThan(20000 * 1.38 * 0.25 - 1);
  });
  it('donations over $200 get 29% federally', () => {
    const a = estimateRefund({ ...blank, province: 'AB', employment: 90000 });
    const b = estimateRefund({ ...blank, province: 'AB', employment: 90000, donations: 1200 });
    // federal 200 x 14% + 1,000 x 29% = 318; Alberta 200 x 8% + 1,000 x 15% = 166
    near(a.incomeTax - b.incomeTax, 484, 0.5);
  });
  it('the age amount phases out at 15% of net income over $46,432', () => {
    const r1 = estimateRefund({ ...blank, province: 'AB', pension: 45000, age65: true });
    const r0 = estimateRefund({ ...blank, province: 'AB', pension: 45000 });
    // full age amount 9,208 x (14% + 8%) = 2,025.76 less tax
    near(r0.incomeTax - r1.incomeTax, 9208 * 0.22, 0.5);
  });
});
