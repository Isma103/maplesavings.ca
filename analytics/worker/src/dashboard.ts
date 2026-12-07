// The private dashboard: one HTML page and one script, served by the Worker behind its password.
// Plain DOM, no libraries. Every value from the database is written with textContent, never as HTML.

export const DASHBOARD_HTML = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>MapleSavings visits</title>
<style>
:root{--paper:#fbf8f3;--ink:#1c1713;--muted:#6b6259;--line:#e7dfd3;--maple:#d0412a;--pine:#1f6a4d;--card:#fff}
*{box-sizing:border-box}body{margin:0;font:14px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:var(--paper);color:var(--ink)}
header{position:sticky;top:0;z-index:2;background:var(--paper);border-bottom:1px solid var(--line);padding:12px 20px;display:flex;flex-wrap:wrap;gap:12px;align-items:center}
header h1{font-size:17px;margin:0 12px 0 0}label{display:inline-flex;gap:6px;align-items:center}
input,button{font:inherit;padding:6px 10px;border:1px solid var(--line);border-radius:8px;background:#fff}
button{cursor:pointer;background:var(--ink);color:#fff;border-color:var(--ink)}button.ghost{background:#fff;color:var(--ink)}
main{padding:16px 20px 60px;max-width:1400px}#status{color:var(--muted)}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px;margin:8px 0 20px}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px}.card b{display:block;font-size:22px}.card span{color:var(--muted);font-size:12px}
section{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px;margin:0 0 16px;overflow-x:auto}
section h2{font-size:15px;margin:0 0 4px;display:flex;justify-content:space-between;gap:8px;align-items:center}
section p.note{margin:0 0 8px;color:var(--muted);font-size:12px}
table{border-collapse:collapse;width:100%;font-size:13px}th,td{text-align:left;padding:5px 8px;border-bottom:1px solid var(--line);white-space:nowrap}
th{font-weight:600;color:var(--muted);position:sticky;top:0;background:var(--card)}td.n{text-align:right;font-variant-numeric:tabular-nums}
.bar{display:inline-block;height:8px;background:var(--pine);border-radius:4px;vertical-align:middle;margin-left:6px}
.drop{color:var(--maple)}.grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(520px,1fr));gap:16px}
</style></head><body>
<header><h1>MapleSavings visits</h1>
<label>From <input type="date" id="from"></label><label>To <input type="date" id="to"></label>
<label><input type="checkbox" id="bots"> include suspected bots</label>
<button id="load">Load</button><span id="status"></span></header>
<main id="out"></main>
<script src="/app.js"></script></body></html>`;

export const DASHBOARD_JS = String.raw`(() => {
const $ = (id) => document.getElementById(id);
const el = (tag, props, kids) => { const e = document.createElement(tag); Object.assign(e, props || {}); (kids || []).forEach((k) => e.append(k)); return e; };
const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);
const iso = (d) => d.toISOString().slice(0, 10);
const today = new Date(); const start = new Date(today.getTime() - 27 * 86400000);
$('to').value = iso(new Date(today.getTime() - today.getTimezoneOffset() * 60000));
$('from').value = iso(new Date(start.getTime() - start.getTimezoneOffset() * 60000));

function csv(rows) {
  if (!rows.length) return '';
  const cols = Object.keys(rows[0]);
  const q = (v) => { const s = v === null || v === undefined ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  return [cols.join(','), ...rows.map((r) => cols.map((c) => q(r[c])).join(','))].join('\n');
}
function download(name, rows) {
  const a = el('a', { href: URL.createObjectURL(new Blob([csv(rows)], { type: 'text/csv' })), download: name + '.csv' });
  document.body.append(a); a.click(); a.remove();
}
function table(title, rows, note, barCol) {
  const head = el('h2', {}, [title]);
  if (rows.length) head.append(el('button', { className: 'ghost', textContent: 'CSV', onclick: () => download(title.toLowerCase().replace(/[^a-z0-9]+/g, '-'), rows) }));
  const sec = el('section', {}, [head]);
  if (note) sec.append(el('p', { className: 'note', textContent: note }));
  if (!rows.length) { sec.append(el('p', { className: 'note', textContent: 'No data in this range.' })); return sec; }
  const cols = Object.keys(rows[0]);
  const max = barCol ? Math.max(1, ...rows.map((r) => Number(r[barCol]) || 0)) : 0;
  const t = el('table');
  t.append(el('thead', {}, [el('tr', {}, cols.map((c) => el('th', { textContent: c.replace(/_/g, ' ') })))]));
  const body = el('tbody');
  for (const r of rows) {
    const tr = el('tr');
    for (const c of cols) {
      const v = r[c];
      const td = el('td', { textContent: v === null || v === undefined ? '' : String(v) });
      if (typeof v === 'number') td.className = 'n';
      if (c === barCol) td.append(el('span', { className: 'bar', style: 'width:' + Math.round((Number(v) / max) * 120) + 'px' }));
      tr.append(td);
    }
    body.append(tr);
  }
  t.append(body); sec.append(t); return sec;
}
const STEPS = ['views', 'calculator_viewed', 'calculator_started', 'answer_valid', 'calculator_completed', 'result_seen', 'cta_seen', 'referral_click'];
function funnelRows(rows) {
  return rows.map((r) => {
    const o = { tool: r.tool };
    if (r.path !== undefined) o.path = r.path;
    STEPS.forEach((s, i) => {
      o[s] = r[s];
      if (i > 0) o[s + '_%'] = pct(r[s], r[STEPS[i - 1]]);
    });
    o.click_rate_from_view = pct(r.referral_click, r.views);
    return o;
  });
}
function byTool(rows) {
  const m = new Map();
  for (const r of rows) {
    const a = m.get(r.tool) || Object.fromEntries([['tool', r.tool], ...STEPS.map((s) => [s, 0])]);
    STEPS.forEach((s) => { a[s] += Number(r[s]) || 0; });
    m.set(r.tool, a);
  }
  return [...m.values()].sort((a, b) => b.views - a.views);
}
function render(data) {
  const R = data.reports; const t = R.totals[0] || {};
  const out = $('out'); out.replaceChildren();
  const card = (v, label) => el('div', { className: 'card' }, [el('b', { textContent: String(v) }), el('span', { textContent: label })]);
  out.append(el('div', { className: 'cards' }, [
    card(t.sessions || 0, 'visits (one per browser tab)'), card(t.pageviews || 0, 'page views'),
    card(t.referral_clicks || 0, 'referral clicks'), card(pct(t.sessions_with_click, t.sessions) + '%', 'visits that clicked a referral link'),
    card(pct(t.bounces, t.sessions) + '%', 'bounce (1 page, <10 s, no interaction)'), card(pct(t.sessions_completed, t.sessions) + '%', 'visits that got a calculator answer'),
    card((t.avg_active_s || 0) + ' s', 'average active time per visit'), card(t.suspected_bots || 0, 'suspected bots ' + ($('bots').checked ? 'included' : 'left out')),
  ]));
  out.append(table('Visits per day', R.daily.map((r) => ({ ...r, click_rate_pct: pct(r.sessions_with_click, r.sessions), bounce_pct: pct(r.bounces, r.sessions) })), '', 'sessions'));
  out.append(el('div', { className: 'grid2' }, [
    table('Sources', R.sources.map((r) => ({ ...r, click_rate_pct: pct(r.sessions_with_click, r.sessions), bounce_pct: pct(r.bounces, r.sessions) })), 'utm_source if the link had one, else the referring site; content is utm_content (for example a Reel link).', 'sessions'),
    table('Landing pages', R.landing.map((r) => ({ ...r, click_rate_pct: pct(r.sessions_with_click, r.sessions), bounce_pct: pct(r.bounces, r.sessions) })), '', 'sessions'),
  ]));
  out.append(table('Calculator funnel by calculator', funnelRows(byTool(R.funnel)), 'Page views that reached each step. Steps are counted on their own, so a later step can be larger (a guide shows a button with no calculator). % = share of the step before.'));
  out.append(table('Calculator funnel by page', funnelRows(R.funnel), ''));
  out.append(el('div', { className: 'grid2' }, [
    table('Referral buttons: seen and clicked', R.placements.map((r) => ({ ...r, click_per_seen_pct: pct(r.clicks, r.seen) })), 'seen = at least half on screen for 1 s.', 'clicks'),
    table('Before a referral click', R.referral_context, 'Averages at the moment of the click.'),
  ]));
  out.append(el('div', { className: 'grid2' }, [
    table('Referral click rate by device and browser', R.devices.map((r) => ({ ...r, click_rate_pct: pct(r.sessions_with_click, r.sessions), bounce_pct: pct(r.bounces, r.sessions) })), '', 'sessions'),
    table('Pages', R.pages.map((r) => ({ path: r.path, views: r.views, avg_active_s: r.avg_active_s, click_rate_pct: pct(r.views_with_click, r.views), exit_pct: pct(r.exits, r.views), 'scroll_25_%': pct(r.scroll_25, r.views), 'scroll_50_%': pct(r.scroll_50, r.views), 'scroll_75_%': pct(r.scroll_75, r.views), 'scroll_100_%': pct(r.scroll_100, r.views) })), '', 'views'),
  ]));
  out.append(el('div', { className: 'grid2' }, [
    table('Where visitors stop in a calculator', R.abandon, 'Page views where a calculator was started and no referral link was clicked: the last field used.', 'pageviews'),
    table('Fields used', R.fields, 'Page views in which each field was changed, and its average order.', 'pageviews'),
  ]));
  out.append(el('div', { className: 'grid2' }, [
    table('Calculator effort', R.effort, 'answers = answers that stood 1.5 s (1 = never recalculated).'),
    table('Notes, warnings and prompts shown', R.validation, 'After the visitor’s own edit. prompt = the calculator asked for a missing value.', 'shown'),
  ]));
  out.append(el('div', { className: 'grid2' }, [
    table('Exit pages and the last region on screen', R.exits, '', 'exits'),
    table('Last action before leaving', R.exit_actions, '', 'exits'),
  ]));
  out.append(el('div', { className: 'grid2' }, [
    table('Most clicked', R.clicks, 'target = element id or data attribute, never its text.', 'clicks'),
    table('Rage and dead clicks', R.frustration, 'rage = 3+ clicks within 1 s in one spot; dead = a click on something that does nothing.'),
  ]));
  out.append(el('div', { className: 'grid2' }, [
    table('Regions seen', R.sections, 'Page views in which each region was at least half on screen for 1 s.', 'pageviews'),
    table('Links to other sites', R.outbound, '', 'clicks'),
  ]));
  out.append(table('Countries and regions', R.geo, 'From Cloudflare; no city and no IP address is stored.', 'sessions'));
}
async function load() {
  $('status').textContent = 'Loading...';
  const q = new URLSearchParams({ from: $('from').value, to: $('to').value, tz: String(-new Date().getTimezoneOffset()), bots: $('bots').checked ? '1' : '0' });
  try {
    const res = await fetch('/api/report?' + q, { credentials: 'same-origin', cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    render(data);
    $('status').textContent = 'Database rows read: ' + data.rowsRead.toLocaleString() + ' (free plan: 5,000,000 a day)';
  } catch (e) { $('status').textContent = 'Could not load: ' + e.message; }
}
$('load').addEventListener('click', load);
load();
})();`;
