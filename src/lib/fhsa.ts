// FHSA participation room, replayed year by year (CRA "Contributing to your FHSA").
// Room for a year = $8,000 + unused room carried forward, where the carry-forward is the
// previous year's unused participation room, capped at $8,000. Contributions AND transfers
// from an RRSP use room. Room starts in the year the first FHSA is opened (2023 at the
// earliest), and lifetime contributions + transfers are capped at $40,000. Withdrawals never
// restore room. Rebuilding from a lifetime total is wrong: room above the $8,000
// carry-forward cap is lost for good, so the order of deposits matters.

export const FHSA_LIMITS = { annual: 8000, lifetime: 40000, carryForwardMax: 8000, firstYear: 2023 } as const;

export interface FhsaRoomResult {
  /** Participation room available in the target year, before anything put in during that year */
  room: number;
  /** Part of `room` carried forward from the previous year */
  carryForward: number;
  /** Lifetime limit left before the target year's deposits */
  lifetimeLeft: number;
  /** First year before the target year whose deposits exceeded that year's room, if any (an over-contribution) */
  excessYear: number | null;
  excessAmount: number;
}

/** fhsaRoom() for the year a saver is in, counting what they have already put in during it. */
export interface FhsaYearResult extends FhsaRoomResult {
  /** Why `room` is below the year's $8,000 plus the carry-forward: the lifetime limit, an earlier over-contribution
   *  still in the account, or neither (null). Lets a page give the right reason (audit 2026-12-08, CRO-02). */
  limitedBy: 'lifetime' | 'excess' | null;
  /** What was put in (contributions + RRSP transfers) during the target year itself: `deposits[targetYear]`. */
  putInThisYear: number;
  /** Room still free in the target year once `putInThisYear` is counted (audit 2026-12-08, S2-T05). */
  leftThisYear: number;
  /** Lifetime limit left once `putInThisYear` is counted. */
  lifetimeLeftAfter: number;
  /** Part of `putInThisYear` above the year's room: an excess, taxed at 1% a month while it stays in the account. */
  excessThisYear: number;
}

/**
 * @param openedYear year the first FHSA was opened (or will be, if it is the target year)
 * @param deposits contributions + RRSP transfers per calendar year, e.g. {2023: 0, 2024: 8000}
 * @param targetYear year to compute room for
 */
export function fhsaRoom(openedYear: number, deposits: Partial<Record<number, number>>, targetYear: number): FhsaRoomResult {
  const { room, carryForward, lifetimeLeft, excessYear, excessAmount } = replay(openedYear, deposits, targetYear);
  return { room, carryForward, lifetimeLeft, excessYear, excessAmount };
}

/**
 * The room for `targetYear` (as fhsaRoom) and what is left of it after `deposits[targetYear]`, what was already put
 * in that year. CRA "Contributing to your FHSA": room is the most you can contribute in the year without creating an
 * excess, and an excess is taxed at 1% a month, so in December a saver who has already put money in needs the room
 * that is left, not the year's room.
 */
export function fhsaYear(openedYear: number, deposits: Partial<Record<number, number>>, targetYear: number): FhsaYearResult {
  const r = replay(openedYear, deposits, targetYear);
  const putIn = Math.max(0, deposits[targetYear] ?? 0);
  return {
    room: r.room, carryForward: r.carryForward, lifetimeLeft: r.lifetimeLeft, excessYear: r.excessYear, excessAmount: r.excessAmount,
    limitedBy: r.limitedBy,
    putInThisYear: putIn,
    leftThisYear: Math.max(0, r.room - putIn),
    lifetimeLeftAfter: Math.max(0, r.lifetimeLeft - putIn),
    excessThisYear: Math.max(0, putIn - r.room),
  };
}

/** The year-by-year replay behind fhsaRoom and fhsaYear. */
function replay(openedYear: number, deposits: Partial<Record<number, number>>, targetYear: number): FhsaRoomResult & { limitedBy: FhsaYearResult['limitedBy'] } {
  const { annual, lifetime, carryForwardMax, firstYear } = FHSA_LIMITS;
  const opened = Math.max(firstYear, Math.floor(openedYear));
  // No room before the first FHSA is open (anything put in that year is all excess).
  if (opened > targetYear) return { room: 0, carryForward: 0, lifetimeLeft: lifetime, excessYear: null, excessAmount: 0, limitedBy: null };

  let carry = 0;
  let used = 0;
  let prevExcess = 0; // an over-contribution not withdrawn reduces next year's room
  let excessYear: number | null = null;
  let excessAmount = 0;
  for (let y = opened; y < targetYear; y++) {
    const room = Math.max(0, Math.min(annual + carry - prevExcess, lifetime - used));
    const d = Math.max(0, deposits[y] ?? 0);
    if (d > room && excessYear === null) { excessYear = y; excessAmount = d - room; }
    // An excess left in the account is absorbed by later new room, a year at a time, until it is used up
    // (CRA "Contributing to your FHSA"); one bigger than a year's room still lowers the year after.
    prevExcess = Math.max(0, prevExcess - (annual + carry)) + Math.max(0, d - room);
    carry = Math.min(carryForwardMax, Math.max(0, room - d));
    used += d;
  }
  const lifetimeLeft = Math.max(0, lifetime - used);
  const afterExcess = annual + carry - prevExcess;
  const room = Math.max(0, Math.min(afterExcess, lifetimeLeft));
  const limitedBy = room >= annual + carry ? null : lifetimeLeft < afterExcess ? 'lifetime' : 'excess';
  return { room, carryForward: Math.min(carry, room), lifetimeLeft, excessYear, excessAmount, limitedBy };
}

/**
 * RRSP: how much of a contribution can be deducted this year.
 * Room comes from the previous year's earned income (shown on the Notice of Assessment), so
 * current-year income never creates current-year room. `limit` null means "unknown": the
 * caller must present the full-contribution result as conditional on having enough room.
 */
export function rrspDeductible(contribution: number, limit: number | null): { deductible: number; carriedForward: number } {
  const c = Math.max(0, contribution);
  if (limit === null) return { deductible: c, carriedForward: 0 };
  const deductible = Math.min(c, Math.max(0, limit));
  return { deductible, carriedForward: c - deductible };
}
