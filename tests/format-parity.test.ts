// src/scripts/format.ts now follows the page's language. On an English page it must write and read every
// figure exactly as it did before (the functions below are copied verbatim from it as of commit db4551a),
// so the calculators and the plan cannot change by a single character in English.
import { describe, expect, it } from 'vitest';
import { fmt$, fmtPct, fmtK, groupDigits, parseMoney, parseAmount, MONEY_CEILING } from '../src/scripts/format';

const old = {
  fmt$: (n: number) =>
    new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(Math.round(n)).replace('CA', ''),
  fmtPct: (n: number, digits = 1) => {
    const f = 10 ** digits;
    return `${(Math.round(n * 100 * f + 1e-6) / f).toFixed(digits).replace(/\.0$/, '')}%`;
  },
  fmtK: (n: number) => (n >= 1000 ? `$${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k` : `$${Math.round(n)}`),
  parseMoney: (s: string) => {
    const k = /^\s*[-−(]?\s*\$?\s*(\d+(?:[.,]\d+)?)\s*k\s*\)?\s*$/i.exec(String(s));
    const n = k ? Math.round(Number(k[1].replace(',', '.')) * 1000) : Number(String(s).replace(/[^0-9.]/g, ''));
    return Number.isFinite(n) ? Math.min(n, 1_000_000_000) : 0;
  },
  groupDigits: (n: number) => (n ? Math.round(n).toLocaleString('en-CA') : ''),
};

const NUMBERS = [0, -0, 1, -1, 0.4, 0.5, -0.5, 1.5, 2.5, 99.5, 999, 999.4, 999.5, 999.6, 1000, 1000.5, 1049, 1050, 1499, 1500, 1550, 9999.9, 12345.678,
  60000, 62500, -62500, 99_999.5, 1_000_000, 1_234_567.89, 1e9, -1e9, 1e12, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY];
const RATES = [0, -0, 0.0005, 0.005, 0.0149, 0.015, 0.05, 0.055, 0.1, 0.1005, 0.1495, 0.2965, 0.3, 0.33, 0.5353, 1, 1.25, -0.02, -0.055, 0.123456, Number.NaN];
const TYPED = ['', ' ', '0', '60000', '60,000', '60 000', '$60,000', '$1,234.56', '1.2.3', '60k', '60K', ' 60 k ', '62.5k', '62,5k', '$62.5k', '-60k', '(60k)', '−60k',
  '60k$', 'k', '1e5', '1,000,000,000,000', '12abc34', '.5', '5.', '-500', '(500)', 'abc', '١٢٣', '60 000'];

describe('English figures in the browser are unchanged', () => {
  it('money', () => { for (const n of NUMBERS) expect(fmt$(n), String(n)).toBe(old.fmt$(n)); });
  it('percentages, with 0 to 3 digits', () => {
    for (const n of RATES) for (const d of [0, 1, 2, 3]) expect(fmtPct(n, d), `${n} ${d}`).toBe(old.fmtPct(n, d));
    for (const n of RATES) expect(fmtPct(n), String(n)).toBe(old.fmtPct(n));
  });
  it('chart axes', () => { for (const n of NUMBERS) expect(fmtK(n), String(n)).toBe(old.fmtK(n)); });
  it('digit grouping in inputs', () => { for (const n of NUMBERS) expect(groupDigits(n), String(n)).toBe(old.groupDigits(n)); });
  it('reading what people type', () => {
    for (const s of TYPED) {
      expect(parseMoney(s), JSON.stringify(s)).toBe(old.parseMoney(s));
      expect(parseAmount(s), JSON.stringify(s)).toBe(Math.round(old.parseMoney(s)));
    }
    expect(MONEY_CEILING).toBe(1_000_000_000);
  });
});
