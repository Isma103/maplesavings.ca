// "What to look at": the handful of findings the dashboard opens with, worked out by code from the
// same tables the owner can read below them. Every rate comes with its sample size and a 95% range
// (Wilson score), and anything resting on fewer than MIN_N visits is marked as a hint, not a finding.
// Nothing here guesses at causes: a finding says what the numbers are and where to look.
import type { HealthReport } from './health';

type Row = Record<string, string | number>;
export type Tables = Record<string, Row[]>;

/** Below this many visits (or page views, or times seen) a rate is a hint. */
export const MIN_N = 30;

/** The 95% Wilson score interval for x successes out of n, as [low, high] shares between 0 and 1. */
export function wilson(x: number, n: number): [number, number] {
  if (n <= 0) return [0, 1];
  const z = 1.96;
  const p = x / n;
  const d = 1 + (z * z) / n;
  const mid = (p + (z * z) / (2 * n)) / d;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return [Math.max(0, mid - half), Math.min(1, mid + half)];
}

export interface Rate { x: number; n: number; lo: number; hi: number }
export const rate = (x: number, n: number): Rate => {
  const [lo, hi] = wilson(x, n);
  return { x, n, lo, hi };
};

export interface Insight {
  /** What kind of finding it is, for the dashboard's wording and tests. */
  id: string;
  /** act: something is wrong or costing clicks; look: worth reading; good: working well; info: context. */
  level: 'act' | 'look' | 'good' | 'info';
  title: string;
  detail: string;
  /** The rate behind it, when there is one. */
  rate?: Rate;
  /** The same rate in the period before. */
  before?: Rate;
  /** True when it rests on fewer than MIN_N: shown greyed, as a hint. */
  weak: boolean;
  /** The dashboard section that holds the full table. */
  see: string;
}

const num = (v: string | number | undefined) => (typeof v === 'number' ? v : 0);
const pct = (x: number, n: number) => (n > 0 ? `${Math.round((x / n) * 100)}%` : '0%');
const TOOL_NAMES: Record<string, string> = {
  plan: 'the home page plan', fhsa: 'the FHSA calculator', rrsp: 'the RRSP calculator', tfsa: 'the TFSA calculator', tax_refund: 'the tax refund calculator',
  take_home: 'the take-home pay calculator', province: 'the province pages', investment: 'the investment calculator', capital_gains: 'the capital gains calculator',
};
const PLACE_NAMES: Record<string, string> = {
  plan_steps: 'in the steps of the plan', result_panel: 'under a calculator result', closing_band: 'in the band at the foot of the page',
  guide_body: 'inside the text of a guide', disclosure_page: 'on the disclosure page', footer: 'in the footer', other: 'elsewhere',
};
/** A page as the owner knows it. */
export const pageName = (p: string | number, first = false) => (String(p) === '/' ? (first ? 'The home page' : 'the home page') : String(p));
/** A field's id from the markup ("#c-income") in words. */
export const fieldName = (f: string | number) => { const m = /^#?[a-z]-([a-z][a-z0-9:-]*)$/.exec(String(f)); return m ? `the "${m[1].replace(/[:-]/g, ' ')}" field` : `"${f}"`; };
export const placeName = (p: string | number) => PLACE_NAMES[String(p)] ?? `"${p}"`;
export const toolName = (t: string | number) => TOOL_NAMES[String(t)] ?? `the "${t}" calculator`;

/** Sums rows that share one field. */
function by(rows: Row[], field: string): Row[] {
  const out = new Map<string, Row>();
  for (const row of rows) {
    const k = String(row[field]);
    const have = out.get(k) ?? { [field]: row[field] };
    for (const [name, v] of Object.entries(row)) if (typeof v === 'number') have[name] = num(have[name]) + v;
    out.set(k, have);
  }
  return [...out.values()];
}

const STEPS: [string, string][] = [
  ['views', 'opened the page'], ['calculator_started', 'started typing'], ['calculator_completed', 'got an answer'],
  ['result_seen', 'saw the result'], ['cta_seen', 'saw a Wealthsimple button'], ['referral_click', 'clicked it'],
];

/** The findings, most pressing first. `health` adds the ones about the log itself. */
export function insights(now: Tables, before: Tables, health?: HealthReport): Insight[] {
  const out: Insight[] = [];
  const add = (i: Omit<Insight, 'weak'> & { weak?: boolean }) => out.push({ ...i, weak: i.weak ?? (i.rate ? i.rate.n < MIN_N : false) });

  // ---- The log itself ----
  if (health) {
    if (health.status === 'silent') add({ id: 'silent', level: 'act', title: 'Nothing has been recorded for two days', detail: 'The site may have stopped sending. Open maplesavings.ca in a private window, then reload this page: a new visit should appear within a minute. If none does, see "If the log goes quiet" in analytics/README.md.', see: 'health' });
    else if (health.status === 'watch') add({ id: 'quiet', level: 'look', title: 'Nothing has been recorded for a day', detail: 'That can be a quiet day. If it lasts into tomorrow, check that the site is still sending (Health, below).', see: 'health' });
    if (health.usage.level > 0) add({ id: 'saving', level: 'act', title: 'Today is busy enough that detail is being left out', detail: `${health.usage.rowsWritten.toLocaleString('en-CA')} of ${health.usage.limits.rowsWritten.toLocaleString('en-CA')} free database writes are used today. Visits, calculator steps and referral clicks are still counted; clicks on other things and field detail are not, until midnight UTC.`, see: 'health' });
    if (health.errors > 0) add({ id: 'worker_errors', level: 'look', title: `The log failed to store ${health.errors} time${health.errors === 1 ? '' : 's'} in the last 14 days`, detail: 'A few are normal (the database is briefly busy). Many on one day mean lost visits: see Health.', see: 'health' });
  }

  const t = now.totals?.[0] ?? {};
  const tb = before.totals?.[0] ?? {};
  const visits = num(t.sessions);

  // ---- The number that matters ----
  if (visits > 0) {
    const r = rate(num(t.sessions_with_click), visits);
    const b = num(tb.sessions) > 0 ? rate(num(tb.sessions_with_click), num(tb.sessions)) : undefined;
    const moved = b && (r.lo > b.hi ? 'up' : r.hi < b.lo ? 'down' : null);
    add({
      id: 'click_rate', level: moved === 'down' ? 'act' : moved === 'up' ? 'good' : 'info',
      title: `${pct(r.x, r.n)} of visits clicked a Wealthsimple link (${r.x} of ${r.n})`,
      detail: !b ? 'There is no earlier period to compare with yet.'
        : moved ? `That is ${moved} from ${pct(b.x, b.n)} (${b.x} of ${b.n}) in the period before, by more than chance would explain.`
          : `The period before had ${pct(b.x, b.n)} (${b.x} of ${b.n}): the difference is within what chance alone produces.`,
      rate: r, before: b, see: 'trend',
    });
  }

  // ---- Calculators: the one fewest people start, and the biggest losses after starting ----
  const calcs = (now.funnel ?? []).filter((f) => num(f.views) > 0);
  const startable = calcs.filter((f) => num(f.views) >= MIN_N);
  if (startable.length >= 2) {
    const share = (f: Row) => num(f.calculator_started) / num(f.views);
    const low = startable.reduce((a, b) => (share(b) < share(a) ? b : a));
    const high = startable.reduce((a, b) => (share(b) > share(a) ? b : a));
    const r = rate(Math.min(num(low.calculator_started), num(low.views)), num(low.views));
    const h = rate(Math.min(num(high.calculator_started), num(high.views)), num(high.views));
    if (low !== high && r.hi < h.lo) {
      add({
        id: 'least_started', level: 'look',
        title: `${pct(r.x, r.n)} of people who open ${toolName(low.tool)} start typing, against ${pct(h.x, h.n)} on ${toolName(high.tool)}`,
        detail: `${r.x} of ${r.n} page views, the lowest of the calculators. What a visitor sees first on that page is the thing to look at.`,
        rate: r, see: 'funnel',
      });
    }
  }
  const drops: (Omit<Insight, 'weak'> & { lost: number })[] = [];
  for (const f of calcs) {
    let worst: { from: number; lost: number; n: number } | null = null;
    for (let i = 1; i < STEPS.length - 1; i++) {
      const n = num(f[STEPS[i][0]]);
      const next = Math.min(n, num(f[STEPS[i + 1][0]]));
      if (n > 0 && (!worst || n - next > worst.lost)) worst = { from: i, lost: n - next, n };
    }
    if (!worst || worst.lost === 0) continue;
    const r = rate(worst.lost, worst.n);
    drops.push({
      id: `drop:${f.tool}`, level: 'look', lost: worst.lost,
      title: `On ${toolName(f.tool)}, ${pct(r.x, r.n)} of people who ${STEPS[worst.from][1]} never ${STEPS[worst.from + 1][1]}`,
      detail: `${r.x} of ${r.n} page views stopped there: its biggest loss after someone starts.`,
      rate: r, see: 'funnel',
    });
  }
  // The three that lose the most people; the rest are in the table
  for (const { lost: _lost, ...d } of drops.sort((a, b) => b.lost - a.lost).slice(0, 3)) add(d);

  // ---- Sources ----
  const sources = by(now.sources ?? [], 'source').filter((s) => num(s.sessions) > 0)
    .map((s) => ({ name: String(s.source), r: rate(num(s.sessions_with_click), num(s.sessions)) }));
  const solid = sources.filter((s) => s.r.n >= MIN_N);
  if (solid.length >= 2) {
    const best = solid.reduce((a, b) => (b.r.x / b.r.n > a.r.x / a.r.n ? b : a));
    const worst = solid.reduce((a, b) => (b.r.x / b.r.n < a.r.x / a.r.n ? b : a));
    if (best.name !== worst.name) {
      const apart = best.r.lo > worst.r.hi;
      add({
        id: 'sources', level: apart ? 'look' : 'info',
        title: `Visits from ${best.name} click most often (${pct(best.r.x, best.r.n)}), from ${worst.name} least (${pct(worst.r.x, worst.r.n)})`,
        detail: `${best.name}: ${best.r.x} of ${best.r.n} visits. ${worst.name}: ${worst.r.x} of ${worst.r.n}. ${apart ? 'The gap is larger than chance would explain.' : 'With these numbers the gap could still be chance.'}`,
        rate: best.r, see: 'sources',
      });
    }
  } else if (sources.length) {
    const top = sources.reduce((a, b) => (b.r.n > a.r.n ? b : a));
    add({ id: 'sources', level: 'info', title: `Most visits come from ${top.name} (${top.r.n}); ${pct(top.r.x, top.r.n)} of them clicked`, detail: `No two sources have ${MIN_N} visits yet, so they can't be compared fairly.`, rate: top.r, weak: true, see: 'sources' });
  }

  // ---- Buttons seen but rarely clicked ----
  const buttons = (now.placements ?? []).filter((p) => num(p.seen) >= MIN_N).map((p) => ({ p, r: rate(Math.min(num(p.clicks), num(p.seen)), num(p.seen)) }));
  if (buttons.length) {
    const low = buttons.reduce((a, b) => (b.r.x / b.r.n < a.r.x / a.r.n ? b : a));
    add({
      id: 'button_ignored', level: 'look',
      title: `The Wealthsimple button ${placeName(low.p.placement)} on ${pageName(low.p.path)} was seen ${low.r.n} times and clicked ${low.r.x}`,
      detail: `That is ${pct(low.r.x, low.r.n)}, the lowest of the buttons seen at least ${MIN_N} times. Its wording or its place on the page is the thing to try changing.`,
      rate: low.r, see: 'buttons',
    });
    const high = buttons.reduce((a, b) => (b.r.x / b.r.n > a.r.x / a.r.n ? b : a));
    if (high !== low && high.r.x > 0) add({ id: 'button_best', level: 'good', title: `The Wealthsimple button ${placeName(high.p.placement)} on ${pageName(high.p.path)} is clicked most often when seen (${pct(high.r.x, high.r.n)})`, detail: `${high.r.x} clicks for ${high.r.n} times seen.`, rate: high.r, see: 'buttons' });
  }

  // ---- Where people stop typing ----
  const stuck = (now.abandon ?? []).filter((a) => a.stage === 'before an answer' && a.last_field !== '(none)');
  if (stuck.length) {
    const top = stuck.reduce((a, b) => (num(b.pageviews) > num(a.pageviews) ? b : a));
    const started = num((now.funnel ?? []).find((f) => f.tool === top.tool)?.calculator_started);
    const r = rate(Math.min(num(top.pageviews), started || num(top.pageviews)), started || num(top.pageviews));
    add({
      id: 'field_abandoned', level: 'look',
      title: `On ${toolName(top.tool)}, the field people most often stop at is ${fieldName(top.last_field)}`,
      detail: `${r.x} of the ${r.n} page views that started it ended there without an answer. (The log knows which field, never what was typed.)`,
      rate: r, see: 'fields',
    });
  }

  // ---- Phone against desktop ----
  const dev = (name: string) => (now.device_types ?? []).find((d) => d.device === name);
  const phone = dev('phone');
  const desk = dev('desktop');
  if (phone && desk && num(phone.sessions) > 0 && num(desk.sessions) > 0) {
    for (const [field, what, id] of [['sessions_with_click', 'click a Wealthsimple link', 'device_clicks'], ['sessions_completed', 'get an answer from a calculator', 'device_answers']] as const) {
      const p = rate(num(phone[field]), num(phone.sessions));
      const d = rate(num(desk[field]), num(desk.sessions));
      const apart = p.lo > d.hi || d.lo > p.hi;
      if (!apart && id === 'device_answers') continue;
      const behind = p.x / p.n < d.x / d.n ? 'phone' : 'desktop';
      add({
        id, level: apart ? 'look' : 'info',
        title: apart ? `On a ${behind}, fewer visits ${what}: phone ${pct(p.x, p.n)}, desktop ${pct(d.x, d.n)}` : `Phone and desktop visits ${what} about as often: ${pct(p.x, p.n)} and ${pct(d.x, d.n)}`,
        detail: `Phone: ${p.x} of ${p.n} visits. Desktop: ${d.x} of ${d.n}. ${apart ? `The gap is larger than chance would explain: try the pages on a ${behind}.` : 'The difference is within what chance produces.'}`,
        rate: behind === 'phone' ? p : d, weak: Math.min(p.n, d.n) < MIN_N, see: 'devices',
      });
    }
  }

  // ---- Guides that don't hand readers on ----
  const guides = (now.handoffs ?? []).filter((g) => num(g.views) >= MIN_N).map((g) => ({ g, r: rate(num(g.to_a_calculator), num(g.views)) }));
  if (guides.length) {
    const low = guides.reduce((a, b) => (b.r.x / b.r.n < a.r.x / a.r.n ? b : a));
    add({ id: 'guide_dead_end', level: 'look', title: `${pct(low.r.x, low.r.n)} of readers of ${pageName(low.g.guide)} go on to a calculator`, detail: `${low.r.x} of ${low.r.n} page views; ${num(low.g.left_the_site)} left the site from it. It is the guide that hands on the fewest, among those read at least ${MIN_N} times.`, rate: low.r, see: 'paths' });
  }

  // ---- Speed and errors ----
  const slow = (now.vitals ?? []).filter((v) => num(v.lcp_measured) >= MIN_N && num(v.lcp_poor) / num(v.lcp_measured) >= 0.25);
  if (slow.length) {
    const v = slow.reduce((a, b) => (num(b.lcp_poor) > num(a.lcp_poor) ? b : a));
    const r = rate(num(v.lcp_poor), num(v.lcp_measured));
    add({ id: 'slow_page', level: 'act', title: `${pageName(v.path, true)} loads slowly for ${pct(r.x, r.n)} of ${v.device} visitors`, detail: `${r.x} of ${r.n} page views took more than 4 seconds to show their main content, which Google counts as slow.`, rate: r, see: 'speed' });
  }
  const errs = now.errors ?? [];
  if (errs.length) {
    const e = errs[0];
    const total = errs.reduce((n, x) => n + num(x.errors), 0);
    add({ id: 'script_errors', level: 'act', title: `A script failed ${total} time${total === 1 ? '' : 's'} on visitors' devices`, detail: `Most often on ${pageName(e.path)}, in ${e.browser} (${num(e.errors)} times). To have it fixed, give Claude this line: ${e.kind} in ${e.file}, line ${e.line}, column ${e.col}, on ${e.path}.`, see: 'errors' });
  }

  // ---- Bots ----
  const bots = num(t.suspected_bots);
  if (bots > 0 && bots + visits >= MIN_N && bots / (bots + visits) >= 0.3) {
    add({ id: 'bots', level: 'info', title: `${pct(bots, bots + visits)} of visits look automated and are left out`, detail: `${bots} of ${bots + visits}. They are counted under Health, by reason, and never in the figures above.`, see: 'health' });
  }

  if (!out.length) add({ id: 'empty', level: 'info', title: 'No visits in this period yet', detail: 'Once there are some, this list says where to look first.', see: 'trend' });
  const order = { act: 0, look: 1, good: 2, info: 3 };
  return out.sort((a, b) => Number(a.weak) - Number(b.weak) || order[a.level] - order[b.level]);
}
