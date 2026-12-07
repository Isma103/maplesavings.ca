// POST /api/collect: one batch of events from src/scripts/track.ts, checked against src/lib/track.ts
// and written to D1 in one transaction. The answer is always 204, whatever happens, so the page can
// never tell (or be slowed by) whether anything was stored.
import { MAX_EVENTS_PER_PAGE, parseEnvelope, type Envelope } from '../../../src/lib/track';
import type { CfProps, D1Database, D1PreparedStatement } from './d1';
import { browserOf, isBot, osOf } from './ua';

export interface RequestFacts {
  origin: string | null;
  referer: string | null;
  ua: string | null;
  cf: CfProps | undefined;
}

/** Whether a request may be stored at all: from our own pages, and not from a known bot. */
export function acceptable(facts: RequestFacts, allowedOrigin: string): boolean {
  if (isBot(facts.ua)) return false;
  if (facts.origin) return facts.origin === allowedOrigin;
  return Boolean(facts.referer && (facts.referer === allowedOrigin || facts.referer.startsWith(`${allowedOrigin}/`)));
}

const str = (v: unknown) => (typeof v === 'string' ? v : null);
const num = (v: unknown) => (typeof v === 'number' ? v : null);
const code = (v: string | undefined, re: RegExp) => (v && re.test(v) ? v : null);

/** The statements that store one envelope. `now` is the Worker's clock in ms. */
export function statementsFor(db: D1Database, env: Envelope, facts: RequestFacts, now: number): D1PreparedStatement[] {
  const { sid, pv, n, path, tool } = env;
  const at = (t: number) => now - Math.max(0, env.sent - t);
  const ua = facts.ua ?? '';
  const country = code(facts.cf?.country, /^[A-Z]{2}$/);
  const region = code(facts.cf?.regionCode, /^[A-Z0-9]{1,3}$/);
  const out: D1PreparedStatement[] = [
    db.prepare('INSERT INTO sessions (sid, started, country, region, browser, os) VALUES (?1, ?2, ?3, ?4, ?5, ?6) ON CONFLICT(sid) DO NOTHING')
      .bind(sid, at(0), country, region, browserOf(ua), osOf(ua)),
    db.prepare('INSERT INTO pageviews (sid, pv, n, ts, path, tool) VALUES (?1, ?2, ?3, ?4, ?5, ?6) ON CONFLICT(sid, pv) DO NOTHING')
      .bind(sid, pv, n, at(0), path, tool),
  ];
  // A page view stores at most MAX_EVENTS_PER_PAGE events (give or take one batch), the browser's own
  // limit, so a forged client can't fill the free plan's daily writes from one page view.
  const room = `(SELECT events FROM pageviews WHERE sid = ?1 AND pv = ?2) < ${MAX_EVENTS_PER_PAGE}`;
  let stored = 0;
  for (const [name, t, p] of env.ev) {
    if (name === 'session_start') {
      out.push(db.prepare(
        `UPDATE sessions SET landing = ?2, ref_host = ?3, utm_source = ?4, utm_medium = ?5, utm_campaign = ?6,
           utm_content = ?7, utm_term = ?8, device = ?9, vw = ?10, vh = ?11, lang = ?12, started = MIN(started, ?13)
         WHERE sid = ?1 AND landing IS NULL`,
      ).bind(sid, str(p.landing) ?? path, str(p.ref_host), str(p.utm_source), str(p.utm_medium), str(p.utm_campaign),
        str(p.utm_content), str(p.utm_term), str(p.device), num(p.vw), num(p.vh), str(p.lang), at(t)));
    } else if (name === 'page_view') {
      out.push(db.prepare('UPDATE pageviews SET ref = ?3, from_path = ?4, ref_host = ?5 WHERE sid = ?1 AND pv = ?2')
        .bind(sid, pv, str(p.ref), str(p.from), str(p.ref_host)));
    } else if (name === 'page_summary') {
      out.push(db.prepare(
        `UPDATE pageviews SET active_ms = ?3, scroll_max = ?4, section = ?5, last_action = ?6, last_target = ?7,
           last_field = ?8, fields = ?9, edits = ?10, answers = ?11, clicks = ?12, interactions = ?13, referrals = ?14,
           started = ?15, completed = ?16, result_seen = ?17, cta_seen = ?18
         WHERE sid = ?1 AND pv = ?2`,
      ).bind(sid, pv, num(p.active_ms), num(p.scroll_max), str(p.section), str(p.last_action), str(p.last_target),
        str(p.last_field), num(p.fields), num(p.edits), num(p.answers), num(p.clicks), num(p.interactions), num(p.referrals),
        num(p.started), num(p.completed), num(p.result_seen), num(p.cta_seen)));
    } else {
      stored++;
      out.push(db.prepare(`INSERT INTO events (sid, pv, ts, path, tool, name, props) SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7 WHERE ${room}`)
        .bind(sid, pv, at(t), path, tool, name, JSON.stringify(p)));
      if (name === 'referral_click') out.push(db.prepare(`UPDATE sessions SET referrals = referrals + 1 WHERE sid = ?1 AND ${room}`).bind(sid, pv));
      if (name === 'calculator_completed') out.push(db.prepare('UPDATE sessions SET completed = 1 WHERE sid = ?1').bind(sid));
    }
  }
  if (stored) out.push(db.prepare('UPDATE pageviews SET events = events + ?3 WHERE sid = ?1 AND pv = ?2').bind(sid, pv, stored));
  out.push(db.prepare(
    `UPDATE sessions SET
       pages = (SELECT COUNT(*) FROM pageviews p WHERE p.sid = ?1),
       active_ms = (SELECT COALESCE(SUM(active_ms), 0) FROM pageviews p WHERE p.sid = ?1),
       interactions = (SELECT COALESCE(SUM(interactions), 0) FROM pageviews p WHERE p.sid = ?1),
       exit_pv = (SELECT pv FROM pageviews p WHERE p.sid = ?1 ORDER BY n DESC, ts DESC LIMIT 1)
     WHERE sid = ?1`,
  ).bind(sid));
  return out;
}

/** Reads, checks and stores a request body. Never throws. */
export async function collect(db: D1Database, body: string, facts: RequestFacts, allowedOrigin: string, now: number): Promise<number> {
  try {
    if (!acceptable(facts, allowedOrigin)) return 0;
    const env = parseEnvelope(body);
    if (!env || !env.ev.length) return 0;
    await db.batch(statementsFor(db, env, facts, now));
    return env.ev.length;
  } catch {
    return 0;
  }
}

/** Retention: everything older than 13 months goes, one event name at a time so the index is used. */
export const RETENTION_MS = 400 * 24 * 60 * 60 * 1000;
export function purgeStatements(db: D1Database, names: string[], now: number): D1PreparedStatement[] {
  const cutoff = now - RETENTION_MS;
  return [
    ...names.map((n) => db.prepare('DELETE FROM events WHERE name = ?1 AND ts < ?2').bind(n, cutoff)),
    db.prepare('DELETE FROM pageviews WHERE ts < ?1').bind(cutoff),
    db.prepare('DELETE FROM sessions WHERE started < ?1').bind(cutoff),
  ];
}
