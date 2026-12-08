// The private dashboard: one HTML page and one script, served by the Worker behind its password.
// Plain DOM, no libraries, no network requests except to this Worker. Every value from the database
// is written with textContent, never as HTML. The script is a string, so the typecheck never sees
// it: tests/track.test.ts parses it, and a browser check is part of every deploy (DEPLOY.md).
import { MIN_N, wilson } from './insights';

export const DASHBOARD_HTML = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>MapleSavings visits</title>
<style>
:root{--paper:#fbf8f3;--ink:#1c1713;--muted:#665d54;--line:#e7dfd3;--maple:#b23320;--pine:#1f6a4d;--amber:#8a5700;--blue:#2f6cc4;--card:#fff;--soft:#f4efe7}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:var(--paper);color:var(--ink)}
h1,h2,h3{line-height:1.2;margin:0}h1{font-size:18px}h2{font-size:20px}h3{font-size:15px}
p{margin:0}a{color:inherit}
.bar{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;padding:12px 20px 6px;max-width:1280px;margin:0 auto}
.bar h1{margin-right:auto}
.seg{display:inline-flex;border:1px solid var(--line);border-radius:999px;background:#fff;padding:3px}
.seg button{border:0;background:none;border-radius:999px;padding:6px 14px;min-height:36px;color:var(--ink)}
.seg button[aria-pressed=true]{background:var(--ink);color:#fff}
input,button,select{font:inherit;color:inherit}
input,select{padding:7px 10px;border:1px solid #b9ae9f;border-radius:8px;background:#fff;min-height:38px;max-width:100%}
button{cursor:pointer;padding:7px 14px;border:1px solid var(--ink);border-radius:8px;background:var(--ink);color:#fff;min-height:38px}
button.ghost{background:#fff;color:var(--ink);border-color:#b9ae9f}button.small{min-height:32px;padding:3px 10px;font-size:13px}
button:focus-visible,input:focus-visible,select:focus-visible,a:focus-visible,summary:focus-visible{outline:3px solid var(--blue);outline-offset:2px}
#custom{display:none;gap:8px;align-items:center;flex-wrap:wrap}#custom.on{display:flex}
#status{color:var(--muted);font-size:13px;width:100%}
.navwrap{position:sticky;top:0;z-index:5;background:var(--paper);border-bottom:1px solid var(--line)}
nav{display:flex;gap:0 18px;padding:0 20px;max-width:1280px;margin:0 auto;overflow-x:auto;white-space:nowrap;font-size:14px}
nav a{color:var(--muted);text-decoration:none;padding:12px 4px;min-height:44px}nav a:hover{color:var(--ink);text-decoration:underline}
main{padding:0 20px 80px;max-width:1280px;margin:0 auto}
section,#errors{scroll-margin-top:56px}section{margin-top:30px}
.lead{color:var(--muted);margin:4px 0 0;max-width:75ch}
.finds{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:14px 0 0;padding:0;list-style:none}
.find{background:var(--card);border:1px solid var(--line);border-left:5px solid var(--muted);border-radius:12px;padding:12px 14px}
.find.act{border-left-color:var(--maple)}.find.look{border-left-color:var(--amber)}.find.good{border-left-color:var(--pine)}
.find .tag{font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.04em;color:var(--muted)}
.find.act .tag{color:var(--maple)}.find.look .tag{color:var(--amber)}.find.good .tag{color:var(--pine)}
.find h3{margin:2px 0 4px}.find p{font-size:14px;color:#3d362f}
.find a{display:inline-block;padding:12px 0;font-size:14px;color:var(--muted)}
.find.weak{background:var(--soft);border-left-color:#b9ae9f}.find.weak h3,.find.weak p{color:var(--muted)}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin:14px 0 0}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px}
.card b{display:block;font-size:26px;line-height:1.15;font-variant-numeric:tabular-nums}.card span{display:block;font-weight:600;font-size:14px}
.card em{display:block;font-style:normal;font-size:13px;color:var(--muted)}
.box{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px;margin:12px 0 0;min-width:0}
.box>h3{display:flex;justify-content:space-between;gap:8px;align-items:center;margin:0 0 2px}
.note{color:var(--muted);font-size:13px;margin:0 0 8px;max-width:90ch}
.scroll{overflow-x:auto}
table{border-collapse:collapse;width:100%;font-size:14px}
th,td{text-align:left;padding:6px 12px 6px 0;border-bottom:1px solid var(--line);vertical-align:top}
th{font-weight:600;color:var(--muted);font-size:13px;vertical-align:bottom}td.n,th.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
td:first-child{overflow-wrap:anywhere;min-width:120px}
td.weak{color:#6f665d;font-style:italic}td small{color:var(--muted)}td .sub{display:none}
tr:last-child td{border-bottom:0}
.grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr));gap:0 14px;align-items:start}
.wide{grid-column:1/-1}
.chartbox{overflow-x:auto}.chart{width:100%;height:auto;display:block}
.chart rect,.chart path{cursor:pointer}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}
.row label{display:inline-flex;gap:6px;align-items:center;font-size:14px;flex-wrap:wrap}
.legend{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:13px;color:var(--muted);margin:6px 0}
.legend i{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;margin-right:5px}
.legend i.dash{height:0;border-top:2px dashed #5b534b;border-radius:0;width:18px;vertical-align:4px}
.legend i.dia{transform:rotate(45deg);border-radius:1px;width:9px;height:9px}
.notes{list-style:none;padding:0;margin:6px 0 0;font-size:14px}.notes li{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:baseline;padding:3px 0}
.notes time{color:var(--muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.notes .k{font-size:12px;color:var(--muted);border:1px solid var(--line);border-radius:999px;padding:0 7px;white-space:nowrap}
.meter{height:10px;background:var(--soft);border-radius:5px;overflow:hidden;min-width:90px}.meter i{display:block;height:100%;background:var(--pine)}
.meter.warn i{background:#c98a1c}.meter.bad i{background:var(--maple)}
.pill{display:inline-block;border-radius:999px;padding:2px 10px;font-size:13px;font-weight:600;background:var(--soft)}
.pill.ok{background:#e3f1ea;color:#14533b}.pill.watch{background:#fbefd5;color:#7a4d00}.pill.silent{background:#fbe3de;color:#9c2a17}
.steps{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:6px 0 2px}
.step{background:var(--soft);border-radius:8px;padding:6px 8px 9px;font-size:13px;position:relative;overflow:hidden}
.step b{display:block;font-size:17px;font-variant-numeric:tabular-nums}
.step small{color:var(--muted);font-size:12px}.step .lost{color:var(--maple);font-weight:600}
.step i{position:absolute;left:0;bottom:0;height:4px;background:var(--pine)}
details.fold{background:transparent}details.fold>summary{cursor:pointer;list-style:none;display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline;padding:12px 14px;background:var(--card);border:1px solid var(--line);border-radius:12px}
details.fold>summary::-webkit-details-marker{display:none}
details.fold>summary::after{content:"Show";margin-left:auto;color:var(--muted);font-size:13px;border:1px solid #b9ae9f;border-radius:8px;padding:2px 10px}
details.fold[open]>summary::after{content:"Hide"}
details.fold>summary span{color:var(--muted);font-size:14px}
details.help{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:4px 14px;margin:12px 0 0}
details.help summary{cursor:pointer;font-weight:600;padding:12px 0}dl{margin:4px 0 10px;display:grid;grid-template-columns:minmax(120px,220px) 1fr;gap:6px 16px;font-size:14px}
dt{font-weight:600}dd{margin:0;color:#3d362f}
.err{background:#fbe3de;border:1px solid #e9b3a8;border-radius:12px;padding:12px 14px;margin:12px 0}
@media (max-width:1000px){.finds{grid-template-columns:1fr}.cards{grid-template-columns:1fr 1fr}}
@media (max-width:640px){.bar,nav,main{padding-left:14px;padding-right:14px}dl{grid-template-columns:1fr}dt{margin-top:6px}
button,input,select,.seg button,button.small{min-height:44px}h2{font-size:18px}.finds{grid-template-columns:1fr}
.steps{grid-template-columns:repeat(3,1fr)}.cards{grid-template-columns:1fr 1fr;gap:8px}.card b{font-size:22px}.chart{min-width:640px}
th,td{padding-right:8px}td:first-child{min-width:92px}table{font-size:13px}td.minor,th.minor{display:none}th.n{white-space:normal;min-width:64px}td.n small{display:block;font-size:12px}td .sub{display:block;font-size:12px;color:var(--muted)}
.navwrap{-webkit-mask-image:linear-gradient(90deg,#000 88%,transparent);mask-image:linear-gradient(90deg,#000 88%,transparent)}}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style></head><body>
<div class="bar"><h1>MapleSavings visits</h1>
<div class="seg" role="group" aria-label="Period"><button type="button" data-days="7">7 days</button><button type="button" data-days="28">28 days</button><button type="button" data-days="90">90 days</button><button type="button" data-days="0">Dates</button></div>
<div id="custom"><label>From <input type="date" id="from"></label><label>To <input type="date" id="to"></label><button type="button" id="go">Show</button></div>
<button type="button" class="ghost" id="reload">Refresh</button>
<span id="status" role="status" aria-live="polite">Loading…</span></div>
<div class="navwrap"><nav aria-label="Sections"><a href="#look">What to look at</a><a href="#trend">Trend</a><a href="#signups">Sign-ups</a><a href="#funnel">Calculators</a><a href="#sources">Sources</a><a href="#buttons">Buttons</a><a href="#paths">Paths</a><a href="#fields">Fields</a><a href="#pages">Pages</a><a href="#devices">Devices</a><a href="#speed">Speed</a><a href="#health">Health</a><a href="#help">Help</a></nav></div>
<main id="out"></main>
<script src="/app.js"></script></body></html>`;

export const DASHBOARD_JS = `(() => {
'use strict';
const MIN_N = ${MIN_N};
const wilson = ${wilson.toString()};
` + String.raw`
const $ = (id) => document.getElementById(id);
const el = (tag, props, kids) => { const e = document.createElement(tag); Object.assign(e, props || {}); (kids || []).forEach((k) => { if (k !== null && k !== undefined) e.append(k); }); return e; };
const svg = (tag, attrs, kids) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) e.setAttribute(k, attrs[k]); (kids || []).forEach((k) => e.append(k)); return e; };
const num = (v) => (typeof v === 'number' && isFinite(v) ? v : 0);
const fmt = (n) => num(n).toLocaleString('en-CA');
const pct = (x, n) => (n > 0 ? (Math.round((x / n) * 1000) / 10) + '%' : '–');
const span = (x, n) => { const w = wilson(x, n); return Math.round(w[0] * 100) + ' to ' + Math.round(w[1] * 100) + '%'; };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dayLabel = (d) => { const p = String(d).split('-'); return MONTHS[Number(p[1]) - 1] + ' ' + Number(p[2]); };
const secs = (s) => (s >= 60 ? Math.floor(s / 60) + ' min ' + Math.round(s % 60) + ' s' : Math.round(s) + ' s');
const LABELS = {
  sessions: 'Visits', pageviews: 'Page views', bounces: 'Left within seconds', sessions_started: 'Started a calculator', sessions_completed: 'Got an answer',
  sessions_with_click: 'Visits that clicked', referral_clicks: 'Referral clicks', avg_active_s: 'Active time (s)', reached_a_calculator: 'Reached a calculator',
  views: 'Page views', views_with_click: 'Views with a click', exits: 'Visits ended here', calculator_viewed: 'Calculator shown', calculator_started: 'Started',
  answer_valid: 'Answer shown', calculator_completed: 'Got an answer', result_seen: 'Saw the result', cta_seen: 'Saw a button', referral_click: 'Clicked',
  plan_viewed: 'Saw the plan', scroll_25: 'Scrolled 25%', scroll_50: '50%', scroll_75: '75%', scroll_100: '100%', step_1: 'First page', step_2: 'Second page', step_3: 'Third page',
  last_field: 'Last field touched', last_section: 'Last part of the page seen', last_action: 'Last thing done', last_target: 'On what', path: 'Page', tool: 'Calculator',
  to_a_calculator: 'Went to a calculator', to_another_page: 'Went to another page', left_the_site: 'Left the site', time_to_click: 'Time from arriving to the click',
  avg_page_n: 'Page number (avg.)', avg_scroll_pct: 'Scrolled (avg. %)', avg_active_on_page_s: 'Active on the page (s)', avg_time_on_site_s: 'On the site (s)',
  had_started: 'Had started a calculator', had_answer: 'Had an answer', saw_result_here: 'Saw the result on that page', saw_result_this_visit: 'Saw a result this visit',
  rage: 'Repeated clicks', dead: 'Clicks on nothing', avg_order: 'Order filled in (avg.)', avg_fields_used: 'Fields filled in (avg.)', avg_answers: 'Answers (avg.)',
  link_path: 'Link', from_page: 'From page', host: 'Site', shown: 'Times shown', seen: 'Times seen', visits_with_click: 'Visits that clicked', os: 'System', col: 'Column',
  kind: 'Type', placement: 'Where the button is', section: 'Part of the page', target: 'What was clicked', field: 'Field', guide: 'Guide', landing: 'First page',
  measured: 'Page views measured', stage: 'When',
};
const label = (k) => LABELS[k] || (k.charAt(0).toUpperCase() + k.slice(1)).replace(/_/g, ' ');
const TOOLNAMES = { plan: 'Home page plan', fhsa: 'FHSA calculator', rrsp: 'RRSP calculator', tfsa: 'TFSA calculator', take_home: 'Take-home pay calculator', tax_refund: 'Tax refund calculator', capital_gains: 'Capital gains calculator', investment: 'Investment calculator', province: 'Province pages', guide: 'Guide', none: 'Other page' };
const PLACES = { plan_steps: 'In the steps of the plan', result_panel: 'Under a calculator result', closing_band: 'Band at the bottom of the page', guide_body: 'Inside the text of a guide', disclosure_page: 'On the disclosure page', footer: 'In the footer', other: 'Elsewhere' };
const plain = (s) => { const t = String(s).replace(/_/g, ' '); return t.charAt(0).toUpperCase() + t.slice(1); };
const pageName = (p) => (p === '/' ? 'Home page' : p === '(left)' ? 'Left the site' : p);
const fieldLabel = (v) => (v === '(none)' ? 'No field touched' : /^#?[a-z]-[a-z]/.test(v) ? plain(v.replace(/^#?[a-z]-/, '').replace(/[:-]/g, ' ')) + ' field' : v);
// How a stored code is shown. The CSV keeps the code itself.
const SHOW = {
  tool: (v) => TOOLNAMES[v] || v, placement: (v) => PLACES[v] || v, path: pageName, landing: pageName, guide: pageName, from_page: pageName,
  step_1: pageName, step_2: pageName, step_3: pageName, section: plain, last_section: plain, last_action: plain, device: plain, kind: plain,
  field: fieldLabel, last_field: fieldLabel, form: (v) => ({ calc: 'Calculator', room: 'Room calculator', plan: 'Home page plan' }[v] || v),
  day: (v) => dayLabel(v),
};
const show = (c, v) => (typeof v === 'number' ? fmt(v) : v === undefined || v === null ? '' : SHOW[c] ? SHOW[c](String(v)) : String(v).replace(/^[0-9][.] /, ''));

function csv(rows) {
  if (!rows.length) return '';
  const cols = Object.keys(rows[0]);
  // A value that a spreadsheet would run as a formula is written as text
  const q = (v) => { let s = v === null || v === undefined ? '' : String(v); if (/^[=+\-@\t\r]/.test(s) && typeof v !== 'number') s = "'" + s; return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  return [cols.join(','), ...rows.map((r) => cols.map((c) => q(r[c])).join(','))].join('\n');
}
function download(name, rows) {
  const a = el('a', { href: URL.createObjectURL(new Blob([csv(rows)], { type: 'text/csv' })), download: name + '.csv' });
  document.body.append(a); a.click(); a.remove();
}
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// A table in a card. o.keys: the columns to show (default: all). o.rates: [label, hits, outOf] adds
// a share with its 95% range, greyed when it rests on fewer than MIN_N. Columns come in the order:
// names, the main count, the shares, the other counts. On a phone only the first three kinds show.
function table(title, note, rows, o) {
  o = o || {};
  const head = el('h3', {}, [title]);
  if (rows.length) head.append(el('button', { type: 'button', className: 'ghost small', textContent: 'CSV', title: 'Download this table', onclick: () => download(slug(title), rows) }));
  const box = el('div', { className: 'box' + (o.wide ? ' wide' : '') }, [head]);
  if (note) box.append(el('p', { className: 'note', textContent: note }));
  if (!rows.length) { box.append(el('p', { className: 'note', textContent: 'Nothing in this period.' })); return box; }
  const all = o.keys || Object.keys(rows[0]);
  const names = all.filter((c) => typeof rows[0][c] !== 'number'); const counts = all.filter((c) => typeof rows[0][c] === 'number');
  const rates = o.rates || [];
  const t = el('table');
  const th = (text, cls) => el('th', { textContent: text, className: cls, scope: 'col' });
  t.append(el('thead', {}, [el('tr', {}, [
    ...names.map((c, i) => th(label(c), i ? 'minor' : '')), ...counts.slice(0, 1).map((c) => th(label(c), 'n')),
    ...rates.map((r) => th(r[0], 'n' + (r[3] ? ' minor' : ''))), ...counts.slice(1).map((c) => th(label(c), 'n minor')),
  ])]));
  const body = el('tbody');
  const shown = rows.slice(0, o.limit || 8);
  const fill = (list) => {
    for (const r of list) {
      const tr = el('tr');
      names.forEach((c, i) => {
        const td = el('td', { className: i ? 'minor' : '' }, [show(c, r[c])]);
        if (!i && names.length > 1) td.append(el('span', { className: 'sub', textContent: names.slice(1).map((k) => show(k, r[k])).filter(Boolean).join(' · ') }));
        tr.append(td);
      });
      const cell = (c, cls) => tr.append(el('td', { textContent: show(c, r[c]), className: cls }));
      counts.slice(0, 1).forEach((c) => cell(c, 'n'));
      for (const rt of rates) {
        const x = Math.min(num(r[rt[1]]), num(r[rt[2]])); const n = num(r[rt[2]]);
        const td = el('td', { className: 'n' + (n < MIN_N ? ' weak' : '') + (rt[3] ? ' minor' : '') }, [pct(x, n) + ' ']);
        if (n > 0) td.append(el('small', { textContent: '(' + span(x, n) + (n < MIN_N ? ', hint' : '') + ')' }));
        if (n < MIN_N) td.title = 'Fewer than ' + MIN_N + ' to go on: a hint, not a finding';
        tr.append(td);
      }
      counts.slice(1).forEach((c) => cell(c, 'n minor'));
      body.append(tr);
    }
  };
  fill(shown);
  t.append(body);
  box.append(el('div', { className: 'scroll' }, [t]));
  if (rows.length > shown.length) {
    const more = el('button', { type: 'button', className: 'ghost small', textContent: 'Show all ' + rows.length + ' rows' });
    more.onclick = () => { fill(rows.slice(shown.length)); more.remove(); };
    box.append(el('div', { className: 'row' }, [more]));
  }
  return box;
}
const section = (id, title, lead, kids) => el('section', { id }, [el('h2', { textContent: title }), lead ? el('p', { className: 'lead', textContent: lead }) : null, ...kids]);
// A section that opens on demand: its summary says what is inside in one line.
const fold = (id, title, line, lead, kids) => el('section', { id }, [el('details', { className: 'fold' }, [
  el('summary', {}, [el('h2', { textContent: title }), el('span', { textContent: line })]), lead ? el('p', { className: 'lead', textContent: lead }) : null, ...kids,
])]);
const grid = (kids) => el('div', { className: 'grid2' }, kids);
function openTo(hash) {
  const target = hash && document.getElementById(hash.slice(1));
  const d = target && target.querySelector('details.fold,details.help');
  if (d) d.open = true;
}

// ---- State: the period, remembered on this device (the dashboard's own address, not the site's) ----
const KEY = 'ms-dash-range';
let state = { days: 28, from: '', to: '', metric: 'sessions' };
try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* private mode */ }
if (![0, 7, 28, 90].includes(state.days)) state.days = 28;
if (!['sessions', 'sessions_with_click', 'referral_clicks', 'sessions_completed'].includes(state.metric)) state.metric = 'sessions';
const remember = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode */ } };
let data = null;

function query() {
  if (state.days) return 'days=' + state.days;
  return 'from=' + encodeURIComponent(state.from) + '&to=' + encodeURIComponent(state.to);
}
function syncControls() {
  document.querySelectorAll('.seg button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.days) === state.days)));
  $('custom').classList.toggle('on', state.days === 0);
  if (state.from) $('from').value = state.from;
  if (state.to) $('to').value = state.to;
}
async function load() {
  syncControls();
  if (!state.days && !(state.from && state.to)) { $('status').textContent = 'Choose two dates, then Show.'; return; }
  $('status').textContent = 'Loading…';
  try {
    const res = await fetch(location.origin + '/api/report?' + query(), { credentials: 'same-origin', headers: { 'x-ms-dash': '1' } });
    if (!res.ok) throw new Error(res.status === 400 ? 'Those dates are not a valid period (the first must not be after the second).' : await res.text());
    data = await res.json();
    if (!state.days) { state.from = data.range.fromDay; state.to = data.range.toDay; }
    const open = [...document.querySelectorAll('details.fold[open]')].map((d) => d.parentElement.id);
    render();
    open.forEach((id) => openTo('#' + id));
    // On a narrow screen the charts scroll sideways: start at the latest days
    document.querySelectorAll('.chartbox').forEach((b) => { b.scrollLeft = b.scrollWidth; });
    openTo(location.hash);
    const h = data.health;
    const live = data.liveSkipped ? ' Today is not counted yet: the day\'s free database reads are nearly used up (see Health).' : '';
    const rec = { ok: 'The log is recording.', watch: 'Nothing recorded for a day (see Health).', silent: 'Nothing recorded for two days (see Health).', new: 'Nothing recorded yet.' }[h.status];
    $('status').textContent = dayLabel(data.range.fromDay) + ' to ' + dayLabel(data.range.toDay) + ', days in Toronto time. ' + rec + ' Updated ' + new Date().toLocaleTimeString('en-CA', { hour: '2-digit', minute: '2-digit' }).replace(/[.]$/, '') + '.' + live;
  } catch (e) {
    $('status').textContent = 'Could not load.';
    $('out').replaceChildren(el('div', { className: 'err', textContent: String(e && e.message ? e.message : e) }));
  }
}
async function post(path, body) {
  const res = await fetch(location.origin + path, { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json', 'x-ms-dash': '1' }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error('That was not saved (' + res.status + '). Check the date and the text.');
  await load();
}
const fail = (e) => { $('status').textContent = String(e && e.message ? e.message : e); };
const nDays = () => data.trend.length / 2;

// ---- Parts ----
const TAGS = { act: 'Needs attention', look: 'Worth a look', good: 'Working', info: 'For context' };
function findings() {
  const list = el('ul', { className: 'finds' });
  const FIRST = 3;
  data.insights.forEach((f, i) => {
    const li = el('li', { className: 'find ' + f.level + (f.weak ? ' weak' : '') }, [
      el('span', { className: 'tag', textContent: f.weak ? 'Hint only: fewer than ' + MIN_N + ' to go on' : TAGS[f.level] }),
      el('h3', { textContent: f.title }), el('p', { textContent: f.detail }),
    ]);
    if (f.rate && f.rate.n > 0) li.append(el('p', {}, [el('small', { textContent: 'Likely between ' + span(f.rate.x, f.rate.n) + ' (95% range, based on ' + fmt(f.rate.n) + ').' })]));
    li.append(el('a', { href: '#' + f.see, textContent: 'See the numbers', onclick: () => openTo('#' + f.see) }));
    if (i >= FIRST) li.hidden = true;
    list.append(li);
  });
  if (data.insights.length <= FIRST) return list;
  const more = el('button', { type: 'button', className: 'ghost', textContent: 'Show ' + (data.insights.length - FIRST) + ' more' });
  more.onclick = () => { list.querySelectorAll('li[hidden]').forEach((li) => { li.hidden = false; }); more.remove(); };
  return el('div', {}, [list, el('div', { className: 'row' }, [more])]);
}

// "up 74% from 393 in the 28 days before", in words a count can carry
function against(now, before) {
  const tail = ' in the ' + nDays() + ' days before';
  if (!num(data.previous.totals[0].sessions)) return 'nothing recorded' + tail;
  if (!before) return now ? 'none' + tail : 'none before either';
  const change = Math.round(((now - before) / before) * 100);
  return (change === 0 ? 'the same as' : change > 0 ? 'up ' + change + '% from ' + fmt(before) : 'down ' + (-change) + '% from ' + fmt(before)) + (change === 0 ? ' the ' + nDays() + ' days before' : tail);
}
function cards() {
  const t = data.reports.totals[0]; const b = data.previous.totals[0] || {};
  const card = (big, name, lines) => el('div', { className: 'card' }, [el('b', { textContent: big }), el('span', { textContent: name }), ...lines.map((l) => el('em', { textContent: l }))]);
  const share = (x, n) => (n ? pct(x, n) + ' of visits (likely ' + span(x, n) + ')' : 'no visits yet');
  const s = signupsIn(data.range.fromDay, data.range.toDay);
  const sign = card(s === null ? '–' : fmt(s), 'Sign-ups you recorded', [s === null ? 'Type the total from the Wealthsimple app' : s > 0 ? 'about ' + (Math.round((t.referral_clicks / s) * 10) / 10) + ' clicks per sign-up' : 'none in this period']);
  sign.append(el('a', { href: '#signups', textContent: 'Add today\'s total', style: 'font-size:13px;display:inline-block;padding:12px 0 6px' }));
  return el('div', { className: 'cards' }, [
    card(fmt(t.sessions), 'Visits', [against(t.sessions, b.sessions), fmt(t.pageviews) + ' page views, ' + secs(t.avg_active_s) + ' active per visit']),
    card(fmt(t.sessions_completed), 'Visits that got an answer from a calculator', [share(t.sessions_completed, t.sessions), against(t.sessions_completed, b.sessions_completed)]),
    card(fmt(t.sessions_with_click), 'Visits that clicked your Wealthsimple link', [share(t.sessions_with_click, t.sessions), against(t.sessions_with_click, b.sessions_with_click), fmt(t.referral_clicks) + (t.referral_clicks === 1 ? ' click' : ' clicks') + ' on the link in all']),
    sign,
  ]);
}

// Sign-ups between two days, from the running totals the owner typed. null when it can't be known.
function signupsIn(fromDay, toDay) {
  const rows = data.signups || [];
  let start = null; let end = null;
  for (const r of rows) { if (r.day < fromDay) start = r; if (r.day <= toDay) end = r; }
  if (!end) return null;
  if (!start) { const first = rows[0]; if (first === end) return null; start = first; }
  return Math.max(0, end.total - start.total);
}

const METRICS = [['sessions', 'Visits'], ['sessions_completed', 'Visits that got an answer'], ['sessions_with_click', 'Visits that clicked'], ['referral_clicks', 'Referral clicks']];
function niceTop(max) {
  const steps = [1, 2, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000];
  for (const s of steps) if (s * 4 >= max) return s * 4;
  return Math.ceil(max / 4) * 4;
}
function trend() {
  const m = state.metric;
  const all = data.trend; const half = all.length / 2;
  const prev = all.slice(0, half); const cur = all.slice(half);
  const hasPrev = num(data.previous.totals[0].sessions) > 0;
  const fs = innerWidth < 640 ? 17 : innerWidth < 1000 ? 14 : 12;
  const n = cur.length; const W = 960; const H = 250; const L = 44; const R = 8; const T = 12; const B = 48;
  const top = niceTop(Math.max(1, ...cur.map((d) => num(d[m])), ...(hasPrev ? prev.map((d) => num(d[m])) : [])));
  const x = (i) => L + ((W - L - R) * (i + 0.5)) / n; const y = (v) => T + (H - T - B) * (1 - v / top);
  const bw = Math.max(2, Math.min(40, ((W - L - R) / n) * 0.66));
  const name = METRICS.find((k) => k[0] === m)[1];
  const total = cur.reduce((a, d) => a + num(d[m]), 0); const before = prev.reduce((a, d) => a + num(d[m]), 0);
  const tip = el('p', { className: 'note', textContent: 'Click or tap a bar or a marker to read that day.' });
  tip.setAttribute('aria-live', 'polite');
  const g = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'chart', role: 'img', 'aria-label': name + ' per day: ' + fmt(total) + ' in this period, ' + fmt(before) + ' in the period before.' });
  for (let i = 0; i <= 4; i++) {
    const v = (top / 4) * i;
    g.append(svg('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), stroke: '#e7dfd3', 'stroke-width': 1 }));
    g.append(svg('text', { x: L - 6, y: y(v) + 4, 'text-anchor': 'end', 'font-size': fs, fill: '#665d54' }, [fmt(v)]));
  }
  const index = new Map(cur.map((d, i) => [d.day, i]));
  const marks = new Map();
  for (const note of data.notes) if (index.has(note.day)) marks.set(note.day, (marks.get(note.day) || []).concat(note));
  const say = (d, i) => {
    const today = d.day === data.today ? ' (today so far)' : '';
    const was = hasPrev && prev[i] ? ' The same day of the period before: ' + fmt(prev[i][m]) + '.' : '';
    const notes = (marks.get(d.day) || []).map((k) => (k.kind === 'deploy' ? 'Site change: ' : 'Your note: ') + k.text).join(' · ');
    return dayLabel(d.day) + today + ': ' + fmt(d[m]) + ' ' + name.toLowerCase() + '.' + was + (notes ? ' ' + notes : '');
  };
  cur.forEach((d, i) => {
    const v = num(d[m]);
    // a wide, invisible target over the whole day, so a short bar can still be tapped
    const hit = svg('rect', { x: x(i) - (W - L - R) / n / 2, y: T, width: (W - L - R) / n, height: H - T - B, fill: 'transparent' });
    const bar = svg('rect', { x: x(i) - bw / 2, y: y(v), width: bw, height: Math.max(0, y(0) - y(v)), rx: Math.min(3, bw / 2), fill: '#1f6a4d', 'fill-opacity': d.day === data.today ? 0.45 : 1 });
    for (const r of [hit, bar]) { r.append(svg('title', {}, [say(d, i)])); r.addEventListener('click', () => { tip.textContent = say(d, i); }); }
    g.append(hit, bar);
  });
  if (hasPrev) g.append(svg('polyline', { points: prev.map((d, i) => x(i) + ',' + y(num(d[m]))).join(' '), fill: 'none', stroke: '#1c1713', 'stroke-opacity': 0.55, 'stroke-width': 1.5, 'stroke-dasharray': '5 4', 'pointer-events': 'none' }));
  const every = Math.ceil(n / (fs > 12 ? 6 : 8));
  cur.forEach((d, i) => { if ((n - 1 - i) % every === 0) g.append(svg('text', { x: Math.min(x(i), W - R - fs * 1.6), y: H - B + fs + 3, 'text-anchor': 'middle', 'font-size': fs, fill: '#665d54' }, [dayLabel(d.day)])); });
  for (const [day, list] of marks) {
    const i = index.get(day); const cx = x(i); const cy = H - 14;
    const own = list.some((k) => k.kind === 'note');
    const shape = own ? 'M' + cx + ' ' + (cy - 7) + 'L' + (cx + 7) + ' ' + cy + 'L' + cx + ' ' + (cy + 7) + 'L' + (cx - 7) + ' ' + cy + 'Z' : 'M' + (cx - 7) + ' ' + (cy + 6) + 'L' + cx + ' ' + (cy - 6) + 'L' + (cx + 7) + ' ' + (cy + 6) + 'Z';
    const mark = svg('path', { d: shape, fill: own ? '#1c1713' : '#2f6cc4' });
    mark.append(svg('title', {}, [say(cur[i], i)]));
    mark.addEventListener('click', () => { tip.textContent = say(cur[i], i); });
    g.append(svg('line', { x1: cx, x2: cx, y1: T, y2: H - B, stroke: own ? '#1c1713' : '#2f6cc4', 'stroke-width': 1, 'stroke-dasharray': '2 3', 'pointer-events': 'none' }));
    g.append(mark);
    const hit = svg('circle', { cx, cy, r: 22, fill: 'transparent' });
    hit.addEventListener('click', () => { tip.textContent = say(cur[i], i); });
    g.append(hit);
  }
  const pick = el('select', { id: 'metric', onchange: (e) => { state.metric = e.target.value; remember(); render(); } }, METRICS.map((k) => el('option', { value: k[0], textContent: k[1], selected: k[0] === m })));
  const leg = (cls, style, text) => el('span', {}, [el('i', { className: cls, style }), text]);
  // The owner's own notes first, then the changes to the site, newest first
  const inRange = data.notes.filter((k) => index.has(k.day)).reverse().sort((a, b) => (a.kind === 'note' ? 0 : 1) - (b.kind === 'note' ? 0 : 1));
  const notes = el('ul', { className: 'notes' });
  const noteRow = (k) => {
    const li = el('li', {}, [el('time', { textContent: dayLabel(k.day) }), el('span', { className: 'k', textContent: k.kind === 'deploy' ? 'site change' : 'your note' }), el('span', { textContent: k.text })]);
    if (k.kind === 'note') li.append(el('button', { type: 'button', className: 'ghost small', textContent: 'Remove', onclick: () => post('/api/note', { delete: k.id }).catch(fail) }));
    return li;
  };
  inRange.slice(0, 3).forEach((k) => notes.append(noteRow(k)));
  let moreNotes = null;
  if (inRange.length > 3) {
    moreNotes = el('button', { type: 'button', className: 'ghost small', textContent: 'Show all ' + inRange.length });
    moreNotes.onclick = () => { inRange.slice(3).forEach((k) => notes.append(noteRow(k))); moreNotes.remove(); };
  }
  const day = el('input', { type: 'date', id: 'note-day', value: data.today, max: data.today });
  const text = el('input', { type: 'text', id: 'note-text', maxLength: 200, placeholder: 'e.g. Posted the FHSA Reel', size: 30 });
  const add = el('form', { className: 'row', onsubmit: (e) => { e.preventDefault(); post('/api/note', { day: day.value, text: text.value }).catch(fail); } }, [
    el('label', {}, ['Add a note for ', day]), el('label', {}, ['What happened ', text]), el('button', { type: 'submit', textContent: 'Add note' }),
  ]);
  return el('div', { className: 'box' }, [
    el('div', { className: 'row' }, [el('label', {}, ['Show ', pick]), el('button', { type: 'button', className: 'ghost small', textContent: 'CSV', onclick: () => download('trend', all) })]),
    el('div', { className: 'chartbox' }, [g]), tip,
    el('div', { className: 'legend' }, [leg('', 'background:#1f6a4d', 'This period (today, so far, is paler)'), hasPrev ? leg('dash', '', 'The ' + n + ' days before') : null, leg('', 'background:#2f6cc4', 'A change to the site went live'), leg('dia', 'background:#1c1713', 'Your note')]),
    el('p', { className: 'note', textContent: (hasPrev ? '' : 'Nothing was recorded in the ' + n + ' days before, so there is no line to compare with. ') + 'Small daily numbers jump around by chance: compare whole weeks, and the days after a marker with the days before it.' }),
    inRange.length ? notes : null, moreNotes ? el('div', { className: 'row' }, [moreNotes]) : null, add,
  ]);
}

const STEPS = [['views', 'Opened the page'], ['calculator_started', 'Started typing'], ['calculator_completed', 'Got an answer'], ['result_seen', 'Saw the result'], ['cta_seen', 'Saw a button'], ['referral_click', 'Clicked']];
function funnels() {
  const out = [];
  for (const f of data.reports.funnel) {
    const steps = el('div', { className: 'steps' });
    // The step the fewest carry on from, when under 60% do. (Most people never click a button, on any
    // site, so the last step is left out: the Buttons section compares buttons with each other.)
    let worst = -1; let low = 0.6;
    for (let i = 1; i < STEPS.length - 1; i++) { const p = num(f[STEPS[i - 1][0]]); const k = p >= MIN_N ? Math.min(num(f[STEPS[i][0]]), p) / p : 1; if (k < low) { low = k; worst = i; } }
    const opened = num(f.views);
    STEPS.forEach((s, i) => {
      const v = num(f[s[0]]); const prev = i ? num(f[STEPS[i - 1][0]]) : 0;
      const kept = i ? el('small', { className: i === worst ? 'lost' : '', textContent: prev ? pct(Math.min(v, prev), prev) + ' of the step before' + (prev < MIN_N ? ' (hint)' : '') : '' }) : el('small', { textContent: 'page views' });
      steps.append(el('div', { className: 'step' }, [s[1], el('b', { textContent: fmt(v) }), kept, el('i', { style: 'width:' + (opened ? Math.round((Math.min(v, opened) / opened) * 100) : 0) + '%' })]));
    });
    out.push(el('div', { className: 'box' }, [el('h3', { textContent: TOOLNAMES[f.tool] || f.tool }), steps]));
  }
  if (!out.length) out.push(el('div', { className: 'box' }, [el('p', { className: 'note', textContent: 'No calculator page was opened in this period.' })]));
  return out;
}

function signups() {
  const t = data.reports.totals[0];
  const day = el('input', { type: 'date', value: data.today, max: data.today });
  const total = el('input', { type: 'number', min: 0, step: 1, inputMode: 'numeric', required: true, style: 'width:7em' });
  const form = el('form', { className: 'row', onsubmit: (e) => { e.preventDefault(); post('/api/signups', { day: day.value, total: Number(total.value) }).catch(fail); } }, [
    el('label', {}, ['On ', day]), el('label', {}, ['total sign-ups so far ', total]), el('button', { type: 'submit', textContent: 'Save' }),
  ]);
  const rows = (data.signups || []).map((r, i, a) => ({ day: r.day, new_since_the_entry_before: i ? Math.max(0, r.total - a[i - 1].total) : 0, total_so_far: r.total }));
  const s = signupsIn(data.range.fromDay, data.range.toDay);
  const line = s === null ? 'Enter the total at least twice (say, every Monday) and this will show how many referral clicks it takes to get one sign-up.'
    : 'In this period: ' + fmt(t.referral_clicks) + ' referral clicks and ' + fmt(s) + ' sign-ups recorded' + (s > 0 ? ', so about ' + (Math.round((t.referral_clicks / s) * 10) / 10) + ' clicks per sign-up.' : '.');
  const box = table('Sign-up totals you entered', 'Wealthsimple shares no data with this site. Open the Wealthsimple app, find how many people have signed up with your link in total, and type that number here. One entry per day; saving again replaces it.', rows.slice().reverse());
  box.append(form, el('p', { className: 'note', textContent: line }));
  if (rows.length) {
    const last = rows[rows.length - 1];
    box.append(el('div', { className: 'row' }, [el('button', { type: 'button', className: 'ghost small', textContent: 'Remove the entry for ' + dayLabel(last.day), onclick: () => post('/api/signups', { day: last.day, delete: true }).catch(fail) })]));
  }
  return box;
}

const HEALTH_WORDS = { ok: 'Recording', watch: 'Quiet for a day', silent: 'Silent for two days', new: 'Nothing recorded yet' };
function health() {
  const h = data.health; const u = h.usage;
  const last = h.last ? new Date(h.last).toLocaleString('en-CA', { dateStyle: 'medium', timeStyle: 'short' }) + ' (' + (h.hoursSinceLast < 1 ? 'under an hour' : Math.round(h.hoursSinceLast) + ' h') + ' ago)' : 'never';
  const meter = (name, used, limit, unit) => {
    const share = Math.min(1, used / limit);
    return el('tr', {}, [el('td', { textContent: name }), el('td', { className: 'n', textContent: fmt(unit ? Math.round(used / unit) : used) + ' of ' + fmt(unit ? Math.round(limit / unit) : limit) + (unit ? ' MB' : '') }),
      el('td', {}, [el('div', { className: 'meter' + (share >= 0.9 ? ' bad' : share >= 0.6 ? ' warn' : '') }, [el('i', { style: 'width:' + Math.max(share > 0 ? 1 : 0, Math.round(share * 100)) + '%' })])]), el('td', { className: 'n', textContent: pct(used, limit) })]);
  };
  const use = el('table', {}, [el('thead', {}, [el('tr', {}, ['Cloudflare\'s free allowance, today', 'Used', '', 'Share'].map((t, i) => el('th', { textContent: t, className: i % 2 ? 'n' : '', scope: 'col' })))]), el('tbody', {}, [
    meter('Messages from the site', u.requests, u.limits.requests), meter('Database writes', u.rowsWritten, u.limits.rowsWritten),
    meter('Database reads', u.rowsRead, u.limits.rowsRead), meter('Database size', u.storageBytes, u.limits.storageBytes, 1e6),
  ])]);
  const W = 960; const H = 110; const max = Math.max(1, ...h.hourly.map((x) => x.ok + x.rejected));
  const g = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'chart', role: 'img', 'aria-label': 'Messages received per hour over the last 48 hours' });
  h.hourly.forEach((x, i) => {
    const bw = W / 48 - 2; const hOk = ((H - 22) * x.ok) / max; const hRej = ((H - 22) * x.rejected) / max;
    const t = new Date(x.hour * 3600000).toLocaleString('en-CA', { weekday: 'short', hour: '2-digit' });
    const a = svg('rect', { x: i * (W / 48) + 1, y: H - 22 - hOk, width: bw, height: Math.max(hOk, x.ok ? 1 : 0), fill: '#1f6a4d' });
    a.append(svg('title', {}, [t + ': ' + x.ok + ' stored, ' + x.rejected + ' refused']));
    g.append(a);
    if (x.rejected) g.append(svg('rect', { x: i * (W / 48) + 1, y: H - 22 - hOk - hRej, width: bw, height: Math.max(hRej, 1), fill: '#b23320' }));
    if (i % 12 === 0) g.append(svg('text', { x: i * (W / 48) + 1, y: H - 5, 'font-size': 13, fill: '#665d54' }, [t]));
  });
  const level = ['Everything is being stored.', 'Saving writes: visits, calculator steps and referral clicks are stored; other detail is left out until the allowance resets.', 'Nearly out of writes: only referral clicks and finished calculators are stored until the allowance resets.'][u.level];
  const days = h.daily.slice().reverse().map((d) => ({ day: d.day, messages_received: d.req, stored: d.ok, things_recorded: d.ev, referral_clicks: d.ref, refused: d.rejected, failed_to_store: d.errors, left_out_to_save_writes: d.skipped + d.trimmed, database_writes: d.w, database_reads: d.r, dashboard_loads: d.dash }));
  const why = { bot: 'A known crawler or automated browser', origin: 'Sent from another website', size: 'Too large', json: 'Not readable', version: 'From a version of the site\'s script the log does not know', shape: 'Not in the expected form', empty: 'Nothing in it that is allowed', method: 'Not sent the way the site sends' };
  const refused = Object.keys(h.rejected).map((k) => ({ reason: why[k] || k, messages: h.rejected[k] })).filter((r) => r.messages > 0).sort((a, b) => b.messages - a.messages);
  const t = data.reports.totals[0];
  const bots = data.reports.bots.map((b) => ({ reason: { network: 'Came from a hosting company\'s network', instant: 'One page, under a second, nothing done', no_input: 'One page on a desktop, no mouse or key used' }[b.reason] || b.reason, visits: b.visits, referral_clicks: b.referral_clicks }));
  return [
    el('div', { className: 'box' }, [
      el('div', { className: 'row' }, [el('span', { className: 'pill ' + h.status, textContent: HEALTH_WORDS[h.status] }), el('span', { textContent: 'Last message stored: ' + last })]),
      el('p', { className: 'note', textContent: level + ' The allowances reset every day at midnight UTC, in ' + (u.resetsInMin >= 90 ? Math.round(u.resetsInMin / 60) + ' hours.' : u.resetsInMin + ' minutes.') }),
      el('div', { className: 'scroll' }, [use]),
      el('h3', { textContent: 'Messages per hour, last 48 hours', style: 'margin-top:12px' }), el('div', { className: 'chartbox' }, [g]),
      el('div', { className: 'legend' }, [el('span', {}, [el('i', { style: 'background:#1f6a4d' }), 'stored']), el('span', {}, [el('i', { style: 'background:#b23320' }), 'refused'])]),
    ]),
    grid([
      table('Visits left out as automated, this period', fmt(t.suspected_bots) + ' of ' + fmt(t.suspected_bots + t.sessions) + ' visits. If "referral clicks" here is not 0, real people may be being left out: tell Claude.', bots),
      table('Messages refused, last 14 days', 'Counts only: what was refused is never kept.', refused),
      table('Versions of the site\'s script, last 14 days', 'After the script changes, tabs opened before the change keep sending the older version for a while. "Refused" should stay at 0.', [{ version: 'Current', messages: h.versions.current }, { version: 'Older, still accepted', messages: h.versions.older }, { version: 'Unknown, refused', messages: h.versions.refused }]),
      table('Day by day, last 14 days', 'What the log received and what it cost. These days are UTC days, as Cloudflare counts them. "Failed to store" are messages the database did not take.', days, { wide: true, limit: 14 }),
    ]),
  ];
}

function help() {
  const d = el('dl');
  const terms = [
    ['Visit', 'One person, in one browser tab, until they close it or stop for 30 minutes. The same person tomorrow is a new visit: the site keeps nothing that would recognise them.'],
    ['Referral click', 'A click on any link to Wealthsimple with your invite code. It is the last thing this site can see: sign-ups happen on Wealthsimple.'],
    ['Got an answer', 'A calculator showed a result for the numbers typed. The numbers themselves are never recorded.'],
    ['Left within seconds', 'One page, under 10 seconds of activity, and nothing clicked or typed.'],
    ['The range in brackets', 'With few visits, a percentage is rough. "12% (7 to 19%)" means the true rate is very likely between 7 and 19. Two rates whose ranges overlap may not really differ.'],
    ['Hint', 'Fewer than ' + MIN_N + ' visits behind the figure (shown in grey italics). Wait for more before changing anything because of it.'],
    ['The period before', 'The same number of days just before the ones shown: the dashed line on the chart.'],
    ['Site change', 'A change that went live on the site. Added to the chart by itself, within the hour.'],
    ['Source and tags', 'Where a visit came from: the site that linked here, or the tag on the link. To tell your Reels apart, end each link with its own tag, for example ?utm_source=instagram&utm_content=fhsa-reel.'],
    ['Automated visit', 'A visit that looks like a program, not a person. Left out of every figure; counted under Health.'],
    ['Active time', 'Seconds the tab was in front and the person was doing something, not time with the tab open.'],
    ['Loads well / slowly', 'The main content shows within 2.5 seconds (well) or takes more than 4 (slowly). These are the lines Google uses.'],
    ['Today', 'Counted fresh each time you load, so your own test shows within a minute. Earlier days are counted once, two hours after they end.'],
  ];
  for (const t of terms) d.append(el('dt', { textContent: t[0] }), el('dd', { textContent: t[1] }));
  return el('details', { className: 'help', id: 'help-box' }, [el('summary', { textContent: 'What the words mean' }), d,
    el('p', { className: 'note', textContent: 'A weekly routine: read "What to look at"; check the line at the top says the log is recording; type the sign-up total from the Wealthsimple app; add a note for anything you posted or changed; pick one finding that is not a hint and ask Claude to work on it.' })]);
}

function render() {
  const R = data.reports; const t = R.totals[0];
  const clicked = [['Share that clicked', 'sessions_with_click', 'sessions']];
  const answered = ['Share that got an answer', 'sessions_completed', 'sessions'];
  const vit = R.vitals.map((v) => ({ path: v.path, device: v.device, measured: v.views, lcp_measured: v.lcp_measured, lcp_good: v.lcp_good, lcp_poor: v.lcp_poor, inp_measured: v.inp_measured, inp_good: v.inp_good, cls_measured: v.cls_measured, cls_good: v.cls_good }));
  const errs = R.errors.map((e) => ({ path: e.path, browser: e.browser, kind: e.kind, file: e.file, line: e.line, col: e.col, errors: e.errors, visits: e.visits }));
  const phone = R.device_types.find((d) => d.device === 'phone');
  const slow = R.vitals.filter((v) => v.lcp_measured >= MIN_N && v.lcp_poor / v.lcp_measured >= 0.25).length;
  const topPath = R.paths[0];
  const stuck = R.abandon.filter((a) => a.stage === 'before an answer')[0];
  $('out').replaceChildren(
    section('look', 'What to look at', 'The period in four numbers, then what stands out, most pressing first. Grey cards rest on too few visits to act on.', [cards(), findings()]),
    section('trend', 'Trend', '', [trend()]),
    section('signups', 'Sign-ups', '', [signups()]),
    section('funnel', 'Calculators, step by step', 'Of the page views that opened each calculator, how many reached each step. The green line shows how many are left. Red marks the step where most people leave, when fewer than 60% carry on.', [
      ...funnels(),
      grid([
        table('The same steps, phone against desktop', '', R.funnel_devices, { keys: ['tool', 'device', 'views', 'calculator_started', 'calculator_completed', 'result_seen', 'cta_seen', 'referral_click'], rates: [['Share that got an answer', 'calculator_completed', 'views'], ['Share that clicked', 'referral_click', 'views']], wide: true }),
      ]),
    ]),
    section('sources', 'Where visits come from', 'A source is the site that sent the visit, or the tag on the link, or "(direct)" when there is neither (Help explains tags).', [
      table('Sources and campaigns', '', R.sources, { keys: ['source', 'medium', 'campaign', 'content', 'sessions', 'sessions_completed', 'sessions_with_click', 'referral_clicks', 'bounces'], rates: [answered, ...clicked] }),
      table('First pages', 'The page a visit started on, and what the visit went on to do.', R.landing, { keys: ['landing', 'sessions', 'reached_a_calculator', 'sessions_started', 'sessions_completed', 'sessions_with_click', 'bounces'], rates: [...clicked, ['Share that reached a calculator', 'reached_a_calculator', 'sessions', 1]] }),
    ]),
    section('buttons', 'Wealthsimple buttons', 'Each place a button to Wealthsimple appears: how often it came into view, and how often it was clicked.', [
      table('Seen against clicked', '', R.placements, { rates: [['Clicked when seen', 'clicks', 'seen']] }),
      table('What had happened before the click', 'Per place: how far down the page, how long on the site, and whether a calculator had given an answer.', R.referral_context),
    ]),
    fold('paths', 'Paths through the site', topPath ? 'Most common: ' + [topPath.step_1, topPath.step_2, topPath.step_3].filter(Boolean).map(pageName).join(' → ') : 'No visits yet', '', [
      table('The first three pages of visits', '', R.paths, { keys: ['step_1', 'step_2', 'step_3', 'sessions', 'sessions_completed', 'sessions_with_click'], rates: clicked }),
      grid([
        table('Where a guide\'s readers go next', '', R.handoffs, { rates: [['Share that went to a calculator', 'to_a_calculator', 'views']], wide: true }),
        table('How long before a referral click', 'From arriving on the site to each click on a Wealthsimple link.', R.time_to_click),
      ]),
    ]),
    fold('fields', 'Where people stop', stuck ? 'Most often at the ' + show('last_field', stuck.last_field) + ' of the ' + (TOOLNAMES[stuck.tool] || stuck.tool) : 'Nobody started a calculator and left', 'Which field was touched last when a calculator was started and left. Never what was typed.', [
      grid([
        table('Started, then left without clicking', '', R.abandon),
        table('Fields people fill in', '', R.fields),
        table('Calculators that asked for more before answering', 'How often a calculator could not answer yet with what had been filled in.', R.validation, { keys: ['tool', 'shown'] }),
        table('Clicks that did nothing, or were repeated', 'Signs that something looks clickable and is not, or is slow to answer. The names are the page\'s own code names.', R.frustration),
      ]),
    ]),
    fold('pages', 'Pages', fmt(R.pages.length) + ' pages viewed, ' + fmt(t.pageviews) + ' page views', '', [
      table('Every page', '', R.pages, { keys: ['path', 'views', 'avg_active_s', 'exits', 'views_with_click', 'scroll_25', 'scroll_50', 'scroll_75', 'scroll_100'], rates: [['Share of visits that ended here', 'exits', 'views']], wide: true }),
      grid([
        table('Where visits end', '', R.exits),
        table('The last thing done before leaving', '', R.exit_actions),
        table('What gets clicked', 'The names are the page\'s own code names.', R.clicks),
        table('Parts of each page that came into view', '', R.sections),
        table('Links to other sites', 'Other than Wealthsimple.', R.outbound),
      ]),
    ]),
    fold('devices', 'Devices and places', phone && t.sessions ? pct(phone.sessions, t.sessions) + ' of visits are on a phone' : 'No visits yet', '', [grid([
      table('Phone, tablet, desktop', '', R.device_types, { keys: ['device', 'sessions', 'sessions_started', 'sessions_completed', 'sessions_with_click', 'bounces'], rates: [answered, ...clicked], wide: true }),
      table('Browsers', 'The browser\'s family only: its full description is never kept.', R.devices, { keys: ['device', 'browser', 'os', 'sessions', 'sessions_completed', 'sessions_with_click'], rates: clicked, wide: true }),
      table('Countries and provinces', 'From Cloudflare. No IP address is ever read.', R.geo, { keys: ['country', 'region', 'sessions', 'sessions_with_click'] }),
    ])]),
    fold('speed', 'Speed and errors', (slow ? slow + (slow === 1 ? ' page loads' : ' pages load') + ' slowly' : 'No page loads slowly') + '; ' + (errs.length ? 'a script failed on visitors\' devices' : 'no script errors'), 'Measured in real visits, on visitors\' own devices, and kept only as fast, medium or slow.', [
      table('Speed, per page and device', 'How soon the main content shows (within 2.5 seconds is good, over 4 is slow), whether taps are answered quickly, and whether the page stays still while it loads.', vit, { keys: ['path', 'device', 'measured'], rates: [['Loads slowly', 'lcp_poor', 'lcp_measured'], ['Loads well', 'lcp_good', 'lcp_measured', 1], ['Answers taps quickly', 'inp_good', 'inp_measured', 1], ['Stays still', 'cls_good', 'cls_measured', 1]], wide: true }),
      el('div', { id: 'errors' }, [table('Script errors', 'For Claude: the type of error, the file and the position. Never the error\'s message, which could contain what someone typed.', errs)]),
    ]),
    fold('health', 'Health of the log', HEALTH_WORDS[data.health.status] + '; ' + pct(data.health.usage.rowsWritten, data.health.usage.limits.rowsWritten) + ' of today\'s free database writes used', 'Whether the site is still recording, and how close today is to the free plan\'s limits.', health()),
    section('help', 'Help', '', [help()]),
  );
}

document.querySelectorAll('.seg button').forEach((b) => b.addEventListener('click', () => { state.days = Number(b.dataset.days); remember(); load(); }));
$('go').addEventListener('click', () => { state.from = $('from').value; state.to = $('to').value; remember(); load(); });
$('reload').addEventListener('click', load);
document.querySelectorAll('nav a').forEach((a) => a.addEventListener('click', () => openTo(a.getAttribute('href'))));
window.addEventListener('hashchange', () => openTo(location.hash));
load();
})();`;
