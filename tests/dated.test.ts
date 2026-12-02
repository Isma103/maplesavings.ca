// Wording tied to a date must change on the right day (src/lib/dated.ts): a deadline is still
// "ahead" on the day itself, and gone the morning after.
import { describe, expect, it } from 'vitest';
import { countdown, dayAfter, daysLeft, inWindow, localDay, phase, pick, shortDay, sixtiethDay, type DatedText } from '../src/lib/dated';
import { DEADLINES } from '../src/lib/tax/params';

const at = (iso: string) => new Date(`${iso}`); // local time, as a visitor's clock reads

describe('dated wording', () => {
  it('a window includes both of its end days', () => {
    expect(inWindow(at('2026-12-31T23:59:00'), undefined, '2026-12-31')).toBe(true);
    expect(inWindow(at('2027-01-01T00:00:01'), undefined, '2026-12-31')).toBe(false);
    expect(inWindow(at('2027-01-01T00:00:01'), '2027-01-01', '2027-03-01')).toBe(true);
    expect(inWindow(at('2026-12-31T23:59:00'), '2027-01-01', '2027-03-01')).toBe(false);
    expect(inWindow(at('2030-06-01T12:00:00'))).toBe(true);
  });
  it('picks the wording for today, and nothing once every window has passed', () => {
    const chip: DatedText[] = [
      { until: DEADLINES.fhsa.date, text: 'must be in by December 31, 2026', urgent: true },
      { from: dayAfter(DEADLINES.fhsa.date), until: '2027-12-31', text: 'count for 2027' },
    ];
    expect(pick(chip, at('2027-12-31T23:00:00'))?.text).toBe('count for 2027');
    expect(pick(chip, at('2028-01-01T00:30:00'))).toBeUndefined(); // "for 2027" must not outlive 2027
    expect(pick(chip, at('2026-12-02T09:00:00'))).toMatchObject({ text: 'must be in by December 31, 2026', urgent: true });
    expect(pick(chip, at('2026-12-31T22:00:00'))?.urgent).toBe(true);
    expect(pick(chip, at('2027-01-01T08:00:00'))).toMatchObject({ text: 'count for 2027' });
    const fact: DatedText[] = [
      { until: DEADLINES.fhsa.date, text: 'fhsa' },
      { from: dayAfter(DEADLINES.fhsa.date), until: DEADLINES.rrsp.date, text: 'rrsp' },
      { from: dayAfter(DEADLINES.rrsp.date), until: DEADLINES.filing.date, text: 'filing' },
    ];
    expect(pick(fact, at('2027-02-10T12:00:00'))?.text).toBe('rrsp');
    expect(pick(fact, at('2027-03-01T23:00:00'))?.text).toBe('rrsp');
    expect(pick(fact, at('2027-03-02T00:30:00'))?.text).toBe('filing');
    expect(pick(fact, at('2027-04-30T12:00:00'))?.text).toBe('filing');
    expect(pick(fact, at('2027-05-01T12:00:00'))).toBeUndefined();
  });
  it('the day after rolls over months and years, and short days read as on the page', () => {
    expect(dayAfter('2026-12-31')).toBe('2027-01-01');
    expect(dayAfter('2027-02-28')).toBe('2027-03-01');
    expect(dayAfter('2028-02-28')).toBe('2028-02-29');
    expect(shortDay('2026-12-31')).toBe('Dec 31');
    expect(shortDay('2027-03-01')).toBe('Mar 1');
    expect(localDay(at('2026-12-02T07:45:00'))).toBe('2026-12-02');
  });
  it('counts whole days up to and including a deadline: 1 on the day, 0 after', () => {
    expect(daysLeft('2026-12-31', at('2026-12-02T10:00:00'))).toBe(30);
    expect(daysLeft('2026-12-31', at('2026-12-30T23:00:00'))).toBe(2);
    expect(daysLeft('2026-12-31', at('2026-12-31T00:10:00'))).toBe(1);
    expect(daysLeft('2026-12-31', at('2026-12-31T23:50:00'))).toBe(1);
    expect(daysLeft('2026-12-31', at('2027-01-01T00:10:00'))).toBe(0);
    expect(daysLeft('2027-03-01', at('2027-06-01T12:00:00'))).toBe(0);
  });
  it('the countdown reads the way people count: 29 days left on December 2, 1 day left on the 30th', () => {
    expect(countdown('2026-12-31', at('2026-12-02T10:00:00'))).toBe('29 days left');
    expect(countdown('2026-12-31', at('2026-12-29T10:00:00'))).toBe('2 days left');
    expect(countdown('2026-12-31', at('2026-12-30T23:30:00'))).toBe('1 day left');
    expect(countdown('2026-12-31', at('2026-12-31T00:05:00'))).toBe('today is the last day');
    expect(countdown('2026-12-31', at('2026-12-31T23:55:00'))).toBe('today is the last day');
    expect(countdown('2026-12-31', at('2027-01-01T00:05:00'))).toBeNull();
    expect(countdown('2027-03-01', at('2026-12-31T12:00:00'))).toBe('60 days left');
  });
  it('day 60 of a year is March 1, or February 29 in a leap year', () => {
    expect(sixtiethDay(2027)).toBe(DEADLINES.rrsp.date);
    expect(sixtiethDay(2028)).toBe('2028-02-29');
    expect(sixtiethDay(2029)).toBe('2029-03-01');
  });
  it('a deadline has three phases: ahead, the year a late deposit counts for, and past both', () => {
    const f = (iso: string) => phase(DEADLINES.fhsa.date, '2027-12-31', at(iso));
    expect(f('2026-12-02T10:00:00')).toBe('this');
    expect(f('2026-12-31T23:00:00')).toBe('this');
    expect(f('2027-01-01T00:30:00')).toBe('next');
    expect(f('2027-12-31T23:00:00')).toBe('next');
    expect(f('2028-01-01T00:30:00')).toBe('past');
    const r = (iso: string) => phase(DEADLINES.rrsp.date, sixtiethDay(2028), at(iso));
    expect(r('2027-03-01T12:00:00')).toBe('this');
    expect(r('2027-03-02T12:00:00')).toBe('next');
    expect(r('2028-02-29T12:00:00')).toBe('next');
    expect(r('2028-03-01T12:00:00')).toBe('past');
  });
  it('the three deadlines the site quotes are the real ones for the 2026 tax year', () => {
    expect(DEADLINES.fhsa.date).toBe('2026-12-31');  // calendar year end, no grace period
    expect(DEADLINES.rrsp.date).toBe('2027-03-01');  // day 60 of 2027
    expect(DEADLINES.filing.date).toBe('2027-04-30');
  });
});
