import { describe, it, expect } from 'vitest';
import { savings, type SavingsInput } from '../src/lib/savings-view';
import { calculateTax, type Province } from '../src/lib/tax/engine';

// "How it's worked out" on a province page: federal tax + provincial tax = the income tax above it, to the dollar.
const PROVINCES: Province[] = ['AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'NT', 'NU', 'ON', 'PE', 'QC', 'SK', 'YT'];
const run = (province: Province, income: number, rrspIn = 0, fhsaAmt = 0) =>
  savings({ year: 2026, province, income, other: 0, rrspIn, roomLimit: null, fhsaAmt } as SavingsInput);

describe('the two parts of the income tax', () => {
  it('add up to the total, are never negative, and are the engine’s own figures', () => {
    for (const p of PROVINCES) for (let income = 0; income <= 300000; income += 2500) for (const [r, f] of [[0, 0], [5000, 0], [10000, 8000]]) {
      const v = run(p, income, r, f);
      const at = `${p} ${income} ${r}/${f}`;
      expect(v.fedTax + v.provTax, at).toBe(v.taxAfter);
      expect(v.total, at).toBeLessThanOrEqual(v.taxBefore);
      expect(v.fedTax, at).toBeGreaterThanOrEqual(0);
      expect(v.provTax, at).toBeGreaterThanOrEqual(0);
      const t = calculateTax({ year: 2026, province: p, employmentIncome: income, otherIncome: 0, deductions: v.deducted });
      expect(Math.abs(v.fedTax - t.federal.net), at).toBeLessThanOrEqual(2);
      expect(Math.abs(v.provTax - (t.incomeTax - t.federal.net)), at).toBeLessThanOrEqual(2);
    }
  });
});
