// Engine fixes from the second audit (2026-12-08, VERIFIED-FINDINGS S2-T01 to S2-T08, G6, F1, F6), pinned so they
// can't come back. Every expected figure is worked by hand from the source named beside it; the arithmetic is in
// the comments. 2026 values: PARAMS / BRACKETS (QPP 6.30% with 1% enhanced, YMPE 74,600, exemption 3,500; federal
// 14% to 58,523, BPA 16,452; Quebec 14% to 54,345, 19% to 108,680, BPA 18,952; abatement 16.5%).
import { describe, expect, it } from 'vitest';
import {
  calculateTax, combinedBrackets, deductionSavings, marginalRate, omitsLowIncomeReduction, PROVINCES, quebecWorkerDeduction, statutoryRates,
} from '../src/lib/tax/engine';
import { estimateRefund, type RefundInput } from '../src/lib/tax/refund';
import { DEADLINES } from '../src/lib/tax/params';
import { DEFAULT_COMPOUND, growth, simulate, solve, type InvestParams } from '../src/lib/invest';
import { fhsaRoom, fhsaYear } from '../src/lib/fhsa';
import { tfsaRoomFromBirthYear } from '../src/lib/plan';
import { formatter } from '../src/lib/i18n/format';

const zero: RefundInput = {
  year: 2026, province: 'QC', employment: 0, selfEmployment: 0, pension: 0, governmentBenefits: 0, rrspWithdrawals: 0,
  interestOther: 0, rental: 0, eligibleDividends: 0, capitalGains: 0, rrsp: 0, fhsa: 0, otherDeductions: 0,
  age65: false, disability: false, tuition: 0, medical: 0, donations: 0, withheld: 0,
};

describe('S2-T01 Quebec self-employed: no Quebec credit for the base QPP, and the deduction for workers counts business income', () => {
  // Revenu Québec line 201: 6% of eligible work income, max $1,450 for 2026; eligible work income includes net income
  // from a business you actively carry on (CFFP Sherbrooke "Déduction pour travailleurs"; TaxTips.ca). Quebec gives no
  // credit for the base QPP, self-employed included (CFFP "Cotisations RRQ, RQAP et AE"); the federal return does.
  it('$50,000 of self-employment: Quebec tax $3,668.49, federal $3,236.84', () => {
    // QPP: (50,000 - 3,500) = 46,500 x 5.30% = 2,464.50 base (federal credit); employer half 2,464.50 + enhanced 2 x 465 = 930
    //   are deductions: 3,394.50. Self-employed QPP owed 46,500 x 6.30% x 2 = 5,859.00. Net income 46,605.50.
    // Federal: 46,605.50 x 14% = 6,524.77; credits (16,452 + 2,464.50) x 14% = 2,648.31 -> 3,876.46; abatement 16.5%
    //   639.6159 -> 3,236.8441.
    // Quebec: taxable 46,605.50 - min(6% x 50,000 = 3,000, 1,450) = 45,155.50 x 14% = 6,321.77; credits 18,952 x 14%
    //   = 2,653.28 (no QPP credit) -> 3,668.49. (Before the fix: 3,526.46.)
    const r = estimateRefund({ ...zero, selfEmployment: 50000 });
    expect(r.tax.netIncome).toBeCloseTo(46605.5, 2);
    expect(r.federalTax).toBeCloseTo(3236.84, 2);
    expect(r.provincialTax).toBeCloseTo(3668.49, 2);
    expect(r.selfEmployedCpp).toBeCloseTo(5859, 2);
    expect(r.refund).toBeCloseTo(-(3236.8441 + 3668.49 + 5859), 1);
  });
  it('$80,000 of self-employment: Quebec tax $8,485.73', () => {
    // QPP: 71,100 x 5.30% = 3,768.30 base; enhanced 2 x 711 = 1,422; QPP2 (80,000 - 74,600) x 4% x 2 = 432.
    //   Deductions 3,768.30 + 1,422 + 432 = 5,622.30 -> net 74,377.70.
    // Quebec: taxable 74,377.70 - 1,450 = 72,927.70: 54,345 x 14% = 7,608.30 + 18,582.70 x 19% = 3,530.713
    //   -> 11,139.013 - 2,653.28 = 8,485.733. (Before the fix: 8,233.67.)
    // Federal: 58,523 x 14% = 8,193.22 + 15,854.70 x 20.5% = 3,250.2135 -> 11,443.4335; credits (16,452 + 3,768.30)
    //   x 14% = 2,830.842 -> 8,612.5915; less 16.5% = 7,191.5139.
    const r = estimateRefund({ ...zero, selfEmployment: 80000 });
    expect(r.provincialTax).toBeCloseTo(8485.73, 2);
    expect(r.federalTax).toBeCloseTo(7191.51, 2);
  });
  it('the base QPP stays a provincial credit outside Quebec (Ontario, $50,000 self-employed)', () => {
    // CPP: 46,500 x 4.95% = 2,301.75 base; net 50,000 - 2,301.75 - 930 = 46,768.25.
    // Ontario: 46,768.25 x 5.05% = 2,361.796625; credits (12,989 + 2,301.75) x 5.05% = 772.182875 -> 1,589.61375;
    //   Ontario tax reduction: 2 x 300 = 600 < 1,589.61 -> 0; LIFT: no employment income -> 0;
    //   health premium 450 + 25% x (46,768.25 - 48,000) < 450 -> 300 + 6% x 10,768.25 = 946.10 -> capped 450.
    const r = estimateRefund({ ...zero, province: 'ON', selfEmployment: 50000 });
    expect(r.tax.provincial.credits).toBeCloseTo(772.18, 2);
    expect(r.provincialTax).toBeCloseTo(1589.61 + 450, 1);
  });
  it('an employee is unchanged; mixed work income is capped once', () => {
    expect(quebecWorkerDeduction(2026, 10000)).toBeCloseTo(600, 9); // 6% x 10,000
    expect(quebecWorkerDeduction(2026, 30000)).toBe(1450); // 6% x 30,000 = 1,800, capped
    // $10,000 of salary and $20,000 of other income counted as work income: Quebec taxable lower by 1,450 - 600 = 850,
    // all in the 14% band, so Quebec tax lower by 850 x 14% = 119.00.
    const a = calculateTax({ year: 2026, province: 'QC', employmentIncome: 10000, otherIncome: 20000 });
    const b = calculateTax({ year: 2026, province: 'QC', employmentIncome: 10000, otherIncome: 20000, quebecWorkIncome: 30000 });
    expect(a.provincial.net - b.provincial.net).toBeCloseTo(119, 2);
    expect(a.federal.net).toBe(b.federal.net);
  });
});

describe('S2-T02 Nova Scotia 2024: the basic personal amount phases from $11,481 to $8,481 between $25,000 and $75,000', () => {
  // CRA TD1NS 2024 line 1 and TD1NS-WS 2024: (75,000 - taxable income) x 6% + 8,481, at most 11,481.
  // 2024: CPP 5.95% (4.95% base) to 68,500, CPP2 4% to 73,200, EI 1.66% to 63,200; NS 8.79% to 29,590, 14.95% to 59,180, 16.67% to 93,000.
  it('$80,000 employment: Nova Scotia tax $9,235.15', () => {
    // CPP base 65,000 x 4.95% = 3,217.50; enhanced 650; CPP2 4,700 x 4% = 188; EI 63,200 x 1.66% = 1,049.12.
    // Net 80,000 - 650 - 188 = 79,162 (> 75,000, so the BPA is 8,481).
    // NS: 29,590 x 8.79% = 2,600.961 + 29,590 x 14.95% = 4,423.705 + 19,982 x 16.67% = 3,330.9994 -> 10,355.6654;
    //   credits (8,481 + 3,217.50 + 1,049.12) x 8.79% = 1,120.5159 -> 9,235.1495. (Before the fix: 8,971.45.)
    const t = calculateTax({ year: 2024, province: 'NS', employmentIncome: 80000 });
    expect(t.provincial.net).toBeCloseTo(9235.15, 2);
  });
  it('$50,000 employment: Nova Scotia tax $4,427.68', () => {
    // CPP base 46,500 x 4.95% = 2,301.75; enhanced 465; EI 830. Net 49,535.
    // BPA 8,481 + (75,000 - 49,535) x 6% = 8,481 + 1,527.90 = 10,008.90.
    // NS: 2,600.961 + 19,945 x 14.95% = 2,981.7775 -> 5,582.7385; credits (10,008.90 + 2,301.75 + 830) x 8.79%
    //   = 1,155.0631 -> 4,427.6754. (Before the fix: 4,298.28, i.e. $129.40 too little.)
    const t = calculateTax({ year: 2024, province: 'NS', employmentIncome: 50000 });
    expect(t.provincial.net).toBeCloseTo(4427.68, 2);
  });
  it('at $25,000 or less the full $11,481 applies; 2025 and 2026 stay flat', () => {
    // $20,000: CPP base 16,500 x 4.95% = 816.75, EI 332; credits (11,481 + 816.75 + 332) x 8.79% = 1,110.1551.
    expect(calculateTax({ year: 2024, province: 'NS', employmentIncome: 20000 }).provincial.credits).toBeCloseTo(1110.16, 2);
    // 2026, $80,000: the flat 11,932, whatever the income. CPP base 71,100 x 4.95% = 3,519.45; EI 68,900 x 1.63% = 1,123.07
    //   -> (11,932 + 3,519.45 + 1,123.07) = 16,574.52 x 8.79% = 1,456.9003.
    expect(calculateTax({ year: 2026, province: 'NS', employmentIncome: 80000 }).provincial.credits).toBeCloseTo(1456.90, 2);
  });
});

describe('S2-T03 growth: a yearly deposit at the start of each year earns the whole year', () => {
  const p: InvestParams = { startingAmount: 0, contributionAmount: 1000, contributionFreq: 'annually', contributionTiming: 'beginning', annualRate: 0.1, compoundFreq: 'annually', years: 10, targetAmount: 0 };
  it('$1,000 a year at 10%: $1,100.00 after a year, $17,531.17 after ten (an annuity due)', () => {
    // 1,000 x 1.1 = 1,100. Ten years: 1,000 x ((1.1^10 - 1) / 0.1) x 1.1 = 15,937.4246 x 1.1 = 17,531.1671.
    expect(simulate({ ...p, totalMonths: 12 }).endBalance).toBeCloseTo(1100, 2);
    expect(simulate({ ...p, totalMonths: 120 }).endBalance).toBeCloseTo(17531.17, 2);
  });
  it('at the end of each year it stays an ordinary annuity: $15,937.42', () => {
    expect(simulate({ ...p, contributionTiming: 'end', totalMonths: 120 }).endBalance).toBeCloseTo(15937.42, 2);
  });
  it('a yearly cap still applies to the year the deposit is made in', () => {
    // Year 1 cap 500: 500 x 1.1^2 = 605; year 2 cap 1,000: 1,000 x 1.1 = 1,100 -> 1,705.
    expect(simulate({ ...p, totalMonths: 24, yearlyCaps: [500, 1000] }).endBalance).toBeCloseTo(1705, 2);
  });
});

describe('S2-T04 growth: the yearly return is compounded once a year unless the visitor picks otherwise', () => {
  it('the default is yearly, and growth() is what the questions quote: $10,000 at 6% is about $17,900 in 10 years, $32,100 in 20', () => {
    // 10,000 x 1.06^10 = 17,908.4770; 10,000 x 1.06^20 = 32,071.3547.
    expect(DEFAULT_COMPOUND).toBe('annually');
    expect(growth(10000, 0.06, 10)).toBeCloseTo(17908.48, 2);
    expect(Math.round(growth(10000, 0.06, 20) / 100) * 100).toBe(32100);
    // Monthly compounding of 6% would give 10,000 x 1.005^120 = 18,193.97 (the page's old default).
    expect(growth(10000, 0.06, 10, 'monthly')).toBeCloseTo(18193.97, 2);
  });
  it('simulate() without a compounding choice uses the default', () => {
    const base = { startingAmount: 10000, contributionAmount: 500, contributionFreq: 'monthly', contributionTiming: 'end', annualRate: 0.06, years: 25, targetAmount: 0, totalMonths: 300 } as const;
    expect(simulate(base).endBalance).toBeCloseTo(simulate({ ...base, compoundFreq: 'annually' }).endBalance, 9);
    // The page's opening example ($10,000, $500 a month, 6%, 25 years) at yearly compounding: 381,063.19 (verifier, S2-T04).
    expect(simulate(base).endBalance).toBeCloseTo(381063.19, 1);
  });
  it('solving for the return gives a yearly rate under the default', () => {
    // $10,000 to $17,908.48 in 10 years with nothing added needs exactly 6% a year.
    const s = solve('returnrate', { startingAmount: 10000, contributionAmount: 0, contributionFreq: 'monthly', contributionTiming: 'end', annualRate: 0, years: 10, targetAmount: 17908.48 });
    expect(s.achievable && s.solvedValue).toBeCloseTo(0.06, 4);
  });
});

describe('S2-T05 FHSA: room left this year counts what is already in', () => {
  // CRA "Contributing to your FHSA": participation room is the most you can contribute in the year without an excess;
  // the annual limit is $8,000, the lifetime limit $40,000, an excess is taxed at 1% a month.
  it('opened in 2026 with $5,000 in: $3,000 left for 2026 and $35,000 of the lifetime limit', () => {
    const r = fhsaYear(2026, { 2026: 5000 }, 2026);
    expect(r).toMatchObject({ room: 8000, putInThisYear: 5000, leftThisYear: 3000, lifetimeLeft: 40000, lifetimeLeftAfter: 35000, excessThisYear: 0 });
  });
  it('$10,000 put in during the first year: no room left and a $2,000 excess', () => {
    expect(fhsaYear(2026, { 2026: 10000 }, 2026)).toMatchObject({ leftThisYear: 0, excessThisYear: 2000, lifetimeLeftAfter: 30000 });
  });
  it('carry-forward included: opened 2025 with $3,000 that year, $6,000 in 2026 -> $7,000 left', () => {
    // 2025: room 8,000, used 3,000, carry 5,000. 2026: 8,000 + 5,000 = 13,000, less 6,000 -> 7,000.
    expect(fhsaYear(2025, { 2025: 3000, 2026: 6000 }, 2026)).toMatchObject({ room: 13000, carryForward: 5000, leftThisYear: 7000 });
  });
  it('fhsaRoom keeps its shape and ignores the target year (callers that compare it whole keep working)', () => {
    expect(Object.keys(fhsaRoom(2025, { 2025: 3000, 2026: 6000 }, 2026)).sort()).toEqual(['carryForward', 'excessAmount', 'excessYear', 'lifetimeLeft', 'room']);
    expect(fhsaRoom(2025, { 2025: 3000, 2026: 6000 }, 2026).room).toBe(13000);
  });
});

describe('CRO-02 FHSA: why the room is below $8,000 plus the carry-forward', () => {
  it('an earlier over-contribution: opened 2025 with $16,000 that year -> no 2026 room, because of the excess', () => {
    // 2025: room 8,000, excess 8,000. 2026: 8,000 - 8,000 = 0; lifetime left 24,000 is not what binds.
    expect(fhsaYear(2025, { 2025: 16000 }, 2026)).toMatchObject({ room: 0, lifetimeLeft: 24000, limitedBy: 'excess' });
  });
  it('the lifetime limit: $8,000 a year 2023-2026, nothing in 2027 -> 2028 room $8,000, not $16,000', () => {
    // Used 32,000; 2027's 8,000 unused carries forward, so 8,000 + 8,000 = 16,000, but only 40,000 - 32,000 = 8,000 is left.
    expect(fhsaYear(2023, { 2023: 8000, 2024: 8000, 2025: 8000, 2026: 8000, 2027: 0 }, 2028)).toMatchObject({ room: 8000, limitedBy: 'lifetime' });
  });
  it('nothing limits an ordinary year', () => {
    expect(fhsaYear(2024, { 2024: 8000, 2025: 8000 }, 2026).limitedBy).toBeNull();
  });
});

describe('S2-T06 Quebec bracket schedule after the deduction for workers', () => {
  it('a $1,450 deduction moves each Quebec threshold up by $1,450; the federal ones stay', () => {
    const c = combinedBrackets(2026, 'QC', 1450);
    expect(c.map((b) => b.lower)).toEqual([0, 55795, 58523, 110130, 117045, 133695, 181440, 258482]);
    // Rates: 14% x 0.835 + 14% = 25.69%; + 19% = 30.69%; 20.5% x 0.835 + 19% = 36.1175%; + 24% = 41.1175%;
    // 26% x 0.835 + 24% = 45.71%; + 25.75% = 47.46%; 29% x 0.835 + 25.75% = 49.965%; 33% x 0.835 + 25.75% = 53.305%.
    const rates = [0.2569, 0.3069, 0.361175, 0.411175, 0.4571, 0.4746, 0.49965, 0.53305];
    c.forEach((b, i) => expect(b.combined).toBeCloseTo(rates[i], 9));
  });
  it('without a deduction the published thresholds stay (guide tables)', () => {
    expect(combinedBrackets(2026, 'QC').map((b) => b.lower)).toEqual([0, 54345, 58523, 108680, 117045, 132245, 181440, 258482]);
    expect(combinedBrackets(2026, 'ON', 1450)).toEqual(combinedBrackets(2026, 'ON'));
  });
  it('Quebec, $56,000 salary: the shifted rate is the marginal rate the engine measures, 25.69%', () => {
    // Net 56,000 - 52,500 x 1% = 55,475; Quebec taxable 55,475 - 1,450 = 54,025 < 54,345: still the 14% band.
    const m = marginalRate({ year: 2026, province: 'QC', employmentIncome: 56000 });
    expect(m).toBeCloseTo(0.2569, 9);
    expect(statutoryRates(2026, 'QC', 55475, quebecWorkerDeduction(2026, 56000)).combined).toBeCloseTo(m, 9);
    expect(statutoryRates(2026, 'QC', 55475).combined).toBeCloseTo(0.3069, 9); // the published threshold, for contrast
  });
});

describe('G6 marginal rates are measured before cent rounding', () => {
  it('Quebec at $75,000 is 36.1175%, shown as 36.12% in both languages', () => {
    // 20.5% x (1 - 16.5%) + 19% = 0.171175 + 0.19 = 0.361175 (taxable 74,273; Quebec taxable 72,823).
    const m = marginalRate({ year: 2026, province: 'QC', employmentIncome: 75000 });
    expect(m).toBeCloseTo(0.361175, 9);
    expect(formatter('en').pct(m, 2)).toBe('36.12%');
    expect(formatter('fr').pct(m, 2)).toBe('36,12 %');
  });
  it('every province at $75,000 of salary: the measured rate is the statutory combined rate', () => {
    for (const p of PROVINCES) {
      const input = { year: 2026 as const, province: p, employmentIncome: 75000 };
      const t = calculateTax(input);
      const expected = statutoryRates(2026, p, t.taxableIncome, quebecWorkerDeduction(2026, 75000)).combined;
      expect(marginalRate(input), p).toBeCloseTo(expected, 9);
    }
  });
});

describe('S2-T08 low-income reductions the engine leaves out (Newfoundland and Labrador, Nova Scotia, New Brunswick)', () => {
  // CRA 2025 forms, single person: NL428 $997 less 16% over $23,928 (ends $30,159.25); NS428 $300 less 5% over
  // $15,000 (ends $21,000); NB428 $802 less 3% over $21,920 (ends $48,653.33, "less than $48,653" on the form).
  it('each province up to where its own reduction can still apply, with room for 2026 indexing', () => {
    expect(omitsLowIncomeReduction('NL', 24785)).toBe(true); // the verifier's $25,000 salary
    expect(omitsLowIncomeReduction('NL', 30159)).toBe(true);
    expect(omitsLowIncomeReduction('NL', 32000)).toBe(false);
    expect(omitsLowIncomeReduction('NS', 20999)).toBe(true);
    expect(omitsLowIncomeReduction('NS', 25000)).toBe(false); // NS's ended at $21,000 in 2025
    expect(omitsLowIncomeReduction('NB', 48652)).toBe(true); // NB's runs much higher than the other two
    expect(omitsLowIncomeReduction('NB', 50000)).toBe(false);
  });
  it('never for the provinces whose reductions are modelled, or that have none', () => {
    for (const p of ['ON', 'BC', 'PE', 'QC', 'AB', 'MB', 'SK', 'NT', 'NU', 'YT'] as const) expect(omitsLowIncomeReduction(p, 15000), p).toBe(false);
  });
});

describe('F1 the deadlines belong to one tax year', () => {
  it('FHSA by December 31, RRSP within the first 60 days of the next year, filing by April 30', () => {
    const y = DEADLINES.taxYear;
    expect(DEADLINES.fhsa.date).toBe(`${y}-12-31`);
    expect(DEADLINES.filing.date).toBe(`${y + 1}-04-30`);
    const day = (Date.parse(DEADLINES.rrsp.date) - Date.parse(`${y + 1}-01-01`)) / 86_400_000 + 1;
    expect(day).toBeGreaterThanOrEqual(60); // day 60, or the next business day
    expect(day).toBeLessThanOrEqual(62);
  });
});

describe('F6 TFSA room on January 1, 2027 for someone who never contributed and lived in Canada since 18', () => {
  // TFSA dollar limits 2009-2027 (canada.ca): 5,000 x 4, 5,500 x 2, 10,000, 5,500 x 3, 6,000 x 4, 6,500, 7,000 x 3, 7,500.
  // Room starts the year you turn 18 (CRA "Opening a TFSA": carried over even where you open at 19).
  const rows: [number, number][] = [
    [2009, 7500], [2008, 14500], [2007, 21500], [2006, 28500], [2005, 35000], [2004, 41000], [2003, 47000],
    [2002, 53000], [2001, 59000], [2000, 64500], [1999, 70000], [1998, 75500], [1997, 85500], [1991, 116500], [1980, 116500],
  ];
  for (const [born, room] of rows) {
    it(`born ${born}: $${room.toLocaleString('en-CA')}`, () => expect(tfsaRoomFromBirthYear(born, 2027)?.room).toBe(room));
  }
});

// Pre-merge review, 2026-12-09 (docs/TAX-SOURCES.md, "Verified 2026-12-09"): the independent reviewers' suggested
// regression tests, each figure worked by hand from the source named.
describe('pre-merge 2026-12-09: Quebec self-employed, hand-checked', () => {
  it('$40,000 of self-employment: federal $2,215.14, Quebec $2,370.69, self-employed QPP $4,599', () => {
    // QPP: (40,000 - 3,500) = 36,500 x 6.30% x 2 = 4,599. Base 36,500 x 5.30% = 1,934.50 (federal credit only);
    //   deductions 1,934.50 (employer half) + 2 x 365 (enhanced) = 2,664.50 -> net 37,335.50.
    // Federal: 37,335.50 x 14% = 5,226.97; credits (16,452 + 1,934.50) x 14% = 2,574.11 -> 2,652.86; less 16.5% = 2,215.1381.
    // Quebec: 37,335.50 - 1,450 (6% x 40,000 = 2,400, capped) = 35,885.50 x 14% = 5,023.97; credits 18,952 x 14%
    //   = 2,653.28 -> 2,370.69.
    const r = estimateRefund({ ...zero, selfEmployment: 40000 });
    expect(r.selfEmployedCpp).toBeCloseTo(4599, 2);
    expect(r.tax.netIncome).toBeCloseTo(37335.5, 2);
    expect(r.federalTax).toBeCloseTo(2215.14, 2);
    expect(r.provincialTax).toBeCloseTo(2370.69, 2);
  });
  it('$30,000 of salary and $10,000 of self-employment: Quebec tax $2,604.42', () => {
    // Production gave $2,530.22: the Quebec credit for the self-employed base QPP, 10,000 x 5.30% = 530 x 14% = 74.20,
    // is gone (no Quebec credit for it), and the deduction for workers was already at its $1,450 cap.
    const r = estimateRefund({ ...zero, employment: 30000, selfEmployment: 10000 });
    expect(r.provincialTax).toBeCloseTo(2604.42, 2);
  });
});

describe('pre-merge 2026-12-09: Nova Scotia 2024 basic personal amount against a flat $11,481', () => {
  // Worksheet NS428 2024 (5003-d-24e.pdf): $8,481 + up to $3,000, less 6% of net income over $25,000.
  it('$40,000 of salary: $77.18 more Nova Scotia tax, and a 30.4774% marginal rate in the phase-out band', () => {
    // CPP base 36,500 x 4.95% = 1,806.75; enhanced 365; EI 40,000 x 1.66% = 664. Net 39,635.
    // BPA 8,481 + (3,000 - 6% x 14,635 = 878.10) = 10,602.90. Credits (10,602.90 + 1,806.75 + 664) x 8.79% = 1,149.1738;
    //   flat (11,481 + 1,806.75 + 664) x 8.79% = 1,226.3588: 77.18 apart (878.10 x 8.79%).
    const t = calculateTax({ year: 2024, province: 'NS', employmentIncome: 40000 });
    expect(t.netIncome).toBeCloseTo(39635, 2);
    expect(t.provincial.credits).toBeCloseTo(1149.17, 2);
    expect((11481 + 1806.75 + 664) * 0.0879 - t.provincial.credits).toBeCloseTo(77.19, 2); // 77.18 before the cents are rounded
    // Federal 15% + Nova Scotia 14.95% + the phase-out 6% x 8.79% = 0.5274%
    expect(marginalRate({ year: 2024, province: 'NS', employmentIncome: 40000 })).toBeCloseTo(0.304774, 6);
  });
  it('$90,000 of salary: exactly $263.70 more (the whole $3,000 x 8.79%)', () => {
    // CPP base 65,000 x 4.95% = 3,217.50; EI 63,200 x 1.66% = 1,049.12; net above $75,000, so the BPA is 8,481.
    const t = calculateTax({ year: 2024, province: 'NS', employmentIncome: 90000 });
    const flat = (11481 + 3217.5 + 1049.12) * 0.0879;
    expect(t.provincial.credits).toBeCloseTo(1120.52, 2);
    expect(flat - t.provincial.credits).toBeCloseTo(263.7, 2);
  });
});

describe('pre-merge 2026-12-09: growth and FHSA room, hand-checked', () => {
  it('$1,000 a year at 6%, deposits at the start, 14 months: $2,080.10', () => {
    // Year 1: 1,000 x 1.06 = 1,060. Month 13: +1,000 = 2,060, then 2 months of a 6% yearly rate: 2,060 x 1.06^(2/12) = 2,080.10.
    const p: InvestParams = { startingAmount: 0, contributionAmount: 1000, contributionFreq: 'annually', contributionTiming: 'beginning', annualRate: 0.06, compoundFreq: 'annually', years: 2, targetAmount: 0 };
    expect(simulate({ ...p, totalMonths: 14 }).endBalance).toBeCloseTo(2080.10, 2);
  });
  it('fhsaYear: $8,000, $8,000, then $20,000 -> no 2026 room because of the excess (not the lifetime limit), $4,000 of it left', () => {
    // Room 2025: 8,000 + 0 carry = 8,000; 20,000 in -> 12,000 excess. Lifetime used 36,000 -> 4,000 left.
    // 2026 room: 8,000 + 0 carry - 12,000 excess < 0 -> 0, and the excess is what limits it.
    expect(fhsaYear(2023, { 2023: 8000, 2024: 8000, 2025: 20000 }, 2026)).toMatchObject({ room: 0, limitedBy: 'excess', lifetimeLeft: 4000 });
  });
});

describe('pre-merge 2026-12-09: the figures the tax-copy reviewer checked by hand (2026 brackets, CRA current-year page)', () => {
  it('tax on a $50,000 salary, lowest to highest', () => {
    const expected: [string, number][] = [['NU', 5056], ['NT', 5650], ['YT', 5807], ['BC', 5844], ['AB', 5877], ['ON', 6250], ['SK', 6719], ['NB', 7064], ['NL', 7166], ['MB', 7344], ['QC', 7381], ['PE', 7589], ['NS', 8159]];
    const got = PROVINCES.map((p) => [p, Math.round(calculateTax({ year: 2026, province: p, employmentIncome: 50000 }).incomeTax)] as [string, number]).sort((a, b) => a[1] - b[1]);
    expect(got).toEqual(expected);
  });
  it('top combined statutory rates', () => {
    // QC 33 x 0.835 + 25.75 = 53.305; the others federal 33 + the provincial top rate (Ontario 13.16 x 1.56 with surtax)
    const top: Record<string, number> = { NU: 0.445, NT: 0.4705, SK: 0.475, AB: 0.48, YT: 0.48, MB: 0.504, NB: 0.525, PE: 0.53, QC: 0.53305, BC: 0.535, ON: 0.535296, NS: 0.54, NL: 0.548 };
    for (const p of PROVINCES) expect(marginalRate({ year: 2026, province: p, employmentIncome: 0, otherIncome: 5_000_000 }), p).toBeCloseTo(top[p], 5);
  });
  it('Ontario: 29.65% at $85,000 ($10,000 saves $2,965) and 24.05% at $45,000 ($3,000 saves $721.50)', () => {
    expect(marginalRate({ year: 2026, province: 'ON', employmentIncome: 85000 })).toBeCloseTo(0.2965, 6);
    expect(deductionSavings({ year: 2026, province: 'ON', employmentIncome: 85000 }, 10000)).toBeCloseTo(2965, 2);
    expect(deductionSavings({ year: 2026, province: 'ON', employmentIncome: 45000 }, 3000)).toBeCloseTo(721.5, 2);
  });
  it('the BC tax reduction ends at $44,952 of net income (25,570 + 690 / 3.56%)', () => {
    expect(calculateTax({ year: 2026, province: 'BC', employmentIncome: 0, otherIncome: 44900 }).provincial.reduction).toBeGreaterThan(0);
    expect(calculateTax({ year: 2026, province: 'BC', employmentIncome: 0, otherIncome: 44960 }).provincial.reduction).toBe(0);
  });
});
