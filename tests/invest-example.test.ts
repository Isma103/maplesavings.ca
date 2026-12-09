// The growth calculator's "How does compound growth work?" answer says what the calculator computes
// (audit 2026-12-08, S2-T04): its figures come from src/lib/invest-example.ts, which runs the calculator's
// engine with the page's opening settings. Checked here by hand.
import { describe, expect, it } from 'vitest';
import { compoundExample, EXAMPLE, PAGE_DEFAULTS } from '../src/lib/invest-example';
import { solve } from '../src/lib/invest';
import { formatter } from '../src/lib/i18n/format';
import { en } from '../src/copy/invest.en';
import { fr } from '../src/copy/invest.fr';
import { link } from '../src/lib/i18n';

describe('the compound-growth answer', () => {
  const ex = compoundExample();
  it('the page opens on yearly compounding, as the engine defaults to', () => {
    expect(PAGE_DEFAULTS.compoundFreq).toBe('annually');
  });
  it('a 6% yearly return is 6% a year as the page opens: $10,000 → $17,900 in 10 years, $32,100 in 20', () => {
    // 10,000 × 1.06 = 10,600 after one year
    expect(ex.yearlyYear).toBeCloseTo(0.06, 10);
    // 10,000 × 1.06^10 = 17,908.48 → 17,900; 10,000 × 1.06^20 = 32,071.35 → 32,100
    expect(ex.at1).toBe(17_900);
    expect(ex.at2).toBe(32_100);
  });
  it('monthly compounding of 6% is 0.5% a month, about 6.17% a year', () => {
    // 6% / 12 = 0.5%; 1.005^12 − 1 = 0.0616778
    expect(ex.monthlyStep).toBeCloseTo(0.005, 10);
    expect(ex.monthlyYear).toBeCloseTo(0.0616778, 6);
  });
  it('the page’s own example (start $10,000, $500 a month, 6%, 25 years) at its opening settings', () => {
    // Each year: the balance × 1.06, and each $500 earns 1.06^(months left / 12). The starting $10,000
    // alone: 10,000 × 1.06^25 = 42,918.71. Summed month by month by the engine, the balance is $381,063.
    const r = solve('endamount', { ...PAGE_DEFAULTS, startingAmount: 10_000, contributionAmount: 500, annualRate: 0.06, years: 25, targetAmount: 500_000 });
    expect(r.achievable && Math.round(r.endBalance)).toBe(381_063);
    expect(10_000 * 1.06 ** 25).toBeCloseTo(42_918.71, 2);
  });
  it('both languages show the figures, written out in each language', () => {
    for (const [lang, copy] of [['en', en], ['fr', fr]] as const) {
      const F = formatter(lang);
      const x = {
        L: (to: string) => link(lang, to), year: 2026,
        ex: { rate: F.pct(EXAMPLE.rate, 0), start: F.money(EXAMPLE.start), y1: EXAMPLE.y1, at1: F.money(ex.at1), y2: EXAMPLE.y2, at2: F.money(ex.at2), monthlyStep: F.pct(ex.monthlyStep, 1), monthlyYear: F.pct(ex.monthlyYear, 2) },
        pag: { year: 2026, href: 'https://example.org/', bonds: F.pct(0.032), shares: F.pct(0.063) },
        tfsa: F.money(7000), tfsaFirst: 2009, fhsaAnnual: F.money(8000), fhsaLifetime: F.money(40000), rrspRate: F.pct(0.18, 0), rrspDollar: F.money(33810),
      };
      const a = copy.faq(x)[0].a;
      for (const s of [x.ex.at1, x.ex.at2, x.ex.monthlyStep, x.ex.monthlyYear]) expect(a, lang).toContain(s);
      // No longer "the day it goes in": the engine works month by month
      expect(a, lang).not.toMatch(/the day it goes in|le jour où/);
    }
  });
});
