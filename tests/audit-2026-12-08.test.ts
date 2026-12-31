// Fixes from the accuracy audit of 2026-12-08, pinned so they can't come back.
// Every expected figure is hand-calculated from the official source named beside it.
import { describe, expect, it } from 'vitest';
import { BRACKETS } from '../src/lib/tax/brackets';
import { calculateTax } from '../src/lib/tax/engine';
import { fhsaRoom } from '../src/lib/fhsa';
import { buildPlan, roomYear } from '../src/lib/plan';
import { planView, type ViewInput } from '../src/lib/plan-view';
import { parseAmount, parseMoney } from '../src/scripts/format';

describe('Manitoba 2026 thresholds follow the Income Tax Act, not the CRA rates page', () => {
  // Manitoba Income Tax Act (C.C.S.M. c. I10) s. 4.1(2): $47,000 and $100,000 "for the 2024 taxation year and
  // each subsequent taxation year"; s. 4.1(3) indexes 2017 to 2023 only. CRA's T4127 (July 2026), T4008-MB,
  // TD1MB 2026 and the 2025 MB428 agree. CRA's "Tax rates and income brackets: 2026" page shows 47,564 and
  // 101,200 (the cancelled 1.2% indexation): do not copy it. docs/TAX-SOURCES.md, 2026-12-08.
  it('the schedule', () => {
    expect(BRACKETS[2026].MB.brackets).toEqual([[0, 0.108], [47000, 0.1275], [100000, 0.174]]);
    expect(BRACKETS[2026].MB.bpa).toBe(15780);
  });
  it('$120,000 of other income: $13,609.26 of Manitoba tax, $32,264.51 in all', () => {
    // MB: 47,000 x 10.8% = 5,076.00 + 53,000 x 12.75% = 6,757.50 + 20,000 x 17.4% = 3,480.00 = 15,313.50,
    //     less the basic personal amount 15,780 x 10.8% = 1,704.24 -> 13,609.26
    // Federal: 58,523 x 14% = 8,193.22 + 58,522 x 20.5% = 11,997.01 + 2,955 x 26% = 768.30 = 20,958.53,
    //     less 16,452 x 14% = 2,303.28 -> 18,655.25
    const t = calculateTax({ year: 2026, province: 'MB', employmentIncome: 0, otherIncome: 120000 });
    expect(t.incomeTax).toBeCloseTo(32264.51, 2);
  });
});

describe('FHSA room: an over-contribution bigger than a year of room keeps lowering later years', () => {
  // CRA, "Contributing to your FHSA": room = $8,000 + carry-forward - the excess amount at the end of the prior year.
  it('opened 2024 with $24,000 that year: no room in 2025 or 2026', () => {
    // 2024: room 8,000, excess 16,000. 2025: 8,000 of new room absorbs half, excess 8,000. 2026: absorbs the rest, room 0.
    expect(fhsaRoom(2024, { 2024: 24000 }, 2025).room).toBe(0);
    expect(fhsaRoom(2024, { 2024: 24000 }, 2026).room).toBe(0);
    expect(fhsaRoom(2024, { 2024: 24000 }, 2027).room).toBe(8000);
  });
  it('2023: $12,000, 2024: $16,000, 2025: nothing: $4,000 of room in 2026', () => {
    // 2023: excess 4,000. 2024: room 8,000 - 4,000 = 4,000, deposit 16,000, excess 12,000.
    // 2025: 8,000 absorbs part, excess 4,000. 2026: 8,000 - 4,000 = 4,000.
    expect(fhsaRoom(2023, { 2023: 12000, 2024: 16000, 2025: 0 }, 2026).room).toBe(4000);
  });
  it('CRA’s own example: $13,000 in the opening year leaves $3,000 the year after', () => {
    expect(fhsaRoom(2026, { 2026: 13000 }, 2027).room).toBe(3000);
  });
  it('an excess still outstanding when the lifetime limit is passed: no room two years later', () => {
    // 8,000 in each of 2023 to 2025, then 20,000 in 2026: excess 12,000 at the end of 2026, 4,000 at the end of 2027,
    // and 44,000 has gone in, more than the 40,000 lifetime limit.
    expect(fhsaRoom(2023, { 2023: 8000, 2024: 8000, 2025: 8000, 2026: 20000 }, 2028).room).toBe(0);
  });
});

describe('wording beside the new year’s room is about the right year', () => {
  const jan = new Date('2027-01-05T10:00:00');
  const all = (v: ReturnType<typeof planView>) => [v.why, v.whyMore, v.bigNote, v.room.text, ...v.route.map((s) => `${s.when} ${s.title} ${s.text}`), ...v.extras.map((e) => `${e.title} ${e.text}`)].join(' ');
  it('an FHSA deposit made in January with no tax to lower is reported on the 2027 return', () => {
    const v = planView({ goal: 'home', ownedRecently: false, income: 0, province: 'ON', amount: 5000, cadence: 'year', entered: 5000, now: jan });
    expect(v.bigNote).toContain('File your 2027 return with Schedule 15 anyway');
    expect(v.bigNote).not.toContain('2026 return');
    const dec = planView({ goal: 'home', ownedRecently: false, income: 0, province: 'ON', amount: 5000, cadence: 'year', entered: 5000, now: new Date('2026-12-20T10:00:00') });
    expect(dec.bigNote).toContain('File your 2026 return with Schedule 15 anyway');
  });
  it('an RRSP deposit with no tax to lower: the 2026 return until March 1, 2027, the 2027 return after', () => {
    const rrsp = { goal: 'retire' as const, income: 0, province: 'ON' as const, amount: 3000, cadence: 'year' as const, entered: 3000 };
    // No income tax and a retirement goal leads with a TFSA, so ask through a known limit of nil instead
    const full = { goal: 'retire' as const, income: 90000, province: 'ON' as const, amount: 3000, cadence: 'year' as const, entered: 3000, rrspRoom: 0 };
    expect(planView({ ...full, now: new Date('2027-02-01T10:00:00') }).whyMore).toContain('no RRSP (retirement account) room left for 2026');
    expect(planView({ ...full, now: new Date('2027-03-02T10:00:00') }).whyMore).toContain('no RRSP (retirement account) room left for 2027');
    expect(planView({ ...rrsp, now: jan }).code).toBe('TFSA');
  });
  it('someone turning 18 this year is told when the account can be opened: at 18, or at 19 where that is the age to sign a contract', () => {
    const born2009 = { goal: 'flex' as const, income: 20000, amount: 10000, cadence: 'year' as const, entered: 10000, birthYear: 2009, now: jan };
    const bc = planView({ ...born2009, province: 'BC' });
    expect(bc.plan.leadAmt).toBe(7500); // the room is real: it starts the year you turn 18
    expect(all(bc)).toContain('in British Columbia a TFSA opens at 19');
    expect(all(bc)).toContain('Your $7,500 of room starts in 2027');
    expect(all(bc)).toContain('The room waits for you.');
    expect(bc.route[0].when).toBe('Once you’re 19');
    const on = planView({ ...born2009, province: 'ON' });
    expect(all(on)).toContain('You can open it from your 18th birthday');
    expect(on.route[0].when).toBe('Once you’re 18');
    // Not said to anyone older, or to someone whose room has not started
    expect(all(planView({ ...born2009, province: 'BC', birthYear: 2008 }))).not.toContain('opens at 19');
    expect(all(planView({ ...born2009, province: 'BC', birthYear: 2010 }))).not.toContain('The room waits for you');
  });
});

describe('the home plan counts room for the calendar year the visitor is in', () => {
  // TFSA dollar limits: $7,000 for 2026, $7,500 for 2027 (CRA, "MP, DB, RRSP, DPSP, ALDA, TFSA limits"); no 2028 limit yet.
  const flex: ViewInput = { goal: 'flex', income: 50000, province: 'ON', amount: 18000, cadence: 'year', entered: 18000 };
  const all = (v: ReturnType<typeof planView>) => [v.why, v.whyMore, v.bigNote, v.room.text, v.growth.text, v.growth.caveat, ...v.route.map((s) => `${s.title} ${s.text}`), ...v.extras.map((e) => `${e.title} ${e.text}`)].join(' ');

  it('the room year: the tax year until December 31, the new year from January 1, never past the last published limit', () => {
    expect(roomYear(new Date('2026-12-31T23:59:00'))).toBe(2026);
    expect(roomYear(new Date('2027-01-01T00:00:30'))).toBe(2027);
    expect(roomYear(new Date('2029-06-01T12:00:00'))).toBe(2027);
    expect(roomYear(new Date('2025-06-01T12:00:00'))).toBe(2026);
    expect(roomYear()).toBe(2026);
  });
  it('in December a TFSA plan takes $7,000 for 2026 and says $7,500 more arrives on January 1, 2027', () => {
    const v = planView({ ...flex, now: new Date('2026-12-31T22:00:00') });
    expect(v.plan.leadAmt).toBe(7000);
    expect(v.room.text).toContain('$7,000 for 2026, plus unused room');
    expect(all(v)).toContain('$7,500 more arrives on January 1, 2027');
  });
  it('on January 5, 2027 it takes $7,500 for 2027 and promises no figure for 2028', () => {
    const v = planView({ ...flex, now: new Date('2027-01-05T10:00:00') });
    expect(v.plan.roomYear).toBe(2027);
    expect(v.plan.leadAmt).toBe(7500);
    expect(v.plan.restAmt).toBe(10500);
    expect(v.room.text).toContain('$7,500 for 2027, plus unused room');
    const text = all(v);
    expect(text).not.toContain('January 1, 2027');
    expect(text).not.toContain('for 2026 plus');
    expect(text).toMatch(/[Nn]ew room arrives on January 1, 2028/);
    expect(text).toContain('A TFSA gets $7,500 of new room for 2027.');
    // Later years are counted at the last published limit, and every year's deposit fits it
    expect(v.growth.projection.byYear.every((d) => d === 7500)).toBe(true);
  });
  it('someone born in 2009 has no room in December 2026 and $7,500 from January 1, 2027', () => {
    const dec = planView({ ...flex, birthYear: 2009, now: new Date('2026-12-20T10:00:00') });
    expect(dec.plan.leadAmt).toBe(0);
    expect(dec.title).toBe('This plan starts with a TFSA when you turn 18');
    const jan = planView({ ...flex, birthYear: 2009, now: new Date('2027-01-05T10:00:00') });
    expect(jan.plan.leadAmt).toBe(7500);
    expect(jan.title).toBe('This plan starts with a TFSA');
    expect(all(jan)).toContain('you have about $7,500 of room for 2027');
  });
  it('room since 18 for someone born in 1990: $109,000 for 2026, $116,500 for 2027', () => {
    const big = { ...flex, amount: 200000, entered: 200000, birthYear: 1990 };
    expect(planView({ ...big, now: new Date('2026-12-20T10:00:00') }).plan.leadAmt).toBe(109000);
    expect(planView({ ...big, now: new Date('2027-01-05T10:00:00') }).plan.leadAmt).toBe(116500);
  });
  it('an FHSA plan in January: $8,000 of room for 2027, and the home test looks back to January 1, 2023', () => {
    const home: ViewInput = { goal: 'home', ownedRecently: false, income: 60000, province: 'ON', amount: 5000, cadence: 'year', entered: 5000, now: new Date('2027-01-05T10:00:00') };
    expect(planView(home).room.text).toBe('Assumes a new FHSA: $8,000 of room for 2027.');
    expect(planView({ ...home, ownedRecently: true }).whyMore).toContain('since January 1, 2023');
    expect(planView({ ...home, ownedRecently: true, now: new Date('2026-12-20T10:00:00') }).whyMore).toContain('since January 1, 2022');
    const full = planView({ ...home, fhsaRoom: 0 });
    expect(full.whyMore).toContain('no room left for 2027');
    expect(full.whyMore).toContain('$8,000 more arrives on January 1, 2028');
  });
  it('tax figures stay on 2026 rates whatever the date, and a plan built without a date is the tax year’s', () => {
    const base = { goal: 'retire' as const, income: 120000, province: 'ON' as const, amount: 5000 };
    expect(buildPlan({ ...base, now: new Date('2027-01-05T10:00:00') }).taxSaved).toBe(buildPlan(base).taxSaved);
    expect(buildPlan({ goal: 'flex', income: 50000, province: 'ON', amount: 18000 }).leadAmt).toBe(7000);
  });
});

describe('a typed amount: "60k" is $60,000 on every calculator', () => {
  it('reads k as thousands, with a decimal point or comma', () => {
    expect(parseMoney('60k')).toBe(60000);
    expect(parseMoney(' $62.5K ')).toBe(62500);
    expect(parseMoney('62,5k')).toBe(62500);
    expect(parseAmount('60k')).toBe(60000);
  });
  it('reads ordinary figures as before', () => {
    expect(parseMoney('60,000')).toBe(60000);
    expect(parseMoney('$1,234.56')).toBe(1234.56);
    expect(parseAmount('$1,234.56')).toBe(1235);
    expect(parseMoney('')).toBe(0);
    expect(parseMoney('abc')).toBe(0);
    expect(parseMoney('9999999999999')).toBe(1_000_000_000);
  });
  it('keeps the size of a loss typed with k: the sign is the capital gains page’s to read', () => {
    expect(parseMoney('-5k')).toBe(5000);
    expect(parseMoney('(5k)')).toBe(5000);
  });
});
