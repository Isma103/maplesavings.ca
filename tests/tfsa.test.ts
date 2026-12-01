import { describe, it, expect } from 'vitest';
import { tfsaRoom, sumLimits, TFSA_LIMITS } from '../src/lib/tfsa';

describe('TFSA room', () => {
  it('cumulative limit 2009-2026 is $109,000 (CRA)', () => {
    expect(sumLimits(2009, 2026)).toBe(109000);
  });
  it('2026 limit is $7,000 and 2027 is $7,500', () => {
    expect(TFSA_LIMITS[2026]).toBe(7000);
    expect(TFSA_LIMITS[2027]).toBe(7500);
  });
  it('18 or older in 2009, never contributed: $109,000 now, $116,500 on January 1, 2027', () => {
    const r = tfsaRoom({ year: 2026, birthYear: 1980, contributed: 0, withdrawnBefore: 0, withdrawnThisYear: 0 });
    expect(r.room).toBe(109000);
    expect(r.nextYearRoom).toBe(116500);
  });
  it('turned 18 in 2020: room starts in 2020 (6,000 x 3 + 6,500 + 7,000 x 3 = $45,500)', () => {
    const r = tfsaRoom({ year: 2026, birthYear: 2002, contributed: 0, withdrawnBefore: 0, withdrawnThisYear: 0 });
    expect(r.startYear).toBe(2020);
    expect(r.room).toBe(45500);
  });
  it('withdrawals from earlier years are added back; this year’s only next January 1', () => {
    const r = tfsaRoom({ year: 2026, birthYear: 2002, contributed: 20000, withdrawnBefore: 5000, withdrawnThisYear: 3000 });
    expect(r.room).toBe(45500 + 5000 - 20000);
    expect(r.nextYearRoom).toBe(45500 + 5000 - 20000 + 3000 + 7500);
  });
  it('flags an over-contribution', () => {
    const r = tfsaRoom({ year: 2026, birthYear: 2007, contributed: 9000, withdrawnBefore: 0, withdrawnThisYear: 0 });
    expect(r.startYear).toBe(2025);
    expect(r.room).toBe(5000);
    expect(r.excess).toBe(0);
    const over = tfsaRoom({ year: 2026, birthYear: 2008, contributed: 9000, withdrawnBefore: 0, withdrawnThisYear: 0 });
    expect(over.room).toBe(-2000);
    expect(over.excess).toBe(2000);
  });
  it('under 18 this year: no room yet; turning 18 next year gets the 2027 limit', () => {
    const r = tfsaRoom({ year: 2026, birthYear: 2009, contributed: 0, withdrawnBefore: 0, withdrawnThisYear: 0 });
    expect(r.eligible).toBe(false);
    expect(r.room).toBe(0);
    expect(r.nextYearRoom).toBe(7500);
  });
  it('newcomer resident from 2022: room starts in 2022 even if 18 earlier', () => {
    const r = tfsaRoom({ year: 2026, birthYear: 1990, residentFrom: 2022, contributed: 0, withdrawnBefore: 0, withdrawnThisYear: 0 });
    expect(r.room).toBe(6000 + 6500 + 7000 * 3);
  });
});
