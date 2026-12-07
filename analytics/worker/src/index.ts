// MapleSavings visit log: a Cloudflare Worker.
//  - On maplesavings.ca it answers only POST /api/collect (the route in wrangler.toml), from
//    src/scripts/track.ts, and stores what src/lib/track.ts allows in D1.
//  - On its workers.dev address it also serves the private dashboard, behind a password.
//  - Once a day it deletes everything older than 13 months.
// It never reads the visitor's IP address, never logs requests, and never sets a cookie.
import { EVENT_SPECS } from '../../../src/lib/track';
import { collect, purgeStatements } from './collect';
import { DASHBOARD_HTML, DASHBOARD_JS } from './dashboard';
import type { CfProps, Ctx, Env } from './d1';
import { rangeFrom, runReports } from './reports';

const SITE = 'https://maplesavings.ca';

const PRIVATE_HEADERS = {
  'cache-control': 'no-store',
  'x-robots-tag': 'noindex, nofollow',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'x-frame-options': 'DENY',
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

export default {
  async fetch(request: Request, env: Env, ctx: Ctx): Promise<Response> {
    const url = new URL(request.url);

    // The site's own address only, so a rate-limiting rule on maplesavings.ca can't be walked around
    if (url.pathname === '/api/collect' && url.hostname === new URL(env.ALLOWED_ORIGIN || SITE).hostname) {
      if (request.method !== 'POST') return respond(null, 405, undefined, { allow: 'POST' });
      const text = await request.text().catch(() => '');
      const facts = {
        origin: request.headers.get('origin'),
        referer: request.headers.get('referer'),
        ua: request.headers.get('user-agent'),
        cf: (request as Request & { cf?: CfProps }).cf,
      };
      ctx.waitUntil(collect(env.DB, text, facts, env.ALLOWED_ORIGIN || SITE, Date.now()));
      return respond(null, 204);
    }

    // Nothing else is ever served on the site's own address.
    if (url.hostname === 'maplesavings.ca' || url.hostname.endsWith('.maplesavings.ca')) return respond('Not found', 404, 'text/plain');

    if (url.pathname === '/robots.txt') return respond('User-agent: *\nDisallow: /\n', 200, 'text/plain');
    if (!(await authorised(request.headers.get('authorization'), env.DASHBOARD_PASSWORD))) {
      await new Promise((r) => setTimeout(r, 400));
      const closed = !env.DASHBOARD_PASSWORD || env.DASHBOARD_PASSWORD.length < 12;
      return respond(closed ? 'Dashboard closed: set the DASHBOARD_PASSWORD secret (12 characters or more).' : 'Password required', closed ? 503 : 401,
        'text/plain', closed ? {} : { 'www-authenticate': 'Basic realm="MapleSavings visits", charset="UTF-8"' });
    }
    if (url.pathname === '/' && request.method === 'GET') return respond(DASHBOARD_HTML, 200, 'text/html; charset=utf-8');
    if (url.pathname === '/app.js' && request.method === 'GET') return respond(DASHBOARD_JS, 200, 'text/javascript; charset=utf-8');
    if (url.pathname === '/api/report' && request.method === 'GET') {
      const range = rangeFrom(url.searchParams, Date.now());
      if (!range) return respond('Bad range', 400, 'text/plain');
      try {
        return respond(JSON.stringify(await runReports(env.DB, range)), 200, 'application/json');
      } catch (e) {
        return respond(`Report failed: ${e instanceof Error ? e.message : 'unknown error'}`, 500, 'text/plain');
      }
    }
    return respond('Not found', 404, 'text/plain');
  },

  async scheduled(_controller: unknown, env: Env, ctx: Ctx): Promise<void> {
    const names = Object.keys(EVENT_SPECS).filter((n) => !['session_start', 'page_view', 'page_summary'].includes(n));
    ctx.waitUntil(env.DB.batch(purgeStatements(env.DB, names, Date.now())).catch(() => []));
  },
};
