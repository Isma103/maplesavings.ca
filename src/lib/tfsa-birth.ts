// TFSA room by year of birth, for the table on the TFSA calculator page (reach finding F6, 2026-12-08):
// the year-by-year limits only add up from 2009, so someone in their twenties had to subtract. Every
// figure is a sum of the CRA's dollar limits (TFSA_LIMITS in ./tfsa.ts), never typed.
// CRA, "Before you contribute to a TFSA" (2026-02-20): room starts to accumulate the year a resident
// of Canada turns 18. CRA, "Opening a TFSA" (2025-10-10): where you must be 19 to sign a contract, you
// open the account at 19 and carry over the room of the year you turned 18.
import { TFSA_FIRST_YEAR, TFSA_LIMITS, sumLimits } from './tfsa';

/** The years the table answers for: `year`, and the year after it once its limit is published. */
export function birthTableYears(year: number): number[] {
  return TFSA_LIMITS[year + 1] === undefined ? [year] : [year, year + 1];
}

export interface BirthRow {
  /** The year of birth. */
  born: number;
  /** The last row: everyone born that year or earlier turned 18 by 2009 and has every limit since. */
  orEarlier: boolean;
  /** Room for each of the table's years, in the same order, for someone who has never put money in
   *  and has lived in Canada since the year they turned 18. 0 when their room has not started yet. */
  room: number[];
}

/**
 * One row per year of birth, newest first: from the people who turn 18 in the table's last year, down
 * to those who turned 18 in 2009 (that row stands for everyone born then or earlier).
 */
export function roomByBirthYear(years: readonly number[]): BirthRow[] {
  const last = Math.max(...years);
  const oldest = TFSA_FIRST_YEAR - 18;
  const rows: BirthRow[] = [];
  for (let born = last - 18; born >= oldest; born--) {
    rows.push({ born, orEarlier: born === oldest, room: years.map((y) => sumLimits(born + 18, y)) });
  }
  return rows;
}
