// FHSA participation room, replayed year by year (CRA "Contributing to your FHSA").
// Room for a year = $8,000 + unused room carried forward, where the carry-forward is the
// previous year's unused participation room, capped at $8,000. Contributions AND transfers
// from an RRSP use room. Room starts in the year the first FHSA is opened (2023 at the
// earliest), and lifetime contributions + transfers are capped at $40,000. Withdrawals never
// restore room. Rebuilding from a lifetime total is wrong: room above the $8,000
// carry-forward cap is lost for good, so the order of deposits matters.

export const FHSA_LIMITS = { annual: 8000, lifetime: 40000, carryForwardMax: 8000, firstYear: 2023 } as const;

export interface FhsaRoomResult {
  /** Participation room available in the target year */
  room: number;
  /** Part of `room` carried forward from the previous year */
  carryForward: number;
  /** Lifetime limit left before the target year's deposits */
  lifetimeLeft: number;
  /** First year whose deposits exceeded that year's room, if any (an over-contribution) */
  excessYear: number | null;
  excessAmount: number;
}

/**
 * @param openedYear year the first FHSA was opened (or will be, if it is the target year)
 * @param deposits contributions + RRSP transfers per calendar year, e.g. {2023: 0, 2024: 8000}
 * @param targetYear year to compute room for
 */
export function fhsaRoom(openedYear: number, deposits: Partial<Record<number, number>>, targetYear: number): FhsaRoomResult {
  const { annual, lifetime, carryForwardMax, firstYear } = FHSA_LIMITS;
  const opened = Math.max(firstYear, Math.floor(openedYear));
  if (opened > targetYear) return { room: 0, carryForward: 0, lifetimeLeft: lifetime, excessYear: null, excessAmount: 0 };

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
  const room = Math.max(0, Math.min(annual + carry - prevExcess, lifetimeLeft));
  return { room, carryForward: Math.min(carry, room), lifetimeLeft, excessYear, excessAmount };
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
