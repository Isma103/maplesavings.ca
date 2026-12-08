// The Worker's own counters (table `health`, one row per UTC hour): what arrived, what was refused
// and why, and what the database was asked to do. Counts only: no payload, no address, no user agent.
//
// They are kept in memory and written at most once every FLUSH_MS (one row written per write),
// riding along with a batch when one is being stored, so the counters never cost more than a few
// percent of the day's free writes. The same counters tell the Worker how much of the free plan's
// daily writes are used, which decides how much detail it stores (collect.ts, LEVELS).
import type { D1Database, D1PreparedStatement, D1Result } from './d1';

export const COUNTERS = [
  'req', 'ok', 'ev', 'ref',
  'rej_bot', 'rej_origin', 'rej_size', 'rej_json', 'rej_version', 'rej_shape', 'rej_empty', 'rej_method',
  'skipped', 'trimmed', 'errors', 'v_cur', 'v_old', 'dc', 'w', 'r', 'dash',
] as const;
export type Counter = (typeof COUNTERS)[number];

/** Cloudflare's Workers Free plan, per day (UTC), checked against its documentation on 2026-12-08:
 *  developers.cloudflare.com/workers/platform/limits/ and /d1/platform/pricing/. */
export const FREE = { requests: 100_000, rowsWritten: 100_000, rowsRead: 5_000_000, storageBytes: 5_000_000_000 } as const;

export const HOUR_MS = 3_600_000;
/** Counters are written at most this often per Worker instance. */
export const FLUSH_MS = 10_000;
/** ... and this often once 60% of the day's writes are used. */
export const FLUSH_SAVING_MS = 120_000;
/** How long a reading of the day's usage is trusted. */
export const USAGE_TTL_MS = 60_000;

export interface Usage { day: number; w: number; r: number; req: number; at: number }
export interface Tally {
  pending: Partial<Record<Counter, number>>;
  /** Time of the last batch stored, not yet written. */
  last: number;
  flushedAt: number;
  usage: Usage;
  timer: boolean;
}
export const newTally = (): Tally => ({ pending: {}, last: 0, flushedAt: 0, usage: { day: -1, w: 0, r: 0, req: 0, at: 0 }, timer: false });

export function bump(t: Tally, key: Counter, n = 1): void {
  if (n) t.pending[key] = (t.pending[key] ?? 0) + n;
}

const utcDay = (now: number) => Math.floor(now / 86_400_000);

/** Rows written today, as far as this instance knows: the last reading plus what it has done since. */
export function writesToday(t: Tally, now: number): number {
  return (t.usage.day === utcDay(now) ? t.usage.w : 0) + (t.pending.w ?? 0);
}

/**
 * How much to store, from the share of the day's free writes already used:
 * 0 everything; 1 (from 60%) the funnel and referral clicks, without the detail and without updates
 * that change nothing in the funnel; 2 (from 90%) only batches with a referral click or a completion.
 */
export function levelFor(written: number): 0 | 1 | 2 {
  if (written >= FREE.rowsWritten * 0.9) return 2;
  if (written >= FREE.rowsWritten * 0.6) return 1;
  return 0;
}

/** Whether the counters should ride along with the batch being stored now. */
export function flushDue(t: Tally, now: number): boolean {
  const every = levelFor(writesToday(t, now)) > 0 ? FLUSH_SAVING_MS : FLUSH_MS;
  return now - t.flushedAt >= every;
}

/** The statement that adds the pending counters to the current hour's row, or null when there are none.
 *  The pending counts are handed over to the caller: give them back with `restore` if the write fails. */
export function flushStatement(db: D1Database, t: Tally, now: number): { statement: D1PreparedStatement; taken: Tally['pending']; last: number } | null {
  const keys = COUNTERS.filter((k) => t.pending[k]);
  if (!keys.length && !t.last) return null;
  const taken = t.pending;
  const last = t.last;
  t.pending = {};
  t.last = 0;
  t.flushedAt = now;
  const cols = ['hour', ...keys, 'last'];
  const sql = `INSERT INTO health (${cols.join(', ')}) VALUES (${cols.map((_, i) => `?${i + 1}`).join(', ')})
    ON CONFLICT(hour) DO UPDATE SET ${keys.map((k) => `${k} = ${k} + excluded.${k}`).join(', ')}${keys.length ? ', ' : ''}last = MAX(last, excluded.last)`;
  return { statement: db.prepare(sql).bind(Math.floor(now / HOUR_MS), ...keys.map((k) => taken[k]), last), taken, last };
}
export function restore(t: Tally, taken: Tally['pending'], last: number): void {
  for (const k of COUNTERS) if (taken[k]) bump(t, k, taken[k]);
  t.last = Math.max(t.last, last);
}

/** Today's totals (UTC day, as Cloudflare counts its free limits). */
export function usageStatement(db: D1Database, now: number): D1PreparedStatement {
  return db.prepare('SELECT COALESCE(SUM(w), 0) AS w, COALESCE(SUM(r), 0) AS r, COALESCE(SUM(req + dash), 0) AS req FROM health WHERE hour >= ?1')
    .bind(utcDay(now) * 24);
}
export function readUsage(t: Tally, result: D1Result | undefined, now: number): void {
  const row = result?.results?.[0] as { w?: number; r?: number; req?: number } | undefined;
  if (!row) return;
  t.usage = { day: utcDay(now), w: Number(row.w) || 0, r: Number(row.r) || 0, req: Number(row.req) || 0, at: now };
}
export const usageStale = (t: Tally, now: number) => t.usage.day !== utcDay(now) || now - t.usage.at > USAGE_TTL_MS;

/** Adds what a batch of statements read and wrote to the counters. */
export function countRows(t: Tally, results: D1Result[]): void {
  let w = 0;
  let r = 0;
  for (const res of results) {
    w += res.meta?.rows_written ?? 0;
    r += res.meta?.rows_read ?? 0;
  }
  bump(t, 'w', w);
  bump(t, 'r', r);
}

/** Writes the pending counters on their own (when no batch is going to carry them). Never throws. */
export async function flushNow(db: D1Database, t: Tally, now: number): Promise<void> {
  const f = flushStatement(db, t, now);
  if (!f) return;
  try {
    const res = await db.batch([f.statement]);
    // The write itself is one row; count it for the next flush
    bump(t, 'w', res[0]?.meta?.rows_written ?? 1);
  } catch {
    restore(t, f.taken, f.last);
  }
}

// ---- The health panel ----

export interface HealthRow extends Record<Counter, number> { hour: number; last: number }
export interface HealthReport {
  now: number;
  /** Time of the last batch stored (ms), 0 if none in the window. */
  last: number;
  /** ok, watch (nothing for 24 h), silent (nothing for 48 h), new (nothing recorded yet). */
  status: 'ok' | 'watch' | 'silent' | 'new';
  hoursSinceLast: number | null;
  /** The last 48 hours, oldest first. */
  hourly: { hour: number; req: number; ok: number; ev: number; rejected: number }[];
  /** The last 14 days (Toronto days are not used here: these are UTC days, as Cloudflare counts). */
  daily: (Record<Counter, number> & { day: string; rejected: number })[];
  /** Today (UTC) against the free plan. */
  usage: { requests: number; rowsWritten: number; rowsRead: number; storageBytes: number; level: 0 | 1 | 2; limits: typeof FREE; resetsInMin: number };
  /** Rejections over the 14 days, by reason. */
  rejected: Record<string, number>;
  versions: { current: number; older: number; refused: number };
  errors: number;
  skipped: number;
  trimmed: number;
}

const REJECTS = ['rej_bot', 'rej_origin', 'rej_size', 'rej_json', 'rej_version', 'rej_shape', 'rej_empty', 'rej_method'] as const;

/** Builds the health panel's numbers from the counter rows of the last 14 days. */
export function healthReport(rows: HealthRow[], now: number, storageBytes: number, pending: Tally['pending'] = {}): HealthReport {
  const zero = () => Object.fromEntries(COUNTERS.map((k) => [k, 0])) as Record<Counter, number>;
  const nowHour = Math.floor(now / HOUR_MS);
  const byHour = new Map(rows.map((r) => [r.hour, r]));
  const rejectedOf = (r: Partial<Record<Counter, number>>) => REJECTS.reduce((n, k) => n + (r[k] ?? 0), 0);

  const hourly = [];
  for (let h = nowHour - 47; h <= nowHour; h++) {
    const r = byHour.get(h);
    hourly.push({ hour: h, req: r?.req ?? 0, ok: r?.ok ?? 0, ev: r?.ev ?? 0, rejected: r ? rejectedOf(r) : 0 });
  }

  const today = utcDay(now);
  const days = new Map<number, Record<Counter, number>>();
  for (let d = today - 13; d <= today; d++) days.set(d, zero());
  let last = 0;
  for (const r of rows) {
    last = Math.max(last, r.last ?? 0);
    const d = days.get(Math.floor(r.hour / 24));
    if (d) for (const k of COUNTERS) d[k] += r[k] ?? 0;
  }
  // What this instance has counted and not yet written belongs to today
  const t = days.get(today)!;
  for (const k of COUNTERS) t[k] += pending[k] ?? 0;

  const daily = [...days.entries()].map(([d, c]) => ({ day: new Date(d * 86_400_000).toISOString().slice(0, 10), ...c, rejected: rejectedOf(c) }));
  const sum = (k: Counter) => daily.reduce((n, d) => n + d[k], 0);
  const hoursSinceLast = last ? Math.max(0, (now - last) / HOUR_MS) : null;
  return {
    now, last,
    status: hoursSinceLast === null ? 'new' : hoursSinceLast >= 48 ? 'silent' : hoursSinceLast >= 24 ? 'watch' : 'ok',
    hoursSinceLast: hoursSinceLast === null ? null : Math.round(hoursSinceLast * 10) / 10,
    hourly, daily,
    usage: {
      requests: t.req + t.dash, rowsWritten: t.w, rowsRead: t.r, storageBytes, level: levelFor(t.w), limits: FREE,
      resetsInMin: Math.ceil(((today + 1) * 86_400_000 - now) / 60_000),
    },
    rejected: Object.fromEntries(REJECTS.map((k) => [k.slice(4), sum(k)])),
    versions: { current: sum('v_cur'), older: sum('v_old'), refused: sum('rej_version') },
    errors: sum('errors'), skipped: sum('skipped'), trimmed: sum('trimmed'),
  };
}

export async function loadHealth(db: D1Database, t: Tally, now: number): Promise<{ report: HealthReport; results: D1Result[] }> {
  const from = (utcDay(now) - 13) * 24;
  const results = await db.batch([db.prepare('SELECT * FROM health WHERE hour >= ?1 ORDER BY hour').bind(from)]);
  const rows = (results[0]?.results ?? []) as unknown as HealthRow[];
  return { report: healthReport(rows, now, results[0]?.meta?.size_after ?? 0, t.pending), results };
}
