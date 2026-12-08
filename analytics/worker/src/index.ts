// MapleSavings visit log: a Cloudflare Worker.
//  - On maplesavings.ca it answers only POST /api/collect (the route in wrangler.toml), from
//    src/scripts/track.ts, and stores what src/lib/track.ts allows in D1.
//  - On its workers.dev address it also serves the private dashboard, behind a password.
//  - Every hour it notes new commits on `main` as deploys and counts a finished day into the daily
//    totals; once a day it deletes visits older than 13 months.
// It never reads the visitor's IP address, never logs requests, and never sets a cookie.
import { adminStatement, noteDeploys, notesStatement, signupsStatement } from './admin';
import { MAX_BODY_BYTES } from '../../../src/lib/track';
import { collect, purgeStatements, RETENTION_MS } from './collect';
import { DASHBOARD_HTML, DASHBOARD_JS } from './dashboard';
import type { CfProps, Ctx, D1Database, Env } from './d1';
import { insights } from './insights';
import { FLUSH_MS, FLUSH_SAVING_MS, FREE, bump, countRows, flushNow, levelFor, loadHealth, newTally, writesToday } from './health';
import { rangeFrom, rollupDue, rollupStatements, runReports } from './reports';
import { dayOf, isDay } from './tz';

const SITE = 'https://maplesavings.ca';

const PRIVATE_HEADERS = {
  'cache-control': 'no-store',
  'x-robots-tag': 'noindex, nofollow',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'x-frame-options': 'DENY',
  'cross-origin-resource-policy': 'same-origin',
  'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
};

const respond = (body: BodyInit | null, status: number, type?: string, extra: Record<string, string> = {}) =>
  new Response(body, { status, headers: { ...PRIVATE_HEADERS, ...(type ? { 'content-type': type } : {}), ...extra } });

async function digest(s: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
}

/** HTTP Basic auth against the DASHBOARD_PASSWORD secret (any user name), compared in constant time. */
export async function authorised(header: string | null, password: string | undefined): Promise<boolean> {
  if (!password || password.length < 12 || !header?.startsWith('Basic ')) return false;
  let given = '';
  try {
    // Browsers send the credentials as UTF-8 (the realm says charset="UTF-8"); atob gives one character per byte
    const decoded = new TextDecoder().decode(Uint8Array.from(atob(header.slice(6)), (c) => c.charCodeAt(0)));
    given = decoded.slice(decoded.indexOf(':') + 1);
  } catch {
    return false;
  }
  const [a, b] = await Promise.all([digest(given), digest(password)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/** This instance's counters (health.ts). A Worker instance serves many requests, then goes away. */
export const tally = newTally();
/** Past this share of the day's free reads, the dashboard stops counting today live (reports.ts). */
const LIVE_UNTIL = 0.8;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The request's body as text, or null when it is longer than `max` bytes (the rest is not read). */
async function readCapped(request: Request, max: number): Promise<string | null> {
  try {
    if (!request.body) return '';
    const reader = request.body.getReader();
    const parts: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > max) { void reader.cancel().catch(() => {}); return null; }
      parts.push(value);
    }
    const all = new Uint8Array(size);
    let at = 0;
    for (const p of parts) { all.set(p, at); at += p.byteLength; }
    return new TextDecoder().decode(all);
  } catch {
    return '';
  }
}

/** Writes the counters a little later, unless a batch carries them first. While the day's writes are
 *  being saved they are written far less often, but still written: that is when they matter most. */
function flushLater(db: D1Database, ctx: Ctx, wanted = FLUSH_MS): void {
  if (tally.timer) return;
  const delay = levelFor(writesToday(tally, Date.now())) > 0 ? FLUSH_SAVING_MS : wanted;
  tally.timer = true;
  ctx.waitUntil(sleep(delay).then(() => { tally.timer = false; return flushNow(db, tally, Date.now()); }).catch(() => { tally.timer = false; }));
}

/** Everything the dashboard shows for a range, in one answer. */
export async function report(db: D1Database, q: URLSearchParams, now: number) {
  const range = rangeFrom(q, now);
  if (!range) return null;
  bump(tally, 'dash');
  const health = await loadHealth(db, tally, now);
  countRows(tally, health.results);
  const set = await runReports(db, range, now, health.report.usage.rowsRead < FREE.rowsRead * LIVE_UNTIL);
  countRows(tally, set.results);
  const extra = await db.batch([notesStatement(db, set.previousRange.fromDay, range.toDay), signupsStatement(db)]);
  countRows(tally, extra);
  return {
    range, previousRange: set.previousRange, today: dayOf(now),
    insights: insights(set.reports, set.previous, health.report),
    reports: set.reports, previous: set.previous, trend: set.trend,
    live: set.live, liveSkipped: set.liveSkipped,
    notes: extra[0].results, signups: extra[1].results,
    health: health.report,
    rowsRead: set.rowsRead,
  };
}

export default {
  async fetch(request: Request, env: Env, ctx: Ctx): Promise<Response> {
    const url = new URL(request.url);

    // The site's own address only, so a rate-limiting rule on maplesavings.ca can't be walked around
    if (url.pathname === '/api/collect' && url.hostname === new URL(env.ALLOWED_ORIGIN || SITE).hostname) {
      if (request.method !== 'POST') {
        bump(tally, 'rej_method');
        flushLater(env.DB, ctx);
        return respond(null, 405, undefined, { allow: 'POST' });
      }
      // Nothing longer than a batch can be is read: a declared length over the limit is refused
      // unread, and a body with no declared length is read only up to the limit
      const text = Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES ? null : await readCapped(request, MAX_BODY_BYTES);
      if (text === null) {
        bump(tally, 'req');
        bump(tally, 'rej_size');
        flushLater(env.DB, ctx);
        return respond(null, 204);
      }
      const facts = {
        origin: request.headers.get('origin'),
        referer: request.headers.get('referer'),
        ua: request.headers.get('user-agent'),
        cf: (request as Request & { cf?: CfProps }).cf,
      };
      ctx.waitUntil(collect(env.DB, text, facts, env.ALLOWED_ORIGIN || SITE, Date.now(), tally).then(() => flushLater(env.DB, ctx)));
      return respond(null, 204);
    }

    // Nothing else is ever served on the site's own address.
    if (url.hostname === 'maplesavings.ca' || url.hostname.endsWith('.maplesavings.ca')) return respond('Not found', 404, 'text/plain');

    if (url.pathname === '/robots.txt') return respond('User-agent: *\nDisallow: /\n', 200, 'text/plain');
    if (!(await authorised(request.headers.get('authorization'), env.DASHBOARD_PASSWORD))) {
      await sleep(400);
      const closed = !env.DASHBOARD_PASSWORD || env.DASHBOARD_PASSWORD.length < 12;
      return respond(closed ? 'Dashboard closed: set the DASHBOARD_PASSWORD secret (12 characters or more).' : 'Password required', closed ? 503 : 401,
        'text/plain', closed ? {} : { 'www-authenticate': 'Basic realm="MapleSavings visits", charset="UTF-8"' });
    }
    if (url.pathname === '/' && request.method === 'GET') return respond(DASHBOARD_HTML, 200, 'text/html; charset=utf-8');
    if (url.pathname === '/app.js' && request.method === 'GET') return respond(DASHBOARD_JS, 200, 'text/javascript; charset=utf-8');
    // The dashboard's own script asks with a header no other site's page can add, so a page elsewhere
    // can't make the owner's browser spend the database's free reads
    if (url.pathname === '/api/report' && request.method === 'GET') {
      if (request.headers.get('x-ms-dash') !== '1') return respond('Refused', 403, 'text/plain');
      try {
        const data = await report(env.DB, url.searchParams, Date.now());
        flushLater(env.DB, ctx, 1000);
        return data ? respond(JSON.stringify(data), 200, 'application/json') : respond('Bad range', 400, 'text/plain');
      } catch (e) {
        bump(tally, 'errors');
        return respond(`Report failed: ${e instanceof Error ? e.message : 'unknown error'}`, 500, 'text/plain');
      }
    }
    // The owner's notes and sign-up counts. A browser sends the password by itself to this address,
    // even from another site's page, so a change must also come from the dashboard's own script:
    // same origin, JSON, and a header a plain form can't set.
    if ((url.pathname === '/api/note' || url.pathname === '/api/signups' || url.pathname === '/api/recount') && request.method === 'POST') {
      const origin = request.headers.get('origin');
      if ((origin && origin !== url.origin) || request.headers.get('x-ms-dash') !== '1'
        || !(request.headers.get('content-type') ?? '').startsWith('application/json')) return respond('Refused', 403, 'text/plain');
      try {
        const text = await request.text();
        const now = Date.now();
        const body: unknown = text.length <= 2000 ? JSON.parse(text) : null;
        let statements = body ? [adminStatement(env.DB, url.pathname, body, now)] : [];
        // Counting a past day again, after visits were removed from it (a test visit, say)
        if (url.pathname === '/api/recount') {
          const day = (body as { day?: unknown } | null)?.day;
          statements = typeof day === 'string' && isDay(day) && day < dayOf(now) && day > dayOf(now - RETENTION_MS + 2 * 86_400_000) ? rollupStatements(env.DB, day, now) : [];
        }
        const ready = statements.filter((s) => s !== null);
        if (!ready.length) return respond('Bad request', 400, 'text/plain');
        countRows(tally, await env.DB.batch(ready));
        flushLater(env.DB, ctx, 1000);
        return respond('{"ok":true}', 200, 'application/json');
      } catch {
        return respond('Bad request', 400, 'text/plain');
      }
    }
    return respond('Not found', 404, 'text/plain');
  },

  async scheduled(controller: { scheduledTime?: number } | undefined, env: Env, ctx: Ctx): Promise<void> {
    const now = controller?.scheduledTime ?? Date.now();
    ctx.waitUntil((async () => {
      try {
        await noteDeploys(env.DB, env.DEPLOY_FEED, now);
        // A day that ended more than two hours ago and isn't in the daily totals yet is counted into them
        const due = await rollupDue(env.DB, now);
        if (due) countRows(tally, await env.DB.batch(due.statements));
        // Once a day (07:17 UTC, the small hours in Canada): delete visits older than 13 months
        if (new Date(now).getUTCHours() === 7) countRows(tally, await env.DB.batch(purgeStatements(env.DB, now)));
      } catch {
        bump(tally, 'errors');
      }
      await flushNow(env.DB, tally, Date.now());
    })());
  },
};
