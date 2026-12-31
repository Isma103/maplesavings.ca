import { describe, it, expect } from 'vitest';
import { buildPlan, projectSavings, GROWTH_RATES, type Cadence, type Goal } from '../src/lib/plan';
import { planView, growthPaths, tfsaRoomFromBirthYear, rowsHtml, routeHtml, extrasHtml, rrspFirstFrom, RRSP_FIRST_RATE, type ViewInput } from '../src/lib/plan-view';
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
          expect(Math.abs(saved)).toBe(v.plan.leadSave);
          // No tax to lower: the headline is the deduction kept for later, never a bare $0
          expect(dollars(v.big)).toBe(v.plan.noTax && v.plan.leadAmt > 0 ? v.plan.leadAmt : v.plan.leadSave);
          expect(v.bigValue).toBe(dollars(v.big)); // the page counts to the figure the view prints
          if (v.plan.leadSave > 0) {
            // Tax before - tax after = the difference, and the headline is that difference
            const figures = v.work.filter((r) => r.tone !== 'head').map((r) => dollars(r.value));
            const [inc, taxBefore, lessDeduction, taxAfter, diff] = figures;
            expect(inc).toBe(income);
            expect(lessDeduction).toBe(Math.max(0, income - put)); // never a negative income, even when more goes in than was earned
            expect(taxBefore - taxAfter).toBe(diff);
            expect(diff).toBe(v.plan.leadSave);
            // The federal and provincial parts quoted in the note add up to the saving
            const parts = [...v.workNote.matchAll(/\$[\d,]+/g)].map((m) => dollars(m[0]));
            expect(parts[1] + parts[2]).toBe(parts[0]);
            expect(Math.abs(v.split!.you + v.split!.back - 100)).toBeLessThan(1e-9);
          } else {
            // Nothing to show the work for: no tax to lower, or an amount too small to move it
            expect(v.work).toEqual([]);
            expect(v.split).toBeNull();
          }
          // A note about unused deduction never contradicts the figures it sits under (tax review M1)
          const zeroNote = v.extras.some((e) => e.title === 'More deduction than you can use this year');
          if (zeroNote) expect(Math.round(v.plan.taxBefore) - v.plan.leadSave).toBeLessThanOrEqual(1);
        } else {
          // The TFSA headline is what goes in this year (or, under 18, the year room starts)
          if (v.plan.tfsaSince !== null && v.plan.tfsaSince > 2026) { expect(v.big).toBe(String(v.plan.tfsaSince)); expect(v.bigValue).toBeNull(); }
          else { expect(dollars(v.big)).toBe(v.plan.leadAmt); expect(v.bigValue).toBe(v.plan.leadAmt); }
          expect(v.work).toEqual([]);
        }
        checked++;
      }
    }
    expect(checked).toBe(goals.length * PROVINCES.length * incomes.length * amounts.length * 2);
  });
});

describe('plan view: what the headline promises', () => {
  it('an amount of 0 asks for an amount instead of estimating tax on $0 (QA 2026-12-02)', () => {
    const v = planView({ goal: 'home', ownedRecently: false, income: 60000, province: 'ON', amount: 0, cadence: 'month', entered: 0, now: new Date('2026-12-02T12:00:00') });
    expect(v.bigNote).toBe('Type an amount you could put aside to see what it takes off your tax.');
  });
  it('no tax to lower: the deduction is kept for later, reported on Schedule 15, and no $0 RRSP saving is offered (tax review 2026-12-02)', () => {
    const v = planView({ goal: 'home', ownedRecently: false, income: 0, province: 'ON', amount: 20000, cadence: 'year', entered: 20000, now: new Date('2026-12-02T12:00:00') });
    expect(v.code).toBe('FHSA');
    expect(v.big).toBe('$8,000');
    expect(v.bigNote).toContain('Schedule 15');
    expect(v.route.map((r) => r.text).join(' ')).toContain('Schedule 15');
    for (const e of v.extras) expect(e.text).not.toMatch(/\$0 more off/);
  });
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
    // Only this year’s new room is counted until the birth year is known; the rest is named, not silently put in
    expect(v.sum[0]).toEqual({ label: 'Into your TFSA this year', value: '$7,000' });
    expect(v.extras[0].title).toBe('The other $9,000');
    expect(v.extras[0].text).toContain('Add the year you were born');
    // A flexible goal gets the RRSP only as a closed side question, still priced as conditional
    const rrsp = v.extras.find((e) => e.title === 'Could an RRSP lower my tax?');
    expect(rrsp?.fold).toBe(true);
    expect(rrsp?.text).toContain('if you have the room');
    // A retirement saver with no RRSP room gets no RRSP side question; the only closed one is the FHSA's (v11)
    expect(view({ goal: 'retire', ownedRecently: undefined, income: 90000, amount: 16000, cadence: 'year', entered: 16000, rrspRoom: 0 }).extras.filter((e) => e.fold).map((e) => e.title)).toEqual(['Might you buy your first home one day?']);
  });
  // v11, tax review 2026-12-08: FHSA room only starts the year the first FHSA is opened (CRA, "Contributing to
  // your FHSA"), and a saver whose goal isn't a home is never asked about one.
  it('a saver whose goal is not a home gets the FHSA as a closed side question, dated and limited by age', () => {
    const fhsaQ = (over: Partial<ViewInput>) => view({ ownedRecently: undefined, ...over }).extras.find((e) => e.title === 'Might you buy your first home one day?');
    for (const goal of ['retire', 'flex'] as Goal[]) {
      const q = fhsaQ({ goal });
      expect(q?.fold).toBe(true);
      expect(q?.text).toContain('An account opened by December 31, 2026 has 2026’s room.');
      expect(q?.text).toContain('$8,000 a year and $40,000 in all');
      expect(q?.text).toContain('within 15 years of opening the account and by the end of the year you turn 71');
      expect(q?.text).toContain('since January 1, 2022');
      expect(q?.text).toContain('<a href="/fhsa-calculator/">');
    }
    // It comes after the plan's own side notes, never before them
    const v = view({ goal: 'flex', ownedRecently: undefined, income: 50000, amount: 16000, cadence: 'year', entered: 16000 });
    expect(v.extras.at(-1)?.title).toBe('Might you buy your first home one day?');
    // After the FHSA deadline it speaks of the next year's room and look-back
    const late = fhsaQ({ goal: 'retire', now: new Date('2027-01-05T12:00:00') });
    expect(late?.text).toContain('An account opened in 2027 has 2027’s room.');
    expect(late?.text).toContain('since January 1, 2023');
    expect(late?.text).not.toContain('December 31, 2026');
    // Not for a home goal (the plan itself is about the FHSA), and not when the birth year rules it out
    expect(fhsaQ({ goal: 'home', ownedRecently: false })).toBeUndefined();
    expect(fhsaQ({ goal: 'retire', birthYear: 1954 })).toBeUndefined(); // 72 at the end of 2026
    expect(fhsaQ({ goal: 'retire', birthYear: 1955 })).toBeDefined(); // 71
    expect(fhsaQ({ goal: 'flex', birthYear: 2009 })).toBeUndefined(); // 17
    expect(fhsaQ({ goal: 'flex', birthYear: 2008 })).toBeDefined(); // 18
    // Its HTML is a closed details element, like the other side questions
    expect(extrasHtml(v.extras)).toContain('<details class="extra extra-fold"><summary>Might you buy your first home one day?</summary>');
  });
  // Tax review 2026-12-01 (M5): an eligible first-home saver starts with the FHSA even with no tax to
  // lower, because the room only starts once the account is open and the deduction carries forward
  // (CRA, "Tax deductions for FHSA contributions"). Everyone else with no tax gets a TFSA.
  it('with no income tax to lower: a first-home saver still starts with the FHSA and keeps the deduction for later', () => {
    const v = view({ income: 12000, amount: 600, entered: 50 });
    expect(v.plan.noTax).toBe(true);
    expect(v.code).toBe('FHSA');
    // Not a bare $0: the headline is the deduction the saver keeps for a later year
    expect(v.bigLabel).toBe('A deduction you can keep for a later year');
    expect(v.big).toBe('$600');
    expect(v.bigNote).toContain('Schedule 15'); // kept for later only if reported (tax review 2026-12-02)
    expect(v.bigNote).toContain('claim it in a later year');
    expect(v.timing).toContain('don’t pay income tax');
    expect(v.extras[0].title).toBe('Want to keep the money flexible?');
    expect(v.route[2].title).toBe('The deposit on your tax return');
    expect(v.route[2].text).toContain('in a year it lowers your tax');
    const retire = view({ goal: 'retire', ownedRecently: undefined, income: 12000, amount: 600, entered: 50 });
    expect(retire.code).toBe('TFSA');
    // The advice no longer flips between neighbouring incomes around the point where tax starts
    for (const income of [18000, 19200, 19400, 21000]) expect(view({ income, amount: 600, entered: 50 }).code).toBe('FHSA');
  });
  it('a deduction bigger than the tax it can lower says so, and only when the figures above agree (tax review M1)', () => {
    // $30,000 for a first home at $35,000 in Ontario: the FHSA part alone leaves tax to pay, so no "zero" note
    const part = view({ income: 35000, amount: 30000, cadence: 'year', entered: 30000 });
    expect(part.plan.leadUnused).toBe(false);
    expect(part.extras.some((e) => e.title === 'More deduction than you can use this year')).toBe(false);
    expect(part.plan.restUnused).toBe(true);
    expect(part.extras[0].text).toContain('bring your income tax to zero');
    // $8,000 at $22,000 in Ontario: the FHSA alone wipes out the tax
    const all = view({ income: 22000, amount: 8000, cadence: 'year', entered: 8000 });
    expect(all.plan.leadUnused).toBe(true);
    expect(all.extras.some((e) => e.title === 'More deduction than you can use this year')).toBe(true);
  });
  it('an existing FHSA with partial room and a known RRSP limit: each part of the overflow is named with its own figure', () => {
    const v = view({ income: 75000, amount: 16000, cadence: 'year', entered: 16000, rrspRoom: 1000 });
    expect(v.plan.leadAmt).toBe(8000);
    expect(v.extras[0].text).toContain('Your RRSP limit covers $1,000 of the rest');
    expect(v.extras[0].text).toContain('The other $7,000 can go in a TFSA');
  });
  it('a low-bracket retirement saver is led to a TFSA with the RRSP shown second', () => {
    const v = view({ goal: 'retire', ownedRecently: undefined, income: 30000, province: 'AB', amount: 2000, cadence: 'year', entered: 2000 });
    expect(v.plan.kind).toBe('compare');
    expect(v.code).toBe('TFSA');
    expect(v.big).toBe('$2,000');
    expect(v.extras[0].title).toBe('What an RRSP would do instead');
    expect(v.extras[0].fold).toBeFalsy();
  });
  it('does not quote a deadline that has passed', () => {
    const late = planView({ goal: 'home', ownedRecently: false, income: 60000, province: 'ON', amount: 5000, cadence: 'year', entered: 5000, now: new Date('2027-06-01T12:00:00') });
    expect(JSON.stringify(late.route)).not.toContain('Dec 31, 2026');
    expect(late.bigNote).not.toContain('December 31, 2026');
    // Tax review M2: after the deadline the headline no longer says the deposit lowers 2026 tax
    expect(late.bigLabel).toBe('Income tax you’d no longer pay in a year');
    expect(late.bigNote).toContain('count on your 2027 return');
    const lateRrsp = planView({ goal: 'retire', income: 120000, province: 'ON', amount: 5000, cadence: 'year', entered: 5000, now: new Date('2027-06-01T12:00:00') });
    expect(lateRrsp.bigLabel).toBe('Income tax you’d no longer pay in a year');
    expect(lateRrsp.route[2].when).toBe('At tax time');
    expect(JSON.stringify(lateRrsp.route)).not.toContain('2027');
    const onTime = planView({ goal: 'retire', income: 120000, province: 'ON', amount: 5000, cadence: 'year', entered: 5000, now: new Date('2027-02-01T12:00:00') });
    expect(onTime.bigLabel).toBe('Income tax you’d no longer pay for 2026');
    expect(onTime.route[1].when).toBe('By Mar 1, 2027');
  });
  it('a TFSA plan says "Canadian tax" and names the condition (tax review m1), and Quebec savers are told about the provincial return', () => {
    const v = view({ goal: 'flex', ownedRecently: undefined, income: 50000, amount: 2400, entered: 200 });
    expect(v.bigLabel).toBe('Into your TFSA each year');
    expect(v.big).toBe('$2,400');
    expect(v.bigNote).toContain('isn’t taxed in Canada');
    expect(v.bigNote).toContain('as long as you stay within your room');
    expect(view({ province: 'QC' }).route[2].text).toContain('In Quebec you claim it on your provincial return as well');
    expect(view({ province: 'ON' }).route[2].text).not.toContain('Quebec');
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
    expect(Math.round(v.growth.projection.mid)).toBe(13563); // shown in the legend under the chart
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

describe('plan view: the card and the plan section', () => {
  it('names the plan and its sum for the account it leads with', () => {
    expect(view().planTitle).toBe('Your FHSA plan, step by step');
    expect(view().sumTitle).toBe('What it costs you');
    expect(view({ goal: 'retire', ownedRecently: undefined, income: 120000 }).planTitle).toBe('Your RRSP plan, step by step');
    const tfsa = view({ goal: 'flex', ownedRecently: undefined });
    expect(tfsa.planTitle).toBe('Your TFSA plan, step by step');
    expect(tfsa.sumTitle).toBe('How a TFSA is taxed');
  });
  it('when room caps the deposit, the first row says what goes in instead of repeating the sentence (QA 3)', () => {
    const capped = view({ amount: 12000, entered: 1000 });
    expect(capped.sum[0]).toEqual({ label: 'Into your FHSA this year', value: '$8,000' });
    expect(capped.extras[0].title).toBe('The other $4,000');
    expect(view().sum[0].label).toBe('You put in ($200 a month)');
    expect(view({ cadence: 'year', amount: 5000, entered: 5000 }).sum[0].label).toBe('You put in');
  });
});

describe('plan view: wording fixed in the review of 2026-12-08', () => {
  const at = { goal: 'home' as Goal, ownedRecently: false, income: 60000, province: 'ON' as const, amount: 2400, cadence: 'month' as Cadence, entered: 200, now: new Date('2026-12-01T12:00:00') };
  it('the Home Buyers’ Plan note says money must stay in the RRSP 90 days before a withdrawal, or it may not be deductible (CRA, the 89-day rule)', () => {
    const en = view({ fhsaRoom: 0 }).extras.find((x) => x.title === 'What about an RRSP?');
    expect(en?.text).toContain('It works with money already in your RRSP: what you put in has to stay there at least 90 days before you take it out under the plan, or it may not be deductible.');
    expect(en?.text).not.toContain('if you have RRSP room');
    const fr = planView({ ...at, fhsaRoom: 0 }, 'fr').extras.find((x) => x.text.includes('(RAP)'));
    expect(fr?.text).toContain('au moins 90\u00a0jours');
  });
  it('what a TFSA earns is "generally" not taxed in Canada; the plan never says "never"', () => {
    for (const lang of ['en', 'fr'] as const) {
      for (const v of [planView({ ...at, goal: 'flex', ownedRecently: undefined }, lang), planView({ ...at, ownedRecently: true }, lang)]) {
        const said = JSON.stringify([v.why, v.bigNote, v.extras, v.route]);
        expect(said).not.toMatch(/never pay Canadian tax|ne payez jamais/);
        expect(said).toMatch(lang === 'en' ? /generally isn’t taxed in Canada/ : /n’est généralement pas imposé au Canada/);
      }
    }
  });
  it('the bar under the answer calls the saving "less tax", not money back, and its figure is the saving', () => {
    const v = view();
    expect(v.split?.backLabel).toBe(v.plan.leadSave.toLocaleString('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).replace('CA', '') + ' less tax');
    expect(planView(at, 'fr').split?.backLabel).toMatch(/ d’impôt en moins$/);
  });
  it('opening an account is "usually" free, and the plan says where its button goes without recommending it', () => {
    for (const goal of ['home', 'flex'] as Goal[]) {
      const v = view({ goal, ownedRecently: goal === 'home' ? false : undefined });
      expect(JSON.stringify(v.route)).not.toMatch(/Free at any bank|free at any bank/);
      expect(JSON.stringify(v.route)).toContain('Usually free to open');
    }
    expect(view().cta.lead).toBe('Any bank or investing app that offers these accounts follows the same tax rules. This button opens Wealthsimple’s sign-up page, where you choose the account.');
  });
});

describe('home FAQ: where an RRSP starts to come first (the plan’s 25% rule, F06 of the 2026-12-08 review)', () => {
  it('the combined federal + provincial bracket rate reaches 25% at the second federal bracket in ON, AB, BC and the territories, lower everywhere else', () => {
    // 2026 federal brackets: 14% to $58,523, then 20.5%. ON: 14% + 5.05% = 19.05% below $53,891, 14% + 9.15% = 23.15% to $58,523,
    // then 20.5% + 9.15% = 29.65%. QC: 14% x (1 - 16.5% abatement) + 14% = 25.69% from the first dollar.
    // NS: 14% + 8.79% = 22.79% to $30,995, then 14% + 14.95% = 28.95%.
    const fedStep = 58523;
    for (const p of ['ON', 'AB', 'BC', 'NT', 'NU', 'YT'] as const) expect(rrspFirstFrom(2026, p), p).toBe(fedStep);
    for (const p of ['QC', 'NB', 'NS', 'PE', 'NL', 'MB', 'SK'] as const) expect(rrspFirstFrom(2026, p), p).toBeLessThan(fedStep);
    expect(rrspFirstFrom(2026, 'QC')).toBe(0);
    expect(rrspFirstFrom(2026, 'NS')).toBe(30995);
    expect(RRSP_FIRST_RATE).toBe(0.25);
  });
  it('the plan agrees: a retirement saver in Ontario gets "compare" (TFSA first) below the step and an RRSP above it', () => {
    expect(buildPlan({ goal: 'retire', income: 50000, province: 'ON', amount: 1000 }).kind).toBe('compare');
    expect(buildPlan({ goal: 'retire', income: 70000, province: 'ON', amount: 1000 }).kind).toBe('rrsp');
  });
});

describe('plan view: the FHSA withdrawal step names the conditions of a qualifying withdrawal (F02, CRA "Withdrawals and transfers out of your FHSAs", 2026-02-10)', () => {
  it('in English and French', () => {
    // The plain sentence, then the conditions in the step's closed fold (`more`): the step still names every one of them
    const all = (v: ReturnType<typeof view>) => v.route.map((s) => `${s.text} ${s.more?.text ?? ''}`).join(' ');
    const en = all(view());
    expect(view().route.at(-1)!.text).toBe('For your first home, the money and everything it earned come out tax-free, with nothing to repay, if the withdrawal qualifies.');
    for (const s of ['if the withdrawal qualifies', 'still a first-time buyer', 'written agreement to buy or build a home in Canada that you’ll own or finish before October 1 of the year after you take the money out', 'more than 30 days', 'Canadian resident until you buy', 'live in it within a year', 'Form RC725']) expect(en).toContain(s);
    const fr = all(planView({ goal: 'home', ownedRecently: false, income: 60000, province: 'ON', amount: 2400, cadence: 'month', entered: 200, now: new Date('2026-12-01T12:00:00') }, 'fr'));
    for (const s of ['si le retrait est admissible', 'avant le 1er octobre', 'plus de 30\u00a0jours', 'formulaire RC725']) expect(fr).toContain(s);
    expect(fr).toContain('une habitation dont la date d’acquisition ou de fin de construction est avant le 1er octobre');
  });
});
