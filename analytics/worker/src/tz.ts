// The site's day is a day in Toronto (Eastern time), whoever reads the dashboard and wherever: the
// daily totals are stored by it, so every report cuts its days the same way, daylight saving included.

const PARTS = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Toronto', hourCycle: 'h23',
  year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
});

/** The Toronto wall clock at `ms`, read as if it were UTC. */
function wall(ms: number): number {
  const p: Record<string, number> = {};
  for (const { type, value } of PARTS.formatToParts(new Date(ms))) if (type !== 'literal') p[type] = Number(value);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
}

/** The Toronto day (YYYY-MM-DD) that holds `ms`. */
export function dayOf(ms: number): string {
  return new Date(wall(ms)).toISOString().slice(0, 10);
}

export const isDay = (s: string | null | undefined): s is string =>
  typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(`${s}T00:00:00Z`));

/** The instant (ms) a Toronto day starts. Midnight always exists there: the clocks change at 2 a.m. */
export function dayStart(day: string): number {
  const utc = Date.parse(`${day}T00:00:00Z`);
  let t = utc - (wall(utc) - utc);
  t = utc - (wall(t) - t); // once more, in case the first guess fell on the other side of a clock change
  return t;
}

/** `day` moved by `n` days (calendar days, so a 23- or 25-hour day is still one). */
export function addDays(day: string, n: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
}

/** Every day from `from` to `to`, both included. */
export function daysBetween(from: string, to: string): string[] {
  const out: string[] = [];
  for (let d = from; d <= to && out.length < 1000; d = addDays(d, 1)) out.push(d);
  return out;
}
