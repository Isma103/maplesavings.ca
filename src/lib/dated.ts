// Words that are only true for part of the year: a deadline while it is ahead, what comes next
// once it has passed. A page lists every version with the days it holds for; the build shows the
// one for its own day and a small script (src/scripts/dated.ts) keeps it right on later days, so
// "by December 31" never outlives December 31 on a site that is only rebuilt when it changes.
import type { Lang } from './i18n';
import { formatter } from './i18n/format';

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

/** "Dec 31" (French: "31 déc.") from 2026-12-31. */
export function shortDay(iso: string, lang: Lang = 'en'): string {
  return formatter(lang).shortDay(iso);
}

/** Whole days from today up to and including a deadline: 1 on the day itself, 0 once it has passed. */
export function daysLeft(iso: string, now: Date = new Date()): number {
  const [y, m, d] = iso.split('-').map(Number);
  const end = Date.UTC(y, m - 1, d);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.round((end - today) / 864e5) + 1);
}

/**
 * "29 days left", "1 day left", "today is the last day", or null once the day has passed.
 * French: "il reste 29 jours", "il reste 1 jour", "c’est le dernier jour".
 * Counted the way people read it: the days after today, so the day before a deadline is "1 day left".
 */
export function countdown(iso: string, now: Date = new Date(), lang: Lang = 'en'): string | null {
  const after = daysLeft(iso, now) - 1;
  if (after < 0) return null;
  if (lang === 'fr') return after === 0 ? 'c’est le dernier jour' : after === 1 ? 'il reste 1 jour' : `il reste ${after} jours`;
  return after === 0 ? 'today is the last day' : after === 1 ? '1 day left' : `${after} days left`;
}

/**
 * Day 60 of a year: the last day an RRSP deposit can count for the year before (March 1, or
 * February 29 in a leap year). When it lands on a weekend the CRA moves the deadline to the
 * Monday, so this is the earliest the real date can be. Use it to stop saying something, never
 * to promise a deadline the CRA has not published.
 */
export function sixtiethDay(year: number): string {
  return new Date(Date.UTC(year, 0, 60)).toISOString().slice(0, 10);
}

/**
 * Where today sits around a deadline: 'this' while the deadline is ahead (the day itself
 * included), 'next' while a deposit made now counts for the following year (up to `nextEnd`),
 * and 'past' once that has stopped being true as well, on a page nobody has rebuilt since.
 */
export type Phase = 'this' | 'next' | 'past';
export function phase(due: string, nextEnd: string, now: Date = new Date()): Phase {
  return daysLeft(due, now) > 0 ? 'this' : daysLeft(nextEnd, now) > 0 ? 'next' : 'past';
}
