// Every calculator answers its own example in the HTML a crawler reads, instead of "$0" (TS-01, 2026-12-09). The
// figures come from the views the pages and their scripts share (src/lib/*-view.ts); this file pins each example to
// the engine, in both languages, and checks the sentences that state it: the right figure, the right province, a
// saving never called a refund, and every sum adding up from the rounded lines it shows.
import { describe, expect, it } from 'vitest';
import { formatter } from '../src/lib/i18n/format';
import { calculateTax, deductionSavings, marginalRate, PROVINCES, type Province } from '../src/lib/tax/engine';
import { estimateRefund } from '../src/lib/tax/refund';
import { savings } from '../src/lib/savings-view';
import { takeHome } from '../src/lib/take-home-view';
import { refundView, exampleInput, REFUND_EXAMPLES } from '../src/lib/refund-view';
import { gains } from '../src/lib/gains-view';
import { solve } from '../src/lib/invest';
import { calcExample, CALC_INCOME, provinceView } from '../src/lib/provinces';
import { provinceName } from '../src/lib/site';
import * as fhsaFr from '../src/copy/fhsa-calculator.fr';
import * as calcEn from '../src/copy/savings-calculator.en';
import * as calcFr from '../src/copy/savings-calculator.fr';
import * as refEn from '../src/copy/tax-refund.en';
import * as refFr from '../src/copy/tax-refund.fr';
import * as cgEn from '../src/copy/capital-gains.en';
import * as cgFr from '../src/copy/capital-gains.fr';
import * as invEn from '../src/copy/invest.en';
import * as invFr from '../src/copy/invest.fr';

const NBSP = ' ';
const YEAR = 2026 as const;
const en = formatter('en');
const fr = formatter('fr');
const deposit = (province: Province, income: number, fhsaAmt: number, rrspIn: number) =>
  savings({ year: YEAR, province, income, other: 0, rrspIn, roomLimit: null, fhsaAmt, incomeTyped: true });

describe('FHSA and RRSP calculators: the example in the panel', () => {
  it('the FHSA example: $8,000 on $60,000 in Ontario (English), on $70,000 in Quebec (French)', () => {
    const on = deposit('ON', 60000, 8000, 0);
    expect(on.total).toBe(Math.round(deductionSavings({ year: YEAR, province: 'ON', employmentIncome: 60000 }, 8000)));
    expect(on.total).toBe(1811);
    const qc = deposit('QC', 70000, 8000, 0);
    expect(qc.total).toBe(Math.round(deductionSavings({ year: YEAR, province: 'QC', employmentIncome: 70000 }, 8000)));
    expect(qc.total).toBe(2889);
  });
  it('the French FHSA question answers for Quebec, like the example above it (wave-1 French review F2, SEO review S3)', () => {
    // By hand, 2026: at 70 000 $, 8 000 × (20.5% × 0.835 + 19%) = 2 889.40 (tax review); at 50 000 $, the whole
    // deposit sits in the lowest brackets (federal taxable 49 535 $, Quebec 48 085 $): 8 000 × (14% × 0.835 + 14%) = 2 055.20
    expect(deductionSavings({ year: YEAR, province: 'QC', employmentIncome: 70000 }, 8000)).toBeCloseTo(2889.4, 1);
    expect(deductionSavings({ year: YEAR, province: 'QC', employmentIncome: 50000 }, 8000)).toBeCloseTo(2055.2, 1);
    const a = { incLow: fr.money(50000), sLow: fr.money(2055), incHigh: fr.money(70000), sHigh: fr.money(2889), annual: fr.money(8000), L: (to: string) => to } as unknown as Parameters<typeof fhsaFr.fr.faq>[0];
    const q = fhsaFr.fr.faq(a).find((x) => x.q.includes('retour d’impôt'))!;
    expect(q.a).toContain(`d’environ 2${NBSP}055${NBSP}$ avec un salaire de 50${NBSP}000${NBSP}$, et de 2${NBSP}889${NBSP}$ avec 70${NBSP}000${NBSP}$.`);
    expect(q.a).toContain('pas un montant de remboursement');
    expect(q.a).toContain('un remboursement plus élevé');
    expect(q.a).not.toContain('Ontario');
  });

  it('the RRSP example: $5,000 on $80,000, in Ontario (English) and Quebec (French)', () => {
    const on = deposit('ON', 80000, 0, 5000);
    // $5,000 at the 29.65% combined rate of an $80,000 salary in Ontario (20.5% federal, 9.15% Ontario): $1,482.50
    expect(on.total).toBe(1483);
    expect(on.total).toBe(Math.round(deductionSavings({ year: YEAR, province: 'ON', employmentIncome: 80000 }, 5000)));
    const qc = deposit('QC', 80000, 0, 5000);
    expect(qc.total).toBe(1806);
  });

  it('an estimated saving is labelled as tax, and the line under it says it is not a refund', () => {
    expect(calcEn.en.saveLabel.join('')).not.toMatch(/refund/i);
    expect(calcFr.fr.saveLabel.join('')).not.toMatch(/rembours|retour d’impôt/i);
    expect(calcEn.en.script.savingsLine.back(30)).toBe('About <b>30¢ less tax</b> for each dollar. An estimate, not your refund.');
    expect(calcFr.fr.script.savingsLine.back(30)).toBe(`Environ <b>30${NBSP}¢ d’impôt en moins</b> par dollar versé. Une estimation, pas votre remboursement.`);
  });

  it('the panel adds up from its rounded lines', () => {
    for (const v of [deposit('ON', 60000, 8000, 0), deposit('QC', 70000, 8000, 0), deposit('ON', 80000, 0, 5000), deposit('QC', 80000, 0, 5000)]) {
      expect(v.fhsaSave + v.rrspSave).toBe(v.total);
      expect(v.fedSave + v.provSave).toBe(v.total);
      expect(v.contrib - v.total).toBe(v.netCost);
      expect(v.taxBefore - v.total).toBe(v.taxAfter);
      expect(v.bar.you + v.bar.back).toBeCloseTo(100, 6);
      expect(v.line.kind).toBe('back');
    }
  });

  it('the example line beside the "Example" label names the deposit, salary, province and year', () => {
    const e = { amount: 80000, income: en.money(80000), fhsa: en.money(8000), rrsp: en.money(5000), code: 'ON' as const, name: 'Ontario', year: YEAR };
    expect(calcEn.en.script.example.rrsp(e)).toBe('$5,000 into an RRSP on an $80,000 salary in Ontario, 2026.');
    expect(calcEn.en.script.example.tax({ ...e, amount: 60000, income: en.money(60000), code: 'YT', name: 'Yukon' })).toBe('A $60,000 salary in the Yukon, 2026.');
    const f = { ...e, income: fr.money(70000), fhsa: fr.money(8000), code: 'QC' as const, name: 'Québec' };
    expect(calcFr.fr.script.example.fhsa(f)).toBe(`8${NBSP}000${NBSP}$ dans un CELIAPP, pour un salaire de 70${NBSP}000${NBSP}$ au Québec, en 2026.`);
  });
});

describe('province pages: a $60,000 salary, before any contribution', () => {
  // Income tax on $60,000 in 2026, worked out independently for the search plan (TS-01) and pinned here
  const TAX: Record<Province, number> = {
    AB: 7970, BC: 7906, MB: 9888, NB: 9613, NL: 9897, NS: 10934, NT: 7722, NU: 6887, ON: 8321, PE: 10214, QC: 10074, SK: 9141, YT: 7775,
  };
  it('the panel shows the engine’s income tax and marginal rate for each of the 13', () => {
    expect(CALC_INCOME).toBe(60000);
    for (const code of PROVINCES) {
      const v = calcExample(code);
      expect(v.taxBefore, code).toBe(Math.round(calculateTax({ year: YEAR, province: code, employmentIncome: 60000 }).incomeTax));
      expect(v.taxBefore, code).toBe(TAX[code]);
      expect(v.mBefore, code).toBe(marginalRate({ year: YEAR, province: code, employmentIncome: 60000, otherIncome: 0 }));
      // Nothing put in: no saving line, so the panel shows no "$0"
      expect(v.contrib, code).toBe(0);
      expect(v.line.kind, code).toBe('none');
    }
  });
  it('the example line beside those figures names the salary, the province and the year, in both languages', () => {
    for (const code of PROVINCES) for (const [lang, F, copy] of [['en', en, calcEn.en], ['fr', fr, calcFr.fr]] as const) {
      const line = copy.script.example.tax({ amount: CALC_INCOME, income: F.money(CALC_INCOME), fhsa: '', rrsp: '', code, name: provinceName(lang, code), year: YEAR });
      for (const part of [F.money(60000), provinceName(lang, code), String(YEAR)]) expect(line, `${code} ${lang}`).toContain(part);
      // The page opens the calculator on that salary
      const v = provinceView(lang, code);
      expect(v.calcIncome).toBe(60000);
      expect(v.lede).toContain(String(YEAR));
    }
  });
});

describe('take-home pay: $80,000 in Ontario (English), in Quebec (French)', () => {
  it('the net pay and its lines add up', () => {
    for (const [code, net] of [['ON', 60303], ['QC', 57012]] as const) {
      const v = takeHome(YEAR, code, 80000);
      expect(v.net, code).toBe(net);
      expect(v.fed + v.prov + v.cpp + v.ei + v.qpip + v.net, code).toBe(80000);
      expect(v.qpip > 0, code).toBe(code === 'QC');
    }
  });
});

describe('tax refund: $75,000 of pay and the tax taken off it', () => {
  it('Ontario: $14,000 taken off gives back about $1,295; Quebec: $16,500 (box 22 and RL-1 box E) gives back about $1,178', () => {
    const want = { en: 1295, fr: 1178 };
    for (const lang of ['en', 'fr'] as const) {
      const ex = REFUND_EXAMPLES[lang];
      const v = refundView(exampleInput(YEAR, ex.province, ex.pay, ex.withheld));
      const r = estimateRefund(exampleInput(YEAR, ex.province, ex.pay, ex.withheld));
      expect(v.owed, lang).toBe(Math.round(r.federalTax) + Math.round(r.provincialTax) + Math.round(r.selfEmployedCpp));
      expect(v.kind, lang).toBe('refund');
      expect(v.amount, lang).toBe(ex.withheld - v.owed);
      expect(v.amount, lang).toBe(want[lang]);
    }
    expect(REFUND_EXAMPLES.en.province).toBe('ON');
    expect(REFUND_EXAMPLES.fr.province).toBe('QC');
  });
  it('the sentences say it, in both languages', () => {
    const e = { payAmount: 75000, year: YEAR, kind: 'refund' as const };
    expect(refEn.en.answer({ ...e, pay: en.money(75000), withheld: en.money(14000), amount: en.money(1295), code: 'ON', name: 'Ontario' }))
      .toBe('Ontario example: $75,000 salary, $14,000 taken off, about $1,295 back for 2026.');
    expect(refFr.fr.answer({ ...e, pay: fr.money(75000), withheld: fr.money(16500), amount: fr.money(1178), code: 'QC', name: 'Québec' }))
      .toBe(`Exemple au Québec${NBSP}: salaire de 75${NBSP}000${NBSP}$, 16${NBSP}500${NBSP}$ retenus, environ 1${NBSP}178${NBSP}$ de retour pour 2026.`);
  });
});

describe('capital gains: a $20,000 gain on an $80,000 salary', () => {
  it('Ontario: about $2,965 of tax, $17,035 kept; Quebec: about $3,612, $16,388 kept', () => {
    for (const [code, tax] of [['ON', 2965], ['QC', 3612]] as const) {
      const v = gains(YEAR, code, 20000, 80000);
      const base = { year: YEAR, province: code, employmentIncome: 80000, deductions: 0 };
      expect(v.tax, code).toBe(Math.round(calculateTax({ ...base, capitalGains: 20000 }).incomeTax - calculateTax(base).incomeTax));
      expect(v.tax, code).toBe(tax);
      expect(v.keep + v.tax, code).toBe(20000);
      expect(v.taxable, code).toBe(10000);
    }
    const e = { gainAmount: 20000, incomeAmount: 80000, year: YEAR };
    expect(cgEn.enScript.example({ ...e, gain: en.money(20000), income: en.money(80000), code: 'ON', name: 'Ontario' })).toBe('A $20,000 gain on an $80,000 salary in Ontario, 2026.');
    const line = cgFr.frScript.example({ ...e, gain: fr.money(20000), income: fr.money(80000), code: 'QC', name: 'Québec' });
    for (const part of [fr.money(20000), fr.money(80000), 'au Québec', '2026']) expect(line).toContain(part);
  });
});

describe('growth: $10,000 and $500 a month at 6% a year for 25 years, compounded yearly', () => {
  it('comes to $381,063, and the sum adds up', () => {
    const r = solve('endamount', { startingAmount: 10000, contributionAmount: 500, contributionFreq: 'monthly', contributionTiming: 'end', annualRate: 0.06, compoundFreq: 'annually', years: 25, targetAmount: 500000 });
    if (!r.achievable) throw new Error('unreachable');
    expect(Math.round(r.solvedValue)).toBe(381063);
    expect(Math.round(r.totalContributions)).toBe(150000);
    expect(invEn.en.exampleLine({ start: en.money(10000), add: en.money(500), rate: en.pct(0.06, 0), years: 25 })).toBe('$10,000 to start, $500 a month, 6% a year for 25 years.');
    const line = invFr.fr.exampleLine({ start: fr.money(10000), add: fr.money(500), rate: fr.pct(0.06, 0), years: 25 });
    for (const part of [fr.money(10000), fr.money(500), fr.pct(0.06, 0), '25']) expect(line).toContain(part);
  });
});
