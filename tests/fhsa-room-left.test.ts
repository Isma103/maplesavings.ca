// The FHSA room card counts what was already put in during the year it answers for (audit 2026-12-08, S2-T05),
// and names the right reason when a year's room is lower than $8,000 plus the carry-forward (CRO-02).
// Expected figures worked out by hand from CRA "Contributing to your FHSA": $8,000 of new room a year from the
// year the first FHSA is opened, unused room carried forward up to $8,000, $40,000 in a lifetime, and an excess
// left in the account lowers the next year's room.
import { describe, expect, it } from 'vitest';
import { fhsaRoomLeft } from '../src/lib/fhsa-room-left';

describe('fhsaRoomLeft', () => {
  it('opened this year with $5,000 already in: $3,000 still fits, $35,000 of the lifetime limit is left', () => {
    const r = fhsaRoomLeft(2026, { 2026: 5000 }, 2026);
    expect(r).toMatchObject({ room: 8000, put: 5000, left: 3000, over: 0, lifetimeAfter: 35000, cause: null });
  });

  it('nothing in yet: the same as the room the year starts with', () => {
    const r = fhsaRoomLeft(2026, {}, 2026);
    expect(r).toMatchObject({ room: 8000, put: 0, left: 8000, over: 0, lifetimeAfter: 40000, cause: null });
  });

  it('$9,000 into a new account: $1,000 over the year’s room', () => {
    const r = fhsaRoomLeft(2026, { 2026: 9000 }, 2026);
    expect(r).toMatchObject({ room: 8000, left: 0, over: 1000, lifetimeAfter: 31000 });
  });

  it('carry-forward counts: opened 2025 with $3,000, then $10,000 in 2026 out of $13,000', () => {
    // 2025: 8,000 of room, 3,000 used, 5,000 carried. 2026: 8,000 + 5,000 = 13,000; 13,000 - 10,000 = 3,000 left.
    const r = fhsaRoomLeft(2025, { 2025: 3000, 2026: 10000 }, 2026);
    expect(r).toMatchObject({ room: 13000, carryForward: 5000, put: 10000, left: 3000, over: 0, lifetimeAfter: 27000, cause: null });
  });

  it('an over-contribution, not the lifetime limit, is why the room is $0 (opened 2025, $16,000 in 2025)', () => {
    // 2025: 8,000 of room, 16,000 in: 8,000 excess. 2026: 8,000 - 8,000 = 0, while 24,000 of the lifetime limit is left.
    const r = fhsaRoomLeft(2025, { 2025: 16000 }, 2026);
    expect(r).toMatchObject({ room: 0, lifetimeLeft: 24000, excessYear: 2025, excessAmount: 8000, cause: 'excess' });
  });

  it('the lifetime limit is the reason once less of it is left than a year’s room plus the carry-forward', () => {
    // 8,000 a year 2023-2026 (32,000), 6,000 in 2027 (38,000; 2,000 carried). 2028: min(8,000 + 2,000, 2,000) = 2,000.
    const r = fhsaRoomLeft(2023, { 2023: 8000, 2024: 8000, 2025: 8000, 2026: 8000, 2027: 6000 }, 2028);
    expect(r).toMatchObject({ room: 2000, lifetimeLeft: 2000, cause: 'lifetime', put: 0, left: 2000, lifetimeAfter: 2000 });
  });

  it('an account not open yet in the target year has no room and no reason to give', () => {
    const r = fhsaRoomLeft(2027, { 2027: 4000 }, 2026);
    expect(r).toMatchObject({ room: 0, put: 0, left: 0, over: 0, cause: null });
  });
});
