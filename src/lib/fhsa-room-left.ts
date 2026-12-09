// What the FHSA room card shows once this year's own deposits are counted (audit 2026-12-08, S2-T05).
// fhsaRoom() (./fhsa.ts) replays the years before the target year and gives the room the target year starts
// with. Someone checking in December has often put money in already, and only the rest still fits: an excess
// is taxed at 1% a month (CRA "Contributing to your FHSA": room is the most you can contribute in the year
// without creating an excess). This adds the target year's deposits on top, without changing fhsaRoom().
import { fhsaRoom, FHSA_LIMITS, type FhsaRoomResult } from './fhsa';

export interface FhsaRoomLeft extends FhsaRoomResult {
  /** What was put in (contributions plus RRSP transfers) during the target year itself. */
  put: number;
  /** Room still free for the target year after `put`. */
  left: number;
  /** The part of `put` above the target year's room: an over-contribution. */
  over: number;
  /** Lifetime limit left after `put`. */
  lifetimeAfter: number;
  /** Why the target year's room is below a year's room plus the carry-forward, if it is: the lifetime limit,
   *  or an earlier over-contribution still in the account. */
  cause: 'lifetime' | 'excess' | null;
}

/**
 * @param openedYear year the first FHSA was opened (or will be, if it is the target year)
 * @param deposits contributions + RRSP transfers per calendar year, the target year included
 * @param targetYear year to compute room for
 */
export function fhsaRoomLeft(openedYear: number, deposits: Partial<Record<number, number>>, targetYear: number): FhsaRoomLeft {
  const r = fhsaRoom(openedYear, deposits, targetYear);
  const opened = Math.max(FHSA_LIMITS.firstYear, Math.floor(openedYear));
  if (opened > targetYear) return { ...r, put: 0, left: r.room, over: 0, lifetimeAfter: r.lifetimeLeft, cause: null };
  const put = Math.max(0, deposits[targetYear] ?? 0);
  const cause = r.room < FHSA_LIMITS.annual + r.carryForward ? (r.room === r.lifetimeLeft ? 'lifetime' : 'excess') : null;
  return { ...r, put, left: Math.max(0, r.room - put), over: Math.max(0, put - r.room), lifetimeAfter: Math.max(0, r.lifetimeLeft - put), cause };
}
