// The TFSA page's table of room by year of birth (src/lib/tfsa-birth.ts, reach finding F6, 2026-12-08),
// against the CRA's dollar limits added up by hand. CRA, "MP, DB, RRSP, DPSP, ALDA, TFSA limits, YMPE and
// the YAMPE" (page of 2026-12-01, checked 2026-12-08): 2009–2012 $5,000; 2013–2014 $5,500; 2015 $10,000;
// 2016–2018 $5,500; 2019–2022 $6,000; 2023 $6,500; 2024–2026 $7,000; 2027 $7,500. Room starts the year a
// resident turns 18 (CRA, "Before you contribute to a TFSA", 2026-02-20).
import { describe, expect, it } from 'vitest';
import { birthTableYears, roomByBirthYear } from '../src/lib/tfsa-birth';
import { tfsaRoom } from '../src/lib/tfsa';

describe('TFSA room by year of birth', () => {
  it('answers for this year and next once next year’s limit is published, and for this year alone otherwise', () => {
    expect(birthTableYears(2026)).toEqual([2026, 2027]); // 2027's $7,500 is published
    expect(birthTableYears(2027)).toEqual([2027]); // 2028's is not
  });

  const rows = roomByBirthYear([2026, 2027]);
  const row = (born: number) => rows.find((r) => r.born === born)!;

  it('runs from those who turn 18 in the last year down to those who were 18 by 2009', () => {
    expect(rows[0].born).toBe(2009); // 2009 + 18 = 2027
    expect(rows.at(-1)!.born).toBe(1991); // 1991 + 18 = 2009
    expect(rows).toHaveLength(19); // 2009 down to 1991
    expect(rows.filter((r) => r.orEarlier).map((r) => r.born)).toEqual([1991]);
  });

  it('adds up the limits from the year of turning 18, by hand', () => {
    // Born 2009: 18 in 2027, so no room in 2026, and 2027's $7,500
    expect(row(2009).room).toEqual([0, 7_500]);
    // Born 2008: 18 in 2026 → 7,000; then + 7,500 = 14,500
    expect(row(2008).room).toEqual([7_000, 14_500]);
    // Born 2004: 18 in 2022 → 6,000 + 6,500 + 3 × 7,000 = 33,500; + 7,500 = 41,000
    expect(row(2004).room).toEqual([33_500, 41_000]);
    // Born 2000: 18 in 2018 → 5,500 + 4 × 6,000 + 6,500 + 3 × 7,000 = 57,000; + 7,500 = 64,500
    expect(row(2000).room).toEqual([57_000, 64_500]);
    // Born 1997: 18 in 2015 → 10,000 + 3 × 5,500 + 4 × 6,000 + 6,500 + 3 × 7,000 = 78,000; + 7,500 = 85,500
    expect(row(1997).room).toEqual([78_000, 85_500]);
    // Born 1996: 18 in 2014 → 5,500 + 78,000 = 83,500; + 7,500 = 91,000
    expect(row(1996).room).toEqual([83_500, 91_000]);
    // Born 1991 or earlier: every limit since 2009 → 4 × 5,000 + 2 × 5,500 + 10,000 + 3 × 5,500 + 4 × 6,000
    // + 6,500 + 3 × 7,000 = 109,000; + 7,500 = 116,500
    expect(row(1991).room).toEqual([109_000, 116_500]);
  });

  it('agrees with the calculator for someone who has never put money in', () => {
    for (const r of rows) {
      const calc = tfsaRoom({ year: 2026, birthYear: r.born, contributed: 0, withdrawnBefore: 0, withdrawnThisYear: 0 });
      expect(calc.eligible ? calc.room : 0, String(r.born)).toBe(r.room[0]);
    }
  });

  it('never goes down from one year to the next, and grows with age', () => {
    for (const r of rows) expect(r.room[1]).toBeGreaterThanOrEqual(r.room[0]);
    for (let i = 1; i < rows.length; i++) expect(rows[i].room[0]).toBeGreaterThanOrEqual(rows[i - 1].room[0]);
  });
});
