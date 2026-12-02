// Words that are only true for part of the year: a deadline while it is ahead, what comes next
// once it has passed. A page lists every version with the days it holds for; the build shows the
// one for its own day and a small script (src/scripts/dated.ts) keeps it right on later days, so
// "by December 31" never outlives December 31 on a site that is only rebuilt when it changes.

export interface DatedText {
  /** First day this wording holds, YYYY-MM-DD. Open-ended when missing. */
  from?: string;
  /** Last day this wording holds, YYYY-MM-DD (the deadline itself still counts). Open-ended when missing. */
  until?: string;
  text: string;
  /** A deadline that is close: the chip that shows it takes the maple colour. */
  urgent?: boolean;
}

/** The calendar day of `now` where the reader is, as YYYY-MM-DD. */
export function localDay(now: Date): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

/** Whether `now` falls on or between two calendar days (both inclusive; either may be missing). */
export function inWindow(now: Date, from?: string, until?: string): boolean {
  const day = localDay(now);
  return (!from || day >= from) && (!until || day <= until);
}

/** The wording for today, or undefined when none of them applies any more. */
export function pick(entries: readonly DatedText[], now: Date = new Date()): DatedText | undefined {
  return entries.find((e) => inWindow(now, e.from, e.until));
}

/** The day after a YYYY-MM-DD date. */
export function dayAfter(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + 1));
  return next.toISOString().slice(0, 10);
}

/** "Dec 31" from 2026-12-31. */
export function shortDay(iso: string): string {
  const [, m, d] = iso.split('-').map(Number);
  return `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]} ${d}`;
}

/** Whole days from today up to and including a deadline: 1 on the day itself, 0 once it has passed. */
export function daysLeft(iso: string, now: Date = new Date()): number {
  const [y, m, d] = iso.split('-').map(Number);
  const end = Date.UTC(y, m - 1, d);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.round((end - today) / 864e5) + 1);
}
