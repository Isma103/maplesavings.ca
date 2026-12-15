// The take-home pay, refund and capital gains calculators in two languages (src/copy/take-home-pay.*,
// tax-refund.*, capital-gains.*, calc-province.fr.ts). English: the figures the copy now receives from
// src/lib/tax/params.ts print exactly what the pages printed when they were typed in. French: every
// string is French (typography, no English left, no "undefined"), says what the English says (the
// estimate line, the same questions and links), and a sum shown in French still adds up from its lines.
// The capital loss typed the French way ("-5 000", "(5 000)") is still read as a loss.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { link } from '../src/lib/i18n';
import { formatter, parseMoney, type Formatter } from '../src/lib/i18n/format';
import { PROVINCES, PROVINCE_NAMES, calculateTax, type Province } from '../src/lib/tax/engine';
import { PARAMS, FILING, RATES_CHECKED_ON, REFUND_TIMES } from '../src/lib/tax/params';
import { estimateRefund } from '../src/lib/tax/refund';
import { BRACKETS } from '../src/lib/tax/brackets';
import { lowIncomeLeftOut } from '../src/lib/low-income-note';
import { takeHome, salaryTable, TABLE_PROVINCES } from '../src/lib/take-home-view';
import { provinceName } from '../src/lib/site';
import * as thpEn from '../src/copy/take-home-pay.en';
import * as thpFr from '../src/copy/take-home-pay.fr';
import * as refEn from '../src/copy/tax-refund.en';
import * as refFr from '../src/copy/tax-refund.fr';
import * as cgEn from '../src/copy/capital-gains.en';
import * as cgFr from '../src/copy/capital-gains.fr';
import { PROVINCE_IN, PROVINCE_OF } from '../src/copy/calc-province.fr';

const NBSP = ' ';
const YEAR = 2026;
const P = PARAMS[YEAR];

/** The arguments each page builds, in a language (the same expressions as the pages' frontmatter). */
function thpArgs(F: Formatter, lang: 'en' | 'fr'): thpEn.ThpArgs {
  // The page's example: Ontario in English, Quebec in French (TS-01, 2026-12-09), from the page's own view
  const code = lang === 'fr' ? 'QC' : 'ON';
  const v = takeHome(YEAR, code, 80000);
  const pensionable = P.cpp.ympe - P.cpp.exemption;
  return {
    L: (to) => link(lang, to), year: YEAR, ratesChecked: F.longDate(RATES_CHECKED_ON),
    // The "$60,000 after tax" questions (search wave 2, item 11), from the table's rows as the page builds them
    at: [60000, 100000].map((amount) => ({
      amount, salary: F.money(amount),
      cells: salaryTable(YEAR, TABLE_PROVINCES[lang]).find((r) => r.salary === amount)!.cells.map((c) => ({ code: c.province, name: provinceName(lang, c.province), net: F.money(c.net), biweekly: F.money(c.biweekly) })),
    })),
    ex: { amount: 80000, salary: F.money(80000), code, province: provinceName(lang, code), net: F.money(v.net), biweekly: F.money(v.biweekly), tax: F.money(v.tax), payroll: F.money(v.payroll) },
    p: {
      cppRate: F.pct(P.cpp.rate, 2), exemption: F.money(P.cpp.exemption), ympe: F.money(P.cpp.ympe), cppMax: F.cents(pensionable * P.cpp.rate),
      cpp2Rate: F.pct(P.cpp.cpp2Rate), yampe: F.money(P.cpp.yampe), cpp2Max: F.money((P.cpp.yampe - P.cpp.ympe) * P.cpp.cpp2Rate),
      eiRate: F.pct(P.ei.rate, 2), eiInsurable: F.money(P.ei.maxInsurable), eiMax: F.cents(P.ei.maxInsurable * P.ei.rate),
      qppRate: F.pct(P.qpp.rate, 2), qppMax: F.cents(pensionable * P.qpp.rate), eiQcRate: F.pct(P.ei.quebecRate, 2), eiQcMax: F.cents(P.ei.maxInsurable * P.ei.quebecRate),
      qpipRate: F.pct(P.qpip.rate, 3), qpipInsurable: F.money(P.qpip.maxInsurable), qpipMax: F.cents(P.qpip.maxInsurable * P.qpip.rate),
      ceaCredit: F.money(P.federal.canadaEmploymentAmount * BRACKETS[YEAR].federal.brackets[0][1]),
    },
  };
}
function refArgs(F: Formatter, lang: 'en' | 'fr'): refEn.RefundArgs {
  return {
    L: (to) => link(lang, to), year: YEAR, ratesChecked: F.longDate(RATES_CHECKED_ON),
    due: F.longDate(FILING.filing.date), dueSelfEmployed: F.longDate(FILING.selfEmployed.date), dueDay: F.monthDay(FILING.filing.date),
    examplePay: F.digits(75000), exampleWithheld: F.digits(14000), healthFundMax: F.money(1000),
    times: { craOnlineWeeks: REFUND_TIMES.cra.onlineWeeks, craNonResidentWeeks: REFUND_TIMES.cra.nonResidentWeeks, rqOnlineDays: REFUND_TIMES.rq.onlineDays, rqMailDays: REFUND_TIMES.rq.mailDays, rqLateWaitWeeks: REFUND_TIMES.rq.lateWaitWeeks },
  };
}
function cgArgs(F: Formatter, lang: 'en' | 'fr'): cgEn.CgArgs {
  return {
    L: (to) => link(lang, to), year: YEAR, ratesChecked: F.longDate(RATES_CHECKED_ON), inclusion: F.pct(0.5),
    fhsa: { annual: F.money(P.limits.fhsaAnnual), withCarry: F.money(P.limits.fhsaAnnual + P.limits.fhsaCarryForwardMax) },
    faq: { exGain: F.money(10000), exTaxable: F.money(5000), threshold: F.money(250000), deferred: `${F.month(1)} 2025`, cancelled: F.longDate('2025-03-21') },
  };
}

/** Every string a value holds, calling each function with the arguments its name needs. */
function strings(v: unknown, call: (f: (...a: never[]) => unknown, key: string) => unknown, key = ''): string[] {
  if (typeof v === 'string') return [v];
  if (typeof v === 'function') return strings(call(v as (...a: never[]) => unknown, key), call, key);
  if (Array.isArray(v)) return v.flatMap((x) => strings(x, call, key));
  // Link targets are English paths on purpose (the page passes them through link())
  if (v && typeof v === 'object') return Object.entries(v).filter(([k]) => k !== 'href').flatMap(([k, x]) => strings(x, call, k));
  return [];
}

const fr = formatter('fr');
const en = formatter('en');

/** All the French the take-home page prints. Its two tables' words take other arguments than the page's: they are
 *  added for every province they can name (search wave 2, item 11). */
function thpStrings(thp: thpEn.ThpArgs): string[] {
  const { common: cm, breakdown: b, ...page } = thpFr.fr;
  const out = strings(page, (f, k) => (k === 'title' || k === 'description' || k === 'slipLabel' ? (f as (y: number) => string)(YEAR) : (f as (x: thpEn.ThpArgs) => unknown)(thp)));
  out.push(cm.h(YEAR), cm.intro, cm.caption(YEAR, TABLE_PROVINCES.fr.map((p) => ({ code: p, name: provinceName('fr', p) }))), cm.salary, cm.perYear, cm.perTwoWeeks);
  for (const code of PROVINCES) {
    const name = provinceName('fr', code);
    out.push(b.h(code, name), b.intro(code, name, fr.pct(P.federal.quebecAbatement, 1), fr.money(P.cpp.ympe)), b.caption(YEAR, code, name), ...Object.values(b.th(code, name)));
  }
  return out;
}

/** All the French these calculators can print or write, with sample figures. */
function frenchStrings(): string[] {
  const thp = thpArgs(fr, 'fr'), ref = refArgs(fr, 'fr'), cg = cgArgs(fr, 'fr');
  // The examples' sentences (TS-01), with each answer the estimator can give
  const refEx = { payAmount: 75000, pay: fr.money(75000), withheld: fr.money(16500), amount: fr.money(1178), code: 'QC' as const, name: 'Québec', year: YEAR };
  const cgEx = { gainAmount: 20000, gain: fr.money(20000), incomeAmount: 80000, income: fr.money(80000), tax: fr.money(3612), keep: fr.money(16388), code: 'QC' as const, name: 'Québec', year: YEAR };
  const out: string[] = [];
  out.push(...thpStrings(thp));
  out.push(...strings(refFr.fr, (f, k) => (k === 'title' || k === 'description' ? (f as (y: number) => string)(YEAR) : k === 'answer' ? (['tax', 'owing', 'refund'] as const).map((kind) => refFr.fr.answer({ ...refEx, kind })) : (f as (x: refEn.RefundArgs) => unknown)(ref))));
  out.push(...strings(cgFr.fr, (f, k) => (k === 'title' ? (f as (y: number) => string)(YEAR) : k === 'answer' ? cgFr.fr.answer(cgEx) : (f as (x: cgEn.CgArgs) => unknown)(cg))));
  out.push(refFr.frScript.example(refEx), cgFr.frScript.example(cgEx));
  for (const code of PROVINCES) out.push(thpFr.frScript.example(60000, fr.money(60000), code, provinceName('fr', code), YEAR), refFr.frScript.example({ ...refEx, code }), cgFr.frScript.example({ ...cgEx, code }));
  const t = thpFr.frScript, r = refFr.frScript, c = cgFr.frScript;
  const m = fr.money(36000), max = fr.money(P.limits.rrspDollar);
  out.push(t.peek, t.filled, t.over(m), t.beyond(m, max), t.assumes(m), t.recap(m));
  out.push(t.pension(true, true), t.pension(true, false), t.pension(false, true), t.pension(false, false), t.announce(YEAR, m, fr.money(3000)));
  for (const code of PROVINCES) out.push(t.provName(code, PROVINCE_NAMES[code]), r.provName(code, PROVINCE_NAMES[code]));
  for (const code of ['NL', 'NS', 'NB'] as const) out.push(t.lowIncome(code, PROVINCE_NAMES[code]), r.lowIncome(code, PROVINCE_NAMES[code]));
  out.push(r.announce(r.label.refund, m), r.announce(r.label.tax(YEAR), m), c.announce(m, fr.money(60000)));
  out.push(r.filled, r.rrsp(m, max), r.fhsaCut(2023, fr.money(32000), YEAR), r.fhsaCarry(fr.money(8000), fr.money(16000)), r.added(1), r.added(3));
  out.push(r.label.tax(YEAR), r.label.owing, r.label.refund, r.peek.tax(YEAR), r.peek.owing, r.peek.refund);
  out.push(r.sub.tax(false), r.sub.tax(true), r.sub.owing(fr.monthDay(FILING.filing.date)), r.sub.refund, r.result.owing, r.result.refund);
  out.push(c.filled, c.loss(3), c.gain(25), c.empty, c.recap(m));
  return out;
}

describe('English: the figures from params.ts print what the pages printed before', () => {
  it('take-home pay: the payroll maximums and the worked example', () => {
    const faq = thpEn.en.faq(thpArgs(en, 'en'));
    expect(faq[2].q).toBe('What are the 2026 CPP and EI maximums?');
    expect(faq[2].a).toBe('<p>CPP: 5.95% of earnings between $3,500 and $74,600, a maximum of $4,230.45, plus CPP2 of 4% between $74,600 and $85,000 (up to $416). EI: 1.63% up to $68,900 of insurable earnings, a maximum of $1,123.07. In Quebec, QPP is 6.30% (up to $4,479.30), EI is 1.30% and QPIP is 0.430% up to $103,000.</p>');
    expect(faq[1].q).toBe('What is the take-home pay on $80,000 in Ontario?');
    // The answer adds the panel's rounded lines (src/lib/take-home-view.ts): $4,446 of CPP and CPP2 and $1,123 of EI
    // make $5,569 (the unrounded sum, $5,569.52, used to print $5,570 under a panel that showed the two lines)
    expect(faq[1].a).toBe('<p>About <strong>$60,303</strong> a year in 2026, or $2,319 every two weeks. Income tax is about $14,128 and CPP, CPP2 and EI add up to $5,569.</p>');
    expect(thpEn.en.answer(thpArgs(en, 'en'))).toBe('Example: in 2026, an $80,000 salary in Ontario takes home about $60,303 a year ($2,319 every two weeks) after income tax, CPP and EI.');
    expect(thpEn.enScript.example(80000, '$80,000', 'ON', 'Ontario', 2026)).toBe('An $80,000 salary in Ontario, 2026.');
    expect(thpEn.en.title(YEAR)).toBe('Take-Home Pay Calculator Canada 2026');
    expect(thpEn.en.out.fine(thpArgs(en, 'en'))).toBe('An estimate for one employee with no other income. It uses the 2026 rates of the CRA (Canada Revenue Agency) and Revenu Québec, checked December 8, 2026. Your CRA assessment may differ. Your numbers stay on this device.');
  });

  it('refund: the deadlines and the example', () => {
    const x = refArgs(en, 'en');
    // Each timing sentence is the CRA's or Revenu Québec's (REFUND_TIMES): the figures and the "by the due date" condition
    expect(refEn.en.faq(x)[1].a).toBe('<p>The CRA says it processes a return filed electronically within 2 weeks, when it gets the return by the due date (within 16 weeks for non-residents and international filers). A paper return takes longer: the CRA lists the current time on its processing-times page. The refund goes into your bank account if direct deposit is set up before you file, and comes by cheque if it isn’t. The 2026 return is due April 30, 2027, or June 15, 2027 if you or your spouse are self-employed. Any balance owing is still due April 30. <a href="/blog/tax-filing-deadline/">Every filing date, and what filing late costs</a>.</p>');
    expect(refEn.en.faq(x)[2].a).toContain('within 14 days of a return filed online and within 28 days of one sent by mail');
    expect(refEn.en.form.employmentPh(x)).toBe('For example 75,000');
    expect(refEn.en.form.withheldPh(x)).toBe('For example 14,000');
    // The sentence under the figure says what the figure is: the difference, and the day it is due
    expect(refEn.enScript.sub.owing(x.dueDay)).toBe('Less tax was taken off during the year than you owe. This is the difference, due by April 30.');
    expect(refEn.enScript.added(2)).toBe('2 added');
  });

  it('take-home pay: the Canada employment amount, the pension row and what a screen reader hears', () => {
    // 2026: the Canada employment amount is $1,501 and the lowest federal rate 14%: 1,501 × 0.14 = 210.14, about $210
    const faq = thpEn.en.faq(thpArgs(en, 'en'));
    expect(faq[0].a).toContain('the Canada employment amount (a federal credit for employees, worth up to about $210 for 2026)');
    expect(faq[0].a).toContain('CPP2 or QPP2, on pay above $74,600');
    expect(faq[0].a).toContain('In Quebec, the credits for QPP, EI and QPIP contributions are on the federal return only.');
    // CPP2 only above the first ceiling ($74,600): the example's $80,000 has it, $48,000 doesn't
    expect(thpEn.en.out.pension).toBe('CPP, including CPP2');
    expect(thpEn.enScript.pension(false, true)).toBe('CPP, including CPP2');
    expect(thpEn.enScript.pension(true, true)).toBe('QPP, including QPP2');
    expect(thpEn.enScript.pension(false, false)).toBe('CPP');
    expect(calculateTax({ year: YEAR, province: 'ON', employmentIncome: 48000 }).payroll.cpp2).toBe(0);
    expect(Math.round(calculateTax({ year: YEAR, province: 'ON', employmentIncome: 80000 }).payroll.cpp2)).toBe(216); // (80,000 − 74,600) × 4%
    expect(thpEn.enScript.announce(YEAR, '$55,099', '$4,592')).toBe('Take-home pay for 2026: $55,099 a year, $4,592 a month.');
    expect(thpEn.en.out.marg).toBe('Marginal tax rate (about what each $1 deducted for an RRSP or FHSA saves in tax)');
  });

  it('refund: the closing band speaks of tax owed, not of a bigger refund, and the estimate line says so', () => {
    const x = refArgs(en, 'en');
    // A statement beside the referral button, not an instruction, and its condition in the same block (plain-language pass, 2026-12-14)
    expect(refEn.en.cta.title).toBe('What an RRSP or FHSA deposit does on a tax return');
    expect(refEn.en.cta.title).not.toMatch(/refund/i);
    expect(refEn.en.cta.body).toMatch(/^If you have the room, /);
    expect(refEn.en.cta.body).not.toMatch(/most common/);
    expect(refEn.en.out.fine(x)).toContain('Your CRA assessment may differ.');
    expect(refEn.en.faq(x)[5].a).toContain('low-income tax reductions of Newfoundland and Labrador, Nova Scotia and New Brunswick');
    expect(refEn.enScript.announce('Estimated refund', '$351')).toBe('Estimated refund: $351.');
  });

  it('capital gains: selling a home held under 365 days (CRA flipping rule)', () => {
    const faq = cgEn.en.faq(cgArgs(en, 'en'));
    expect(faq[3].a).toContain('less than 365 days in a row, the whole profit is generally taxed as business income');
    expect(faq[3].a).toContain('href="https://www.canada.ca/en/revenue-agency/programs/about-canada-revenue-agency-cra/federal-government-budgets/residential-property-flipping-rule.html"');
    const fq = cgFr.fr.faq(cgArgs(fr, 'fr'));
    expect(fq[3].a).toContain(`moins de 365${NBSP}jours consécutifs`);
    expect(fq[3].a).toContain('href="https://www.canada.ca/fr/agence-revenu/');
    expect(cgEn.enScript.announce('$11,006', '$60,994')).toBe('Tax on your gain: $11,006. You keep $60,994.');
  });

  it('capital gains: the inclusion rate, the cancelled proposal and the FHSA room', () => {
    const x = cgArgs(en, 'en');
    const faq = cgEn.en.faq(x);
    expect(faq[0].a).toBe('<p>Half of a capital gain is added to your income for the year: that share is the 50% inclusion rate. It is taxed at your marginal rate (the tax rate on your last dollars of income). So a $10,000 gain adds $5,000 to your taxable income. A gain inside a TFSA, RRSP or FHSA is not taxed when it happens.</p>');
    expect(faq[1].a).toBe('<p>No. The federal government proposed raising the inclusion rate (the share of a gain that is taxed) to two-thirds on gains above $250,000, deferred it in January 2025, then cancelled it on March 21, 2025. The rate stays at 50% for individuals.</p>');
    expect(cgEn.en.form.rrspNote(x)).toBe('This assumes you have room for it. An FHSA takes $8,000 a year (up to $16,000 with unused room from earlier years). Your RRSP limit is on your Notice of Assessment, the summary the CRA sends after you file.');
    expect(cgEn.en.description(x)).toBe('The tax on a capital gain from stocks, ETFs, crypto or property in any province for 2026, at the 50% inclusion rate, and what an RRSP deduction offsets.');
    expect(cgEn.enScript.gain(25)).toBe('This is the extra income tax the gain adds for the year. About 25¢ of every dollar of gain goes to tax at your level of income.');
  });
});

describe('French: the same page, said in French', () => {
  it('every calculator shows the estimate line where the English has its note', () => {
    const line = 'Estimations seulement. Vos résultats peuvent différer de votre avis de cotisation.';
    expect(thpFr.fr.out.fine(thpArgs(fr, 'fr'))).toContain(line);
    expect(refFr.fr.out.fine(refArgs(fr, 'fr'))).toContain(line);
    expect(cgFr.fr.out.fine(cgArgs(fr, 'fr'))).toContain(line);
  });

  it('the same questions and the same links as the English, to French pages', () => {
    for (const [e, f, ex, fx] of [
      [thpEn.en, thpFr.fr, thpArgs(en, 'en'), thpArgs(fr, 'fr')],
      [refEn.en, refFr.fr, refArgs(en, 'en'), refArgs(fr, 'fr')],
      [cgEn.en, cgFr.fr, cgArgs(en, 'en'), cgArgs(fr, 'fr')],
    ] as const) {
      expect((f.faq as (x: unknown) => unknown[])(fx).length).toBe((e.faq as (x: unknown) => unknown[])(ex).length);
      // The take-home page's list is a function of its year and of the next year's guide (SEO-W3-01, -04)
      type More = { href: string; label: string }[] | ((year: number, ahead: string | null) => { href: string; label: string }[]);
      const list = (m: More) => (typeof m === 'function' ? m(2026, '/blog/tax-brackets-canada-2027/') : m);
      expect(list(f.more).map((m) => m.href)).toEqual(list(e.more).map((m) => m.href));
      for (const m of list(f.more)) expect(link('fr', m.href.split('#')[0])).toMatch(/^\/fr\//);
    }
    expect(refFr.fr.faq(refArgs(fr, 'fr'))[4].a).toContain('href="/fr/guides/remboursement-impot-reer/"');
  });

  it('the figures are the engine’s, written the French way', () => {
    const faq = thpFr.fr.faq(thpArgs(fr, 'fr'));
    expect(faq[2].a).toContain(`5,95${NBSP}%`);
    expect(faq[2].a).toContain(`4${NBSP}230,45${NBSP}$`);
    expect(faq[2].a).toContain(`0,430${NBSP}%`);
    // The French page opens on Quebec, and its FAQ works out the same example (TS-01, 2026-12-09): QPP, QPP2, EI and
    // QPIP from the view's rounded lines, so the panel and the answer never differ
    expect(faq[1].q).toBe(`Quel est le salaire net pour 80${NBSP}000${NBSP}$ par année au Québec${NBSP}?`);
    const qc = takeHome(YEAR, 'QC', 80000);
    expect(faq[1].a).toContain(`Environ <strong>${fr.money(qc.net)}</strong> par année en 2026, soit ${fr.money(qc.biweekly)} aux deux semaines`);
    expect(faq[1].a).toContain(`le RRQ, la deuxième cotisation au RRQ, l’assurance-emploi et le RQAP totalisent ${fr.money(qc.cpp + qc.ei + qc.qpip)}`);
    expect(thpFr.fr.answer(thpArgs(fr, 'fr'))).toBe(`Par exemple, en 2026, un salaire de 80${NBSP}000${NBSP}$ au Québec donne un salaire net d’environ ${fr.money(qc.net)} par année (${fr.money(qc.biweekly)} aux deux semaines), après l’impôt, le RRQ, l’assurance-emploi et le RQAP.`);
    const ref = refArgs(fr, 'fr');
    expect(refFr.fr.faq(ref)[1].a).toContain('le 30 avril 2027, ou le 15 juin 2027');
    expect(refFr.fr.form.employmentPh(ref)).toBe(`Par exemple 75${NBSP}000`);
    expect(cgFr.fr.faq(cgArgs(fr, 'fr'))[1].a).toContain('en janvier 2025, puis l’a annulée le 21 mars 2025');
    expect(refFr.frScript.sub.owing(fr.monthDay(FILING.filing.date))).toContain('le 30 avril.');
  });

  it('plural and agreement: one addition, several additions', () => {
    expect(refFr.frScript.added(1)).toBe('1 ajout');
    expect(refFr.frScript.added(4)).toBe('4 ajouts');
  });

  it('province names take their own article and preposition, for all 13', () => {
    for (const code of PROVINCES) {
      expect(PROVINCE_OF[code], code).toMatch(/^(de l’|de la |du |des |de )/);
      expect(PROVINCE_IN[code], code).toMatch(/^(en |au |à |dans les )/);
      expect(PROVINCE_OF[code]).toContain(provinceName('fr', code).replace(/^Territoires/, 'Territoires'));
    }
    expect(thpFr.frScript.provName('QC', 'Quebec')).toBe('du Québec');
    expect(refFr.frScript.provName('ON', 'Ontario')).toBe('de l’Ontario');
  });

  it('titles and descriptions for search: a title that fits, a description of 120 to 160 characters', () => {
    const titles = [thpFr.fr.title(YEAR), refFr.fr.title(YEAR), cgFr.fr.title(YEAR)];
    for (const t of titles) expect(`${t} | MapleSavings`.length, t).toBeLessThanOrEqual(60);
    const descriptions = [thpFr.fr.description(YEAR), refFr.fr.description(YEAR), cgFr.fr.description(cgArgs(fr, 'fr'))];
    for (const d of descriptions) {
      expect(d.length, d).toBeGreaterThanOrEqual(120);
      expect(d.length, d).toBeLessThanOrEqual(158);
    }
    expect(new Set([...titles, ...descriptions]).size).toBe(6);
  });
});

describe('French typography and leftovers (docs/FRENCH.md)', () => {
  const all = frenchStrings();
  const text = all.map((s) => s.replace(/<[^>]+>/g, ''));
  it('no "undefined", "NaN" or "[object" in any French string', () => {
    for (const s of all) expect(s, s).not.toMatch(/undefined|NaN|\[object/);
  });
  it('a non-breaking space, never an ordinary one, before : ; ? ! % $ ¢', () => {
    for (const s of text) expect(s, s).not.toMatch(/ [:;?!%$¢]/);
    for (const s of text) expect(s, s).not.toMatch(/[A-Za-zÀ-ÿ0-9)][:;?!](?:\s|$)/);
  });
  it('the curly apostrophe, never the straight one, in text', () => {
    for (const s of text) expect(s, s).not.toMatch(/[A-Za-zÀ-ÿ]'[A-Za-zÀ-ÿ]/);
  });
  it('no English left: words, account names, figures written the English way', () => {
    for (const s of text) {
      expect(s, s).not.toMatch(/\b(the|and|your|you|of|with|tax|income|refund|box|RRSP|FHSA|TFSA|CPP|QPP|QPIP|EI|OAS|CRA|Notice)\b/);
      expect(s, s).not.toMatch(/\$\d|\b[1-9]\d{0,2},\d{3}\b|\d\.\d+%|\b(January|February|March|April|June|July|August|September|October|November|December)\b/);
    }
  });
  it('the official names of the slips and the boxes', () => {
    const joined = text.join(' ');
    // « l’économie d’impôt de mon REER » (readers' correction of « économie REER », 2026-12-08)
    for (const s of ['case 14 du feuillet T4', 'case 22 du feuillet T4', 'case E du relevé 1', 'case 24 du feuillet T5', 'formulaire T2202', 'avis de cotisation', 'économie d’impôt']) {
      expect(joined, s).toContain(s);
    }
    // "retour d’impôt", what people in Quebec type, names the refund estimator itself (PLAN-CRITIQUE section 4, 2026-12-09):
    // its lede defines it as the refund, and the take-home pay and capital gains pages never use it
    expect(joined).toContain('Le retour d’impôt, c’est le remboursement');
    const thp = thpArgs(fr, 'fr'), cg = cgArgs(fr, 'fr');
    const elsewhere = [
      ...thpStrings(thp),
      ...strings(cgFr.fr, (f, k) => (k === 'title' ? (f as (y: number) => string)(YEAR) : (f as (x: cgEn.CgArgs) => unknown)(cg))),
    ].join(' ');
    expect(elsewhere).not.toContain('retour d’impôt');
  });
});

describe('the note that a province’s low-income tax reduction is left out', () => {
  it('shows in Newfoundland and Labrador, Nova Scotia and New Brunswick at a low income with provincial tax to cut', () => {
    // NL, $25,000 of pay: net income 25,000 − enhanced CPP (25,000 − 3,500) × 1% = 24,785, NL tax about $889 (audit S2-T08)
    const nl = calculateTax({ year: YEAR, province: 'NL', employmentIncome: 25000 });
    expect(nl.netIncome).toBe(24785);
    expect(nl.provincial.net).toBeGreaterThan(800);
    expect(lowIncomeLeftOut('NL', nl.netIncome, Math.round(nl.provincial.net))).toBe(true);
    // NS428 2025: $300 less 5% over $15,000, so a single person's reduction ends at $21,000; NS $20,000 of pay
    // gives net 19,835. NB428 2025: single "less than $48,653"; NB $45,000 gives net 44,585 (engine report S2-T08).
    for (const [code, pay] of [['NS', 20000], ['NB', 45000]] as const) {
      const r = calculateTax({ year: YEAR, province: code, employmentIncome: pay });
      expect(lowIncomeLeftOut(code, r.netIncome, Math.round(r.provincial.net)), code).toBe(true);
    }
  });
  it('stays out above the line, with no provincial tax, and in the provinces whose reduction the engine models', () => {
    const ns = calculateTax({ year: YEAR, province: 'NS', employmentIncome: 45000 });
    expect(lowIncomeLeftOut('NS', ns.netIncome, Math.round(ns.provincial.net))).toBe(false);
    expect(lowIncomeLeftOut('NB', 5000, 0)).toBe(false);
    for (const code of ['ON', 'BC', 'PE', 'QC', 'AB'] as const) expect(lowIncomeLeftOut(code, 20000, 500), code).toBe(false);
  });
});

describe('a sum written in French adds up from its rounded lines', () => {
  /** The take-home stub as the page's script builds it, written in French and read back. */
  it('take-home pay, every province, a few salaries and a deposit', () => {
    for (const province of PROVINCES as readonly Province[]) {
      for (const [s, put] of [[18000, 0], [52000, 0], [80000, 5000], [143000, 20000], [260000, 0]]) {
        const r = calculateTax({ year: YEAR, province, employmentIncome: s, deductions: put });
        const pay = r.payroll;
        const fed = Math.round(r.federal.net), pr = Math.round(r.provincial.net);
        const cpp = Math.round(pay.cppBase + pay.cppEnhanced + pay.cpp2), ei = Math.round(pay.ei), qpip = Math.round(pay.qpip);
        const net = Math.max(0, Math.round(s) - fed - pr - cpp - ei - qpip - Math.round(put));
        const lines = [fed, pr, cpp, ei, qpip, put].map((n) => parseMoney(`−${fr.money(n)}`, 'fr'));
        expect(parseMoney(fr.money(s), 'fr') - lines.reduce((a, b) => a + b, 0), `${province} ${s}`).toBe(parseMoney(fr.money(net), 'fr'));
      }
    }
  });

  it('refund: owed for the year is federal plus provincial plus CPP/QPP on self-employment, in French', () => {
    for (const province of ['QC', 'ON', 'BC', 'AB'] as const) {
      const r = estimateRefund({ year: YEAR, province, employment: 61000, selfEmployment: 12000, pension: 0, governmentBenefits: 0, rrspWithdrawals: 0, interestOther: 300, rental: 0, eligibleDividends: 500, capitalGains: 2000, rrsp: 3000, fhsa: 2000, otherDeductions: 0, age65: false, disability: false, tuition: 0, medical: 0, donations: 250, withheld: 11000 });
      const fed = Math.round(r.federalTax), prov = Math.round(r.provincialTax), se = Math.round(r.selfEmployedCpp);
      const owed = fed + prov + se;
      expect(parseMoney(fr.money(fed), 'fr') + parseMoney(fr.money(prov), 'fr') + parseMoney(fr.money(se), 'fr')).toBe(parseMoney(fr.money(owed), 'fr'));
      expect(parseMoney(fr.money(11000), 'fr') - parseMoney(fr.money(owed), 'fr')).toBe(11000 - owed);
    }
  });
});

describe('capital gains: a loss typed the French way is still a loss', () => {
  // The page's own test, read from its script, so this follows any change to it
  const src = readFileSync(new URL('../src/pages/capital-gains.astro', import.meta.url), 'utf8');
  const m = src.match(/const isLoss = \(s: string\) => \/(.+?)\/\.test\(s\) && parseMoney\(s\) > 0;/);
  it('the script still decides a loss the same way', () => expect(m).toBeTruthy());
  const re = new RegExp(m![1]);
  const isLoss = (s: string, lang: 'en' | 'fr') => re.test(s) && parseMoney(s, lang) > 0;
  it('French typing: minus sign, brackets, spaces of every kind, the dollar sign after', () => {
    for (const s of ['-5 000', '(5 000)', `-5${NBSP}000`, `(5${NBSP}000${NBSP}$)`, '−5 000 $', '- 5 000', '-5000', '-5 000', '(5,5 k$)', '-5 000,50']) {
      expect(isLoss(s, 'fr'), s).toBe(true);
      expect(parseMoney(s, 'fr'), s).toBeGreaterThan(5000 - 1);
    }
    expect(parseMoney('-5 000', 'fr')).toBe(5000);
    expect(parseMoney('(5 000)', 'fr')).toBe(5000);
    for (const s of ['5 000', '5 000 $', '20 000', '', '-', '(0)']) expect(isLoss(s, 'fr'), s).toBe(false);
  });
  it('English typing as before', () => {
    for (const s of ['-5,000', '(5,000)', '$-5,000', '−5000', '-$5,000']) expect(isLoss(s, 'en'), s).toBe(true);
    for (const s of ['5,000', '$5,000', '']) expect(isLoss(s, 'en'), s).toBe(false);
  });
});
