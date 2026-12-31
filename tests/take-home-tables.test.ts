// Search wave 2, item 11 (2026-12-09): the take-home page's table of common salaries in four provinces, its
// line-by-line table for the example's province (Ontario in English, Quebec in French), the "$60,000 after tax"
// questions, and the take-home question on every province page. Every figure comes from takeHome(), whose lines are
// rounded once so that they add up; the hand-checked ones are pinned to the values in docs/TAX-SOURCES.md.
import { describe, expect, it } from 'vitest';
import { calculateTax, PROVINCES } from '../src/lib/tax/engine';
import { PARAMS } from '../src/lib/tax/params';
import { takeHome, salaryTable, breakdownTable, COMMON_SALARIES, TABLE_PROVINCES } from '../src/lib/take-home-view';
import { provinceView, CALC_INCOME, num } from '../src/lib/provinces';
import { formatter } from '../src/lib/i18n/format';
import { link } from '../src/lib/i18n';
import { en as thpEn } from '../src/copy/take-home-pay.en';
import { fr as thpFr } from '../src/copy/take-home-pay.fr';

const YEAR = 2026;
const sp = (s: string) => s.replace(/[  ]/g, ' ');
const text = (html: string) => sp(html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' '));
/** "$45,123" or "45 123 $" back to a number. */
const amount = (s: string) => Number(s.replace(/[^\d]/g, ''));

describe('the table of common salaries', () => {
  it('lists Ontario, Quebec, British Columbia and Alberta, Quebec first in French', () => {
    expect([...TABLE_PROVINCES.en]).toEqual(['ON', 'QC', 'BC', 'AB']);
    expect([...TABLE_PROVINCES.fr]).toEqual(['QC', 'ON', 'BC', 'AB']);
    expect(COMMON_SALARIES).toContain(60000);
    expect(COMMON_SALARIES).toContain(100000);
  });

  it('is takeHome() for every salary and province, and every two weeks is the year over 26', () => {
    for (const lang of ['en', 'fr'] as const) {
      const t = salaryTable(YEAR, TABLE_PROVINCES[lang]);
      expect(t.map((r) => r.salary)).toEqual([...COMMON_SALARIES]);
      for (const r of t) for (const c of r.cells) {
        const v = takeHome(YEAR, c.province, r.salary);
        expect(c.net).toBe(v.net);
        expect(c.biweekly).toBeCloseTo(v.net / 26, 9);
        // Take-home rises with the salary, and is never more than the salary
        expect(c.net).toBeLessThan(r.salary);
      }
      for (let i = 1; i < t.length; i++) t[i].cells.forEach((c, j) => expect(c.net).toBeGreaterThan(t[i - 1].cells[j].net));
    }
  });

  it('matches the hand-checked $80,000 examples (TAX-SOURCES, wave 1): Ontario $60,302.62, Quebec $57,012.32', () => {
    const row = salaryTable(YEAR, TABLE_PROVINCES.en).find((r) => r.salary === 80000)!;
    expect(row.cells.find((c) => c.province === 'ON')!.net).toBe(60303);
    expect(row.cells.find((c) => c.province === 'QC')!.net).toBe(57012);
  });

  it('matches the wave-2 tax review’s Quebec $100,000 line by line (2026-12-09)', () => {
    // Federal tax after the 16.5% abatement $11,054, Quebec tax $13,140, QPP $4,895, EI $896, QPIP $430: $69,585 left
    expect(takeHome(YEAR, 'QC', 100000)).toMatchObject({ fed: 11054, prov: 13140, cpp: 4895, ei: 896, qpip: 430, net: 69585 });
  });
});

describe('the line-by-line table', () => {
  it('adds up on every row: take-home is the salary less the printed lines', () => {
    for (const code of ['ON', 'QC'] as const) for (const r of breakdownTable(YEAR, code)) {
      expect(r.salary - r.fed - r.prov - r.cpp - r.ei - r.qpip, `${code} ${r.salary}`).toBe(r.net);
      if (code === 'ON') expect(r.qpip).toBe(0);
    }
  });

  it('shows Quebec’s federal tax after the abatement, and the QPP, EI and QPIP at Quebec rates', () => {
    const P = PARAMS[YEAR];
    for (const r of breakdownTable(YEAR, 'QC')) {
      const t = calculateTax({ year: YEAR, province: 'QC', employmentIncome: r.salary });
      expect(r.fed).toBe(Math.round(t.federal.net));
      // The engine keeps cents: the abatement is 16.5% of the federal tax before it, to the cent
      expect(t.federal.abatement).toBeCloseTo((t.federal.net + t.federal.abatement) * P.federal.quebecAbatement, 1);
      expect(r.qpip).toBe(Math.round(Math.min(r.salary, P.qpip.maxInsurable) * P.qpip.rate));
      expect(r.ei).toBe(Math.round(Math.min(r.salary, P.ei.maxInsurable) * P.ei.quebecRate));
    }
    // $80,000 (TAX-SOURCES, wave 1): QPP $4,695.30, EI $895.70, QPIP $344
    const qc80 = breakdownTable(YEAR, 'QC').find((r) => r.salary === 80000)!;
    expect([qc80.cpp, qc80.ei, qc80.qpip]).toEqual([4695, 896, 344]);
  });

  it('names its columns in each language, with QPIP on the Quebec table only', () => {
    expect(Object.values(thpFr.breakdown.th('QC', 'Québec'))).toEqual(['Salaire', 'Impôt fédéral après abattement', 'Impôt du Québec', 'RRQ', 'Assurance-emploi', 'RQAP', 'Salaire net']);
    expect(thpEn.breakdown.th('ON', 'Ontario').prov).toBe('Ontario tax');
    expect(thpEn.breakdown.intro('ON', 'Ontario', '16.5%', '$74,600')).toContain('Ontario tax includes the Ontario Health Premium.');
    expect(sp(thpFr.breakdown.intro('QC', 'Québec', formatter('fr').pct(PARAMS[YEAR].federal.quebecAbatement, 1), formatter('fr').money(PARAMS[YEAR].cpp.ympe)))).toContain('qui réduit de 16,5 % l’impôt fédéral des résidents du Québec');
  });
});

describe('the "$60,000 after tax" questions on the take-home page', () => {
  /** The page's arguments for these questions, as its frontmatter builds them. */
  const at = (lang: 'en' | 'fr') => {
    const F = formatter(lang);
    return [60000, 100000].map((a) => ({
      amount: a, salary: F.money(a),
      cells: salaryTable(YEAR, TABLE_PROVINCES[lang]).find((r) => r.salary === a)!.cells.map((c) => ({ code: c.province, name: c.province, net: F.money(c.net), biweekly: F.money(c.biweekly) })),
    }));
  };
  /** The questions' other arguments (the example and the payroll maximums) play no part here: any text will do. */
  const filler = new Proxy({}, { get: () => 'x' });
  const args = (lang: 'en' | 'fr') => ({ L: (to: string) => link(lang, to), year: YEAR, at: at(lang), ex: filler, p: filler }) as unknown as Parameters<typeof thpEn.faq>[0];
  it('answer with each province’s take-home pay, a year and every two weeks, in both languages', () => {
    for (const [lang, copy] of [['en', thpEn], ['fr', thpFr]] as const) {
      const F = formatter(lang);
      const faq = copy.faq(args(lang)).slice(-2);
      faq.forEach((f, i) => {
        const s = [60000, 100000][i];
        expect(sp(f.q)).toContain(sp(F.money(s)));
        for (const code of TABLE_PROVINCES[lang]) {
          const v = takeHome(YEAR, code, s);
          expect(sp(f.a)).toContain(sp(`<strong>${F.money(v.net)}</strong>`));
          expect(sp(f.a)).toContain(sp(F.money(v.biweekly)));
        }
      });
    }
    const en60 = thpEn.faq(args('en')).at(-2)!;
    expect(en60.q).toBe('How much is $60,000 a year after tax?');
  });
});

describe('the take-home question on every province page', () => {
  it('states take-home pay on the calculator’s salary and links to the take-home page, without a second income tax figure', () => {
    for (const lang of ['en', 'fr'] as const) for (const code of PROVINCES) {
      const v = provinceView(lang, code);
      const f = v.faq.find((q) => q.a.includes(`href="${link(lang, '/take-home-pay/')}"`));
      expect(f, `${lang} ${code}`).toBeTruthy();
      const h = takeHome(YEAR, code, CALC_INCOME);
      const n = num(lang);
      const a = text(f!.a);
      expect(a).toContain(sp(n.money(h.net)));
      expect(a).toContain(sp(n.money(h.biweekly)));
      // The page's calculator states the year's income tax, rounded once (Ontario: $8,321). The take-home figure comes
      // from lines each rounded once ($8,320 there), so the answer names no tax or payroll amount: the page shows one
      // income tax figure, the calculator's (audit 2026-12-14). The lines themselves are on the take-home page.
      expect(h.salary - h.tax - h.payroll).toBe(h.net);
      const figures = (lang === 'fr' ? a.match(/\d[\d ]*\d \$/g) : a.match(/\$\d[\d,]*/g)) ?? [];
      expect(figures.map(amount).sort(), `${lang} ${code}: ${a}`).toEqual([h.net, Math.round(h.biweekly)].sort());
      // The salary itself is in the question
      expect(sp(f!.q)).toContain(sp(n.money(h.salary)));
    }
    expect(text(provinceView('en', 'ON').faq.at(-1)!.q)).toBe('How much is $60,000 a year after tax in Ontario?');
    expect(sp(text(provinceView('fr', 'QC').faq.at(-1)!.q))).toBe('Quel est le salaire net pour 60 000 $ par année au Québec ?');
    expect(text(provinceView('en', 'QC').faq.at(-1)!.a)).toContain('QPP contributions and EI and QPIP premiums');
    expect(text(provinceView('fr', 'QC').faq.at(-1)!.a)).toContain('au RRQ, à l’assurance-emploi et au RQAP');
  });
});
