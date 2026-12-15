// The two RRSP guides (/blog/rrsp-deadline/ and /blog/rrsp-tax-refund/) print figures worked out by
// the engine at build time. These pin the figures the tax review checked by hand (fact sheet B7,
// 2026-12-02), and the cases the refund guide explains in words, so a change to the engine that
// would make the guides' sentences wrong fails here first.
import { describe, expect, it } from 'vitest';
import { deductionSavings, quebecWorkerDeduction, savingsBreakdown, type Province } from '../src/lib/tax/engine';
import { formatter } from '../src/lib/i18n/format';
import { link } from '../src/lib/i18n';
import { en as refundEn } from '../src/copy/rrsp-tax-refund.en';
import { fr as refundFr } from '../src/copy/rrsp-tax-refund.fr';
import { DEADLINES } from '../src/lib/tax/params';
import { sixtiethDay } from '../src/lib/dated';
import { estimateRefund, type RefundInput } from '../src/lib/tax/refund';
import { solve } from '../src/lib/invest';

const saved = (province: Province, income: number, amount = 5000) =>
  deductionSavings({ year: 2026, province, employmentIncome: income }, amount);

describe('RRSP guides: tax saved by a $5,000 deposit in 2026', () => {
  it('matches the hand-checked figures', () => {
    expect(saved('ON', 60000)).toBeCloseTo(1216.78, 2);
    expect(saved('AB', 150000)).toBeCloseTo(1800, 2);
    expect(saved('ON', 40000)).toBeCloseTo(1352.5, 2);
    expect(saved('BC', 40000)).toBeCloseTo(1158, 2);
    expect(saved('QC', 80000)).toBeCloseTo(1805.87, 2);
  });
  it('at $60,000 in Ontario it saves less than the marginal rate suggests (a bracket line)', () => {
    expect(saved('ON', 60000)).toBeLessThan(0.2965 * 5000);
  });
  it('in Ontario, $75,000 saves more than $90,000 (the health premium steps down)', () => {
    expect(saved('ON', 75000)).toBeGreaterThan(saved('ON', 90000));
  });
  it('an income too low to be taxed saves nothing now', () => {
    expect(saved('ON', 15000, 2000)).toBe(0);
  });
});

describe('RRSP deadline for the 2026 tax year', () => {
  it('is Monday, March 1, 2027: day 60, not moved by a weekend', () => {
    expect(sixtiethDay(2027)).toBe('2027-03-01');
    expect(DEADLINES.rrsp.date).toBe('2027-03-01');
    expect(new Date('2027-03-01T00:00:00Z').getUTCDay()).toBe(1);
  });
  it('last year day 60 was a Sunday, which is why the 2025 deadline was March 2, 2026', () => {
    expect(sixtiethDay(2026)).toBe('2026-03-01');
    expect(new Date('2026-03-01T00:00:00Z').getUTCDay()).toBe(0);
  });
});

// Tax review of v6 (2026-12-02): figures worked out by hand that the guides and calculators print

describe('v6 tax review: hand-checked figures', () => {
  it('Ontario $5,000 deposits: the premium step at $75,000, the plain rate at $80,000 and $90,000, and $30,000', () => {
    expect(saved('ON', 75000)).toBeCloseTo(1632.5, 2);
    expect(saved('ON', 80000)).toBeCloseTo(1482.5, 2); // the RRSP calculator's example
    expect(saved('ON', 90000)).toBeCloseTo(1482.5, 2);
    expect(saved('ON', 30000)).toBeCloseTo(715.9, 2);
    expect(saved('QC', 60000)).toBeCloseTo(1516, 2);
  });
  it('the refund guide example: Ontario, $75,000, $14,000 taken off', () => {
    const zero = { selfEmployment: 0, pension: 0, governmentBenefits: 0, rrspWithdrawals: 0, interestOther: 0, rental: 0, eligibleDividends: 0, capitalGains: 0, rrsp: 0, fhsa: 0, otherDeductions: 0, age65: false, disability: false, tuition: 0, medical: 0, donations: 0 };
    const base: RefundInput = { ...zero, year: 2026, province: 'ON', employment: 75000, withheld: 14000 };
    const r = estimateRefund(base);
    expect(r.federalTax).toBeCloseTo(8258.6, 1);
    expect(r.provincialTax).toBeCloseTo(4446.06, 1);
    const d = estimateRefund({ ...base, rrsp: 5000 });
    expect(d.federalTax).toBeCloseTo(7233.6, 1);
    expect(d.provincialTax).toBeCloseTo(3838.56, 1);
  });
  it('the growth calculator link for the HalfTheTime video asks about $246 a month', () => {
    const r = solve('contributeamount', { startingAmount: 0, contributionAmount: 0, contributionFreq: 'monthly', contributionTiming: 'end', annualRate: 0.05, compoundFreq: 'annually', years: 20, targetAmount: 100000 });
    expect(r.achievable && r.solvedValue).toBeCloseTo(246.42, 1);
  });
});

describe('RRSP refund guide: why $10,000 does not save twice $5,000 (savingsBreakdown, search wave 1)', () => {
  const on = (amount: number) => savingsBreakdown({ year: 2026, province: 'ON', employmentIncome: 60000 }, amount);
  it('Ontario, $60,000: $10,000 crosses the federal line at $58,523 and Ontario’s at $53,891', () => {
    const b = on(10000);
    // $60,000 less the enhanced CPP deduction ($565) is $59,435 of taxable income; $10,000 brings it to $49,435
    expect(b.taxable).toBeCloseTo(59435, 2);
    expect(b.after).toBeCloseTo(49435, 2);
    expect(b.slices.map((s) => [s.lower, s.upper])).toEqual([[58523, 59435], [53891, 58523], [49435, 53891]]);
    // 20.5% + 9.15%, 14% + 9.15%, 14% + 5.05%
    expect(b.slices.map((s) => +(s.combined * 100).toFixed(4))).toEqual([29.65, 23.15, 19.05]);
    expect(b.slices.reduce((t, s) => t + s.amount, 0)).toBeCloseTo(10000, 6);
    // Ontario's LIFT credit: $875 less 5% of net income over $32,500 = $28.25 at $49,435
    expect(b.other).toBeCloseTo(28.25, 1); // the total is to the cent (deductionSavings)
    expect(b.brackets + b.other).toBeCloseTo(b.total, 6);
    expect(b.total).toBeCloseTo(2219.84, 2);
    expect(Math.round(b.total)).toBeLessThan(2 * Math.round(saved('ON', 60000)));
  });
  it('a deposit inside one bracket is one slice at the marginal bracket rate, with nothing left over', () => {
    const b = savingsBreakdown({ year: 2026, province: 'ON', employmentIncome: 90000 }, 10000);
    expect(b.slices).toHaveLength(1);
    expect(b.total).toBeCloseTo(2965, 2);
    expect(b.other).toBeCloseTo(0, 2);
  });
  it('Quebec: the Quebec line moves up by the deduction for workers, as on the calculators’ chart', () => {
    const b = savingsBreakdown({ year: 2026, province: 'QC', employmentIncome: 60000 }, 10000);
    expect(b.slices.map((s) => s.lower)).toEqual([58523, 54345 + quebecWorkerDeduction(2026, 60000), 49435]);
    // Federal rates after the 16.5% abatement: 20.5% × 0.835 + 19% and 14% × 0.835 + 19% / 14%
    expect(b.slices.map((s) => +(s.combined * 100).toFixed(4))).toEqual([36.1175, 30.69, 25.69]);
    expect(b.other).toBeCloseTo(0, 2);
  });
  it('the guide’s sentences state those figures, in both languages', () => {
    const args = (F: ReturnType<typeof formatter>, L: (to: string) => string) => ({
      L, amount: F.money(5000), k10: F.money(10000), on60: F.money(1217), s60: F.money(60000), net60: F.money(59435),
      fedLine: F.money(58523),
      drop: { after: F.money(49435), total: F.money(2220), double: F.money(2434), liftEnds: F.money(50000), toFed: F.money(912), toProv: F.money(5544), provLine: F.money(53891) },
    }) as unknown as Parameters<typeof refundEn.body.dropAfter>[0];
    const e = args(formatter('en'), (to) => link('en', to));
    expect(refundEn.body.dropAfter(e)).toBe('So $5,000 saves $1,217, and $10,000 saves $2,220 rather than $2,434: the second $5,000 sits lower in your income, where each dollar is taxed less. The <a href="/rrsp-calculator/">RRSP calculator</a> works this out slice by slice for your own salary.');
    expect(refundEn.body.dropOther(e)).toBe('Ontario’s low-income credit (LIFT), which begins below $50,000 of net income');
    const f = args(formatter('fr'), (to) => link('fr', to));
    expect(refundFr.body.dropAfter(f)).toContain(`10\u00a0000\u00a0$ font économiser 2\u00a0220\u00a0$ plutôt que 2\u00a0434\u00a0$`);
    expect(refundFr.body.dropAfter(f)).toContain('href="/fr/calculateur-reer/">calculateur de REER</a>');
    // How much of the deposit reaches each bracket line (wave-1 SEO review S1): 59,435 − 58,523 = 912; 58,523 − 53,891 = 4,632
    expect(refundEn.body.drop(e)).toContain('The first $912 of a deposit brings it down to the federal bracket line at $58,523, and $5,544 in total reaches Ontario’s line at $53,891. A $10,000 deposit brings it down to $49,435, across both lines:');
    expect(refundFr.body.drop(f)).toContain('Les premiers 912\u00a0$ d’une cotisation le ramènent à la limite du palier fédéral, à 58\u00a0523\u00a0$, et 5\u00a0544\u00a0$ au total, à la limite ontarienne de 53\u00a0891\u00a0$.');
    expect(refundEn.body.dropH(e)).toBe('How much a $10,000 RRSP deposit saves, and when it drops you to a lower tax bracket');
    // The CRA's French name for Ontario's LIFT credit (form 5006-A, ON428-A), not the English acronym (wave-1 reviews)
    expect(refundFr.body.dropOther(f)).toBe('Crédit d’impôt de l’Ontario pour les personnes et les familles à faible revenu (CIPFR), qui commence sous 50\u00a0000\u00a0$ de revenu net');
    // New Brunswick's low-income reduction, left out of the $10,000 column (wave-1 tax review F8)
    expect(refundEn.body.lowLeftOut('NB', 'New Brunswick', '$50,000')).toBe('New Brunswick’s low-income tax reduction, which can apply below about $50,000 of net income, is left out.');
    expect(refundFr.body.lowLeftOut('NB', 'Nouveau-Brunswick', '50\u00a0000\u00a0$')).toBe('La réduction d’impôt pour les personnes à faible revenu du Nouveau-Brunswick, possible sous environ 50\u00a0000\u00a0$ de revenu net, n’est pas comptée.');
  });
});

describe('/rrsp-calculator/: the FAQ on a bigger deposit states the guide’s own figures', () => {
  it('Ontario, $60,000: $5,000 saves about $1,217 and $10,000 about $2,220, in both languages', async () => {
    const { en } = await import('../src/copy/rrsp-calculator.en');
    const { fr } = await import('../src/copy/rrsp-calculator.fr');
    const on = (amount: number) => Math.round(deductionSavings({ year: DEADLINES.taxYear, province: 'ON', employmentIncome: 60000 }, amount));
    expect([on(5000), on(10000)]).toEqual([1217, 2220]);
    expect(on(10000)).toBe(Math.round(savingsBreakdown({ year: DEADLINES.taxYear, province: 'ON', employmentIncome: 60000 }, 10000).total));
    const args = (lang: 'en' | 'fr') => {
      const F = formatter(lang);
      return { L: (to: string) => link(lang, to), big: { k5: F.money(5000), k10: F.money(10000), salary: F.money(60000), on5: F.money(on(5000)), on10: F.money(on(10000)) } } as unknown as Parameters<typeof en.faq>[0];
    };
    const qa = (faq: { q: string; a: string }[]) => faq.find((x) => x.a.includes('#drop'))!;
    const e = qa(en.faq(args('en')));
    // Worded as people search (wave-1 SEO review S2), still an estimated saving, never a refund
    expect(e.q).toBe('How much tax does a $10,000 RRSP contribution save?');
    expect(e.a).toBe('<p>On a $60,000 salary in Ontario, about $2,220: an estimated tax saving, not a refund amount. That is less than twice the $1,217 that $5,000 saves, because the second $5,000 comes off income taxed at a lower rate. <a href="/blog/rrsp-tax-refund/#drop">See it worked out slice by slice</a>.</p>');
    const f = qa(fr.faq(args('fr')));
    expect(f.q).toBe('Combien d’impôt une cotisation REER de 10\u00a0000\u00a0$ fait-elle économiser\u00a0?');
    expect(f.a).toContain('environ 2\u00a0220\u00a0$\u00a0: c’est une économie d’impôt estimée, pas un montant de remboursement. C’est moins que le double des 1\u00a0217\u00a0$');
    // The Quebec question the critique kept (W1-C2; SEO review S10), with the abatement from params
    const q = (faq: { q: string; a: string }[], start: string) => faq.find((x) => x.q.startsWith(start))!;
    expect(q(en.faq({ ...args('en'), abatement: '16.5%' }), 'Does this RRSP calculator work in Quebec').a).toContain('the federal one after the 16.5% Quebec abatement (a reduction of federal tax for Quebec residents), and the Quebec one at Quebec’s rates');
    expect(q(fr.faq({ ...args('fr'), abatement: '16,5\u00a0%' }), 'Ce calculateur REER fonctionne-t-il au Québec').a).toContain('la fédérale après l’abattement du Québec de 16,5\u00a0%');
    expect(f.a).toContain(`href="${link('fr', '/blog/rrsp-tax-refund/')}#drop"`);
  });
});
