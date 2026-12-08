-- v8, second step: run once the v8 Worker is live. It carries over whatever the v7 Worker stored
-- between migration 0002 and its own replacement, then removes the v7 tables.
INSERT OR IGNORE INTO visits (sid, started, landing, ref_host, utm_source, utm_medium, utm_campaign, utm_content, utm_term,
  device, vw, vh, lang, country, region, browser, os, dc, v)
SELECT sid, started, landing, ref_host, utm_source, utm_medium, utm_campaign, utm_content, utm_term,
  device, vw, vh, lang, country, region, browser, os, 0, 1
FROM sessions;

INSERT OR IGNORE INTO views (sid, pv, n, ts, path, tool, ref, from_path, ref_host, active_ms, scroll_max, section, last_action,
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

DROP TABLE events;
DROP TABLE pageviews;
DROP TABLE sessions;
