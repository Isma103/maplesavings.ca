// The dashboard's reports: one SQL statement each, all run in one D1 batch. The aggregation happens
// in SQL so the Worker's CPU time stays small (10 ms on the free plan).
//
// Parameters, the same for every statement: ?1 from (ms), ?2 to (ms, exclusive), ?3 the viewer's
// offset from UTC in seconds (for grouping by local day), ?4 1 to include suspected bots.
// A visit belongs to the range when it started in it; events are read up to a day past the end so
// a visit that runs over midnight stays whole.
import type { D1Database } from './d1';

/** Visits in range. Suspected bots (one page, under 1 s active, no interaction) are left out unless ?4 = 1. */
const S = `s AS (
  SELECT * FROM sessions
  WHERE started >= ?1 AND started < ?2
    AND (?4 = 1 OR NOT (pages <= 1 AND active_ms < 1000 AND interactions = 0))
)`;
const BOUNCE = '(pages = 1 AND active_ms < 10000 AND interactions = 0)';
/** Events of one or more names, from visits in range, through the (name, ts) index. */
const EV = (names: string[]) =>
  `e.name IN (${names.map((n) => `'${n}'`).join(', ')}) AND e.ts >= ?1 AND e.ts < ?2 + 86400000 AND e.sid IN (SELECT sid FROM s)`;
const J = (field: string) => `json_extract(e.props, '$.${field}')`;

export const REPORTS: Record<string, string> = {
  totals: `WITH ${S}
    SELECT COUNT(*) AS sessions, COALESCE(SUM(pages), 0) AS pageviews,
      COALESCE(SUM(referrals), 0) AS referral_clicks, COALESCE(SUM(referrals > 0), 0) AS sessions_with_click,
      COALESCE(SUM(${BOUNCE}), 0) AS bounces, COALESCE(SUM(completed), 0) AS sessions_completed,
      ROUND(COALESCE(AVG(active_ms), 0) / 1000.0, 1) AS avg_active_s,
      (SELECT COUNT(*) FROM sessions WHERE started >= ?1 AND started < ?2
         AND pages <= 1 AND active_ms < 1000 AND interactions = 0) AS suspected_bots
    FROM s`,

  daily: `WITH ${S}
    SELECT date(started / 1000 + ?3, 'unixepoch') AS day, COUNT(*) AS sessions, SUM(pages) AS pageviews,
      SUM(referrals) AS referral_clicks, SUM(referrals > 0) AS sessions_with_click, SUM(${BOUNCE}) AS bounces
    FROM s GROUP BY day ORDER BY day`,

  sources: `WITH ${S}
    SELECT COALESCE(utm_source, ref_host, '(direct)') AS source, COALESCE(utm_medium, '') AS medium,
      COALESCE(utm_campaign, '') AS campaign, COALESCE(utm_content, '') AS content, COUNT(*) AS sessions, SUM(pages) AS pageviews,
      SUM(completed) AS sessions_completed, SUM(referrals > 0) AS sessions_with_click, SUM(referrals) AS referral_clicks,
      SUM(${BOUNCE}) AS bounces
    FROM s GROUP BY 1, 2, 3, 4 ORDER BY sessions DESC LIMIT 100`,

  landing: `WITH ${S}
    SELECT COALESCE(landing, '(unknown)') AS landing, COUNT(*) AS sessions, SUM(referrals > 0) AS sessions_with_click,
      SUM(referrals) AS referral_clicks, SUM(${BOUNCE}) AS bounces
    FROM s GROUP BY 1 ORDER BY sessions DESC LIMIT 100`,

  devices: `WITH ${S}
    SELECT COALESCE(device, '?') AS device, COALESCE(browser, '?') AS browser, COALESCE(os, '?') AS os,
      COUNT(*) AS sessions, SUM(referrals > 0) AS sessions_with_click, SUM(referrals) AS referral_clicks, SUM(${BOUNCE}) AS bounces
    FROM s GROUP BY 1, 2, 3 ORDER BY sessions DESC LIMIT 100`,

  geo: `WITH ${S}
    SELECT COALESCE(country, '?') AS country, COALESCE(region, '?') AS region, COUNT(*) AS sessions,
      SUM(referrals > 0) AS sessions_with_click
    FROM s GROUP BY 1, 2 ORDER BY sessions DESC LIMIT 100`,

  pages: `WITH ${S}
    SELECT p.path, p.tool, COUNT(*) AS views, ROUND(AVG(COALESCE(p.active_ms, 0)) / 1000.0, 1) AS avg_active_s,
      SUM(p.pv = s.exit_pv) AS exits, SUM(COALESCE(p.referrals, 0) > 0) AS views_with_click,
      SUM(COALESCE(p.scroll_max, 0) >= 25) AS scroll_25, SUM(COALESCE(p.scroll_max, 0) >= 50) AS scroll_50,
      SUM(COALESCE(p.scroll_max, 0) >= 75) AS scroll_75, SUM(COALESCE(p.scroll_max, 0) >= 100) AS scroll_100
    FROM pageviews p JOIN s ON s.sid = p.sid
    GROUP BY p.path, p.tool ORDER BY views DESC LIMIT 200`,

  funnel: `WITH ${S},
    pv AS (SELECT p.sid, p.pv, p.path, p.tool FROM pageviews p JOIN s ON s.sid = p.sid),
    ev AS (
      SELECT e.sid, e.pv,
        MAX(e.name = 'calculator_viewed') AS viewed, MAX(e.name = 'calculator_started') AS started,
        MAX(e.name = 'answer_valid') AS valid, MAX(e.name = 'calculator_completed') AS completed,
        MAX(e.name = 'result_seen') AS result_seen, MAX(e.name = 'cta_seen') AS cta_seen,
        MAX(e.name = 'referral_click') AS clicked
      FROM events e
      WHERE ${EV(['calculator_viewed', 'calculator_started', 'answer_valid', 'calculator_completed', 'result_seen', 'cta_seen', 'referral_click'])}
      GROUP BY e.sid, e.pv
    )
    SELECT pv.tool, pv.path, COUNT(*) AS views, SUM(COALESCE(ev.viewed, 0)) AS calculator_viewed,
      SUM(COALESCE(ev.started, 0)) AS calculator_started, SUM(COALESCE(ev.valid, 0)) AS answer_valid,
      SUM(COALESCE(ev.completed, 0)) AS calculator_completed, SUM(COALESCE(ev.result_seen, 0)) AS result_seen,
      SUM(COALESCE(ev.cta_seen, 0)) AS cta_seen, SUM(COALESCE(ev.clicked, 0)) AS referral_click
    FROM pv LEFT JOIN ev ON ev.sid = pv.sid AND ev.pv = pv.pv
    GROUP BY pv.tool, pv.path ORDER BY pv.tool, views DESC`,

  effort: `WITH ${S}
    SELECT p.tool, SUM(COALESCE(p.started, 0)) AS started, SUM(COALESCE(p.completed, 0)) AS completed,
      ROUND(AVG(CASE WHEN p.started = 1 THEN p.fields END), 1) AS avg_fields_used,
      ROUND(AVG(CASE WHEN p.completed = 1 THEN p.answers END), 1) AS avg_answers,
      ROUND(AVG(CASE WHEN p.started = 1 THEN p.active_ms END) / 1000.0, 1) AS avg_active_s
    FROM pageviews p JOIN s ON s.sid = p.sid
    WHERE p.tool NOT IN ('none', 'guide')
    GROUP BY p.tool ORDER BY started DESC`,

  placements: `WITH ${S}
    SELECT e.path, ${J('placement')} AS placement, SUM(e.name = 'cta_seen') AS seen, SUM(e.name = 'referral_click') AS clicks
    FROM events e WHERE ${EV(['cta_seen', 'referral_click'])}
    GROUP BY 1, 2 ORDER BY clicks DESC, seen DESC LIMIT 200`,

  referral_context: `WITH ${S}
    SELECT ${J('placement')} AS placement, COUNT(*) AS clicks, ROUND(AVG(${J('scroll')})) AS avg_scroll_pct,
      ROUND(AVG(${J('active_ms')}) / 1000.0, 1) AS avg_active_on_page_s,
      ROUND(AVG(${J('since_start_ms')}) / 1000.0, 1) AS avg_time_on_site_s, ROUND(AVG(${J('page_n')}), 1) AS avg_page_n,
      SUM(${J('started')}) AS had_started, SUM(${J('completed')}) AS had_answer,
      SUM(${J('result_seen')}) AS saw_result_here, SUM(${J('visit_result_seen')}) AS saw_result_this_visit
    FROM events e WHERE ${EV(['referral_click'])}
    GROUP BY 1 ORDER BY clicks DESC`,

  clicks: `WITH ${S}
    SELECT e.path, ${J('target')} AS target, ${J('section')} AS section, ${J('kind')} AS kind, COUNT(*) AS clicks,
      SUM(${J('rage')}) AS rage, SUM(${J('dead')}) AS dead
    FROM events e WHERE ${EV(['click'])}
    GROUP BY 1, 2, 3, 4 ORDER BY clicks DESC LIMIT 200`,

  frustration: `WITH ${S}
    SELECT e.path, ${J('target')} AS target, ${J('section')} AS section, SUM(${J('rage')}) AS rage, SUM(${J('dead')}) AS dead
    FROM events e WHERE ${EV(['click'])}
    GROUP BY 1, 2, 3 HAVING rage > 0 OR dead > 0 ORDER BY rage DESC, dead DESC LIMIT 100`,

  outbound: `WITH ${S}
    SELECT ${J('host')} AS host, ${J('path')} AS link_path, e.path AS from_page, COUNT(*) AS clicks
    FROM events e WHERE ${EV(['outbound_click'])}
    GROUP BY 1, 2, 3 ORDER BY clicks DESC LIMIT 100`,

  exits: `WITH ${S}
    SELECT p.path, COALESCE(p.section, '(unknown)') AS last_section, COUNT(*) AS exits, SUM(s.pages = 1 AND s.active_ms < 10000 AND s.interactions = 0) AS bounces
    FROM s JOIN pageviews p ON p.sid = s.sid AND p.pv = s.exit_pv
    GROUP BY 1, 2 ORDER BY exits DESC LIMIT 200`,

  exit_actions: `WITH ${S}
    SELECT p.path, COALESCE(p.last_action, 'none') AS last_action, COALESCE(p.last_target, '') AS last_target, COUNT(*) AS exits
    FROM s JOIN pageviews p ON p.sid = s.sid AND p.pv = s.exit_pv
    GROUP BY 1, 2, 3 ORDER BY exits DESC LIMIT 100`,

  abandon: `WITH ${S}
    SELECT p.tool, CASE WHEN COALESCE(p.completed, 0) = 1 THEN 'after an answer' ELSE 'before an answer' END AS stage,
      COALESCE(p.last_field, '(none)') AS last_field, COUNT(*) AS pageviews
    FROM pageviews p JOIN s ON s.sid = p.sid
    WHERE p.started = 1 AND COALESCE(p.referrals, 0) = 0
    GROUP BY 1, 2, 3 ORDER BY p.tool, pageviews DESC LIMIT 300`,

  fields: `WITH ${S}
    SELECT e.tool, ${J('form')} AS form, ${J('field')} AS field, COUNT(*) AS pageviews, ROUND(AVG(${J('order')}), 1) AS avg_order
    FROM events e WHERE ${EV(['field_edit'])}
    GROUP BY 1, 2, 3 ORDER BY e.tool, pageviews DESC LIMIT 300`,

  validation: `WITH ${S}
    SELECT e.tool, COALESCE(${J('field')}, '(answer)') AS field, COALESCE(${J('kind')}, 'prompt') AS kind, COUNT(*) AS shown
    FROM events e WHERE ${EV(['validation_shown', 'answer_prompt'])}
    GROUP BY 1, 2, 3 ORDER BY shown DESC LIMIT 200`,

  sections: `WITH ${S}
    SELECT e.path, ${J('section')} AS section, COUNT(*) AS pageviews
    FROM events e WHERE ${EV(['section_seen'])}
    GROUP BY 1, 2 ORDER BY e.path, pageviews DESC LIMIT 1000`,
};

export interface Range { from: number; to: number; tz: number; bots: 0 | 1 }

/** Reads `from`, `to` (YYYY-MM-DD, local to the viewer), `tz` (minutes east of UTC) and `bots`. */
export function rangeFrom(q: URLSearchParams, now: number): Range | null {
  const tz = Number(q.get('tz') ?? '0');
  if (!Number.isInteger(tz) || tz < -840 || tz > 840) return null;
  const day = (s: string | null) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? Date.parse(`${s}T00:00:00Z`) : NaN);
  const offset = tz * 60 * 1000;
  const to = q.get('to') ? day(q.get('to')) + 86400000 - offset : now;
  const from = q.get('from') ? day(q.get('from')) - offset : to - 28 * 86400000;
  if (!Number.isFinite(from) || !Number.isFinite(to) || from >= to || to - from > 800 * 86400000) return null;
  return { from, to, tz: tz * 60, bots: q.get('bots') === '1' ? 1 : 0 };
}

export async function runReports(db: D1Database, r: Range) {
  const names = Object.keys(REPORTS);
  const results = await db.batch(names.map((n) => db.prepare(REPORTS[n]).bind(r.from, r.to, r.tz, r.bots)));
  const out: Record<string, unknown> = {};
  let rowsRead = 0;
  names.forEach((n, i) => {
    out[n] = results[i].results;
    rowsRead += results[i].meta?.rows_read ?? 0;
  });
  return { range: r, reports: out, rowsRead };
}
