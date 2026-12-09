// TFSA contribution room (CRA "Contributions, TFSA room" and "TFSA dollar limit" pages, checked 2026-12-01).
// Room accrues every year from 2009, starting the year you turn 18 and only for years you are a
// resident of Canada. Unused room carries forward without limit. Withdrawals are added back to
// your room on January 1 of the next year, never in the same year. An excess is taxed at 1% a month.
// CRA My Account shows the official figure; this is an estimate from what the reader enters.

/** TFSA annual dollar limits. Source: canada.ca, "The TFSA dollar limit" (2027 published Nov 2026). */
export const TFSA_LIMITS: Readonly<Record<number, number>> = {
  2009: 5000, 2010: 5000, 2011: 5000, 2012: 5000, 2013: 5500, 2014: 5500, 2015: 10000,
  2016: 5500, 2017: 5500, 2018: 5500, 2019: 6000, 2020: 6000, 2021: 6000, 2022: 6000,
  2023: 6500, 2024: 7000, 2025: 7000, 2026: 7000, 2027: 7500,
};
export const TFSA_FIRST_YEAR = 2009;
/** The tax on an excess TFSA amount, a month, on the highest excess in the month (CRA, "Tax payable on excess TFSA amount"). Shown in words on the TFSA page; not used in the arithmetic. */
export const TFSA_EXCESS_TAX = 0.01;

export interface TfsaInput {
  /** The year the room is wanted for (2026 on the site). */
  year: number;
  birthYear: number;
  /** First year you lived in Canada as an adult, when that's after the year you turned 18. Omit if always resident. */
  residentFrom?: number;
  /** Everything you have ever put in, including this year so far (re-contributions count too). */
  contributed: number;
  /** Everything you took out in earlier years (added back to your room). */
  withdrawnBefore: number;
  /** What you took out so far this year (comes back next January 1). */
  withdrawnThisYear: number;
}

export interface TfsaRoom {
  eligible: boolean;
  startYear: number;
  /** Sum of the annual limits from startYear to year. */
  limitsTotal: number;
  /** Room you can still use this year (negative = over-contributed). */
  room: number;
  excess: number;
  /** Room on January 1 of next year if nothing else changes this year (needs that year's limit to be published). */
  nextYearRoom: number | null;
}

export function sumLimits(from: number, to: number): number {
  let total = 0;
  for (let y = Math.max(from, TFSA_FIRST_YEAR); y <= to; y++) total += TFSA_LIMITS[y] ?? 0;
  return total;
}

export function tfsaRoom(i: TfsaInput): TfsaRoom {
  const startYear = Math.max(TFSA_FIRST_YEAR, i.birthYear + 18, i.residentFrom ?? 0);
  const eligible = startYear <= i.year;
  const limitsTotal = eligible ? sumLimits(startYear, i.year) : 0;
  const room = limitsTotal + Math.max(0, i.withdrawnBefore) - Math.max(0, i.contributed);
  const next = TFSA_LIMITS[i.year + 1];
  const nextYearRoom = next === undefined ? null
    : (startYear <= i.year + 1 ? room + Math.max(0, i.withdrawnThisYear) + next : 0);
  return { eligible, startYear, limitsTotal, room, excess: Math.max(0, -room), nextYearRoom };
}
