// The 2027 bracket guide (src/lib/tax/brackets-2027.ts, src/lib/guide-2027.ts): every figure pinned to the CRA's
// tables as read on 2026-12-09, the guide's sums and comparisons checked independently, and the guards that keep the
// calculators on 2026 until Quebec publishes (DECISIONS, 2026-12-09).
import { describe, it, expect } from 'vitest';
import { FEDERAL_2027, PROVINCES_2027, NOTES_2027, CHECKED_2027, GUIDE_2027 } from '../src/lib/tax/brackets-2027';
import { BRACKETS } from '../src/lib/tax/brackets';
import { CURRENT_YEAR, DEADLINES, FILING, PARAMS, YEARS, SK_BPA_STEP, rrspDollarLimit } from '../src/lib/tax/params';
import { calculateTax } from '../src/lib/tax/engine';
import { guide2027 } from '../src/lib/guide-2027';

// Typed from the CRA's sources, not from the data file: the indexation page (federal, modified 2026-11-26) and
// T4127-JAN 124th edition, table 8.1 (thresholds A, rates V) and table 8.2 (basic personal amounts), updated 2026-11-30.
const T4127: Record<string, { a: number[]; v: number[]; bpa: number }> = {
  federal: { a: [0, 60044, 120088, 186157, 265203], v: [0.14, 0.205, 0.26, 0.29, 0.33], bpa: 16879 },
  AB: { a: [0, 62424, 157344, 188813, 251750, 377625], v: [0.08, 0.10, 0.12, 0.13, 0.14, 0.15], bpa: 23225 },
  BC: { a: [0, 50363, 100728, 115648, 140430, 190405, 265545], v: [0.056, 0.077, 0.105, 0.1229, 0.147, 0.168, 0.205], bpa: 13216 },
  MB: { a: [0, 47000, 100000], v: [0.108, 0.1275, 0.174], bpa: 15780 },
  NB: { a: [0, 53693, 107388, 198902], v: [0.094, 0.14, 0.16, 0.195], bpa: 14019 },
  NL: { a: [0, 46152, 92303, 164792, 230710, 294734, 589469, 1178938], v: [0.087, 0.145, 0.158, 0.178, 0.198, 0.208, 0.213, 0.218], bpa: 15495 },
  NS: { a: [0, 32080, 64160, 100827, 162624], v: [0.0879, 0.1495, 0.1667, 0.175, 0.21], bpa: 12350 },
  NT: { a: [0, 54381, 108765, 176827], v: [0.059, 0.086, 0.122, 0.1405], bpa: 18672 },
  NU: { a: [0, 57252, 114503, 186156], v: [0.04, 0.07, 0.09, 0.115], bpa: 20170 },
  ON: { a: [0, 55023, 110049, 150000, 220000], v: [0.0505, 0.0915, 0.1116, 0.1216, 0.1316], bpa: 13261 },
  PE: { a: [0, 33928, 65820, 106890, 142520, 200000], v: [0.095, 0.1347, 0.166, 0.1762, 0.19, 0.20], bpa: 15000 },
  SK: { a: [0, 55950, 159856], v: [0.105, 0.125, 0.145], bpa: 21411 },
  YT: { a: [0, 60044, 120088, 186157, 500000], v: [0.064, 0.09, 0.109, 0.128, 0.15], bpa: 16879 },
};
const asTable = (s: { brackets: readonly (readonly [number, number])[]; bpa: number }) => ({ a: s.brackets.map((b) => b[0]), v: s.brackets.map((b) => b[1]), bpa: s.bpa });

describe('2027 figures, as the CRA published them', () => {
  it('federal: the indexation page (brackets, basic personal amount and its minimum)', () => {
    expect(asTable(FEDERAL_2027)).toEqual(T4127.federal);
    expect(FEDERAL_2027.bpaMin).toBe(15214);
    expect(FEDERAL_2027.index).toBe(0.026);
  });
  it('each of the twelve provinces and territories: T4127 tables 8.1 and 8.2; Quebec absent', () => {
    expect(Object.keys(PROVINCES_2027).sort()).toEqual(Object.keys(T4127).filter((k) => k !== 'federal').sort());
    expect('QC' in PROVINCES_2027).toBe(false);
    for (const [p, s] of Object.entries(PROVINCES_2027)) expect(asTable(s), p).toEqual(T4127[p]);
    expect(NOTES_2027.onSurtax).toEqual([[5940, 0.20], [7603, 0.36]]);
    expect(NOTES_2027.quebecAbatement).toBe(0.165);
    // T4127's BPAMB formula: $15,780 to $200,000 of net income, then less, $0 from $400,000 (tax review W3, T-3)
    expect(NOTES_2027.mbBpaPhaseOut).toEqual([200000, 400000]);
    const bpamb = (ni: number) => (ni <= 200000 ? 15780 : ni >= 400000 ? 0 : 15780 - ((ni - 200000) * 15780) / 200000);
    expect(bpamb(300000)).toBe(7890);
    // The tax review of wave 3's hand-worked cases: $15,780 at $200,000, $7,890 at $300,000, nothing from $400,000
    const [phaseFrom, phaseTo] = NOTES_2027.mbBpaPhaseOut;
    const mbAt = (ni: number) => (ni <= phaseFrom ? PROVINCES_2027.MB.bpa : ni >= phaseTo ? 0 : PROVINCES_2027.MB.bpa - ((ni - phaseFrom) * PROVINCES_2027.MB.bpa) / (phaseTo - phaseFrom));
    expect([mbAt(200000), mbAt(300000), mbAt(400000), mbAt(450000)]).toEqual([15780, 7890, 0, 0]);
    // N.L.: round(15,000 × 1.033) = 15,495; Saskatchewan: round(20,381 × 1.026) + 500 = 21,411
    expect(Math.round(15000 * 1.033)).toBe(PROVINCES_2027.NL.bpa);
    expect(BRACKETS[2026].SK.bpa).toBe(20381);
    expect(Math.round(20381 * 1.026) + 500).toBe(PROVINCES_2027.SK.bpa);
    // Ontario's surtax thresholds, indexed 2.1% from 2026's: 5,818 × 1.021 = 5,940.18, and T4127 gives 5,940;
    // 7,446 × 1.021 = 7,602.37, and T4127 gives 7,603. The figures are T4127's (pinned above); this checks each is
    // within $1 of the product, the most the rounding of the published 2026 amounts can account for
    expect(PARAMS[2026].ontario.surtax).toEqual([5818, 7446]);
    PARAMS[2026].ontario.surtax.forEach((v, k) => expect(Math.abs(NOTES_2027.onSurtax[k][0] - v * (1 + (PROVINCES_2027.ON.index as number))), `ON surtax ${k + 1}`).toBeLessThanOrEqual(1));
    expect(CHECKED_2027).toBe('2026-12-09');
  });
  it('British Columbia (paused), Manitoba (fixed by its Act) and Prince Edward Island (not indexed) equal their 2026 schedules', () => {
    for (const p of ['BC', 'MB', 'PE'] as const) {
      expect(PROVINCES_2027[p].brackets, p).toEqual(BRACKETS[2026][p].brackets);
      expect(PROVINCES_2027[p].bpa, p).toBe(BRACKETS[2026][p].bpa);
    }
    expect(PROVINCES_2027.MB.brackets.slice(1).map((b) => b[0])).toEqual([47000, 100000]);
    // B.C.'s pause, enacted for 2027 to 2030 (Budget Measures Implementation Act, 2026)
    expect(PROVINCES_2027.BC.index).toBe('paused');
    expect(NOTES_2027.bcPause).toMatchObject({ from: 2027, to: 2030, announced: '2026-02-17', act: 'Budget Measures Implementation Act, 2026', actYear: 2026 });
  });
  it('every indexed figure is its 2026 figure raised by the published factor, to the dollar (a check on the typing)', () => {
    const raised = (before: number, i: number) => before * (1 + i);
    const near = (now: number, before: number, i: number, label: string) => expect(Math.abs(now - raised(before, i)), label).toBeLessThanOrEqual(1);
    FEDERAL_2027.brackets.slice(1).forEach(([a], k) => near(a, BRACKETS[2026].federal.brackets[k + 1][0], FEDERAL_2027.index, `federal ${k + 2}`));
    near(FEDERAL_2027.bpa, PARAMS[2026].federal.bpaMax, FEDERAL_2027.index, 'federal BPA');
    near(FEDERAL_2027.bpaMin, PARAMS[2026].federal.bpaMin, FEDERAL_2027.index, 'federal BPA minimum');
    // Ontario's two top thresholds are fixed amounts (150,000 and 220,000); Yukon's top one (500,000) too
    const fixed = new Set(['ON 150000', 'ON 220000', 'YT 500000']);
    for (const [p, s] of Object.entries(PROVINCES_2027)) {
      if (typeof s.index !== 'number') continue;
      s.brackets.slice(1).forEach(([a], k) => {
        const before = BRACKETS[2026][p as keyof typeof PROVINCES_2027].brackets[k + 1][0];
        if (fixed.has(`${p} ${a}`)) expect(a, `${p} ${a}`).toBe(before);
        else near(a, before, s.index as number, `${p} threshold ${k + 2}`);
      });
    }
    // The basic personal amounts: indexed, except Newfoundland and Labrador's new base and Saskatchewan's $500 step
    for (const p of ['AB', 'NB', 'NS', 'NT', 'NU', 'ON'] as const) near(PROVINCES_2027[p].bpa, BRACKETS[2026][p].bpa, PROVINCES_2027[p].index as number, `${p} BPA`);
    expect(PROVINCES_2027.NL.bpa).toBe(Math.round(NOTES_2027.nlBpaBase * (1 + (PROVINCES_2027.NL.index as number))));
    expect(PROVINCES_2027.SK.bpa).toBe(Math.round(BRACKETS[2026].SK.bpa * 1.026) + SK_BPA_STEP.amount);
    expect(PROVINCES_2027.YT.bpa).toBe(FEDERAL_2027.bpa);
  });
});

describe('the calculators stay on 2026 while Quebec has not published 2027', () => {
  it('2027 is not a calculator year, and could only become one with Quebec', () => {
    expect(YEARS).not.toContain(2027);
    expect(Object.keys(BRACKETS)).not.toContain('2027');
    // When 2027 joins YEARS, this file's guide-only schedules must give way to BRACKETS[2027] with Quebec in it
    // (tax-year-update skill): a partial year must never reach a calculator.
    if ((YEARS as readonly number[]).includes(2027)) expect((BRACKETS as Record<string, Record<string, unknown>>)['2027']?.QC).toBeDefined();
  });
  it('the tax year, the deposit season and the filing season are 2026; the guide says "the return you file by April 30, 2027 is for 2026"', () => {
    // If one of these moves, fold the 2027 guide into BracketsGuide first (its "which year" section and FAQ assume them)
    expect(CURRENT_YEAR).toBe(2026);
    expect(DEADLINES.taxYear).toBe(2026);
    expect(FILING.taxYear).toBe(2026);
    // Until then, the province pages and the take-home calculator link the 2027 guide
    expect(GUIDE_2027).toBe('/blog/tax-brackets-canada-2027/');
  });
  it('the next year’s RRSP dollar limit is the CRA’s figure for the year it is labelled with (tax review W3, T-2)', () => {
    // CRA, "MP, DB, RRSP, DPSP, ALDA, TFSA limits, YMPE and the YAMPE", read 2026-12-09
    expect(rrspDollarLimit(2026)).toBe(33810);
    expect(rrspDollarLimit(2027)).toBe(35390);
    expect(rrspDollarLimit(2028)).toBe(36390);
    expect(() => rrspDollarLimit(2029)).toThrow(/not published/);
    // The RRSP calculator's FAQ and the plan's note: "The {CURRENT_YEAR + 1} dollar limit is …"
    expect(rrspDollarLimit(CURRENT_YEAR + 1)).toBe(35390);
  });
  it('2026 results are the ones the calculators gave before the 2027 data existed', () => {
    const tax = (province: 'ON' | 'QC' | 'BC' | 'AB' | 'MB', employmentIncome: number) => calculateTax({ year: 2026, province, employmentIncome }).incomeTax;
    expect(tax('ON', 75000)).toBe(12704.65);
    expect(tax('QC', 60000)).toBe(10073.97);
    expect(tax('BC', 120000)).toBe(25163.45);
    expect(tax('AB', 50000)).toBe(5877.08);
    expect(tax('MB', 120000)).toBe(30413.91);
  });
});

describe('the 2027 guide, as written', () => {
  const en = guide2027('en');
  const fr = guide2027('fr');
  it('compares every threshold with 2026 by subtraction', () => {
    expect(en.fed.steps.map((s) => s.change)).toEqual(['', '+$1,521', '+$3,043', '+$4,717', '+$6,721']);
    expect(en.fed.steps.map((s) => s.range)).toEqual(['Up to $60,044', '$60,044 to $120,088', '$120,088 to $186,157', '$186,157 to $265,203', 'Over $265,203']);
    const on = en.provs.find((r) => r.p === 'ON')!;
    expect(on.steps.map((s) => s.change)).toEqual(['', '+$1,132', '+$2,264', 'none', 'none']);
    expect(on.bpaChange).toBe('+$272');
    expect(en.x.bpaChange).toBe('$427');
    expect(en.x.allRatesSame).toBe(true);
    expect(en.x.unmoved.map((u) => u.code)).toEqual(['BC', 'MB', 'PE']);
    expect(en.x.count).toBe(12);
    for (const r of en.provs) r.lines.slice(1).forEach((l, k) => expect(l.change).toBe(PROVINCES_2027[r.p].brackets[k + 1][0] - BRACKETS[2026][r.p].brackets[k + 1][0]));
  });
  it('the short answer states the federal schedule within its first 100 words, and says Quebec has not published', () => {
    const plain = (s: string) => s.replace(/<[^>]+>/g, '');
    const words = plain(en.t.short.text(en.x)).split(/\s+/);
    expect(words.length).toBeLessThanOrEqual(100);
    // Thirty words at most (owner, 2026-12-31): the ends of the schedule, then Quebec. The table under it has every bracket.
    expect(plain(en.t.short.text(en.x))).toBe('In 2027, federal rates run from 14% on the first $60,044 of taxable income to 33% above $265,203.');
    expect(plain(en.t.short.quebec(en.x))).toBe('Quebec has not published its 2027 brackets yet (checked December 9, 2026).');
    expect(plain(fr.t.short.quebec(fr.x)).replace(/[  ]/g, ' ')).toContain('Le Québec n’a pas encore publié ses paliers de 2027 (vérifié le 9 décembre 2026)');
    // The whole schedule in a sentence, what moved, and the basic amount
    expect(plain(en.t.faq(en.x)[0].a)).toContain('14% on the first $60,044 of taxable income, 20.5% up to $120,088, 26% up to $186,157, 29% up to $265,203 and 33% above that');
    expect(en.t.fed.moved(en.x)).toBe('From 2026, the thresholds (the incomes where each rate starts) rose 2.6% and the rates did not change.');
    expect(en.t.fed.more(en.x)[0][1]).toBe('The federal basic personal amount (a tax credit every resident of Canada can claim) is $16,879 for 2027, $427 more than in 2026.');
  });
  it('every sentence, caption and answer is whole in both languages, with French typography', () => {
    for (const g of [en, fr]) {
      const { t, x } = g;
      const texts = [
        ...Object.values(t.page).map((f) => f(x)), t.short.text(x), t.short.quebec(x), t.fed.h(x), t.fed.caption(x), t.fed.how, t.fed.moved(x), t.fed.moreH, ...t.fed.more(x).flat(), t.table.change, t.glance.h(x), ...t.glance.intro(x).flat(), t.glance.caption(x), t.glance.quebec(x),
        t.prov.h2(x), ...g.provs.flatMap((r) => [t.prov.h(r.p, r.name, x), t.prov.caption(r.p, r.name, x), t.prov.bpa(r.name, x.bpaOf[r.p], r.bpaChange, x), t.prov.calcPre(x), t.prov.calc(r.p, r.name, x), t.prov.note(r.p, x) ?? '', t.glance.indexed(r.index), t.glance.since(r.bpaChange, x)]),
        t.quebec.h(x), ...t.quebec.p(x).flat(), ...t.final.p(x).flat(), t.toPrev(x), ...t.more(x).map((m) => m.label), ...t.faq(x).flatMap((f) => [f.q, f.a]),
      ];
      for (const s of texts) expect(s, s).not.toMatch(/undefined|NaN|\[object|null/);
      // French: a non-breaking space before : ; ? ! and between a figure and % or $ (tags and their addresses aside)
      if (g === fr) for (const s of texts) expect(s.replace(/<[^>]+>/g, ''), s).not.toMatch(/[^  ][:;?!]|\d[%$]|\d %|\d \$/);
    }
    expect(fr.t.page.title(fr.x)).toBe('Taux et paliers d’imposition 2027 au Canada');
    expect(en.t.page.title(en.x)).toBe('Tax Brackets 2027 Canada: Federal & Provinces');
    // N.L.'s amount is announced, applied by the CRA "if enacted as proposed" (code review W3-01); B.C.'s pause is law:
    // the Budget Measures Implementation Act, 2026, S.B.C. 2026, c. 5 (tax review of wave 3), so its note says so and
    // carries no "if enacted"
    for (const g of [en, fr]) expect(g.t.prov.note('NL', g.x)).toMatch(/if enacted as proposed|s’il est adopté comme proposé/);
    const plain = (s: string | undefined) => (s ?? '').replace(/<[^>]+>/g, '').replace(/[  ]/g, ' ');
    expect(plain(en.t.prov.note('BC', en.x))).toBe('British Columbia paused the indexation of its brackets and non-refundable tax credits for 2027 to 2030, so its 2027 figures are its 2026 ones. The pause was announced on February 17, 2026 and enacted in its Budget Measures Implementation Act, 2026.');
    expect(plain(fr.t.prov.note('BC', fr.x))).toBe('La Colombie-Britannique a suspendu l’indexation de ses paliers et de ses crédits d’impôt non remboursables pour les années 2027 à 2030 : ses chiffres de 2027 sont donc ceux de 2026. La mesure a été annoncée le 17 février 2026 et adoptée dans sa loi budgétaire de 2026, la Budget Measures Implementation Act, 2026.');
    // T4127 says it reflects "some" changes announced "which, if enacted as proposed, would be effective January 1,
    // 2027": the qualifier names some changes, not every provincial figure (tax review of wave 3, optional note)
    expect(en.t.glance.intro(en.x).flat().join(' ')).toContain('. The formulas include some recently announced changes the CRA applies if enacted as proposed');
    expect(en.t.final.p(en.x).flat().join(' ')).toContain('which include some recently announced changes the CRA applies if enacted as proposed');
    expect(fr.t.glance.intro(fr.x).flat().join(' ')).toContain('. Ces formules tiennent compte de certaines modifications annoncées récemment, que l’ARC applique si elles sont adoptées comme proposé');
    expect(fr.t.final.p(fr.x).flat().join(' ')).toContain('Elles tiennent compte de certaines modifications annoncées récemment, que l’ARC applique si elles sont adoptées comme proposé');
    expect(en.t.prov.note('MB', en.x)).toContain('shrinks between $200,000 and $400,000 of net income, to nothing from $400,000');
    // The return being filed and the calculators' year are read from their own places (code review W3-07)
    expect(en.x.taxYear).toBe(FILING.taxYear);
    expect(en.x.calcYear).toBe(CURRENT_YEAR);
    expect(en.provs.find((r) => r.p === 'ON')!.id).toBe('ontario');
  });
});
