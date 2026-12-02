import { describe, it, expect } from 'vitest';
import { buildPlan, projectSavings, GROWTH_RATES, type Cadence, type Goal } from '../src/lib/plan';
import { planView, growthPaths, tfsaRoomFromBirthYear, rowsHtml, routeHtml, extrasHtml, type ViewInput } from '../src/lib/plan-view';
import { PROVINCES, deductionSavings } from '../src/lib/tax/engine';
import { cleanProfile, clearProfile, guessProvince, readProfile, writeProfile } from '../src/lib/profile';

const dollars = (s: string) => Number(s.replace(/[^0-9.]/g, '')) * (s.trim().startsWith('−') ? -1 : 1);
const view = (over: Partial<ViewInput> = {}) => {
  const base: ViewInput = { goal: 'home', ownedRecently: false, income: 60000, province: 'ON', amount: 2400, cadence: 'month', entered: 200, now: new Date('2026-12-01T12:00:00') };
  return planView({ ...base, ...over });
};

describe('plan view: every sum on screen adds up to the dollar', () => {
  const goals: Goal[] = ['home', 'retire', 'flex'];
  const incomes = [0, 14000, 23500, 41000, 60000, 95000, 180000, 420000];
  const amounts = [0, 600, 2400, 5000, 8000, 12500, 16000, 30000];
  it('for every goal, province, income, amount and cadence', () => {
    let checked = 0;
    for (const goal of goals) for (const province of PROVINCES) for (const income of incomes) for (const amount of amounts) {
      for (const cadence of ['month', 'year'] as Cadence[]) {
        const entered = cadence === 'month' ? Math.round(amount / 12) : amount;
        const perYear = cadence === 'month' ? entered * 12 : entered;
        const v = planView({ goal, ownedRecently: goal === 'home' ? false : undefined, income, province, amount: perYear, cadence, entered, now: new Date('2026-12-01T12:00:00') });
        const text = JSON.stringify(v);
        expect(text).not.toMatch(/NaN|undefined|Infinity|\[object/);
        if (v.plan.lead !== 'tfsa') {
          // You put in - tax you no longer pay = cost after tax
          const [put, saved, cost] = v.sum.map((r) => dollars(r.value));
          expect(put + saved).toBe(cost);
          expect(-saved).toBe(v.plan.leadSave);
          // Tax before - tax after = the difference, and the headline is that difference
          const figures = v.work.filter((r) => r.tone !== 'head').map((r) => dollars(r.value));
          const [inc, taxBefore, taxedAs, taxAfter, diff] = figures;
          expect(inc).toBe(income);
          expect(taxedAs).toBe(Math.max(0, income - put)); // never a negative income, even when more goes in than was earned
          expect(taxBefore - taxAfter).toBe(diff);
          expect(diff).toBe(v.plan.leadSave);
          expect(dollars(v.big)).toBe(v.plan.leadSave);
          // The federal and provincial parts quoted in the note add up to the saving
          const parts = [...v.workNote.matchAll(/\$[\d,]+/g)].map((m) => dollars(m[0]));
          expect(parts[1] + parts[2]).toBe(parts[0]);
          expect(v.split === null || Math.abs(v.split.you + v.split.back - 100) < 1e-9).toBe(true);
        } else {
          expect(v.big).toBe('$0');
          expect(v.work).toEqual([]);
        }
        checked++;
      }
    }
    expect(checked).toBe(goals.length * PROVINCES.length * incomes.length * amounts.length * 2);
  });
});

describe('plan view: what the headline promises', () => {
  it('the example: $200 a month at $60,000 in Ontario leads with an FHSA and the engine’s saving on $2,400', () => {
    const v = view();
    expect(v.code).toBe('FHSA');
    expect(v.world).toBe('sun');
    expect(dollars(v.big)).toBe(Math.round(deductionSavings({ year: 2026, province: 'ON', employmentIncome: 60000 }, 2400)));
    expect(v.route[1].when).toBe('By Dec 31, 2026');
  });
  it('never counts an RRSP top-up the saver has not confirmed room for', () => {
    const v = view({ income: 75000, amount: 16000, cadence: 'year', entered: 16000 });
    expect(v.plan.leadAmt).toBe(8000);
    expect(dollars(v.big)).toBe(v.plan.fhsaSave);
    expect(v.plan.fhsaSave).toBeLessThan(v.plan.taxSaved);
    expect(v.extras[0].title).toBe('The other $8,000');
    expect(v.extras[0].text).toContain('if you have the room');
  });
  it('uses the FHSA room an existing holder enters, and sends them elsewhere when it is used up', () => {
    const some = view({ amount: 8000, cadence: 'year', entered: 8000, fhsaRoom: 3000 });
    expect(some.plan.leadAmt).toBe(3000);
    expect(some.room.text).toContain('$3,000');
    const none = view({ amount: 8000, cadence: 'year', entered: 8000, fhsaRoom: 0 });
    expect(none.plan.fhsaFull).toBe(true);
    expect(none.code).toBe('TFSA');
    expect(none.why).toContain('no room left');
    expect(buildPlan({ goal: 'home', ownedRecently: false, income: 60000, province: 'ON', amount: 8000, fhsaRoom: 99999 }).fhsaAmt).toBe(8000);
  });
  it('RRSP figures are conditional until the limit is known, capped once it is, and dropped when it is nil', () => {
    const unknown = view({ goal: 'retire', ownedRecently: undefined, income: 110000, amount: 6000, cadence: 'year', entered: 6000 });
    expect(unknown.code).toBe('RRSP');
    expect(unknown.bigNote).toContain('RRSP room');
    expect(unknown.announce).toContain('if you have the RRSP room');
    const capped = view({ goal: 'retire', ownedRecently: undefined, income: 110000, amount: 6000, cadence: 'year', entered: 6000, rrspRoom: 2500 });
    expect(capped.plan.leadAmt).toBe(2500);
    expect(capped.bigNote).not.toContain('RRSP room');
    expect(capped.extras.some((e) => e.title === 'The other $3,500')).toBe(true);
    const nil = view({ goal: 'retire', ownedRecently: undefined, income: 110000, amount: 6000, cadence: 'year', entered: 6000, rrspRoom: 0 });
    expect(nil.plan.rrspFull).toBe(true);
    expect(nil.code).toBe('TFSA');
  });
  it('a TFSA plan says when the amount is more than a year of new room, and prices the RRSP alternative as conditional', () => {
    const v = view({ goal: 'flex', ownedRecently: undefined, income: 50000, amount: 16000, cadence: 'year', entered: 16000 });
    expect(v.code).toBe('TFSA');
    expect(v.extras.some((e) => e.title === 'More than $7,000 a year?')).toBe(true);
    expect(v.extras.find((e) => e.title.includes('tax break'))?.text).toContain('if you have the room');
  });
  it('someone who pays no income tax gets a TFSA, and a first-home saver is told the FHSA is still worth opening', () => {
    const v = view({ income: 12000, amount: 600, entered: 50 });
    expect(v.plan.noTax).toBe(true);
    expect(v.code).toBe('TFSA');
    expect(v.extras[0].title).toBe('Saving for a first home?');
  });
  it('a low-bracket retirement saver is led to a TFSA with the RRSP shown second', () => {
    const v = view({ goal: 'retire', ownedRecently: undefined, income: 30000, province: 'AB', amount: 2000, cadence: 'year', entered: 2000 });
    expect(v.plan.kind).toBe('compare');
    expect(v.code).toBe('TFSA');
    expect(v.big).toBe('$0');
    expect(v.extras[0].title).toBe('What an RRSP would do instead');
  });
  it('does not quote a deadline that has passed', () => {
    const late = planView({ goal: 'home', ownedRecently: false, income: 60000, province: 'ON', amount: 5000, cadence: 'year', entered: 5000, now: new Date('2027-06-01T12:00:00') });
    expect(JSON.stringify(late.route)).not.toContain('Dec 31, 2026');
    expect(late.bigNote).not.toContain('December 31, 2026');
  });
});

describe('growth picture', () => {
  it('monthly deposits match the closed form: $200 a month for 5 years at 5% is $13,562.86', () => {
    const p = projectSavings(2400, 'month', 5);
    const i = Math.pow(1 + GROWTH_RATES.mid, 1 / 12) - 1;
    expect(p.deposits).toBeCloseTo(12000, 6);
    expect(p.mid).toBeCloseTo(200 * ((Math.pow(1 + i, 60) - 1) / i), 2);
    expect(p.mid).toBeCloseTo(13562.86, 0);
    expect(p.low).toBeLessThan(p.mid);
    expect(p.high).toBeGreaterThan(p.mid);
    expect(p.points).toHaveLength(6);
    expect(p.points[0]).toEqual({ year: 0, deposits: 0, low: 0, mid: 0, high: 0 });
  });
  it('yearly deposits match the closed form: $5,000 a year for 10 years at 5% is $62,889.46', () => {
    const p = projectSavings(5000, 'year', 10);
    expect(p.mid).toBeCloseTo(5000 * ((Math.pow(1.05, 10) - 1) / 0.05), 2);
    expect(p.deposits).toBe(50000);
  });
  it('draws closed, finite paths', () => {
    const g = growthPaths(projectSavings(2400, 'month', 5));
    for (const d of [g.band, g.mid, g.deposits]) expect(d).toMatch(/^M[\d. ]+( L[\d. ]+)+/);
    expect(g.band.endsWith('Z')).toBe(true);
    expect(growthPaths(projectSavings(0, 'year', 3)).mid).not.toContain('NaN');
  });
  it('the view states the same figures the chart is drawn from', () => {
    const v = view();
    expect(v.growth.horizon).toBe(5);
    expect(v.growth.text).toContain('$12,000');
    expect(v.growth.text).toContain('$13,563');
    expect(view({ horizon: 10 }).growth.horizon).toBe(10);
    expect(view({ horizon: 7 }).growth.horizon).toBe(5);
  });
});

describe('TFSA room from a birth year', () => {
  it('matches the CRA cumulative limits: $109,000 for 2026 if 18 by 2009, $68,000 if 18 in 2016', () => {
    expect(tfsaRoomFromBirthYear(1985)).toEqual({ room: 109000, since: 2009 });
    expect(tfsaRoomFromBirthYear(1998)).toEqual({ room: 68000, since: 2016 });
    expect(tfsaRoomFromBirthYear(2008)).toEqual({ room: 7000, since: 2026 });
    expect(tfsaRoomFromBirthYear(2012)?.room).toBe(0);
    expect(tfsaRoomFromBirthYear(1700)).toBeNull();
  });
});

describe('html helpers', () => {
  it('render rows, stops and notes without stray values', () => {
    const v = view({ income: 75000, amount: 16000, cadence: 'year', entered: 16000 });
    const html = rowsHtml(v.sum) + rowsHtml(v.work) + routeHtml(v.route) + extrasHtml(v.extras);
    expect(html).not.toMatch(/NaN|undefined/);
    expect(html).toContain('is-total');
    expect((routeHtml(v.route).match(/<li /g) ?? []).length).toBe(v.route.length);
  });
});

describe('session profile', () => {
  const fake = () => {
    const m = new Map<string, string>();
    return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
  };
  it('keeps well-formed fields and drops everything else', () => {
    expect(cleanProfile({ income: 60000, province: 'ON', amount: 200, cadence: 'month', goal: 'home', owned: 'no', fhsaRoom: 3000, birthYear: 1998 }))
      .toEqual({ income: 60000, province: 'ON', amount: 200, cadence: 'month', goal: 'home', owned: 'no', fhsaRoom: 3000, birthYear: 1998 });
    expect(cleanProfile({ income: -5, province: 'ZZ', amount: 'lots', cadence: 'day', goal: 'yacht', owned: true, fhsaRoom: 99999, birthYear: 12 })).toEqual({});
    expect(cleanProfile('nope')).toEqual({});
    expect(cleanProfile(null)).toEqual({});
  });
  it('writes, merges, removes and clears', () => {
    const s = fake();
    expect(readProfile(s)).toEqual({});
    writeProfile({ income: 48000, province: 'BC' }, s);
    writeProfile({ rrspRoom: 0 }, s);
    expect(readProfile(s)).toEqual({ income: 48000, province: 'BC', rrspRoom: 0 });
    writeProfile({ rrspRoom: undefined }, s);
    expect(readProfile(s)).toEqual({ income: 48000, province: 'BC' });
    clearProfile(s);
    expect(readProfile(s)).toEqual({});
  });
  it('survives damaged storage and no storage at all', () => {
    const s = fake();
    s.setItem('ms:you:1', '{not json');
    expect(readProfile(s)).toEqual({});
    expect(readProfile(null)).toEqual({});
    expect(writeProfile({ income: 1 }, null)).toEqual({ income: 1 });
  });
  it('guesses a starting province from the device time zone and language', () => {
    expect(guessProvince('America/Vancouver', 'en-CA')).toBe('BC');
    expect(guessProvince('America/Los_Angeles', 'en-US')).toBe('BC');
    expect(guessProvince('America/Edmonton', 'en-CA')).toBe('AB');
    expect(guessProvince('America/Halifax', 'en-CA')).toBe('NS');
    expect(guessProvince('America/St_Johns', 'en-CA')).toBe('NL');
    expect(guessProvince('America/Toronto', 'en-CA')).toBe('ON');
    expect(guessProvince('America/Toronto', 'fr-CA')).toBe('QC');
    expect(guessProvince('America/New_York', 'fr')).toBe('QC');
    expect(guessProvince(undefined, undefined)).toBe('ON');
    expect(guessProvince('Europe/Paris', 'en-GB')).toBe('ON');
  });
});
