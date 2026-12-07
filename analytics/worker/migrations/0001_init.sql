-- MapleSavings first-party visit log (D1 / SQLite). What each column means: analytics/README.md.
-- Times are milliseconds since 1970 on the Worker's clock. No IP address, user agent string, city or
-- anything typed into a calculator is stored anywhere in this database.

-- One row per visit (a browser tab's session; ends with the tab or after 30 idle minutes).
CREATE TABLE sessions (
  sid TEXT PRIMARY KEY,            -- random, made in the browser, kept in session storage only
  started INTEGER NOT NULL,
  landing TEXT,                    -- first page path
  ref_host TEXT,                   -- referring site's host, e.g. l.instagram.com (never its path)
  utm_source TEXT, utm_medium TEXT, utm_campaign TEXT, utm_content TEXT, utm_term TEXT,
  device TEXT,                     -- phone | tablet | desktop
  vw INTEGER, vh INTEGER,          -- window width class (src/lib/track.ts WIDTHS), height rounded down to 100 px
  lang TEXT,                       -- browser language, e.g. en-CA
  country TEXT, region TEXT,       -- from Cloudflare, e.g. CA / ON
  browser TEXT, os TEXT,           -- coarse family, e.g. instagram / ios
  pages INTEGER NOT NULL DEFAULT 0,
  active_ms INTEGER NOT NULL DEFAULT 0,
  interactions INTEGER NOT NULL DEFAULT 0,
  referrals INTEGER NOT NULL DEFAULT 0,  -- referral link clicks
  completed INTEGER NOT NULL DEFAULT 0,  -- 1 if a calculator answer stood (calculator_completed)
  exit_pv INTEGER                         -- the last page view seen: the exit page
);
CREATE INDEX sessions_started ON sessions (started);

-- One row per page view, with a summary the browser updates as the visit goes on.
CREATE TABLE pageviews (
  sid TEXT NOT NULL,
  pv INTEGER NOT NULL,             -- random id of the page view (two tabs of one visit never share one)
  n INTEGER NOT NULL,              -- its place in the visit: 1 for the first page, 2 for the next...
  events INTEGER NOT NULL DEFAULT 0, -- events stored for it so far (capped, see collect.ts)
  ts INTEGER NOT NULL,
  path TEXT NOT NULL,
  tool TEXT NOT NULL,              -- the page's calculator code (src/lib/funnel.ts)
  ref TEXT, from_path TEXT, ref_host TEXT,
  active_ms INTEGER, scroll_max INTEGER,
  section TEXT,                    -- region in the middle of the screen at the last update
  last_action TEXT, last_target TEXT, last_field TEXT,
  fields INTEGER, edits INTEGER, answers INTEGER, clicks INTEGER, interactions INTEGER, referrals INTEGER,
  started INTEGER, completed INTEGER, result_seen INTEGER, cta_seen INTEGER,
  PRIMARY KEY (sid, pv)
);
CREATE INDEX pageviews_ts ON pageviews (ts);

-- Everything else: clicks, funnel steps, fields used, sections seen... `props` is JSON holding only
-- the properties src/lib/track.ts allows for that event name.
CREATE TABLE events (
  id INTEGER PRIMARY KEY,
  sid TEXT NOT NULL,
  pv INTEGER NOT NULL,
  ts INTEGER NOT NULL,
  path TEXT NOT NULL,
  tool TEXT NOT NULL,
  name TEXT NOT NULL,
  props TEXT NOT NULL DEFAULT '{}'
);
CREATE INDEX events_name_ts ON events (name, ts);
