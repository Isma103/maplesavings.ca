// Nothing on the page may show more going into an account than the account can take.
// Owner's report, 2026-12-02: the plan's growth picture for an FHSA showed "$8,000 a year for 10
// years is $80,000 from you" against a $40,000 lifetime limit. These tests hold the whole class:
// FHSA (yearly room, carry-forward, lifetime), RRSP (18% of the previous year's earned income up
// to the yearly maximum) and TFSA (the yearly dollar limits since 18).
import { describe, expect, it } from 'vitest';
import { buildPlan, depositsByYear, projectSavings, roomRule, rrspNewRoom, GROWTH_RATES, type Cadence, type Goal, type PlanInput } from '../src/lib/plan';
import { HORIZONS, planView, type ViewInput } from '../src/lib/plan-view';
import { fhsaRoom } from '../src/lib/fhsa';
import { simulate } from '../src/lib/invest';
import { TFSA_LIMITS, tfsaRoom } from '../src/lib/tfsa';
import { PARAMS, PUBLISHED_2027 } from '../src/lib/tax/params';

const NOW = new Date('2026-12-02T12:00:00');
const L = PARAMS[2026].limits;
const money = (n: number) => `$${Math.round(n).toLocaleString('en-CA')}`;
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** A plan sentence, the way the page builds it. */
const view = (over: Partial<ViewInput> & { perYear: number; cadence: Cadence }) => {
  const { perYear, cadence, ...rest } = over;
  const entered = cadence === 'month' ? Math.round(perYear / 12) : perYear;
  const amount = cadence === 'month' ? entered * 12 : entered;
  return planView({ goal: 'home', ownedRecently: false, income: 60000, province: 'ON', now: NOW, ...rest, amount, cadence, entered });
};
/** A yearly deposit at each year end, growing at `rate`: the closed form the simulation must match. */
const annuity = (perYear: number, years: number, rate: number) => perYear * ((Math.pow(1 + rate, years) - 1) / rate);

describe('the owner’s report: an FHSA holds $40,000, so the picture stops adding money there', () => {
  it('$8,000 a year for 10 years: $40,000 from you by year 5, then growth only', () => {
    const v = view({ perYear: 8000, cadence: 'year', horizon: 10 });
    const p = v.growth.projection;
    expect(p.byYear).toEqual([8000, 8000, 8000, 8000, 8000, 0, 0, 0, 0, 0]);
    expect(p.deposits).toBe(40000);
    expect(p.capped).toBe(true);
    // Five deposits of $8,000 at 5%, then five more years of growth with nothing added
    expect(p.mid).toBeCloseTo(annuity(8000, 5, 0.05) * Math.pow(1.05, 5), 2);
    expect(p.low).toBeCloseTo(annuity(8000, 5, 0.03) * Math.pow(1.03, 5), 2);
    expect(p.high).toBeCloseTo(annuity(8000, 5, 0.07) * Math.pow(1.07, 5), 2);
    // The line of what was put in is flat after year 5
    expect(p.points.map((pt) => pt.deposits)).toEqual([0, 8000, 16000, 24000, 32000, 40000, 40000, 40000, 40000, 40000, 40000]);
    // Said in the sentence above the chart, not in the fine print
    expect(v.growth.lead).toBe('$8,000 a year is $40,000 from you by year 5.');
    expect(v.growth.why).toBe('That is the FHSA’s lifetime limit, so the deposits stop there and the money keeps growing. What you save after year 5 would go in another account.');
    expect(v.growth.text).toBe(`${v.growth.lead} ${v.growth.why}`);
    expect(v.growth.text).not.toContain('$80,000');
    expect(JSON.stringify(v)).not.toContain('$80,000');
    expect(JSON.stringify(v)).not.toContain('$100,623');
  });
  it('5 years fills it exactly and says so; 3 years is the plain sum', () => {
    const five = view({ perYear: 8000, cadence: 'year', horizon: 5 });
    expect(five.growth.projection.capped).toBe(false);
    expect(five.growth.lead).toBe('$8,000 a year for 5 years is $40,000 from you, the most an FHSA takes in a lifetime.');
    expect(five.growth.why).toBe('');
    expect(five.growth.projection.mid).toBeCloseTo(annuity(8000, 5, 0.05), 2);
    const three = view({ perYear: 8000, cadence: 'year', horizon: 3 });
    expect(three.growth.text).toContain('$8,000 a year for 3 years is $24,000 from you.');
    expect(three.growth.text).not.toContain('lifetime');
  });
  it('more than $8,000 a year: only the FHSA’s share is counted, and the sentence names it', () => {
    const three = view({ perYear: 12000, cadence: 'month', horizon: 3 });
    expect(three.growth.projection.byYear).toEqual([8000, 8000, 8000]);
    expect(three.growth.lead).toBe('Of your $1,000 a month, an FHSA takes $8,000 a year: $24,000 from you over 3 years.');
    const ten = view({ perYear: 12000, cadence: 'month', horizon: 10 });
    expect(ten.growth.projection.deposits).toBeCloseTo(40000, 6);
    expect(ten.growth.lead).toBe('Of your $1,000 a month, an FHSA takes $8,000 a year: $40,000 from you by year 5.');
    expect(ten.growth.why).toContain('That is the FHSA’s lifetime limit, so the deposits stop there');
    expect(ten.growth.text).not.toContain('$120,000');
  });
  it('a smaller amount reaches the limit later, with a last, smaller deposit', () => {
    const v = view({ perYear: 6000, cadence: 'month', horizon: 10 });
    expect(v.growth.projection.byYear).toEqual([6000, 6000, 6000, 6000, 6000, 6000, 4000, 0, 0, 0]);
    expect(v.growth.lead).toBe('$500 a month is $40,000 from you by year 7.');
    expect(v.growth.why).toContain('What you save after year 7 would go in another account.');
  });
  it('the example and every amount that never meets a limit read exactly as before', () => {
    const v = view({ perYear: 2400, cadence: 'month' });
    expect(v.growth.text).toBe('$200 a month for 5 years is $12,000 from you.');
    expect(v.growth.why).toBe('');
    expect(v.growth.caveat).not.toContain('lifetime');
  });
  it('someone who already has an FHSA is told that earlier deposits count toward the limit too', () => {
    const little = view({ perYear: 2400, cadence: 'month', fhsaRoom: 16000 });
    expect(little.growth.text).toBe('$200 a month for 5 years is $12,000 from you. An FHSA takes $40,000 in a lifetime, counting anything you’ve already put in.');
    expect(view({ perYear: 2400, cadence: 'month' }).growth.text).not.toContain('already put in');
    // Tax review 2026-12-02, finding 4: reaching exactly $40,000 with an existing account says so above the chart
    const exact = view({ perYear: 8000, cadence: 'year', horizon: 5, fhsaRoom: 8000 });
    expect(exact.growth.text).toBe('$8,000 a year for 5 years is $40,000 from you. An FHSA takes $40,000 in a lifetime, counting anything you’ve already put in, so you may reach the limit sooner.');
    expect(exact.growth.text).not.toContain('the most an FHSA takes');
    const lots = view({ perYear: 8000, cadence: 'year', horizon: 10, fhsaRoom: 3000 });
    expect(lots.growth.projection.byYear).toEqual([3000, 8000, 8000, 8000, 8000, 5000, 0, 0, 0, 0]);
    expect(lots.growth.lead).toBe('This picture puts $3,000 in your FHSA this year (the room you entered) and $8,000 a year after that: $40,000 from you by year 6.');
    // $16,000 this year, then the yearly room: the rule is given
    const sixteen = view({ perYear: 16000, cadence: 'year', horizon: 5, fhsaRoom: 16000 });
    expect(sixteen.growth.lead).toBe('This picture puts $16,000 in your FHSA this year and $8,000 a year after that: $40,000 from you by year 4.');
    expect(sixteen.growth.why).toContain('An FHSA has $8,000 of new room a year, plus up to $8,000 left unused the year before.');
    expect(lots.growth.why).toContain('Anything you’ve already put in counts toward the limit too, so you may reach it sooner.');
    // Tax review, third pass: after the yearly rule the limit is named, because "That" would point at the room
    const big = view({ perYear: 18000, cadence: 'month', horizon: 10, fhsaRoom: 16000 });
    expect(big.growth.projection.byYear.slice(0, 5)).toEqual([16000, 8000, 8000, 8000, 0]);
    expect(big.growth.why).toContain('left unused the year before. $40,000 is the FHSA’s lifetime limit, so the deposits stop there and the money keeps growing.');
    expect(big.growth.why).not.toContain('That is');
    // With no rule before it, "That" follows the figure it means
    expect(lots.growth.why.startsWith('That is the FHSA’s lifetime limit')).toBe(true);
    // A room pattern that is neither steady nor "this year, then steady" is described by the rule
    const odd = view({ perYear: 10000, cadence: 'year', horizon: 3, fhsaRoom: 12000 });
    expect(odd.growth.projection.byYear).toEqual([10000, 10000, 8000]);
    expect(odd.growth.lead).toBe('Counting only what an FHSA has room for each year, $28,000 comes from you over 3 years.');
    expect(odd.growth.why).toContain('An FHSA has $8,000 of new room a year, plus up to $8,000 left unused the year before.');
  });
});

describe('FHSA: every amount, unit, horizon and room stays inside the rules', () => {
  const amounts = [0, 600, 2400, 5000, 6000, 8000, 9600, 12000, 16000, 18000, 30000, 1_000_000];
  const rooms = [undefined, 500, 3000, 8000, 12000, 16000, 99999];
  it('never more than the room this year, $8,000 plus the carry-forward in a later year, or $40,000 in all', () => {
    let checked = 0;
    for (const perYear of amounts) for (const cadence of ['month', 'year'] as Cadence[]) for (const horizon of HORIZONS.home.options) for (const room of rooms) {
      const v = view({ perYear, cadence, horizon, fhsaRoom: room });
      expect(v.code).toBe('FHSA');
      const d = v.growth.projection.byYear;
      const A = Math.round(v.plan.leadAmt + v.plan.restAmt);
      expect(d).toHaveLength(horizon);
      expect(d[0]).toBe(v.plan.leadAmt); // the picture starts from the same figure as the sum above it
      expect(sum(d)).toBeLessThanOrEqual(L.fhsaLifetime);
      // Replay CRA's participation-room rule year by year, independently of the code under test
      let avail = room === undefined ? L.fhsaAnnual : Math.min(room, L.fhsaAnnual + L.fhsaCarryForwardMax);
      for (const x of d) {
        expect(x).toBeLessThanOrEqual(avail);
        expect(x).toBeLessThanOrEqual(A);
        avail = L.fhsaAnnual + Math.min(L.fhsaCarryForwardMax, avail - x);
      }
      // What the simulation deposits is what the schedule allows, to the cent
      expect(v.growth.projection.deposits).toBeCloseTo(sum(d), 6);
      expect(v.growth.projection.capped).toBe(sum(d) < A * horizon);
      checked++;
    }
    expect(checked).toBe(amounts.length * 2 * 3 * rooms.length);
  });
  it('a new account’s schedule passes the room calculator’s own ledger with no over-contribution', () => {
    for (const perYear of [2400, 8000, 12000, 30000]) {
      const d = depositsByYear(perYear, 10, roomRule({ goal: 'home', ownedRecently: false, income: 60000, province: 'ON', amount: perYear }, buildPlan({ goal: 'home', ownedRecently: false, income: 60000, province: 'ON', amount: perYear })));
      const ledger: Record<number, number> = {};
      d.forEach((x, i) => {
        const r = fhsaRoom(2026, ledger, 2026 + i);
        expect(x).toBeLessThanOrEqual(r.room);
        ledger[2026 + i] = x;
      });
      expect(fhsaRoom(2026, ledger, 2036).excessYear).toBeNull();
    }
  });
});

describe('RRSP: after this year, the picture adds only the room your pay creates', () => {
  const rrsp = (over: Partial<ViewInput> & { perYear: number; cadence: Cadence }) => view({ goal: 'retire', ownedRecently: undefined, income: 120000, ...over });
  it('18% of earned income, up to the latest published maximum, in whole dollars', () => {
    expect(rrspNewRoom(60000)).toBe(10800);
    expect(rrspNewRoom(61234)).toBe(11022);
    expect(rrspNewRoom(300000)).toBe(PUBLISHED_2027.rrspDollar);
    expect(rrspNewRoom(0)).toBe(0);
  });
  it('an amount within 18% of pay is never held back', () => {
    const v = rrsp({ perYear: 6000, cadence: 'month' });
    expect(v.code).toBe('RRSP');
    expect(v.growth.projection.capped).toBe(false);
    expect(v.growth.text).toContain('$500 a month for 20 years is $120,000 from you.');
  });
  it('$1,500 a month on $60,000: $18,000 this year if there is room, then $10,800 a year', () => {
    const v = rrsp({ income: 60000, perYear: 18000, cadence: 'month' });
    expect(v.code).toBe('RRSP');
    const d = v.growth.projection.byYear;
    expect(d[0]).toBe(18000);
    expect(d.slice(1).every((x) => x === 10800)).toBe(true);
    expect(v.growth.lead).toBe('This picture puts in $18,000 this year, if you have the room, and $10,800 a year after that: $223,200 from you over 20 years.');
    expect(v.growth.why).toBe('New RRSP room each year is 18% of what you earned the year before, up to a yearly maximum: about $10,800 at your income.');
    expect(18000 + 19 * 10800).toBe(223200);
    expect(v.growth.text).not.toContain('$360,000');
    expect(v.growth.caveat).toContain('assumes your pay stays the same');
  });
  it('a known limit caps this year and its unused part carries forward', () => {
    const small = rrsp({ income: 110000, perYear: 6000, cadence: 'year', rrspRoom: 2500 });
    expect(small.growth.projection.byYear[0]).toBe(2500);
    expect(small.growth.projection.byYear.slice(1).every((x) => x === 6000)).toBe(true);
    expect(small.growth.lead).toBe('This picture puts in $2,500 this year (your limit) and $6,000 a year after that: $116,500 from you over 20 years.');
    const big = rrsp({ income: 60000, perYear: 18000, cadence: 'year', rrspRoom: 30000 });
    // 30,000 - 18,000 = 12,000 left; + 10,800 = 22,800, take 18,000; 4,800 + 10,800 = 15,600; then 10,800 a year
    expect(big.growth.projection.byYear.slice(0, 4)).toEqual([18000, 18000, 15600, 10800]);
    expect(big.growth.lead).toBe('Your $18,000 a year fits for the first 2 years, then only what your room allows: $235,200 from you over 20 years.');
  });
  it('more than one year’s maximum is called out where the room is assumed', () => {
    const v = rrsp({ income: 300000, perYear: 50000, cadence: 'year', horizon: 10 });
    expect(v.room.text).toContain('One year adds $33,810 at most');
    expect(v.growth.projection.byYear.slice(1).every((x) => x === PUBLISHED_2027.rrspDollar)).toBe(true);
  });
  it('across incomes, amounts, limits and horizons, deposits never outrun the room', () => {
    let seen = 0;
    for (const income of [58600, 75000, 120000, 250000, 900000]) for (const perYear of [1200, 6000, 12000, 18000, 36000, 120000]) for (const cadence of ['month', 'year'] as Cadence[])
      for (const horizon of HORIZONS.retire.options) for (const limit of [undefined, 1000, 12000, 60000]) {
        const v = rrsp({ income, perYear, cadence, horizon, rrspRoom: limit });
        if (v.code !== 'RRSP') continue;
        const d = v.growth.projection.byYear;
        const fresh = rrspNewRoom(income);
        expect(d[0]).toBe(v.plan.leadAmt);
        let avail = limit ?? d[0];
        d.forEach((x, i) => {
          if (i > 0) avail += fresh;
          expect(x).toBeLessThanOrEqual(avail);
          expect(x).toBeLessThanOrEqual(perYear);
          avail -= x;
          // Room that was only assumed is not assumed to be left over
          if (limit === undefined && i === 0) avail = 0;
        });
        seen++;
      }
    expect(seen).toBeGreaterThan(300);
  });
});

describe('TFSA: this year’s new room for certain, earlier room once the birth year is known', () => {
  const tfsa = (over: Partial<ViewInput> & { perYear: number; cadence: Cadence }) => view({ goal: 'flex', ownedRecently: undefined, ...over });
  it('within the yearly limit nothing changes, and the growth calculator is still linked', () => {
    const v = tfsa({ perYear: 2400, cadence: 'month' });
    expect(v.growth.projection.capped).toBe(false);
    expect(v.sum[0]).toEqual({ label: 'You put in ($200 a month)', value: '$2,400' });
    expect(v.detail.href).toBe('/investment-calculator/#c=200&f=month&y=10&r=5');
  });
  it('$1,500 a month with no birth year: $7,000 this year, $7,500 a year after, and the rest is named', () => {
    const v = tfsa({ perYear: 18000, cadence: 'month' });
    expect(v.plan.leadAmt).toBe(7000);
    expect(v.sum[0]).toEqual({ label: 'Into your TFSA this year', value: '$7,000' });
    expect(v.extras[0].title).toBe('The other $11,000');
    expect(v.route[1].title).toBe('Up to $7,000 goes in this year');
    expect(v.growth.projection.byYear).toEqual([7000, 7500, 7500, 7500, 7500, 7500, 7500, 7500, 7500, 7500]);
    expect(v.growth.lead).toBe('This picture puts in $7,000 this year and $7,500 a year after that: $74,500 from you over 10 years.');
    expect(v.growth.why).toContain('the plan can’t count it without the year you were born');
    expect(v.growth.text).not.toContain('$180,000');
    // The growth calculator has no notion of room, so a capped picture does not link to it
    expect(v.detail.href).toBe('/tfsa-calculator/');
  });
  it('with a birth year the room since 18 is counted, until it runs out', () => {
    const v = tfsa({ perYear: 18000, cadence: 'month', birthYear: 1998 });
    expect(v.plan.tfsaRoom).toBe(68000);
    expect(v.sum[0].value).toBe('$18,000');
    // 68,000 - 18,000 = 50,000; each January adds 7,500
    expect(v.growth.projection.byYear).toEqual([18000, 18000, 18000, 18000, 18000, 15500, 7500, 7500, 7500, 7500]);
    expect(v.growth.text).toContain('you have about $68,000 of room for 2026');
    expect(v.growth.lead).toBe('Your $1,500 a month fits for the first 5 years, then only what your room allows: $135,500 from you over 10 years.');
  });
  it('turning 18 this year means one year of room; not 18 yet means none, and the plan says when it starts', () => {
    const now18 = tfsa({ perYear: 18000, cadence: 'year', birthYear: 2008, horizon: 5 });
    expect(now18.growth.projection.byYear).toEqual([7000, 7500, 7500, 7500, 7500]);
    const soon = tfsa({ perYear: 2400, cadence: 'month', birthYear: 2010, horizon: 5 });
    expect(soon.title).toBe('This plan starts with a TFSA when you turn 18');
    expect(soon.sum[0].value).toBe('$0');
    expect(soon.extras[0].title).toBe('Not 18 yet');
    expect(soon.growth.projection.byYear).toEqual([0, 0, 2400, 2400, 2400]);
    expect(soon.growth.lead).toBe('This picture puts in nothing until 2028, then what fits each year: $7,200 from you over 5 years.');
    expect(soon.route[1].when).toBe('From 2028');
    const later = tfsa({ perYear: 2400, cadence: 'month', birthYear: 2014, horizon: 5 });
    expect(later.growth.projection.deposits).toBe(0);
    expect(later.growth.text).toBe('Nothing goes in during these 5 years. TFSA room starts the year you turn 18, which for you is 2032.');
  });
  it('across birth years, amounts and horizons, deposits never outrun the room the CRA limits give', () => {
    const latest = Math.max(...Object.keys(TFSA_LIMITS).map(Number));
    let checked = 0;
    for (const birthYear of [undefined, 1960, 1985, 1998, 2004, 2008, 2009, 2010, 2014]) for (const perYear of [1200, 7000, 7200, 12000, 18000, 60000, 1_000_000])
      for (const cadence of ['month', 'year'] as Cadence[]) for (const horizon of HORIZONS.flex.options) {
        const v = tfsa({ perYear, cadence, horizon, birthYear });
        expect(v.code).toBe('TFSA');
        const d = v.growth.projection.byYear;
        // Room from the tested TFSA library: everything since 18 (or, with no birth year, this year's limit alone)
        const start = birthYear === undefined ? 2026 : tfsaRoom({ year: 2026, birthYear, contributed: 0, withdrawnBefore: 0, withdrawnThisYear: 0 }).startYear;
        let avail = birthYear === undefined ? TFSA_LIMITS[2026] : tfsaRoom({ year: 2026, birthYear, contributed: 0, withdrawnBefore: 0, withdrawnThisYear: 0 }).room;
        d.forEach((x, i) => {
          if (i > 0 && 2026 + i >= start) avail += TFSA_LIMITS[Math.min(2026 + i, latest)];
          expect(x).toBeLessThanOrEqual(Math.max(0, avail));
          avail -= x;
        });
        expect(d[0]).toBe(v.plan.leadAmt);
        checked++;
      }
    expect(checked).toBe(9 * 7 * 2 * 3);
  });
});

describe('every plan: the words, the sum and the picture agree', () => {
  const goals: Goal[] = ['home', 'retire', 'flex'];
  it('for every goal, income, amount, unit, horizon and room entry', () => {
    let checked = 0;
    for (const goal of goals) for (const income of [0, 23500, 41000, 60000, 95000, 180000, 420000]) for (const perYear of [0, 600, 2400, 7000, 8000, 12500, 18000, 30000, 250000])
      for (const cadence of ['month', 'year'] as Cadence[]) for (const horizon of HORIZONS[goal].options)
        for (const extra of [{}, { fhsaRoom: 5000 }, { rrspRoom: 4000 }, { birthYear: 2001 }] as Partial<PlanInput>[]) {
          const v = view({ goal, ownedRecently: goal === 'home' ? false : undefined, income, province: 'BC', perYear, cadence, horizon, ...extra });
          const p = v.growth.projection;
          const A = v.plan.leadAmt + v.plan.restAmt;
          expect(JSON.stringify(v)).not.toMatch(/NaN|undefined|Infinity|\[object/);
          // The picture never counts more than was asked for, and never less than nothing
          expect(p.deposits).toBeLessThanOrEqual(A * horizon + 1e-6);
          expect(p.byYear.every((x) => x >= 0 && x <= A)).toBe(true);
          expect(p.low).toBeLessThanOrEqual(p.mid + 1e-9);
          expect(p.mid).toBeLessThanOrEqual(p.high + 1e-9);
          expect(p.low).toBeGreaterThanOrEqual(p.deposits - 1e-6);
          // With no limit in the way it is the plain calculation, the one the growth calculator makes
          if (!p.capped) {
            const plain = projectSavings(A, cadence, horizon);
            expect(p.mid).toBe(plain.mid);
            expect(p.deposits).toBe(plain.deposits);
          }
          // The lead sentence always ends in the total the legend starts with, and the two parts make up the text
          if (A > 0 && p.deposits > 0) {
            const fromYou = /(\$[\d,]+) from you/.exec(v.growth.lead);
            expect(fromYou, v.growth.lead).not.toBeNull();
            expect(fromYou![1]).toBe(money(p.deposits));
            // What it could grow to is the legend's job, so the words never repeat a growth figure
            expect(v.growth.text).not.toContain('If it earned');
          }
          expect(v.growth.text).toBe(v.growth.why ? `${v.growth.lead} ${v.growth.why}` : v.growth.lead);
          // A capped picture always names the limit that shaped it, in the lead sentence or in the rule under it
          if (p.capped) expect(v.growth.text, v.growth.text).toMatch(/an FHSA takes|lifetime limit|room|limit/i);
          // The first year of the picture is the figure the sum shows going in
          expect(p.byYear[0]).toBe(v.plan.leadAmt);
          // No step of the route tells the saver to put in more than fits this year
          if (v.plan.leadAmt < A) {
            expect(v.route[1].title).not.toMatch(/a month/);
            expect(v.sum[0].label).toMatch(/^Into your (FHSA|RRSP|TFSA) this year$/);
            expect(v.sum[0].value).toBe(money(v.plan.leadAmt));
          }
          checked++;
        }
    expect(checked).toBe(3 * 7 * 9 * 2 * 3 * 4);
  });
});

// Tax review, 2026-12-02. Every expected figure below was worked out by hand by the reviewer and
// is written out as a number, so a wrong constant in the code cannot make its own test pass.
describe('figures and wording checked by the tax review', () => {
  it('the owner’s case to the cent: $8,000 a year for 5 years, then 5 years of growth alone', () => {
    const p = view({ perYear: 8000, cadence: 'year', horizon: 10 }).growth.projection;
    expect(p.low).toBeCloseTo(49237.95, 1);  // 8000 x 5.309136 x 1.159274
    expect(p.mid).toBeCloseTo(56418.09, 1);  // 8000 x 5.525631 x 1.276282
    expect(p.high).toBeCloseTo(64525.67, 1); // 8000 x 5.750739 x 1.402552
    const five = view({ perYear: 8000, cadence: 'year', horizon: 5 }).growth.projection;
    expect([five.low, five.mid, five.high].map((x) => Math.round(x * 100) / 100)).toEqual([42473.09, 44205.05, 46005.91]);
  });
  it('monthly deposits against a lifetime limit: $500 a month for 10 years', () => {
    const p = view({ perYear: 6000, cadence: 'month', horizon: 10 }).growth.projection;
    expect(p.byYear).toEqual([6000, 6000, 6000, 6000, 6000, 6000, 4000, 0, 0, 0]);
    expect(p.low).toBeCloseTo(48731.41, 1);
    expect(p.mid).toBeCloseTo(55507.49, 1);
    expect(p.high).toBeCloseTo(63154.21, 1);
    expect(view({ perYear: 12000, cadence: 'month', horizon: 10 }).growth.projection.mid).toBeCloseTo(58167.52, 1);
    expect(view({ goal: 'flex', ownedRecently: undefined, perYear: 18000, cadence: 'month' }).growth.projection.mid).toBeCloseTo(97053.62, 1);
  });
  it('TFSA room by birth year, from the CRA dollar limits', () => {
    const room = (birthYear: number) => buildPlan({ goal: 'flex', income: 50000, province: 'ON', amount: 1, birthYear });
    expect(room(1985).tfsaRoom).toBe(109000);
    expect(room(1998).tfsaRoom).toBe(68000); // 16,500 + 24,000 + 6,500 + 21,000
    expect(room(2008).tfsaRoom).toBe(7000);
    expect(room(2010)).toMatchObject({ tfsaRoom: 0, tfsaSince: 2028 });
    expect(TFSA_LIMITS[2027]).toBe(7500);
  });
  it('RRSP at $250,000: 18% is $45,000, above the 2027 maximum of $35,390, which every later year is counted at', () => {
    const v = view({ goal: 'retire', ownedRecently: undefined, income: 250000, perYear: 50000, cadence: 'year', horizon: 10 });
    expect(v.growth.projection.byYear.slice(0, 3)).toEqual([50000, 35390, 35390]);
    expect(v.growth.caveat).toContain('counts every later year at the 2027 maximum of $35,390');
    expect(v.growth.caveat).not.toContain('latest published');
  });
  it('room from a birth year is always stated with its condition: lived in Canada since then (finding 1)', () => {
    const v = view({ goal: 'flex', ownedRecently: undefined, perYear: 18000, cadence: 'month', birthYear: 1985 });
    expect(v.growth.text).toContain('If you’ve lived in Canada since 2009 and never put money in a TFSA, you have about $109,000 of room for 2026');
    const young = view({ goal: 'flex', ownedRecently: undefined, perYear: 18000, cadence: 'month', birthYear: 2008 });
    expect(young.extras[0].text).toContain('If you’ve lived in Canada since 2026 and never put money in a TFSA');
    expect(JSON.stringify([v, young])).not.toContain('If you’ve never put money in a TFSA');
  });
  it('a TFSA plan that fits only because earlier room is counted says so even when nothing is capped (second pass, finding 1)', () => {
    // Home goal, FHSA not open to them, born 1998, $1,500 a month for 5 years: $90,000 fits in $68,000 + 4 x $7,500
    const v = view({ ownedRecently: true, perYear: 18000, cadence: 'month', horizon: 5, birthYear: 1998 });
    expect(v.code).toBe('TFSA');
    expect(v.growth.projection.capped).toBe(false);
    expect(v.growth.text).toBe('$1,500 a month for 5 years is $90,000 from you. This counts the room you’d have if you’ve lived in Canada since 2016 and never put money in a TFSA.');
    // Within a year of new room no earlier room is needed, so nothing is added
    expect(view({ goal: 'flex', ownedRecently: undefined, perYear: 2400, cadence: 'month', birthYear: 1998 }).growth.text).not.toContain('lived in Canada');
  });
  it('not 18 yet: nothing says a TFSA can be opened or paid into now (finding 2)', () => {
    for (const birthYear of [2010, 2014]) {
      const v = view({ goal: 'flex', ownedRecently: undefined, perYear: 2400, cadence: 'month', birthYear, horizon: 5 });
      const since = birthYear + 18;
      expect(v.route[0].when).toBe(`In ${since}`);
      expect(v.route[0].text).toContain('once you’re 18 (19 in some provinces)');
      expect(v.route[1].text).not.toContain('$7,000 for 2026');
      expect(v.room.text).toBe(`Your TFSA room starts in ${since}, the year you turn 18.`);
      expect(v.sum[0].value).toBe('$0');
      expect(v.extras[0].text).toContain('In some provinces you can only open a TFSA at 19');
      // Nothing to open yet, so the plan does not offer the account (design review P1)
      expect(v.cta).toMatchObject({ open: false, title: 'Nothing to open yet' });
    }
    expect(view({ goal: 'flex', ownedRecently: undefined, perYear: 2400, cadence: 'month', birthYear: 1998 }).cta).toMatchObject({ open: true, title: 'Opening the account' });
    expect(view({ perYear: 2400, cadence: 'month' }).cta.open).toBe(true);
  });
  it('only next year’s limit arrives in January, so the rest is never told to wait for it whole (finding 3)', () => {
    const big = view({ goal: 'flex', ownedRecently: undefined, perYear: 18000, cadence: 'month', birthYear: 2008 });
    expect(big.extras[0].title).toBe('The other $11,000');
    expect(big.extras[0].text).toContain('Up to $7,500 of the rest can go in on January 1, 2027, when new room arrives. What is left needs another account.');
    const small = view({ goal: 'flex', ownedRecently: undefined, perYear: 12000, cadence: 'year', birthYear: 2008 });
    expect(small.extras[0].title).toBe('The other $5,000');
    expect(small.extras[0].text).toContain('The rest can go in on January 1, 2027, when $7,500 of new room arrives, or in another account now.');
  });
  it('money that overflows into a TFSA is told about TFSA room when it is more than a year of it (finding 6)', () => {
    const rrsp = view({ goal: 'retire', ownedRecently: undefined, income: 110000, perYear: 18000, cadence: 'year', rrspRoom: 2500 });
    expect(rrsp.extras[0].title).toBe('The other $15,500');
    expect(rrsp.extras[0].text).toContain('A TFSA only takes what you have room for: $7,000 is new for 2026, plus room you haven’t used.');
    const within = view({ goal: 'retire', ownedRecently: undefined, income: 110000, perYear: 6000, cadence: 'year', rrspRoom: 2500 });
    expect(within.extras[0].text).not.toContain('only takes what you have room for');
  });
  it('a typed FHSA room above the yearly ceiling is named for what it is (finding 8)', () => {
    expect(view({ perYear: 8000, cadence: 'year', fhsaRoom: 99999 }).room.text).toBe('Using $16,000, the most an FHSA can have in a year.');
    expect(view({ perYear: 8000, cadence: 'year', fhsaRoom: 3000 }).room.text).toBe('Using the $3,000 of FHSA room you entered.');
  });
  it('started in December, month by month through real calendar years, a new FHSA is never over-contributed', () => {
    // The picture's first month is this month (December 2026). Deposits are placed month by month
    // the way the simulation places them, added up per calendar year, and replayed through the
    // room calculator's own ledger (src/lib/fhsa.ts).
    for (const perYear of [1200, 2400, 6000, 8400, 12000, 18000, 60000, 600000]) for (const cadence of ['month', 'year'] as Cadence[]) for (const horizon of [3, 5, 10]) {
      const d = view({ perYear, cadence, horizon }).growth.projection.byYear;
      const byCalendarYear: Record<number, number> = {};
      d.forEach((cap, i) => {
        let sofar = 0;
        for (let m = 0; m < 12; m++) {
          const ask = cadence === 'month' ? perYear / 12 : m === 11 ? perYear : 0;
          const put = Math.min(ask, cap - sofar);
          sofar += put;
          const k = i * 12 + m; // months since December 2026
          const year = 2026 + Math.floor((k + 11) / 12);
          byCalendarYear[year] = (byCalendarYear[year] ?? 0) + put;
        }
      });
      const ledger: Record<number, number> = {};
      for (const year of Object.keys(byCalendarYear).map(Number).sort()) {
        expect(byCalendarYear[year], `${perYear} ${cadence} ${horizon}y in ${year}`).toBeLessThanOrEqual(fhsaRoom(2026, ledger, year).room + 1e-6);
        ledger[year] = byCalendarYear[year];
      }
      expect(fhsaRoom(2026, ledger, 2040).excessYear).toBeNull();
    }
  });
});

describe('the simulation: a year’s deposits stop at that year’s cap', () => {
  const base = { startingAmount: 0, contributionTiming: 'end' as const, annualRate: GROWTH_RATES.mid, compoundFreq: 'annually' as const, years: 3, targetAmount: 0, totalMonths: 36 };
  it('monthly deposits of $1,000 against $8,000 a year: eight deposits, then the balance only grows', () => {
    const r = simulate({ ...base, contributionAmount: 1000, contributionFreq: 'monthly', yearlyCaps: [8000, 8000, 8000] });
    expect(r.yearly.map((y) => y.deposit)).toEqual([8000, 8000, 8000]);
    expect(r.totalContributions).toBe(24000);
    expect(r.endBalance).toBeGreaterThan(24000);
  });
  it('a cap that is not a whole number of deposits takes a last, smaller one', () => {
    const r = simulate({ ...base, contributionAmount: 700, contributionFreq: 'monthly', yearlyCaps: [8000, 8000, 8000] });
    expect(r.yearly.map((y) => Math.round(y.deposit))).toEqual([8000, 8000, 8000]);
  });
  it('years past the end of the list take nothing, and no cap list means no cap', () => {
    const capped = simulate({ ...base, contributionAmount: 5000, contributionFreq: 'annually', yearlyCaps: [5000] });
    expect(capped.yearly.map((y) => y.deposit)).toEqual([5000, 0, 0]);
    expect(capped.endBalance).toBeCloseTo(5000 * 1.05 * 1.05, 6);
    const free = simulate({ ...base, contributionAmount: 5000, contributionFreq: 'annually' });
    expect(free.totalContributions).toBe(15000);
  });
});
