// POST /api/collect: one batch of events from src/scripts/track.ts, checked against src/lib/track.ts
// and written to D1 in one transaction. The answer is always 204, whatever happens, so the page can
// never tell (or be slowed by) whether anything was stored.
//
// Storage (migrations/0002_lean.sql): a batch is one write to its page view's row, plus two the first
// time a visit is seen. The page view's row carries its summary, its funnel steps as bit flags and
// its detail (clicks, regions seen, fields used...) as text, so no event has a row of its own.
import { MAX_EVENTS_PER_PAGE, SCHEMA_VERSION, readEnvelope, type Envelope, type Props } from '../../../src/lib/track';
import type { CfProps, D1Database, D1PreparedStatement } from './d1';
import { bump, countRows, flushDue, flushStatement, levelFor, readUsage, restore, usageStale, usageStatement, writesToday, type Tally } from './health';
import { browserOf, isBot, osOf } from './ua';

export interface RequestFacts {
  origin: string | null;
  referer: string | null;
  ua: string | null;
  cf: CfProps | undefined;
}

/** Why a request is turned away before its body is read: a known bot, or not from our own pages. */
export function refusal(facts: RequestFacts, allowedOrigin: string): 'bot' | 'origin' | null {
  if (isBot(facts.ua)) return 'bot';
  if (facts.origin) return facts.origin === allowedOrigin ? null : 'origin';
  return facts.referer && (facts.referer === allowedOrigin || facts.referer.startsWith(`${allowedOrigin}/`)) ? null : 'origin';
}
export const acceptable = (facts: RequestFacts, allowedOrigin: string) => refusal(facts, allowedOrigin) === null;

/**
 * Networks that rent out servers, not home or phone connections: a request from one is far more
 * likely a script than a person. Only the yes or no is kept (visits.dc); the number is dropped.
 * Left out on purpose: Cloudflare (13335), Akamai (36183) and Fastly (54113), which carry iCloud
 * Private Relay and WARP, so real people; and Google's own network (15169).
 * In order: Amazon (2), Google Cloud, Microsoft Azure, DigitalOcean, OVH, Hetzner, Linode, Vultr,
 * Contabo, Scaleway, Oracle Cloud, Alibaba Cloud (2), Tencent Cloud (2), Huawei Cloud.
 */
export const DC_ASNS: ReadonlySet<number> = new Set([
  16509, 14618, 396982, 8075, 14061, 16276, 24940, 63949, 20473, 51167, 12876, 31898, 45102, 37963, 132203, 45090, 136907,
]);
const fromDataCentre = (cf: CfProps | undefined) => typeof cf?.asn === 'number' && DC_ASNS.has(cf.asn);

/** Funnel steps as bit flags in views.funnel. */
export const STEP: Record<string, number> = {
  calculator_viewed: 1, calculator_started: 2, answer_valid: 4, calculator_completed: 8, result_seen: 16,
  cta_seen: 32, referral_click: 64, plan_viewed: 128, answer_prompt: 256,
};
/** Events kept one by one in views.detail. Everything else is a flag or part of the summary. */
const DETAIL = new Set(['click', 'section_seen', 'field_edit', 'outbound_click', 'referral_click', 'cta_seen', 'js_error']);
/** Summary columns, in the order they are bound. The latest summary of a page view wins. */
const SUMMARY = ['active_ms', 'scroll_max', 'section', 'last_action', 'last_target', 'last_field', 'fields', 'edits', 'answers',
  'clicks', 'interactions', 'input', 'lcp', 'inp', 'cls', 'errors'] as const;

const str = (v: unknown) => (typeof v === 'string' ? v : null);
const num = (v: unknown) => (typeof v === 'number' ? v : null);
const code = (v: string | undefined, re: RegExp) => (v && re.test(v) ? v : null);

const VISIT_COLS = ['sid', 'started', 'landing', 'ref_host', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term',
  'device', 'vw', 'vh', 'lang', 'country', 'region', 'browser', 'os', 'dc', 'v'];
const VISIT_SQL = `INSERT INTO visits (${VISIT_COLS.join(', ')}) VALUES (${VISIT_COLS.map((_, i) => `?${i + 1}`).join(', ')})
  ON CONFLICT(sid) DO UPDATE SET landing = excluded.landing, ref_host = excluded.ref_host, utm_source = excluded.utm_source,
    utm_medium = excluded.utm_medium, utm_campaign = excluded.utm_campaign, utm_content = excluded.utm_content,
    utm_term = excluded.utm_term, device = excluded.device, vw = excluded.vw, vh = excluded.vh, lang = excluded.lang,
    started = MIN(visits.started, excluded.started)
  WHERE visits.landing IS NULL AND excluded.landing IS NOT NULL`;

const VIEW_COLS = ['sid', 'pv', 'n', 'ts', 'path', 'tool', 'ref', 'from_path', 'ref_host', ...SUMMARY, 'referrals', 'funnel', 'events', 'detail'];
const P = (name: string) => `?${VIEW_COLS.indexOf(name) + 1}`;
const CLICKS = `?${VIEW_COLS.length + 1}`; // referral clicks in this batch
const LEVEL = `?${VIEW_COLS.length + 2}`; // 0: always write; 1 or 2: only when the funnel moves
const NEWER = '(excluded.active_ms IS NOT NULL AND excluded.active_ms >= COALESCE(views.active_ms, -1))';
/** The page view's detail once this batch is added to it. */
const MERGED = `CASE WHEN views.events >= ${MAX_EVENTS_PER_PAGE} OR excluded.detail = '' THEN views.detail
                  WHEN views.detail = '' THEN excluded.detail ELSE views.detail || ',' || excluded.detail END`;
const CLICK_MARK = '["referral_click"';
const VIEW_SQL = `INSERT INTO views (${VIEW_COLS.join(', ')}) VALUES (${VIEW_COLS.map((c) => P(c)).join(', ')})
  ON CONFLICT(sid, pv) DO UPDATE SET
    ts = MIN(views.ts, excluded.ts),
    ref = COALESCE(views.ref, excluded.ref), from_path = COALESCE(views.from_path, excluded.from_path),
    ref_host = COALESCE(views.ref_host, excluded.ref_host),
    ${SUMMARY.map((c) => `${c} = CASE WHEN ${NEWER} THEN excluded.${c} ELSE views.${c} END`).join(',\n    ')},
    -- The largest of: what was known, the page's own count in this batch's summary, and the clicks
    -- now in the detail. Never a sum: the batch sent on leaving can arrive before the click's own.
    referrals = MAX(COALESCE(views.referrals, 0), COALESCE(excluded.referrals, 0),
      (length(${MERGED}) - length(replace(${MERGED}, '${CLICK_MARK}', ''))) / ${CLICK_MARK.length}),
    funnel = views.funnel | excluded.funnel,
    events = views.events + CASE WHEN views.events < ${MAX_EVENTS_PER_PAGE} THEN excluded.events ELSE 0 END,
    detail = ${MERGED}
  WHERE ${LEVEL} = 0 OR (views.funnel | excluded.funnel) != views.funnel OR ${CLICKS} > 0
    OR (views.active_ms IS NULL AND excluded.active_ms IS NOT NULL)`;

export interface Plan { statements: D1PreparedStatement[]; trimmed: boolean; referrals: number }

/**
 * The statements that store one envelope, or null when the batch is left out to save the day's writes.
 * `now` is the Worker's clock in ms; `level` is how much to keep (health.ts, levelFor).
 */
export function planFor(db: D1Database, env: Envelope, facts: RequestFacts, now: number, level: 0 | 1 | 2 = 0): Plan | null {
  const { sid, pv, n, path, tool } = env;
  const at = (t: number) => now - Math.max(0, env.sent - t);
  let session: Props | null = null;
  let view: Props = {};
  let summary: Props | null = null;
  let funnel = 0;
  let referrals = 0;
  let completed = false;
  let trimmed = false;
  const detail: string[] = [];
  for (const [name, t, p] of env.ev) {
    if (name === 'session_start') session = p;
    else if (name === 'page_view') view = p;
    else if (name === 'page_summary') summary = p;
    else {
      funnel |= STEP[name] ?? 0;
      if (name === 'referral_click') referrals++;
      if (name === 'calculator_completed') completed = true;
      if (!DETAIL.has(name)) continue;
      if (level > 0 && name !== 'referral_click') { trimmed = true; continue; }
      // Where on the page a click landed is not kept (the v1 tracker still sends it)
      const kept: Props = { ...p };
      if (name === 'click') { delete kept.x; delete kept.y; }
      detail.push(JSON.stringify([name, t, kept]));
    }
  }
  if (level === 2 && !referrals && !completed) return null;
  if (summary) {
    funnel |= (summary.started ? 2 : 0) | (summary.completed ? 8 : 0) | (summary.result_seen ? 16 : 0) | (summary.cta_seen ? 32 : 0)
      | (Number(summary.referrals) > 0 ? 64 : 0);
  }

  const ua = facts.ua ?? '';
  const country = code(facts.cf?.country, /^[A-Z]{2}$/);
  const region = code(facts.cf?.regionCode, /^[A-Z0-9]{1,3}$/);
  const s = session;
  const visit = db.prepare(VISIT_SQL).bind(
    sid, at(0), s ? str(s.landing) ?? path : null, s ? str(s.ref_host) : null, s ? str(s.utm_source) : null, s ? str(s.utm_medium) : null,
    s ? str(s.utm_campaign) : null, s ? str(s.utm_content) : null, s ? str(s.utm_term) : null, s ? str(s.device) : null,
    s ? num(s.vw) : null, s ? num(s.vh) : null, s ? str(s.lang) : null, country, region, browserOf(ua), osOf(ua),
    fromDataCentre(facts.cf) ? 1 : 0, env.v,
  );
  const sum: Props = summary ?? {};
  const kept = (c: string) => (c === 'section' || c.startsWith('last_') ? str(sum[c]) : num(sum[c]));
  const viewRow = db.prepare(VIEW_SQL).bind(
    sid, pv, n, at(0), path, tool, str(view.ref), str(view.from), str(view.ref_host),
    ...SUMMARY.map(kept), Math.max(num(sum.referrals) ?? 0, referrals), funnel, detail.length, detail.join(','),
    referrals, level,
  );
  return { statements: [visit, viewRow], trimmed, referrals };
}

/** The statements alone, at full detail (tests and tools). */
export function statementsFor(db: D1Database, env: Envelope, facts: RequestFacts, now: number): D1PreparedStatement[] {
  return planFor(db, env, facts, now, 0)!.statements;
}

/**
 * Reads, checks and stores a request body, and counts what happened in `tally`. Never throws.
 * Returns the number of events accepted.
 */
export async function collect(db: D1Database, body: string, facts: RequestFacts, allowedOrigin: string, now: number, tally: Tally): Promise<number> {
  bump(tally, 'req');
  try {
    const refused = refusal(facts, allowedOrigin);
    if (refused) { bump(tally, refused === 'bot' ? 'rej_bot' : 'rej_origin'); return 0; }
    const env = readEnvelope(body);
    if (typeof env === 'string') { bump(tally, `rej_${env}`); return 0; }
    if (!env.ev.length) { bump(tally, 'rej_empty'); return 0; }
    const level = levelFor(writesToday(tally, now));
    // While writes are being saved, nothing from a hosting company's network is stored: those visits
    // are left out of every report anyway, and a flood of invented ones usually comes from there
    const plan = level > 0 && fromDataCentre(facts.cf) ? null : planFor(db, env, facts, now, level);
    if (!plan) { bump(tally, 'skipped'); return 0; }

    const counted = (sign: 1 | -1) => {
      bump(tally, 'ok', sign);
      bump(tally, 'ev', sign * env.ev.length);
      bump(tally, 'ref', sign * plan.referrals);
      bump(tally, env.v >= SCHEMA_VERSION ? 'v_cur' : 'v_old', sign);
      if (fromDataCentre(facts.cf)) bump(tally, 'dc', sign);
      if (plan.trimmed) bump(tally, 'trimmed', sign);
    };
    counted(1);
    const before = tally.last;
    tally.last = Math.max(tally.last, now);
    // The counters and a fresh reading of the day's usage ride along when they are due
    const statements = [...plan.statements];
    const flush = flushDue(tally, now) ? flushStatement(db, tally, now) : null;
    if (flush) statements.push(flush.statement);
    const wantUsage = usageStale(tally, now);
    if (wantUsage) statements.push(usageStatement(db, now));
    try {
      const results = await db.batch(statements);
      if (wantUsage) readUsage(tally, results[results.length - 1], now);
      countRows(tally, results);
    } catch {
      // Not stored after all: take the counts back, and remember the failure
      if (flush) restore(tally, flush.taken, before);
      else tally.last = before;
      counted(-1);
      bump(tally, 'errors');
      return 0;
    }
    return env.ev.length;
  } catch {
    bump(tally, 'errors');
    return 0;
  }
}

/** Retention: visits older than 13 months go, with their page views; the counters too. The daily
 *  totals, the notes and the sign-up counts stay. At most PURGE_VISITS visits a run, so a busy day a
 *  year ago can't use up a day's free writes: what is left goes the next day. */
export const RETENTION_MS = 400 * 24 * 60 * 60 * 1000;
export const PURGE_VISITS = 3000;
export function purgeStatements(db: D1Database, now: number): D1PreparedStatement[] {
  const cutoff = now - RETENTION_MS;
  const old = `SELECT sid FROM visits WHERE started < ?1 ORDER BY started LIMIT ${PURGE_VISITS}`;
  return [
    db.prepare(`DELETE FROM views WHERE sid IN (${old})`).bind(cutoff),
    db.prepare(`DELETE FROM visits WHERE sid IN (${old})`).bind(cutoff),
    db.prepare('DELETE FROM health WHERE hour < ?1').bind(Math.floor(cutoff / 3_600_000)),
  ];
}
