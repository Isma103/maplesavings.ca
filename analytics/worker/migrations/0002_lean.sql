-- v8 (2026-12-08): the lean layout. One row per visit and one row per page view; a page view's
-- detail (clicks, regions seen, fields used...) is packed into its own row instead of one row per
-- event with an index entry each. A page view costs about 3 to 6 rows written over its whole life,
-- not 30 to 60 twice over. What each column means: analytics/README.md.
-- The v7 tables (sessions, pageviews, events) stay until 0003, so the Worker deployed before this
-- migration keeps working until the new one replaces it, and can be rolled back to.

-- One row per visit (a browser tab's session). Written once, when the visit starts.
CREATE TABLE visits (
  sid TEXT PRIMARY KEY,            -- random, made in the browser, kept in session storage only
  started INTEGER NOT NULL,        -- ms since 1970, the Worker's clock
  landing TEXT,                    -- first page path
  ref_host TEXT,                   -- referring site's host (never its path)
  utm_source TEXT, utm_medium TEXT, utm_campaign TEXT, utm_content TEXT, utm_term TEXT,
  device TEXT,                     -- phone | tablet | desktop
  vw INTEGER, vh INTEGER,          -- window width class, height rounded down to 100 px
  lang TEXT,
  country TEXT, region TEXT,       -- from Cloudflare
  browser TEXT, os TEXT,           -- coarse family
  dc INTEGER NOT NULL DEFAULT 0,   -- 1 when the request came from a hosting company's network (a sign of a bot); the network itself is not kept
  v INTEGER NOT NULL DEFAULT 1     -- the tracker version that started the visit
) WITHOUT ROWID;
CREATE INDEX visits_started ON visits (started);

-- One row per page view: its summary, its funnel steps as bit flags, and its detail.
CREATE TABLE views (
  sid TEXT NOT NULL,
  pv INTEGER NOT NULL,             -- random id of the page view
  n INTEGER NOT NULL,              -- its place in the visit
  ts INTEGER NOT NULL,
  path TEXT NOT NULL,
  tool TEXT NOT NULL,
  ref TEXT, from_path TEXT, ref_host TEXT,
  active_ms INTEGER, scroll_max INTEGER,
  section TEXT, last_action TEXT, last_target TEXT, last_field TEXT,
  fields INTEGER, edits INTEGER, answers INTEGER, clicks INTEGER, interactions INTEGER,
  referrals INTEGER,               -- referral link clicks on this page view
  input INTEGER,                   -- 1 if a pointer, key or touch was used at all (tracker v2)
  lcp INTEGER, inp INTEGER, cls INTEGER, -- real-visitor speed classes (src/lib/track.ts, *_BUCKETS)
  errors INTEGER,                  -- script errors counted on the page
  -- funnel steps reached: 1 calculator viewed, 2 started, 4 answer shown, 8 completed, 16 result seen,
  -- 32 referral button seen, 64 referral click, 128 plan viewed, 256 the calculator asked for more
  funnel INTEGER NOT NULL DEFAULT 0,
  events INTEGER NOT NULL DEFAULT 0, -- detail entries stored so far (capped, see collect.ts)
  detail TEXT NOT NULL DEFAULT '',   -- comma-joined JSON arrays: ["click", ms since the page opened, {...}]
  PRIMARY KEY (sid, pv)
) WITHOUT ROWID;

-- The Worker's own counters, one row per UTC hour: what arrived, what was refused and why (counts
-- only, never the payloads), and what the database was asked to do. The health panel reads it.
CREATE TABLE health (
  hour INTEGER PRIMARY KEY,        -- hours since 1970 (UTC)
  req INTEGER NOT NULL DEFAULT 0,  -- requests to /api/collect
  ok INTEGER NOT NULL DEFAULT 0,   -- batches stored
  ev INTEGER NOT NULL DEFAULT 0,   -- events accepted
  ref INTEGER NOT NULL DEFAULT 0,  -- referral clicks received
  rej_bot INTEGER NOT NULL DEFAULT 0, rej_origin INTEGER NOT NULL DEFAULT 0, rej_size INTEGER NOT NULL DEFAULT 0,
  rej_json INTEGER NOT NULL DEFAULT 0, rej_version INTEGER NOT NULL DEFAULT 0, rej_shape INTEGER NOT NULL DEFAULT 0,
  rej_empty INTEGER NOT NULL DEFAULT 0, rej_method INTEGER NOT NULL DEFAULT 0,
  skipped INTEGER NOT NULL DEFAULT 0,  -- batches not stored to stay inside the day's free writes
  trimmed INTEGER NOT NULL DEFAULT 0,  -- batches stored without their detail, for the same reason
  errors INTEGER NOT NULL DEFAULT 0,   -- the Worker or the database failed
  v_cur INTEGER NOT NULL DEFAULT 0,    -- batches from the current tracker version
  v_old INTEGER NOT NULL DEFAULT 0,    -- batches from an older one (tabs opened before a deploy)
  dc INTEGER NOT NULL DEFAULT 0,       -- batches from hosting companies' networks
  w INTEGER NOT NULL DEFAULT 0,        -- database rows written by the Worker
  r INTEGER NOT NULL DEFAULT 0,        -- database rows read by the Worker
  dash INTEGER NOT NULL DEFAULT 0,     -- dashboard requests
  last INTEGER NOT NULL DEFAULT 0      -- time of the last batch stored (ms)
);

-- Daily totals: what the dashboard reads. Each night the Worker counts the day that just ended
-- (a day in Toronto) into these rows, one per report and key, so a dashboard load reads a few
-- hundred small rows however many visits there were. Counts only: no row here describes one visit.
-- They are kept after the visits themselves are deleted (13 months), so long trends stay readable.
CREATE TABLE agg (
  day TEXT NOT NULL,               -- YYYY-MM-DD, America/Toronto
  r TEXT NOT NULL,                 -- the report (reports.ts), or '_done' once the day has been counted
  k TEXT NOT NULL,                 -- the row's key: its parts joined by char(31) ('' for the totals)
  c1 INTEGER NOT NULL DEFAULT 0,
  c2 INTEGER NOT NULL DEFAULT 0,
  c3 INTEGER NOT NULL DEFAULT 0,
  c4 INTEGER NOT NULL DEFAULT 0,
  c5 INTEGER NOT NULL DEFAULT 0,
  c6 INTEGER NOT NULL DEFAULT 0,
  c7 INTEGER NOT NULL DEFAULT 0,
  c8 INTEGER NOT NULL DEFAULT 0,
  c9 INTEGER NOT NULL DEFAULT 0,
  c10 INTEGER NOT NULL DEFAULT 0,
  c11 INTEGER NOT NULL DEFAULT 0,
  c12 INTEGER NOT NULL DEFAULT 0,
  c13 INTEGER NOT NULL DEFAULT 0,
  c14 INTEGER NOT NULL DEFAULT 0,
  c15 INTEGER NOT NULL DEFAULT 0,
  c16 INTEGER NOT NULL DEFAULT 0,
  c17 INTEGER NOT NULL DEFAULT 0,
  c18 INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, r, k)
) WITHOUT ROWID;

-- Dated notes shown on the trend chart: a deploy, a copy change, a Reel posted.
CREATE TABLE notes (
  id INTEGER PRIMARY KEY,
  day TEXT NOT NULL,               -- YYYY-MM-DD, America/Toronto
  kind TEXT NOT NULL,              -- deploy | note
  text TEXT NOT NULL,              -- the owner's words, or a commit's title
  ref TEXT UNIQUE,                 -- a commit's id, so a deploy is noted once
  created INTEGER NOT NULL
);
CREATE INDEX notes_day ON notes (day);

-- Sign-ups, typed by the owner from the Wealthsimple app: the running total on a given day.
CREATE TABLE signups (
  day TEXT PRIMARY KEY,            -- YYYY-MM-DD, America/Toronto
  total INTEGER NOT NULL,
  updated INTEGER NOT NULL
) WITHOUT ROWID;

-- Carry the v7 rows over.
INSERT INTO visits (sid, started, landing, ref_host, utm_source, utm_medium, utm_campaign, utm_content, utm_term,
  device, vw, vh, lang, country, region, browser, os, dc, v)
SELECT sid, started, landing, ref_host, utm_source, utm_medium, utm_campaign, utm_content, utm_term,
  device, vw, vh, lang, country, region, browser, os, 0, 1
FROM sessions;

INSERT INTO views (sid, pv, n, ts, path, tool, ref, from_path, ref_host, active_ms, scroll_max, section, last_action,
  last_target, last_field, fields, edits, answers, clicks, interactions, referrals, funnel, events, detail)
SELECT p.sid, p.pv, p.n, p.ts, p.path, p.tool, p.ref, p.from_path, p.ref_host, p.active_ms, p.scroll_max, p.section,
  p.last_action, p.last_target, p.last_field, p.fields, p.edits, p.answers, p.clicks, p.interactions, p.referrals,
  (COALESCE(p.started, 0) * 2) | (COALESCE(p.completed, 0) * 8) | (COALESCE(p.result_seen, 0) * 16)
    | (COALESCE(p.cta_seen, 0) * 32) | ((COALESCE(p.referrals, 0) > 0) * 64)
    | COALESCE((SELECT MAX(e.name = 'calculator_viewed') | (MAX(e.name = 'calculator_started') * 2)
        | (MAX(e.name = 'answer_valid') * 4) | (MAX(e.name = 'calculator_completed') * 8)
        | (MAX(e.name = 'result_seen') * 16) | (MAX(e.name = 'cta_seen') * 32) | (MAX(e.name = 'referral_click') * 64)
        | (MAX(e.name = 'plan_viewed') * 128) | (MAX(e.name = 'answer_prompt') * 256)
      FROM events e WHERE e.sid = p.sid AND e.pv = p.pv), 0),
  (SELECT COUNT(*) FROM events e WHERE e.sid = p.sid AND e.pv = p.pv
     AND e.name IN ('click', 'section_seen', 'field_edit', 'validation_shown', 'outbound_click', 'referral_click', 'cta_seen')),
  COALESCE((SELECT group_concat(j, ',') FROM (
     SELECT json_array(e.name, MAX(0, e.ts - p.ts), json(json_remove(e.props, '$.x', '$.y'))) AS j
     FROM events e WHERE e.sid = p.sid AND e.pv = p.pv
       AND e.name IN ('click', 'section_seen', 'field_edit', 'validation_shown', 'outbound_click', 'referral_click', 'cta_seen')
     ORDER BY e.ts, e.id)), '')
FROM pageviews p;
