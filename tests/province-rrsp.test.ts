// Search wave 2, item 8 (2026-12-09): the province pages' RRSP table, the sentence that works out one of its rows, the
// arithmetic in the $5,000 question, the fuller notes for Saskatchewan and the three territories, and the WebApplication
// node. Every figure is pinned to the engine here, and the hand-checked ones to hand arithmetic, in both languages.
import { describe, expect, it } from 'vitest';
import { calculateTax, deductionSavings, PROVINCES, type Province } from '../src/lib/tax/engine';
import { BRACKETS } from '../src/lib/tax/brackets';
import { DEADLINES, PARAMS, SK_BPA_STEP, type Year } from '../src/lib/tax/params';
import { provinceView, rrspTable, savingSlices, RRSP_TABLE, num } from '../src/lib/provinces';
import { en as accountsEn } from '../src/copy/accounts.en';
import { fr as accountsFr } from '../src/copy/accounts.fr';
import { pick } from '../src/lib/dated';
import { appLd } from '../src/lib/schema';
import { formatter } from '../src/lib/i18n/format';
import { PROVINCE_SLUGS } from '../src/lib/site';

const Y = DEADLINES.taxYear as Year;
const LANGS = ['en', 'fr'] as const;
const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
/** French text with its non-breaking spaces as ordinary ones, to compare with a typed string. */
const sp = (s: string) => s.replace(/[  ]/g, ' ');

describe('the RRSP table on every province page', () => {
  it('is the engine’s saving for the RRSP deadline’s tax year, and each real cost is the deposit less the printed saving', () => {
    for (const code of PROVINCES) {
      const r = rrspTable(code);
      expect(r.year).toBe(Y);
      expect(r.due).toBe(DEADLINES.rrsp.date);
      expect(r.groups.map((g) => g.salary)).toEqual([...RRSP_TABLE.salaries]);
      for (const g of r.groups) {
        expect(g.rows.map((x) => x.amount)).toEqual([...RRSP_TABLE.amounts]);
        for (const row of g.rows) {
          expect(row.saved, `${code} ${g.salary} ${row.amount}`).toBe(Math.round(deductionSavings({ year: Y, province: code, employmentIncome: g.salary }, row.amount)));
          expect(row.saved + row.cost).toBe(row.amount);
          // A deposit never saves more than it costs, and always saves something at these salaries
          expect(row.saved).toBeGreaterThan(0);
          expect(row.saved).toBeLessThan(row.amount / 2);
        }
      }
      // Each deposit fits the room the same salary a year earlier creates (18%), the room every row assumes
      expect(Math.max(...RRSP_TABLE.amounts)).toBeLessThanOrEqual(0.18 * Math.min(...RRSP_TABLE.salaries));
    }
  });

  it('matches the hand-checked figures (TAX-SOURCES, 2026-12-09)', () => {
    const row = (code: Province, salary: number, amount: number) => rrspTable(code).groups.find((g) => g.salary === salary)!.rows.find((x) => x.amount === amount)!.saved;
    expect(row('ON', 60000, 10000)).toBe(2220); // 912 × 29.65% + 4,632 × 23.15% + 4,456 × 19.05% + LIFT 28.25 = 2,219.84
    expect(row('ON', 80000, 10000)).toBe(3115); // 10,000 × 29.65% + 150 of Health Premium
    expect(row('ON', 80000, 5000)).toBe(1483);
    expect(row('QC', 60000, 10000)).toBe(2801); // 912 × 36.1175% + 2,728 × 30.69% + 6,360 × 25.69% = 2,800.50
    expect(row('QC', 80000, 5000)).toBe(1806);
    expect(row('NU', 60000, 10000)).toBe(1968); // 912 × 27.5% + 2,722 × 21% + 6,366 × 18% = 1,968.30
    expect(row('AB', 80000, 10000)).toBe(3050); // 10,000 × 30.5%
    expect(row('NS', 80000, 10000)).toBe(3717); // 10,000 × 37.17% (wave-2 tax review)
  });

  it('is rendered in both languages with a caption that names the year, and says the figures are not refunds', () => {
    for (const code of PROVINCES) for (const lang of LANGS) {
      const v = provinceView(lang, code);
      const n = num(lang);
      expect(v.rrsp.caption).toContain(String(Y));
      // The deadline sentence is dated: shown until the RRSP deadline, gone the day after (wave-2 code review F5)
      expect(v.rrsp.deadline).toEqual([{ until: DEADLINES.rrsp.date, text: expect.stringContaining(formatter(lang).longDate(DEADLINES.rrsp.date)) }]);
      expect(pick(v.rrsp.deadline, new Date(`${DEADLINES.rrsp.date}T12:00:00`))).toBeDefined();
      expect(pick(v.rrsp.deadline, new Date('2027-03-02T12:00:00'))).toBeUndefined();
      expect(v.rrsp.intro).not.toContain(formatter(lang).longDate(DEADLINES.rrsp.date));
      expect(v.rrsp.after).not.toContain(formatter(lang).longDate(DEADLINES.rrsp.date));
      expect(v.rrsp.intro).toMatch(lang === 'en' ? /not refund amounts/ : /pas des montants de remboursement/);
      // The calculator's card above the table says what an RRSP is (one definition outside the folds); the section says under the table
      // what room every row assumes, with "room" said in plain words (plain-language pass, 2026-12-14)
      expect(sp(v.rrsp.after)).toContain(lang === 'en' ? 'enough RRSP room (the most you can put in and deduct)' : 'assez de droits de cotisation REER (le maximum que vous pouvez verser et déduire)');
      // Under the table of tax by income, the line on its last column names the RRSP and says what an FHSA is, with the short gloss;
      // the FHSA's limits are in the question about opening one
      const fhsa = v.byIncome.fhsa.map((p) => (typeof p === 'string' ? p : p.text)).join('');
      expect(fhsa, `${code} ${lang}`).toContain((lang === 'en' ? accountsEn : accountsFr).gloss.fhsa);
      expect(fhsa, `${code} ${lang}`).toMatch(lang === 'en' ? /an RRSP or/ : /un REER ou/);
      expect(v.faq[4].a).toContain(n.money(PARAMS[Y].limits.fhsaAnnual));
      expect(v.faq[4].a).toContain(n.money(PARAMS[Y].limits.fhsaLifetime));
      expect(v.rrsp.groups).toHaveLength(RRSP_TABLE.salaries.length);
      const r = rrspTable(code);
      v.rrsp.groups.forEach((g, i) => {
        expect(g.label).toContain(n.money(r.groups[i].salary));
        g.rows.forEach((row, j) => {
          expect(row.saved).toBe(n.money(r.groups[i].rows[j].saved));
          expect(row.cost).toBe(n.money(r.groups[i].rows[j].cost));
        });
      });
    }
  });
});

/** The working in the fold as one string: each row's label and amount, then the note. */
const working = (lang: 'en' | 'fr', code: Province) => { const x = provinceView(lang, code).rrsp.explain; return sp([...x.rows.map((r) => `${r.label} = ${r.amount}`), x.note].join(' | ')); };

describe('the sum that works out the $10,000 row on a $60,000 salary', () => {
  it('prints rows that add up to the total, which is the table’s figure, in both languages', () => {
    const dollars = (s: string) => Number(s.replace(/[^0-9]/g, ''));
    for (const code of PROVINCES) for (const lang of LANGS) {
      const rows = provinceView(lang, code).rrsp.explain.rows;
      expect(rows.map((r) => r.total)).toEqual(rows.map((_, i) => i === rows.length - 1));
      expect(rows.slice(0, -1).reduce((a, r) => a + dollars(r.amount), 0), `${code} ${lang}`).toBe(dollars(rows.at(-1)!.amount));
      expect(rows.at(-1)!.amount).toBe(provinceView(lang, code).rrsp.groups[0].rows.find((r) => dollars(r.amount) === 10000)!.saved);
    }
  });

  it('slices the deposit into parts that add up to the deposit, and savings that add up to the table’s figure', () => {
    for (const code of PROVINCES) {
      const { salary, amount } = RRSP_TABLE.explain;
      const s = savingSlices(code, Y, salary, amount);
      expect(s.slices.reduce((a, x) => a + x.amount, 0), code).toBe(amount);
      expect(s.from - s.to).toBe(amount);
      // The sentence calls the starting point the salary less the enhanced CPP/QPP deduction: the engine's taxable income
      expect(s.from).toBe(Math.round(calculateTax({ year: Y, province: code, employmentIncome: salary }).taxableIncome));
      expect(s.from).toBeLessThan(salary);
      expect(s.slices.reduce((a, x) => a + x.saved, 0) + s.extras.reduce((a, x) => a + x.amount, 0), code).toBe(s.total);
      expect(s.total).toBe(rrspTable(code).groups.find((g) => g.salary === salary)!.rows.find((x) => x.amount === amount)!.saved);
      // Each slice's dollars are its size times its rate, give or take the dollar that makes the parts add up
      for (const x of s.slices) expect(Math.abs(x.saved - x.amount * x.rate), `${code} ${x.amount} at ${x.rate}`).toBeLessThanOrEqual(1);
      // Top down: the rates fall as the deposit reaches lower brackets
      for (let i = 1; i < s.slices.length; i++) expect(s.slices[i].rate).toBeLessThan(s.slices[i - 1].rate);
    }
  });

  it('names Ontario’s LIFT credit, and nothing extra elsewhere', () => {
    const on = savingSlices('ON', Y, 60000, 10000);
    expect(on.slices.map((x) => [x.amount, +(x.rate * 100).toFixed(4)])).toEqual([[912, 29.65], [4632, 23.15], [4456, 19.05]]);
    expect(on.extras).toEqual([{ key: 'reduction', amount: 28 }]);
    for (const code of PROVINCES.filter((c) => c !== 'ON')) expect(savingSlices(code, Y, 60000, 10000).extras, code).toEqual([]);
    // The row is worked out in a fold under the table (plain-language pass): the fold's label, then the working
    expect(provinceView('en', 'ON').rrsp.explain.h).toBe('How $10,000 on a $60,000 salary adds up');
    const v = working('en', 'ON');
    expect(v).toContain('The deposit takes taxable income from $59,435 (the salary less the deduction for enhanced CPP (Canada Pension Plan) contributions) to $49,435.');
    expect(v).toContain('$912 at 29.65% = $271 | $4,632 at 23.15% = $1,072 | $4,456 at 19.05% = $849 | ');
    expect(v).toContain('Ontario tax reduction and LIFT credit = $28 | Tax saved = $2,220');
    expect(sp(provinceView('fr', 'ON').rrsp.explain.h)).toBe('Comment se calcule l’économie de 10 000 $ versés, pour un salaire de 60 000 $');
    expect(working('fr', 'ON')).toContain('Impôt économisé = 2 220 $');
  });

  it('says on the Quebec pages why the Quebec lines sit higher, from the deduction for workers', () => {
    expect(working('en', 'QC')).toContain('Quebec’s deduction for workers makes each Quebec bracket start $1,450 higher');
    expect(working('fr', 'QC')).toContain('La déduction pour travailleur relève chaque palier québécois de 1 450 $');
    expect(working('fr', 'QC')).toContain('912 $ à 36,12 % = 330 $ | 2 728 $ à 30,69 % = 837 $ | 6 360 $ à 25,69 % = 1 634 $');
    expect(working('en', 'ON')).not.toContain('deduction for workers');
  });

  it('is a different working on every page', () => {
    for (const lang of LANGS) {
      const all = PROVINCES.map((c) => working(lang, c).replace(provinceView(lang, c).name, ''));
      expect(new Set(all).size).toBe(PROVINCES.length);
    }
  });
});

describe('the $5,000 question shows its arithmetic', () => {
  // On the page's own $60,000 example, the salary its calculator opens on (design review, 2026-12-31)
  it('Ontario: $1,217 is $912 at 29.65% and $4,088 at 23.15%, in both languages', () => {
    const en = provinceView('en', 'ON').faq[2].a;
    // The answer first, then its arithmetic
    expect(text(en).trim()).toMatch(/^About \$1,217 in 2026 tax, for a person whose only income is a \$60,000 salary and who has the RRSP room\./);
    expect(text(en)).toContain('It comes off income taxed at more than one rate, federal and provincial together: $912 at 29.65% ($271) and $4,088 at 23.15% ($946).');
    const fr = provinceView('fr', 'ON').faq[2].a;
    expect(sp(text(fr)).trim()).toMatch(/^Environ 1 217 \$ d’impôt pour 2026, pour une personne dont le seul revenu est un salaire de 60 000 \$ et qui a les droits de cotisation REER nécessaires\./);
    expect(sp(text(fr))).toContain('912 $ à 29,65 % (271 $) et 4 088 $ à 23,15 % (946 $).');
  });
  it('every province: the parts of the answer add up to the answer', () => {
    for (const code of PROVINCES) {
      const s = savingSlices(code, 2026, 60000, 5000);
      expect(s.slices.reduce((a, x) => a + x.saved, 0) + s.extras.reduce((a, x) => a + x.amount, 0)).toBe(s.total);
      expect(s.total).toBe(Math.round(deductionSavings({ year: 2026, province: code, employmentIncome: 60000 }, 5000)));
      for (const lang of LANGS) for (const x of s.slices) expect(provinceView(lang, code).faq[2].a, `${code} ${lang}`).toContain(num(lang).money(x.saved));
    }
  });
});

describe('the fuller notes (Saskatchewan and the territories)', () => {
  it('Saskatchewan: the basic personal amount is last year’s indexed by the bracket lines’ rate, plus the Affordability Act’s step', () => {
    const now = BRACKETS[2026].SK, prev = BRACKETS[2025].SK;
    const index = now.brackets[1][0] / prev.brackets[1][0] - 1;
    expect(index).toBeCloseTo(0.02, 4);
    expect(now.bpa).toBe(Math.round(prev.bpa * (1 + index)) + SK_BPA_STEP.amount);
    expect(2026).toBeGreaterThanOrEqual(SK_BPA_STEP.from);
    expect(2026).toBeLessThanOrEqual(SK_BPA_STEP.to);
    expect(provinceView('en', 'SK').specific.notes.join(' ')).toContain('from $19,491 to $20,381: the Saskatchewan Affordability Act adds $500 a year');
    expect(sp(provinceView('fr', 'SK').specific.notes.join(' '))).toContain('de 19 491 $ à 20 381 $');
  });
  it('the Northwest Territories and Nunavut moved every line and the basic personal amount by the rate the note states', () => {
    for (const code of ['NT', 'NU'] as const) {
      const now = BRACKETS[2026][code], prev = BRACKETS[2025][code];
      // The rate as the note prints it (to a tenth of a percent), applied to each of last year's figures
      const index = Math.round((now.brackets[1][0] / prev.brackets[1][0] - 1) * 1000) / 1000;
      expect(index).toBe(0.02);
      now.brackets.slice(1).forEach(([lo], i) => expect(Math.abs(lo - prev.brackets[i + 1][0] * (1 + index)), `${code} line ${i + 1}`).toBeLessThanOrEqual(1));
      expect(Math.abs(now.bpa - prev.bpa * (1 + index))).toBeLessThanOrEqual(1);
      expect(provinceView('en', code).specific.notes.join(' ')).toContain('by 2%');
      expect(sp(provinceView('fr', code).specific.notes.join(' '))).toContain('de 2 %');
    }
  });
  it('the northern residents deductions, which the engine leaves out, are named on the three territories only', () => {
    for (const code of PROVINCES) {
      const north = code === 'NT' || code === 'NU' || code === 'YT';
      expect(provinceView('en', code).specific.notes.join(' ').includes('northern residents deductions (line 25500'), code).toBe(north);
      expect(provinceView('fr', code).specific.notes.join(' ').includes('habitants de régions éloignées (ligne 25500'), code).toBe(north);
    }
  });
});

describe('the WebApplication node', () => {
  it('names the page’s calculator at its own address in each language', () => {
    for (const lang of LANGS) {
      const v = provinceView(lang, 'NU');
      const ld = appLd(v.h1, `/${PROVINCE_SLUGS.NU}/`, v.description, lang);
      expect(ld['@type']).toBe('WebApplication');
      expect(ld.url).toBe(lang === 'en' ? 'https://maplesavings.ca/nunavut/' : 'https://maplesavings.ca/fr/nunavut/');
      expect(ld.inLanguage).toBe(lang === 'en' ? 'en-CA' : 'fr-CA');
    }
    // A province whose French address differs from its English one (wave-2 code review F7)
    const bc = provinceView('fr', 'BC');
    expect(appLd(bc.h1, `/${PROVINCE_SLUGS.BC}/`, bc.description, 'fr').url).toBe('https://maplesavings.ca/fr/colombie-britannique/');
    const bcEn = provinceView('en', 'BC');
    expect(appLd(bcEn.h1, `/${PROVINCE_SLUGS.BC}/`, bcEn.description, 'en').url).toBe('https://maplesavings.ca/bc/');
  });
});
