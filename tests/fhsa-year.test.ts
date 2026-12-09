// The FHSA room card counts what was already put in during the year it answers for (audit 2026-12-08, S2-T05),
// and names the right reason when a year's room is lower than $8,000 plus the carry-forward (CRO-02).
// Expected figures worked out by hand from CRA "Contributing to your FHSA": $8,000 of new room a year from the
// year the first FHSA is opened, unused room carried forward up to $8,000, $40,000 in a lifetime, and an excess
// left in the account lowers the next year's room.
import { describe, expect, it } from 'vitest';
import { fhsaYear } from '../src/lib/fhsa';

describe('fhsaYear, the FHSA room card’s ledger', () => {
  it('opened this year with $5,000 already in: $3,000 still fits, $35,000 of the lifetime limit is left', () => {
    const r = fhsaYear(2026, { 2026: 5000 }, 2026);
    expect(r).toMatchObject({ room: 8000, putInThisYear: 5000, leftThisYear: 3000, excessThisYear: 0, lifetimeLeftAfter: 35000, limitedBy: null });
  });

  it('nothing in yet: the same as the room the year starts with', () => {
    const r = fhsaYear(2026, {}, 2026);
    expect(r).toMatchObject({ room: 8000, putInThisYear: 0, leftThisYear: 8000, excessThisYear: 0, lifetimeLeftAfter: 40000, limitedBy: null });
  });

  it('$9,000 into a new account: $1,000 over the year’s room', () => {
    const r = fhsaYear(2026, { 2026: 9000 }, 2026);
    expect(r).toMatchObject({ room: 8000, leftThisYear: 0, excessThisYear: 1000, lifetimeLeftAfter: 31000 });
  });

  it('carry-forward counts: opened 2025 with $3,000, then $10,000 in 2026 out of $13,000', () => {
    // 2025: 8,000 of room, 3,000 used, 5,000 carried. 2026: 8,000 + 5,000 = 13,000; 13,000 - 10,000 = 3,000 left.
    const r = fhsaYear(2025, { 2025: 3000, 2026: 10000 }, 2026);
    expect(r).toMatchObject({ room: 13000, carryForward: 5000, putInThisYear: 10000, leftThisYear: 3000, excessThisYear: 0, lifetimeLeftAfter: 27000, limitedBy: null });
  });

  it('an over-contribution, not the lifetime limit, is why the room is $0 (opened 2025, $16,000 in 2025)', () => {
    // 2025: 8,000 of room, 16,000 in: 8,000 excess. 2026: 8,000 - 8,000 = 0, while 24,000 of the lifetime limit is left.
    const r = fhsaYear(2025, { 2025: 16000 }, 2026);
    expect(r).toMatchObject({ room: 0, lifetimeLeft: 24000, excessYear: 2025, excessAmount: 8000, limitedBy: 'excess' });
  });

  it('the lifetime limit is the reason once less of it is left than a year’s room plus the carry-forward', () => {
    // 8,000 a year 2023-2026 (32,000), 6,000 in 2027 (38,000; 2,000 carried). 2028: min(8,000 + 2,000, 2,000) = 2,000.
    const r = fhsaYear(2023, { 2023: 8000, 2024: 8000, 2025: 8000, 2026: 8000, 2027: 6000 }, 2028);
    expect(r).toMatchObject({ room: 2000, lifetimeLeft: 2000, limitedBy: 'lifetime', putInThisYear: 0, leftThisYear: 2000, lifetimeLeftAfter: 2000 });
  });

  it('an account not open yet in the target year has no room and no reason to give', () => {
    const r = fhsaYear(2027, { 2027: 4000 }, 2026);
    expect(r).toMatchObject({ room: 0, putInThisYear: 0, leftThisYear: 0, excessThisYear: 0, limitedBy: null });
  });
});
