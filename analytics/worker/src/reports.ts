// The reports behind the dashboard.
//
// D1 bills every row a query steps over (table rows, sorts, each entry of a page view's detail), so
// asking 30 questions of a month of visits on every dashboard load would spend the free plan's
// 5 million rows a day at a few hundred visits a day. Instead:
//  - a day is counted ONCE, by five statements that each read the day's visits a single time and
//    answer several reports together (COUNT_SQL below);
//  - for a day that has ended, the counts are kept in `agg` (one small row per report and key), and
//    the dashboard adds those rows up over its range: a few hundred rows a day, however busy it was;
//  - only the days not yet counted into `agg` (today, as a rule) are counted live, and that result
//    is reused for a minute.
// A day is a day in Toronto, and a visit belongs to the day it started. Suspected bots are left out
// of every report except `bots`, which says how many there were and why.
// Every statement is fixed text with bound parameters: nothing typed into the dashboard reaches SQL.
import type { D1Database, D1PreparedStatement, D1Result } from './d1';
import { addDays, dayOf, daysBetween, dayStart, isDay } from './tz';

/** How many number columns an `agg` row has (c1..c18). */
const N = 18;
const C = Array.from({ length: N }, (_, i) => `c${i + 1}`);
/** Key parts are joined by this character (U+001F), which no stored value can contain. */
const SEP = '\u001f';
const join = (...parts: string[]) => parts.join(' || char(31) || ');
const sum = (x: string) => `COALESCE(SUM(${x}), 0)`;
/** The expressions as c1, c2, ... with the unused columns set to 0. */
const cols = (exprs: string[]) => C.map((c, i) => `${exprs[i] ?? '0'} AS ${c}`).join(', ');
const nz = (x: string, or = "''") => `COALESCE(${x}, ${or})`;

const CALC = "tool NOT IN ('none', 'guide')";
/** Why a visit is left out, or NULL: it came from a hosting company's network; one page, nothing done,
 *  under a second; one page on a desktop where no pointer, key or wheel was used at all (tracker v2).
 *  A visit with a referral click is never left out by the last two: the click is what is measured. */
const BOT = `CASE WHEN v0.dc = 1 THEN 'network'
      WHEN COALESCE(a.pages, 0) <= 1 AND COALESCE(a.interactions, 0) = 0 AND COALESCE(a.active_ms, 0) < 1000 AND COALESCE(a.referrals, 0) = 0 THEN 'instant'
      WHEN COALESCE(a.pages, 0) <= 1 AND COALESCE(a.interactions, 0) = 0 AND v0.device = 'desktop' AND a.input = 0 AND COALESCE(a.referrals, 0) = 0 THEN 'no_input' END`;

const V0 = 'v0 AS (SELECT * FROM visits WHERE started >= ?1 AND started < ?2)';
/** The day's real visits, for the statements that count page views. */
const S = `${V0},
  a AS (SELECT w.sid, COUNT(*) AS pages, SUM(COALESCE(w.active_ms, 0)) AS active_ms, SUM(COALESCE(w.interactions, 0)) AS interactions,
      MAX(w.input) AS input, SUM(COALESCE(w.referrals, 0)) AS referrals FROM v0 JOIN views w ON w.sid = v0.sid GROUP BY w.sid),
  s AS (SELECT v0.sid, COALESCE(v0.device, '?') AS device, COALESCE(v0.browser, '?') AS browser,
      (a.pages = 1 AND a.active_ms < 10000 AND a.interactions = 0) AS bounce
    FROM v0 JOIN a ON a.sid = v0.sid WHERE (${BOT}) IS NULL)`;

const X = (field: string) => `(props ->> '${field}')`;
const BUCKET = `CASE WHEN ms < 30000 THEN '1. under 30 s' WHEN ms < 60000 THEN '2. 30 to 60 s' WHEN ms < 120000 THEN '3. 1 to 2 min'
      WHEN ms < 300000 THEN '4. 2 to 5 min' WHEN ms < 900000 THEN '5. 5 to 15 min' ELSE '6. over 15 min' END`;

/** At most this many keys per report and day are kept (the most frequent). */
const TOP = 300;
const capped = (inner: string) => `SELECT r, k, ${C.join(', ')} FROM (
    SELECT *, ROW_NUMBER() OVER (PARTITION BY r ORDER BY c1 DESC, k) AS rn FROM (${inner}) WHERE k IS NOT NULL
  ) WHERE rn <= ${TOP}`;

/**
 * The five statements that count a day (?1 its start, ?2 its end, in ms). Each gives rows of
 * (r, k, c1..c18): the report, the key, and the counts, whose meaning per report is in SHAPES below.
 */
export const COUNT_SQL: Record<string, string> = {
  // Visits. One pass, counted eight ways.
  visits: capped(`WITH ${V0},
    w AS (SELECT w.sid, w.path, w.tool, w.active_ms, w.interactions, w.referrals, w.funnel, w.input,
        ROW_NUMBER() OVER (PARTITION BY w.sid ORDER BY w.n, w.ts) AS k FROM v0 JOIN views w ON w.sid = v0.sid),
    a AS (SELECT sid, COUNT(*) AS pages, SUM(COALESCE(active_ms, 0)) AS active_ms, SUM(COALESCE(interactions, 0)) AS interactions,
        SUM(COALESCE(referrals, 0)) AS referrals, MAX((funnel & 2) > 0) AS began, MAX((funnel & 8) > 0) AS completed,
        MAX(input) AS input, MAX(${CALC}) AS reached,
        MAX(CASE WHEN k = 1 THEN path END) AS p1, MAX(CASE WHEN k = 2 THEN path END) AS p2, MAX(CASE WHEN k = 3 THEN path END) AS p3
      FROM w GROUP BY sid),
    sx AS (SELECT v0.*, COALESCE(a.pages, 0) AS pages, COALESCE(a.active_ms, 0) AS active_ms, COALESCE(a.interactions, 0) AS interactions,
        COALESCE(a.referrals, 0) AS referrals, COALESCE(a.began, 0) AS began, COALESCE(a.completed, 0) AS completed,
        COALESCE(a.reached, 0) AS reached, a.p1, a.p2, a.p3, ${BOT} AS bot
      FROM v0 LEFT JOIN a ON a.sid = v0.sid)
    SELECT j.value AS r, CASE j.value
        WHEN 'totals' THEN ''
        WHEN 'bots' THEN bot
        WHEN 'sources' THEN ${join("COALESCE(utm_source, ref_host, '(direct)')", nz('utm_medium'), nz('utm_campaign'), nz('utm_content'))}
        WHEN 'landing' THEN ${nz('landing', "'(unknown)'")}
        WHEN 'devices' THEN ${join(nz('device', "'?'"), nz('browser', "'?'"), nz('os', "'?'"))}
        WHEN 'device_types' THEN ${nz('device', "'?'")}
        WHEN 'geo' THEN ${join(nz('country', "'?'"), nz('region', "'?'"))}
        WHEN 'paths' THEN ${join(nz('p1', "'(unknown)'"), nz('p2', "'(left)'"), "CASE WHEN p2 IS NULL THEN '' ELSE COALESCE(p3, '(left)') END")}
      END AS k,
      ${cols(['COUNT(*)', sum('pages'), sum('pages = 1 AND active_ms < 10000 AND interactions = 0'), sum('began'), sum('completed'),
    sum('referrals > 0'), sum('referrals'), sum('active_ms'), sum('reached')])}
    FROM sx, json_each(CASE WHEN bot IS NULL THEN '["totals","sources","landing","devices","device_types","geo","paths"]' ELSE '["bots"]' END) j
    GROUP BY 1, 2`),

  // Page views. One pass: by page, by calculator and device, and how they ended.
  pages: capped(`WITH ${S},
    p AS (SELECT w.*, s.device, s.bounce, ROW_NUMBER() OVER (PARTITION BY w.sid ORDER BY w.n DESC, w.ts DESC) = 1 AS is_exit
      FROM s JOIN views w ON w.sid = s.sid)
    SELECT j.value AS r, CASE j.value
        WHEN 'pages' THEN ${join('p.path', 'tool')}
        WHEN 'funnel_devices' THEN ${join('tool', 'device')}
        WHEN 'exits' THEN ${join('p.path', nz('section', "'(unknown)'"))}
        WHEN 'exit_actions' THEN ${join('p.path', nz('last_action', "'none'"), nz('last_target'))}
        WHEN 'abandon' THEN ${join('tool', "CASE WHEN funnel & 8 THEN 'after an answer' ELSE 'before an answer' END", nz('last_field', "'(none)'"))}
      END AS k,
      ${cols(['COUNT(*)', sum('COALESCE(active_ms, 0)'), sum('is_exit'), sum('COALESCE(referrals, 0) > 0'),
    ...[25, 50, 75, 100].map((n) => sum(`COALESCE(scroll_max, 0) >= ${n}`)),
    ...[1, 2, 4, 8, 16, 32, 64, 128].map((b) => sum(`(funnel & ${b}) > 0`)),
    sum('is_exit AND bounce'), sum('(funnel & 256) > 0')])}
    FROM p, json_each('["pages"' || CASE WHEN ${CALC} THEN ',"funnel_devices"' ELSE '' END
      || CASE WHEN is_exit THEN ',"exits","exit_actions"' ELSE '' END
      || CASE WHEN (funnel & 2) > 0 AND COALESCE(referrals, 0) = 0 THEN ',"abandon"' ELSE '' END || ']') j
    GROUP BY 1, 2`),

  // What using a calculator took, and where a guide's readers went next.
  next: capped(`WITH ${S},
    q AS (SELECT w.path, w.tool, w.funnel, w.fields, w.answers, w.active_ms, w.referrals,
        LEAD(w.tool) OVER (PARTITION BY w.sid ORDER BY w.n, w.ts) AS next_tool,
        ROW_NUMBER() OVER (PARTITION BY w.sid ORDER BY w.n DESC, w.ts DESC) = 1 AS is_exit
      FROM s JOIN views w ON w.sid = s.sid)
    SELECT CASE WHEN tool = 'guide' THEN 'handoffs' ELSE 'effort' END AS r, CASE WHEN tool = 'guide' THEN path ELSE tool END AS k,
      ${cols(['COUNT(*)', sum('(funnel & 2) > 0'), sum('(funnel & 8) > 0'), sum('CASE WHEN funnel & 2 THEN fields END'),
    sum('CASE WHEN funnel & 8 THEN answers END'), sum('CASE WHEN funnel & 2 THEN active_ms END'),
    sum("NOT is_exit AND next_tool NOT IN ('none', 'guide')"), sum("NOT is_exit AND next_tool IN ('none', 'guide')"), sum('is_exit'),
    sum('COALESCE(referrals, 0) > 0')])}
    FROM q WHERE tool != 'none' GROUP BY 1, 2`),

  // Real-visitor speed per page and device type: how many page views were measured, and how many were
  // good or poor by Google's Core Web Vitals lines (LCP 2.5 s / 4 s, INP 200 / 500 ms, CLS 0.1 / 0.25).
  vitals: capped(`WITH ${S}
    SELECT 'vitals' AS r, ${join('w.path', 's.device')} AS k,
      ${cols(['COUNT(*)', sum('w.lcp IS NOT NULL'), sum('w.lcp <= 2500'), sum('w.lcp > 4000'), sum('w.inp IS NOT NULL'), sum('w.inp <= 200'),
    sum('w.inp > 500'), sum('w.cls IS NOT NULL'), sum('w.cls <= 100'), sum('w.cls > 250')])}
    FROM s JOIN views w ON w.sid = s.sid WHERE w.lcp IS NOT NULL OR w.inp IS NOT NULL OR w.cls IS NOT NULL
    GROUP BY 1, 2`),

  // The detail kept with each page view (clicks, fields, sections, buttons seen, errors): one pass.
  detail: capped(`WITH ${S},
    d AS (SELECT w.sid, w.path, w.tool, s.browser, j.value ->> 0 AS name, j.value -> 2 AS props
      FROM s JOIN views w ON w.sid = s.sid, json_each(CASE WHEN json_valid('[' || w.detail || ']') THEN '[' || w.detail || ']' ELSE '[]' END) j WHERE w.detail != ''),
    e AS (SELECT *, CAST(${nz(X('since_start_ms'), '0')} AS INTEGER) AS ms FROM d)
    SELECT CASE name WHEN 'click' THEN 'clicks' WHEN 'outbound_click' THEN 'outbound' WHEN 'section_seen' THEN 'sections'
        WHEN 'field_edit' THEN 'fields' WHEN 'validation_shown' THEN 'validation' WHEN 'cta_seen' THEN 'seen'
        WHEN 'referral_click' THEN 'refs' WHEN 'js_error' THEN 'errors' END AS r,
      CASE name
        WHEN 'click' THEN ${join('path', nz(X('target')), nz(X('section')), nz(X('kind')))}
        WHEN 'outbound_click' THEN ${join(nz(X('host')), nz(X('path')), 'path')}
        WHEN 'section_seen' THEN ${join('path', nz(X('section')))}
        WHEN 'field_edit' THEN ${join('tool', nz(X('form')), nz(X('field'), "'?'"))}
        WHEN 'validation_shown' THEN ${join('tool', nz(X('field'), "'?'"), nz(X('kind'), "'note'"))}
        WHEN 'cta_seen' THEN ${join('path', nz(X('placement')))}
        WHEN 'referral_click' THEN ${join('path', nz(X('placement')), BUCKET)}
        WHEN 'js_error' THEN ${join('path', 'browser', nz(X('kind')), nz(X('file')), nz(X('line'), '0'), nz(X('col'), '0'))}
      END AS k,
      ${cols(['COUNT(*)', sum(X('rage')), sum(X('dead')), sum(X('order')), sum(X('scroll')), sum(X('active_ms')), sum('ms'),
    sum(X('page_n')), sum(X('started')), sum(X('completed')), sum(X('result_seen')), sum(X('visit_result_seen')), 'COUNT(DISTINCT sid)'])}
    FROM e WHERE name IN ('click', 'outbound_click', 'section_seen', 'field_edit', 'validation_shown', 'cta_seen', 'referral_click', 'js_error')
    GROUP BY 1, 2`),
};
const GROUPS = Object.keys(COUNT_SQL);

/** A counted row: report, key parts, counts. */
export interface Counted { r: string; k: string; c: number[] }
type Raw = { r: string; k: string } & Record<string, number>;
const counted = (row: unknown): Counted => {
  const x = row as Raw;
  return { r: x.r, k: x.k, c: C.map((c) => Number(x[c]) || 0) };
};

const bounds = (day: string): [number, number] => [dayStart(day), dayStart(addDays(day, 1))];

/** Counts one day from the visits themselves, without storing anything. */
export const liveStatements = (db: D1Database, day: string): D1PreparedStatement[] =>
  GROUPS.map((g) => db.prepare(COUNT_SQL[g]).bind(...bounds(day)));

/** Counts one day into `agg`, replacing what was there, and marks it done. */
export function rollupStatements(db: D1Database, day: string, now: number): D1PreparedStatement[] {
  const [from, to] = bounds(day);
  return [
    db.prepare('DELETE FROM agg WHERE day = ?1').bind(day),
    ...GROUPS.map((g) => db.prepare(`INSERT INTO agg (day, r, k, ${C.join(', ')}) SELECT ?3, r, k, ${C.join(', ')} FROM (${COUNT_SQL[g]})`).bind(from, to, day)),
    db.prepare("INSERT INTO agg (day, r, k, c1) VALUES (?1, '_done', '', ?2)").bind(day, now),
  ];
}

/** A day is counted into `agg` once it has been over for this long (late batches have arrived). */
const SETTLE_MS = 2 * 3_600_000;
/** How many past days are looked at for one not yet counted. */
const LOOK_BACK = 3;
const settled = (day: string, now: number) => now >= dayStart(addDays(day, 1)) + SETTLE_MS;

const doneStatement = (db: D1Database, fromDay: string): D1PreparedStatement =>
  db.prepare("SELECT day FROM agg WHERE r = '_done' AND day >= ?1").bind(fromDay);

/** The oldest finished day of the last three that is not in `agg` yet: its statements, or none. */
export async function rollupDue(db: D1Database, now: number): Promise<{ day: string; statements: D1PreparedStatement[] } | null> {
  const today = dayOf(now);
  const have = new Set((await doneStatement(db, addDays(today, -LOOK_BACK)).all<{ day: string }>()).results.map((r) => r.day));
  for (let i = LOOK_BACK; i >= 1; i--) {
    const day = addDays(today, -i);
    if (!have.has(day) && settled(day, now)) return { day, statements: rollupStatements(db, day, now) };
  }
  return null;
}

// ---- From counted rows to the dashboard's tables ----

type Row = Record<string, string | number>;
interface Shape { keys: string[]; cols: (string | null)[] }
const VISIT_COLS = ['sessions', 'pageviews', 'bounces', 'sessions_started', 'sessions_completed', 'sessions_with_click', 'referral_clicks', 'active_ms', 'reached_a_calculator'];
const PAGE_COLS = ['views', 'active_ms', 'exits', 'views_with_click', 'scroll_25', 'scroll_50', 'scroll_75', 'scroll_100', 'calculator_viewed',
  'calculator_started', 'answer_valid', 'calculator_completed', 'result_seen', 'cta_seen', 'referral_click', 'plan_viewed', 'bounces', 'answer_prompt'];
/** What each counted report's key parts and columns mean. */
export const SHAPES: Record<string, Shape> = {
  totals: { keys: [], cols: VISIT_COLS },
  bots: { keys: ['reason'], cols: ['visits', 'pageviews', null, null, null, 'visits_with_click', 'referral_clicks'] },
  sources: { keys: ['source', 'medium', 'campaign', 'content'], cols: VISIT_COLS },
  landing: { keys: ['landing'], cols: VISIT_COLS },
  devices: { keys: ['device', 'browser', 'os'], cols: VISIT_COLS },
  device_types: { keys: ['device'], cols: VISIT_COLS },
  geo: { keys: ['country', 'region'], cols: VISIT_COLS },
  paths: { keys: ['step_1', 'step_2', 'step_3'], cols: VISIT_COLS },
  pages: { keys: ['path', 'tool'], cols: PAGE_COLS },
  funnel_devices: { keys: ['tool', 'device'], cols: PAGE_COLS },
  exits: { keys: ['path', 'last_section'], cols: ['exits', ...Array<null>(15).fill(null), 'bounces'] },
  exit_actions: { keys: ['path', 'last_action', 'last_target'], cols: ['exits'] },
  abandon: { keys: ['tool', 'stage', 'last_field'], cols: ['pageviews'] },
  effort: { keys: ['tool'], cols: ['views', 'started', 'completed', 'fields', 'answers', 'active_ms'] },
  handoffs: { keys: ['guide'], cols: ['views', null, null, null, null, null, 'to_a_calculator', 'to_another_page', 'left_the_site', 'views_with_click'] },
  vitals: { keys: ['path', 'device'], cols: ['views', 'lcp_measured', 'lcp_good', 'lcp_poor', 'inp_measured', 'inp_good', 'inp_poor', 'cls_measured', 'cls_good', 'cls_poor'] },
  clicks: { keys: ['path', 'target', 'section', 'kind'], cols: ['clicks', 'rage', 'dead'] },
  outbound: { keys: ['host', 'link_path', 'from_page'], cols: ['clicks'] },
  sections: { keys: ['path', 'section'], cols: ['pageviews'] },
  fields: { keys: ['tool', 'form', 'field'], cols: ['pageviews', null, null, 'order'] },
  validation: { keys: ['tool', 'field', 'kind'], cols: ['shown'] },
  seen: { keys: ['path', 'placement'], cols: ['seen'] },
  refs: { keys: ['path', 'placement', 'time_to_click'], cols: ['clicks', null, null, null, 'scroll', 'active_ms', 'since_start_ms', 'page_n',
    'had_started', 'had_answer', 'saw_result_here', 'saw_result_this_visit'] },
  errors: { keys: ['path', 'browser', 'kind', 'file', 'line', 'col'], cols: ['errors', ...Array<null>(11).fill(null), 'visits'] },
};

/** Adds counted rows up by report and key. */
export function merge(rows: Counted[]): Map<string, Counted> {
  const out = new Map<string, Counted>();
  for (const row of rows) {
    const id = `${row.r}\u001e${row.k}`;
    const have = out.get(id);
    if (have) for (let i = 0; i < N; i++) have.c[i] += row.c[i];
    else out.set(id, { r: row.r, k: row.k, c: [...row.c] });
  }
  return out;
}

const num = (v: string | number | undefined) => (typeof v === 'number' ? v : 0);
const r1 = (x: number) => Math.round(x * 10) / 10;
const per = (a: number, b: number) => (b > 0 ? a / b : 0);
/** Sums rows that share the given key fields. */
function regroup(rows: Row[], keys: string[]): Row[] {
  const out = new Map<string, Row>();
  for (const row of rows) {
    const id = keys.map((k) => row[k]).join(SEP);
    const have = out.get(id);
    if (!have) { out.set(id, Object.fromEntries([...keys.map((k) => [k, row[k]] as const), ...Object.entries(row).filter(([, v]) => typeof v === 'number')])); continue; }
    for (const [k, v] of Object.entries(row)) if (typeof v === 'number' && !keys.includes(k)) have[k] = num(have[k]) + v;
  }
  return [...out.values()];
}
const drop = (row: Row, ...names: string[]) => { for (const n of names) delete row[n]; return row; };
const MAX_ROWS = 200;

/** The dashboard's tables, from counted rows added up over a range. */
export function tables(rows: Iterable<Counted>): Record<string, Row[]> {
  const by: Record<string, Row[]> = {};
  for (const name of Object.keys(SHAPES)) by[name] = [];
  for (const { r, k, c } of rows) {
    const shape = SHAPES[r];
    if (!shape) continue;
    const parts = k.split(SEP);
    const row: Row = {};
    shape.keys.forEach((name, i) => { row[name] = parts[i] ?? ''; });
    shape.cols.forEach((name, i) => { if (name) row[name] = c[i]; });
    by[r].push(row);
  }
  const first = (name: string) => SHAPES[name].cols[0] as string;
  for (const name of Object.keys(by)) by[name].sort((a, b) => num(b[first(name)]) - num(a[first(name)]) || String(Object.values(a)[0]).localeCompare(String(Object.values(b)[0])));

  const visitAvg = (row: Row) => { row.avg_active_s = r1(per(num(row.active_ms), num(row.sessions)) / 1000); return drop(row, 'active_ms'); };
  const totals = visitAvg(by.totals[0] ?? Object.fromEntries(VISIT_COLS.map((c) => [c, 0])));
  totals.suspected_bots = by.bots.reduce((n, b) => n + num(b.visits), 0);
  for (const name of ['sources', 'landing', 'devices', 'device_types', 'geo', 'paths']) by[name].forEach(visitAvg);

  const pageAvg = (row: Row) => { row.avg_active_s = r1(per(num(row.active_ms), num(row.views)) / 1000); return drop(row, 'active_ms'); };
  const funnel = regroup(by.pages.filter((p) => p.tool !== 'none' && p.tool !== 'guide'), ['tool']).map(pageAvg).sort((a, b) => num(b.views) - num(a.views));
  const prompts = funnel.filter((f) => num(f.answer_prompt) > 0).map((f) => ({ tool: f.tool, field: '(answer)', kind: 'prompt', shown: f.answer_prompt }));
  by.pages.forEach(pageAvg);
  by.funnel_devices.forEach(pageAvg);

  for (const e of by.effort) {
    e.avg_fields_used = r1(per(num(e.fields), num(e.started)));
    e.avg_answers = r1(per(num(e.answers), num(e.completed)));
    e.avg_active_s = r1(per(num(e.active_ms), num(e.started)) / 1000);
    drop(e, 'fields', 'answers', 'active_ms', 'views');
  }
  for (const f of by.fields) { f.avg_order = r1(per(num(f.order), num(f.pageviews))); drop(f, 'order'); }

  // Referral buttons: seen (from cta_seen) against clicked (from referral_click), per page and placement
  const placements = regroup([...by.seen.map((s) => ({ ...s, clicks: 0 })), ...by.refs.map((x) => ({ path: x.path, placement: x.placement, seen: 0, clicks: x.clicks }))], ['path', 'placement'])
    .sort((a, b) => num(b.clicks) - num(a.clicks) || num(b.seen) - num(a.seen));
  const referral_context = regroup(by.refs, ['placement']).map((x) => {
    const n = num(x.clicks);
    return drop({
      ...x, avg_scroll_pct: Math.round(per(num(x.scroll), n)), avg_active_on_page_s: r1(per(num(x.active_ms), n) / 1000),
      avg_time_on_site_s: r1(per(num(x.since_start_ms), n) / 1000), avg_page_n: r1(per(num(x.page_n), n)),
    }, 'scroll', 'active_ms', 'since_start_ms', 'page_n');
  }).sort((a, b) => num(b.clicks) - num(a.clicks));
  const time_to_click = regroup(by.refs, ['time_to_click']).map((x) => ({ time_to_click: x.time_to_click, clicks: x.clicks, avg_page_n: r1(per(num(x.page_n), num(x.clicks))) }))
    .sort((a, b) => String(a.time_to_click).localeCompare(String(b.time_to_click)));
  const frustration = by.clicks.filter((c) => num(c.rage) > 0 || num(c.dead) > 0).map((c) => ({ path: c.path, target: c.target, section: c.section, rage: c.rage, dead: c.dead }))
    .sort((a, b) => num(b.rage) - num(a.rage) || num(b.dead) - num(a.dead));

  const out: Record<string, Row[]> = {
    totals: [totals], bots: by.bots, sources: by.sources, landing: by.landing, devices: by.devices, device_types: by.device_types, geo: by.geo,
    paths: by.paths, pages: by.pages, funnel, funnel_devices: by.funnel_devices, effort: by.effort, placements, referral_context, time_to_click,
    clicks: by.clicks, frustration, outbound: by.outbound, exits: by.exits, exit_actions: by.exit_actions, abandon: by.abandon, fields: by.fields,
    validation: [...by.validation, ...prompts], sections: by.sections, handoffs: by.handoffs, vitals: by.vitals, errors: by.errors,
  };
  for (const name of Object.keys(out)) out[name] = out[name].slice(0, name === 'sections' ? 1000 : MAX_ROWS);
  return out;
}
/** The names of the tables the dashboard gets. */
export const REPORT_NAMES = Object.keys(tables([]));

// ---- Ranges ----

export interface Range { fromDay: string; toDay: string }
const MAX_RANGE_DAYS = 800;

/** Reads `days` (the last N days, today included) or `from` and `to` (YYYY-MM-DD, Toronto days,
 *  both included). Without them: the last 28 days. */
export function rangeFrom(q: URLSearchParams, now: number): Range | null {
  const days = q.get('days');
  if (days !== null && !/^[1-9][0-9]{0,2}$/.test(days)) return null;
  const toDay = days ? dayOf(now) : q.get('to') ?? dayOf(now);
  const fromDay = days ? addDays(toDay, 1 - Number(days)) : q.get('from') ?? addDays(toDay, -27);
  if (!isDay(toDay) || !isDay(fromDay) || fromDay > toDay) return null;
  if (daysBetween(fromDay, toDay).length > MAX_RANGE_DAYS) return null;
  return { fromDay, toDay };
}

/** The period of the same length just before `r`. */
export function previous(r: Range): Range {
  const toDay = addDays(r.fromDay, -1);
  return { fromDay: addDays(toDay, -(daysBetween(r.fromDay, r.toDay).length - 1)), toDay };
}

// ---- Loading ----

export interface TrendDay extends Row { day: string }
export interface ReportSet {
  range: Range; previousRange: Range;
  reports: Record<string, Row[]>;
  /** The same tables for the period just before. */
  previous: Record<string, Row[]>;
  /** One row per day, from the start of the previous period to the end of this one. */
  trend: TrendDay[];
  /** The days counted from the visits themselves (not yet in the daily totals). */
  live: string[];
  /** True when today could not be counted because the day's free reads are nearly used up. */
  liveSkipped: boolean;
  rowsRead: number;
  results: D1Result[];
}

/** Live counts are reused for this long by a Worker instance. */
const LIVE_TTL_MS = 60_000;
const liveCache = new Map<string, { at: number; rows: Counted[] }>();
/** For tests: forget the live counts. */
export const forgetLive = () => liveCache.clear();

/**
 * Everything the dashboard shows for a range: the daily totals added up, plus a live count of the
 * days not in them yet. `allowLive: false` leaves those days out (when the day's free reads run low).
 */
export async function runReports(db: D1Database, range: Range, now: number, allowLive = true): Promise<ReportSet> {
  const prev = previous(range);
  const today = dayOf(now);
  const results: D1Result[] = [];
  const summed = (r: Range) => db.prepare(`SELECT r, k, ${C.map((c) => `SUM(${c}) AS ${c}`).join(', ')} FROM agg WHERE day >= ?1 AND day <= ?2 AND r != '_done' GROUP BY r, k`).bind(r.fromDay, r.toDay);
  const first = await db.batch([
    doneStatement(db, addDays(today, -LOOK_BACK)),
    summed(range), summed(prev),
    db.prepare(`SELECT day, ${C.join(', ')} FROM agg WHERE day >= ?1 AND day <= ?2 AND r = 'totals'`).bind(prev.fromDay, range.toDay),
  ]);
  results.push(...first);
  const done = new Set((first[0].results as { day: string }[]).map((r) => r.day));
  // The days to count live: the last few, when they are in either period and not in the daily totals
  const recent = daysBetween(addDays(today, -LOOK_BACK), today).filter((d) => !done.has(d) && d >= prev.fromDay && d <= range.toDay);
  const live = new Map<string, Counted[]>();
  let liveSkipped = false;
  for (const day of recent) {
    const cached = liveCache.get(day);
    if (cached && now - cached.at < LIVE_TTL_MS && now >= cached.at) { live.set(day, cached.rows); continue; }
    if (!allowLive) { liveSkipped = true; continue; }
    const res = await db.batch(liveStatements(db, day));
    results.push(...res);
    const rows = res.flatMap((x) => x.results.map(counted));
    liveCache.set(day, { at: now, rows });
    live.set(day, rows);
  }
  const liveIn = (r: Range) => [...live.entries()].filter(([d]) => d >= r.fromDay && d <= r.toDay).flatMap(([, rows]) => rows);
  const reports = tables(merge([...first[1].results.map(counted), ...liveIn(range)]).values());
  const before = tables(merge([...first[2].results.map(counted), ...liveIn(prev)]).values());

  const perDay = new Map<string, number[]>();
  for (const row of first[3].results as unknown as (Record<string, number> & { day: string })[]) perDay.set(row.day, C.map((c) => Number(row[c]) || 0));
  for (const [day, rows] of live) {
    const t = rows.find((x) => x.r === 'totals');
    if (t) perDay.set(day, t.c);
  }
  const trend = daysBetween(prev.fromDay, range.toDay).map((day) => {
    const c = perDay.get(day);
    const row: TrendDay = { day };
    VISIT_COLS.forEach((name, i) => { if (name !== 'active_ms') row[name] = c ? c[i] : 0; });
    return row;
  });

  let rowsRead = 0;
  for (const res of results) rowsRead += res.meta?.rows_read ?? 0;
  return { range, previousRange: prev, reports, previous: before, trend, live: [...live.keys()], liveSkipped, rowsRead, results };
}
