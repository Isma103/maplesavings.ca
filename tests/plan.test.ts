import { describe, it, expect } from 'vitest';
import { buildPlan } from '../src/lib/plan';
import { calculateTax, deductionSavings } from '../src/lib/tax/engine';
import { referralCopy } from '../src/lib/site';
const { finePrint: REFERRAL_FINE_PRINT, lead: REFERRAL_LEAD, conditions: REFERRAL_CONDITIONS, faq: WEALTHSIMPLE_FAQ } = referralCopy('en');
import { en as plannerEn } from '../src/copy/planner.en';

describe('plan builder', () => {
  it('first-home saver who has not owned: FHSA, saving equals the engine deduction saving', () => {
    const p = buildPlan({ goal: 'home', ownedRecently: false, income: 60000, province: 'ON', amount: 5000 });
    expect(p.kind).toBe('fhsa');
    expect(p.fhsaAmt).toBe(5000);
    expect(p.rrspAmt).toBe(0);
    expect(p.taxSaved).toBe(Math.round(deductionSavings({ year: 2026, province: 'ON', employmentIncome: 60000 }, 5000)));
    expect(p.taxAfter).toBeCloseTo(p.taxBefore - p.taxSaved, 6);
  });
  it('above the $8,000 FHSA limit, the rest goes to an RRSP', () => {
    const p = buildPlan({ goal: 'home', ownedRecently: false, income: 90000, province: 'BC', amount: 10000 });
    expect(p.fhsaAmt).toBe(8000);
    expect(p.rrspAmt).toBe(2000);
    expect(p.taxSaved).toBe(p.fhsaSave + p.rrspSave);
  });
  it('lived in a home owned by them or a spouse in the lookback: no FHSA, TFSA suggested', () => {
    const p = buildPlan({ goal: 'home', ownedRecently: true, income: 70000, province: 'AB', amount: 5000 });
    expect(p.kind).toBe('tfsa');
    expect(p.fhsaBlocked).toBe(true);
    expect(p.fhsaAmt).toBe(0);
  });
  it('no income tax owed: TFSA, and a deduction saves nothing', () => {
    const p = buildPlan({ goal: 'retire', income: 12000, province: 'ON', amount: 2000 });
    expect(calculateTax({ year: 2026, province: 'ON', employmentIncome: 12000 }).incomeTax).toBeLessThan(1);
    expect(p.kind).toBe('tfsa');
    expect(p.noTax).toBe(true);
    expect(p.taxSaved).toBe(0);
  });
  it('retirement saver at a high rate: RRSP; at a low rate: compare with a TFSA', () => {
    expect(buildPlan({ goal: 'retire', income: 120000, province: 'ON', amount: 5000 }).kind).toBe('rrsp');
    expect(buildPlan({ goal: 'retire', income: 30000, province: 'AB', amount: 2000 }).kind).toBe('compare');
  });
  it('flexible saver: TFSA, with the RRSP alternative still priced', () => {
    const p = buildPlan({ goal: 'flex', income: 75000, province: 'QC', amount: 4000 });
    expect(p.kind).toBe('tfsa');
    expect(p.taxSaved).toBeGreaterThan(0);
  });
  it('a TFSA plan counts this year’s new room for certain, and room from earlier years only once the birth year is given', () => {
    const unknown = buildPlan({ goal: 'flex', income: 50000, province: 'ON', amount: 18000 });
    expect(unknown.tfsaRoomKnown).toBe(false);
    expect(unknown.leadAmt).toBe(7000);
    expect(unknown.restAmt).toBe(11000);
    const known = buildPlan({ goal: 'flex', income: 50000, province: 'ON', amount: 18000, birthYear: 1998 });
    expect(known.tfsaRoom).toBe(68000);
    expect(known.leadAmt).toBe(18000);
    // Turning 18 this year: exactly one year of room. Not 18 yet: none.
    expect(buildPlan({ goal: 'flex', income: 50000, province: 'ON', amount: 18000, birthYear: 2008 }).leadAmt).toBe(7000);
    expect(buildPlan({ goal: 'flex', income: 50000, province: 'ON', amount: 18000, birthYear: 2010 }).leadAmt).toBe(0);
    // An amount within the year's new room is never held back
    expect(buildPlan({ goal: 'flex', income: 50000, province: 'ON', amount: 7000 }).restAmt).toBe(0);
  });
  it('per-dollar saving is the average (ON $50,000, $1,000 saves $257, about 26 cents), not the point marginal rate', () => {
    const p = buildPlan({ goal: 'retire', income: 50000, province: 'ON', amount: 1000 });
    expect(p.taxSaved).toBe(257);
    expect(Math.round(p.perDollar * 100)).toBe(26);
  });
  it('classification is stable across the Ontario health-premium bands ($35k-$60k, $1,000)', () => {
    const kinds: string[] = [];
    for (let inc = 35000; inc <= 60000; inc += 2500) kinds.push(buildPlan({ goal: 'retire', income: inc, province: 'ON', amount: 1000 }).kind);
    const changes = kinds.filter((k, i) => i > 0 && k !== kinds[i - 1]).length;
    expect(changes).toBeLessThanOrEqual(1);
  });
  it('hero example: $5,000 at $60,000 in Ontario saves $1,216.78 (hand-checked)', () => {
    expect(deductionSavings({ year: 2026, province: 'ON', employmentIncome: 60000 }, 5000)).toBeCloseTo(1216.78, 2);
  });
});

describe('Wealthsimple answers and eligibility wording (tax review 2026-12-02)', () => {
  it('cash in a Registered Savings Account is CDIC-covered, not CIPF', () => {
    const protectedA = WEALTHSIMPLE_FAQ.find((f) => f.q === 'Is my money protected?')!.a;
    expect(protectedA).toContain('CIPF');
    expect(protectedA).toContain('CDIC');
  });
  it('the first-home line says a co-owned home counts and never says "family" (a spouse is family)', () => {
    const fine = plannerEn.card.fine;
    expect(fine).toContain('Co-owned counts');
    expect(fine).toContain('renting or a parent’s home doesn’t');
    expect(fine).toContain('even abroad');
    expect(fine).toContain('current spouse or common-law');
    expect(fine).not.toMatch(/family/i);
  });
});

describe('referral fine print', () => {
  it('shows dollar amounts with dollar signs', () => {
    expect(REFERRAL_FINE_PRINT).toContain('from $10 to $5,000, and about 89% are $10 or $15');
    expect(REFERRAL_FINE_PRINT).toContain('$100');
  });
  it('the short line shown beside every referral button also has them, and says where the deposit must come from', () => {
    expect(REFERRAL_LEAD).toContain('deposit $100 or more from outside Wealthsimple within 30 days');
    expect(REFERRAL_LEAD).toContain('can each get a cash bonus. The amount is random, usually $10 or $15.');
    expect(REFERRAL_CONDITIONS.join(' ')).toContain('You have 90 days after the bonus is issued to reveal it in the Wealthsimple app and have a Wealthsimple chequing account');
  });
});
