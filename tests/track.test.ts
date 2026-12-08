// The first-party visit log: the privacy rules (src/lib/track.ts), the Worker's checks, and the SQL
// (analytics/worker/migrations + reports) run for real against an in-memory SQLite database.
import { readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanText, isDocsOnly, noteDeploys, parseFeed } from '../analytics/worker/src/admin';
import { acceptable, collect, purgeStatements, refusal, RETENTION_MS, statementsFor, type RequestFacts } from '../analytics/worker/src/collect';
import { bindN, type D1Database, type D1PreparedStatement, type D1Result } from '../analytics/worker/src/d1';
import { DASHBOARD_HTML, DASHBOARD_JS } from '../analytics/worker/src/dashboard';
import { COUNTERS, FREE, flushNow, healthReport, levelFor, loadHealth, newTally, writesToday, type HealthRow } from '../analytics/worker/src/health';
import { insights, rate, wilson, type Tables } from '../analytics/worker/src/insights';
import worker, { authorised, tally } from '../analytics/worker/src/index';
import { forgetLive, previous, rangeFrom, REPORT_NAMES, rollupDue, rollupStatements, runReports } from '../analytics/worker/src/reports';
import { addDays, dayOf, dayStart, daysBetween } from '../analytics/worker/src/tz';
import { browserOf, isBot, osOf } from '../analytics/worker/src/ua';
import { PLACEMENTS as FUNNEL_PLACEMENTS, TOOLS as FUNNEL_TOOLS } from '../src/lib/funnel';
import {
  EVENT_SPECS, LIVE, PLACEMENTS, SECTIONS, SECTION_RULES, TOOLS, checkProp, cleanProps, deviceFor, hasLongNumber, isRage, langCode,
  newMilestones, nextVisit, pagePath, parseEnvelope, pctBucket, randomId, widthClass, heightClass, pageId, safeKey, utmFrom, VISIT_IDLE_MS,
  MAX_BATCH, MAX_EVENTS_PER_PAGE, MAX_PV, readEnvelope, bucketOf, LCP_BUCKETS, INP_BUCKETS, CLS_BUCKETS, ERROR_KINDS, browserPath, browserUtm, ERROR_NAME,
} from '../src/lib/track';

const SITE = 'https://maplesavings.ca';
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 360.0.0.0';
const facts = { origin: SITE, referer: `${SITE}/`, ua: UA, cf: { country: 'CA', regionCode: 'ON' } };

/** Indexes each table carries besides itself: D1 counts a row written for the table and one for each. */
const INDEXES: Record<string, number> = { visits: 1, views: 0, health: 0, agg: 0, notes: 2, signups: 0 };
/**
 * D1's Worker API over node:sqlite, so the real statements run in tests. `rows_written` is worked
 * out the way D1 bills it: a row added or removed counts once for its table and once per index; a
 * row changed in place counts once (no statement here changes an indexed column of an existing row,
 * except a visit's late session_start, which the tests don't price).
 */
function d1(db: DatabaseSync): D1Database {
  const count = (table: string) => (db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get() as { n: number }).n;
  const exec = <T,>(sql: string, vals: unknown[]): D1Result<T> => {
    const table = /(?:INSERT(?: OR \w+)? INTO|DELETE FROM|UPDATE)\s+(\w+)/i.exec(sql)?.[1];
    if (!table || !(table in INDEXES)) return { results: db.prepare(sql).all(...(vals as never[])) as T[], success: true, meta: { rows_read: 0, rows_written: 0 } };
    const before = count(table);
    const changes = Number(db.prepare(sql).run(...(vals as never[])).changes);
    const moved = Math.abs(count(table) - before);
    return { results: [], success: true, meta: { rows_read: 0, rows_written: moved * (1 + INDEXES[table]) + (changes - moved) } };
  };
  const prep = (sql: string, vals: unknown[] = []): D1PreparedStatement => ({
    bind: (...v: unknown[]) => prep(sql, v),
    all: async <T,>() => exec<T>(sql, vals),
    run: async () => exec(sql, vals) as D1Result,
  });
  return {
    prepare: (sql: string) => prep(sql),
    batch: async (sts: D1PreparedStatement[]) => {
      db.exec('BEGIN');
      try {
        const out: D1Result[] = [];
        for (const s of sts) out.push((await s.all()) as D1Result);
        db.exec('COMMIT');
        return out;
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
    },
  };
}
const MIGRATIONS = readdirSync(new URL('../analytics/worker/migrations/', import.meta.url)).filter((f) => f.endsWith('.sql')).sort();
const migration = (file: string) => readFileSync(new URL(`../analytics/worker/migrations/${file}`, import.meta.url), 'utf8');
/** A database with every migration applied, in order. */
function freshDb() {
  const db = new DatabaseSync(':memory:');
  for (const f of MIGRATIONS) db.exec(migration(f));
  return db;
}
const body = (o: Record<string, unknown>) => JSON.stringify({ v: 1, sid: 'Abcdefghijklmnopqrstuv', pv: 1, n: 1, path: '/fhsa-calculator/', tool: 'fhsa', sent: 5000, ev: [], ...o });

describe('what may leave the device', () => {
  test('the switch ships off until the Worker is deployed', () => {
    expect(typeof LIVE).toBe('boolean');
  });

  test('long numbers are never sent as identifiers; years are kept', () => {
    expect(hasLongNumber('r-dep-2024')).toBe(false);
    expect(hasLongNumber('a:/blog/tax-brackets-canada-2026/')).toBe(false);
    expect(hasLongNumber('c-income-85000')).toBe(true);
    expect(hasLongNumber('x123')).toBe(true);
    expect(safeKey('#r-dep-2024')).toBe('#r-dep-2024');
    expect(safeKey('button.save-8000')).toBe('button.save-n');
    expect(safeKey('a b<c>"d"$1,234')).toBe('abc>dn');
    expect(safeKey('save-8 000')).toBe('save-n');
    expect(safeKey('x'.repeat(200))).toHaveLength(80);
  });

  test('each property type accepts only its own shape', () => {
    expect(checkProp('key', '#c-income')).toBe('#c-income');
    expect(checkProp('key', 'Open your FHSA to save $2,372')).toBeUndefined();
    expect(checkProp('key', '#c-85000')).toBeUndefined();
    expect(checkProp('path', '/rrsp-calculator/')).toBe('/rrsp-calculator/');
    expect(checkProp('path', '/rrsp-calculator/?income=85000')).toBeUndefined();
    expect(checkProp('path', '/plan/#i=85000')).toBeUndefined();
    expect(checkProp('host', 'l.instagram.com')).toBe('l.instagram.com');
    expect(checkProp('host', '192.168.0.1')).toBeUndefined();
    expect(checkProp('utm', 'reel-fhsa-dec')).toBe('reel-fhsa-dec');
    expect(checkProp('utm', '<script>')).toBeUndefined();
    // A campaign tag can't smuggle in a figure (utm_term can hold a search's words)
    expect(checkProp('utm', 'income 85000')).toBeUndefined();
    expect(checkProp('utm', 'rrsp-2026')).toBe('rrsp-2026');
    expect(checkProp('utm', 'v021-link')).toBe('v021-link');
    expect(checkProp('utm', 'salary 8000')).toBeUndefined();
    expect(checkProp('path', '/en/services/taxes/rrsp.html')).toBe('/en/services/taxes/rrsp.html');
    expect(checkProp('int', 42)).toBe(42);
    expect(checkProp('int', -1)).toBeUndefined();
    expect(checkProp('int', 1.5)).toBeUndefined();
    expect(checkProp('bool', true)).toBe(1);
    expect(checkProp('bool', 'yes')).toBeUndefined();
    expect(checkProp(PLACEMENTS, 'result_panel')).toBe('result_panel');
    expect(checkProp(PLACEMENTS, 'anything')).toBeUndefined();
    expect(checkProp('lang', 'en-CA')).toBe('en-CA');
    // Speed is a class from a short list, never the measurement; an error is a kind, a file name and a position
    expect([checkProp(LCP_BUCKETS, 2500), checkProp(LCP_BUCKETS, 2437), checkProp(LCP_BUCKETS, '2500'), checkProp(INP_BUCKETS, 200), checkProp(CLS_BUCKETS, 100)]).toEqual([2500, undefined, undefined, 200, 100]);
    expect([bucketOf(LCP_BUCKETS, 0), bucketOf(LCP_BUCKETS, 2437), bucketOf(LCP_BUCKETS, 2501), bucketOf(LCP_BUCKETS, 99999), bucketOf(CLS_BUCKETS, 100)]).toEqual([1500, 2500, 3200, 10000, 100]);
    expect(cleanProps('js_error', { kind: 'TypeError', file: 'planner', line: 1, col: 2210, message: 'income 85000 is not a function', stack: 'at x' })).toEqual({ kind: 'TypeError', file: 'planner', line: 1, col: 2210 });
    expect(cleanProps('js_error', { kind: 'Cannot read 85000', file: 'https://x.example/a.js?income=85000' })).toEqual({});
    expect(cleanProps('js_error', { kind: 'other', file: 'https://evil.example/a/b=c', line: 100_001, col: 2_000_001 })).toEqual({ kind: 'other' });
    expect(cleanProps('js_error', { kind: 'load', file: 'inline', line: 0, col: 0 })).toEqual({ kind: 'load', file: 'inline', line: 0, col: 0 });
    expect(ERROR_KINDS).toContain('promise');
    expect(cleanProps('page_summary', { active_ms: 10, input: true, lcp: 2500, inp: 199, cls: 100, errors: 2 })).toEqual({ active_ms: 10, input: 1, lcp: 2500, cls: 100, errors: 2 });
  });

  test('unknown events and properties are dropped, and no event can carry an amount', () => {
    expect(cleanProps('income_entered', { value: 85000 })).toBeNull();
    expect(cleanProps('field_edit', { field: '#c-income', order: 1, form: 'calc', value: 85000 })).toEqual({ field: '#c-income', order: 1, form: 'calc' });
    expect(cleanProps('referral_click', { placement: 'result_panel', saving: 2372, text: 'save about $2,372' })).toEqual({ placement: 'result_panel' });
    // No event in the dictionary has a property that could hold free text
    for (const spec of Object.values(EVENT_SPECS)) {
      for (const type of Object.values(spec)) expect(['key', 'path', 'host', 'utm', 'lang', 'int', 'bool', 'name', 'line', 'col'].includes(type as string) || Array.isArray(type)).toBe(true);
    }
  });

  test('the envelope is checked from top to bottom', () => {
    expect(parseEnvelope(body({ ev: [['page_view', 10, { ref: 'none' }]] }))?.ev).toEqual([['page_view', 10, { ref: 'none' }]]);
    expect(parseEnvelope(body({ sid: 'short' }))).toBeNull();
    // Both tracker versions are read (tabs opened before a deploy keep sending the old one); an unknown one is not
    expect(parseEnvelope(body({ v: 2 }))?.v).toBe(2);
    expect(parseEnvelope(body({ v: 3 }))).toBeNull();
    expect([readEnvelope('x'.repeat(20000)), readEnvelope('{'), readEnvelope(body({ v: 3 })), readEnvelope(body({ sid: 'short' }))]).toEqual(['size', 'json', 'version', 'shape']);
    expect(parseEnvelope(body({ path: '/x/?a=1' }))).toBeNull();
    expect(parseEnvelope(body({ tool: 'hacker' }))).toBeNull();
    expect(parseEnvelope('not json')).toBeNull();
    expect(parseEnvelope('x'.repeat(20000))).toBeNull();
    // A bad event is dropped, the rest kept; a time after `sent` is clamped
    const env = parseEnvelope(body({ ev: [['nope', 1, {}], ['scroll', 99999, { pct: 25 }], 'junk'] }));
    expect(env?.ev).toEqual([['scroll', 5000, { pct: 25 }]]);
    // The page view: a random id and its place in the visit, both required
    expect(parseEnvelope(body({ n: undefined }))).toBeNull();
    expect(parseEnvelope(body({ n: 0 }))).toBeNull();
    expect(parseEnvelope(body({ pv: MAX_PV + 1 }))).toBeNull();
    expect(parseEnvelope(body({ pv: MAX_PV, n: 3 }))).toMatchObject({ pv: MAX_PV, n: 3 });
    // A page left open for two days still reports its click
    const later = 2 * 86_400_000;
    expect(parseEnvelope(body({ sent: later, ev: [['referral_click', later, { placement: 'result_panel' }]] }))?.ev).toHaveLength(1);
    expect(parseEnvelope(body({ sent: 8 * 86_400_000 }))).toBeNull();
  });

  test('one request carries at most what one page could send', () => {
    const many = (name: string, k: number, props: Record<string, unknown> = {}) => Array.from({ length: k }, (_, i) => [name, i, props]);
    const env = parseEnvelope(body({ ev: [
      ...many('referral_click', 3, { placement: 'result_panel' }), ...many('session_start', 2), ...many('page_summary', 2), ...many('scroll', 6, { pct: 25 }),
      ...many('click', 10, { target: 'p', section: 'faq', kind: 'other' }),
    ] }))!;
    const count = (n: string) => env.ev.filter((e) => e[0] === n).length;
    expect([count('referral_click'), count('session_start'), count('page_summary'), count('scroll'), count('click')]).toEqual([1, 1, 1, 4, 10]);
    expect(parseEnvelope(body({ ev: many('click', MAX_BATCH + 2, { target: 'p' }) }))).toBeNull();
  });

  test('the codes match the funnel dictionary (src/lib/funnel.ts)', () => {
    expect([...PLACEMENTS]).toEqual([...FUNNEL_PLACEMENTS]);
    expect([...TOOLS]).toEqual([...FUNNEL_TOOLS]);
    for (const [, key] of SECTION_RULES) expect(SECTIONS).toContain(key);
    expect(new Set([...SECTION_RULES.map(([, k]) => k), 'other'])).toEqual(new Set(SECTIONS));
  });
});

describe('browser helpers', () => {
  test('a visit lasts until 30 idle minutes, then a new one starts', () => {
    const id = () => 'Abcdefghijklmnopqrstuv';
    const a = nextVisit(null, 1000, id);
    expect(a).toEqual({ visit: { id: 'Abcdefghijklmnopqrstuv', start: 1000, last: 1000, n: 1, seen: 0 }, isNew: true });
    const b = nextVisit(JSON.stringify(a.visit), 1000 + VISIT_IDLE_MS - 1, () => 'Zzzzzzzzzzzzzzzzzzzzzz');
    expect(b.isNew).toBe(false);
    expect(b.visit.n).toBe(2);
    const c = nextVisit(JSON.stringify(b.visit), b.visit.last + VISIT_IDLE_MS + 1, () => 'Zzzzzzzzzzzzzzzzzzzzzz');
    expect(c.isNew).toBe(true);
    expect(c.visit.id).toBe('Zzzzzzzzzzzzzzzzzzzzzz');
    expect(nextVisit('{"id":"<b>"}', 5, id).isNew).toBe(true);
    expect(nextVisit('garbage', 5, id).isNew).toBe(true);
  });

  test('ids are 22 URL-safe characters', () => {
    expect(randomId(new Uint8Array(16).fill(255))).toMatch(/^[A-Za-z0-9_-]{22}$/);
  });

  test('campaign tags are kept, everything else in the query is ignored', () => {
    expect(utmFrom('?utm_source=instagram&utm_medium=social&utm_campaign=reel-fhsa&income=85000&fbclid=abc')).toEqual({
      utm_source: 'instagram', utm_medium: 'social', utm_campaign: 'reel-fhsa',
    });
    expect(utmFrom('?utm_source=%3Cscript%3E')).toEqual({});
    expect(utmFrom('?utm_source=newsletter&utm_term=salary+95000')).toEqual({ utm_source: 'newsletter' });
  });

  test('sizes, positions, languages, paths and milestones', () => {
    expect([widthClass(393), widthClass(412), widthClass(1500), widthClass(2560), widthClass(300)]).toEqual([390, 390, 1440, 1920, 0]);
    expect(heightClass(844)).toBe(800);
    expect(pageId(new Uint32Array([0]))).toBe(1);
    expect(pageId(new Uint32Array([0xffffffff]))).toBeLessThanOrEqual(MAX_PV);
    expect(pctBucket(37, 100, 5)).toBe(35);
    expect(pctBucket(500, 400, 1)).toBe(100);
    expect(pctBucket(5, 0, 5)).toBe(0);
    expect(langCode('en-ca')).toBe('en-CA');
    expect(langCode('fr')).toBe('fr');
    expect(langCode('')).toBe('');
    expect(pagePath('/Ontario/', false)).toBe('/ontario/');
    expect(pagePath('/anything/at/all/', true)).toBe('/404/');
    expect(pagePath('/weird path/', false)).toBe('/other/');
    expect(newMilestones(0, 60)).toEqual([25, 50]);
    expect(newMilestones(60, 100)).toEqual([75, 100]);
    expect(deviceFor(true, 390)).toBe('phone');
    expect(deviceFor(true, 820)).toBe('tablet');
    expect(deviceFor(false, 390)).toBe('desktop');
  });

  test('rage click: the third click within 1 s in one spot', () => {
    const t0 = { t: 0, x: 100, y: 100 };
    expect(isRage([t0], { t: 300, x: 110, y: 100 })).toBe(false);
    expect(isRage([t0, { t: 300, x: 110, y: 100 }], { t: 600, x: 105, y: 95 })).toBe(true);
    expect(isRage([t0, { t: 300, x: 110, y: 100 }], { t: 1600, x: 105, y: 95 })).toBe(false);
    expect(isRage([t0, { t: 300, x: 400, y: 100 }], { t: 600, x: 105, y: 95 })).toBe(false);
  });
});

describe('the Worker', () => {
  test('bots and other sites are turned away', () => {
    expect(isBot('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)')).toBe(true);
    expect(isBot('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0 Safari/537.36')).toBe(true);
    expect(isBot('facebookexternalhit/1.1')).toBe(true);
    expect(isBot(null)).toBe(true);
    expect(isBot(UA)).toBe(false);
    expect(acceptable(facts, SITE)).toBe(true);
    expect(acceptable({ ...facts, origin: 'https://evil.example' }, SITE)).toBe(false);
    expect(acceptable({ ...facts, origin: null, referer: `${SITE}/ontario/` }, SITE)).toBe(true);
    expect(acceptable({ ...facts, origin: null, referer: 'https://maplesavings.ca.evil.example/' }, SITE)).toBe(false);
    expect(acceptable({ ...facts, origin: null, referer: null }, SITE)).toBe(false);
    expect(refusal({ ...facts, ua: 'curl/8.4.0 something long enough' }, SITE)).toBe('bot');
    expect(refusal({ ...facts, origin: 'https://evil.example' }, SITE)).toBe('origin');
  });

  test('browser and system families', () => {
    expect([browserOf(UA), osOf(UA)]).toEqual(['instagram', 'ios']);
    expect(browserOf('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 Edg/131.0')).toBe('edge');
    expect(osOf('Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36')).toBe('android');
  });

  test('the dashboard password: right, wrong, missing, too short', async () => {
    const basic = (p: string) => `Basic ${btoa(`owner:${p}`)}`;
    expect(await authorised(basic('a long enough secret'), 'a long enough secret')).toBe(true);
    expect(await authorised(basic('a long enough secreT'), 'a long enough secret')).toBe(false);
    expect(await authorised(null, 'a long enough secret')).toBe(false);
    expect(await authorised(basic('short'), 'short')).toBe(false);
    expect(await authorised(basic('x'), undefined)).toBe(false);
    // A password with accents, sent as UTF-8 as browsers do
    const utf8 = (s: string) => `Basic ${btoa(String.fromCharCode(...new TextEncoder().encode(s)))}`;
    expect(await authorised(utf8('owner:mot de passe sûr à 100 %'), 'mot de passe sûr à 100 %')).toBe(true);
  });

  test('collect answers 204 and serves nothing else on the site address', async () => {
    const db = freshDb();
    const env = { DB: d1(db), DASHBOARD_PASSWORD: 'a long enough secret' };
    const waits: Promise<unknown>[] = [];
    const ctx = { waitUntil: (p: Promise<unknown>) => { waits.push(p); } };
    const auth = { authorization: `Basic ${btoa('x:a long enough secret')}` };
    const post = new Request(`${SITE}/api/collect`, { method: 'POST', body: body({ ev: [['page_view', 1, { ref: 'none' }]] }), headers: { origin: SITE, 'user-agent': UA } });
    expect((await worker.fetch(post, env, ctx)).status).toBe(204);
    await vi.waitFor(() => expect(db.prepare('SELECT COUNT(*) AS n FROM views').get()).toEqual({ n: 1 }));
    expect((await worker.fetch(new Request(`${SITE}/api/collect`), env, ctx)).status).toBe(405);
    expect((await worker.fetch(new Request(`${SITE}/`), env, ctx)).status).toBe(404);
    const dash = 'https://maplesavings-analytics.example.workers.dev/';
    expect((await worker.fetch(new Request(dash), env, ctx)).status).toBe(401);
    const ok = await worker.fetch(new Request(dash, { headers: auth }), env, ctx);
    expect(ok.status).toBe(200);
    expect(ok.headers.get('x-robots-tag')).toContain('noindex');
    // The dashboard's own script is a string in dashboard.ts, so the typecheck never sees it: parse it here
    const appJs = await (await worker.fetch(new Request(`${dash}app.js`, { headers: auth }), env, ctx)).text();
    expect(appJs.length).toBeGreaterThan(1000);
    expect(() => new Function(appJs)).not.toThrow();
    expect((await worker.fetch(new Request(dash), { DB: env.DB }, ctx)).status).toBe(503);
    // The workers.dev address doesn't collect: only the site's own address does
    const side = new Request('https://maplesavings-analytics.example.workers.dev/api/collect', { method: 'POST', body: body({ sid: 'Sidedoorsidedoorsidedo', ev: [['page_view', 1, { ref: 'none' }]] }), headers: { origin: SITE, 'user-agent': UA } });
    expect((await worker.fetch(side, env, ctx)).status).toBe(401);
    expect(db.prepare('SELECT COUNT(*) AS n FROM views').get()).toEqual({ n: 1 });
    // The report answers with every part the dashboard reads
    expect((await worker.fetch(new Request(`${dash}api/report`, { headers: auth }), env, ctx)).status).toBe(403);
    const asDash = { ...auth, 'x-ms-dash': '1' };
    const rep = await worker.fetch(new Request(`${dash}api/report`, { headers: asDash }), env, ctx);
    expect(rep.headers.get('cross-origin-resource-policy')).toBe('same-origin');
    expect(rep.status).toBe(200);
    const data = await rep.json() as Record<string, unknown>;
    expect(Object.keys(data)).toEqual(expect.arrayContaining(['range', 'reports', 'previous', 'trend', 'notes', 'signups', 'health', 'rowsRead']));
    expect((await worker.fetch(new Request(`${dash}api/report?from=2026-12-07&to=2026-12-01`, { headers: asDash }), env, ctx)).status).toBe(400);
    // A body longer than a batch can be is refused unread
    const big = new Request(`${SITE}/api/collect`, { method: 'POST', body: 'x', headers: { origin: SITE, 'user-agent': UA, 'content-length': '5000000' } });
    expect((await worker.fetch(big, env, ctx)).status).toBe(204);
    expect(tally.pending.rej_size).toBe(1);
    // and so is one that is too long without saying so
    const sly = new Request(`${SITE}/api/collect`, { method: 'POST', body: 'x'.repeat(40_000), headers: { origin: SITE, 'user-agent': UA } });
    expect((await worker.fetch(sly, env, ctx)).status).toBe(204);
    expect(tally.pending.rej_size).toBe(2);
  });

  test('notes and sign-ups: only from the dashboard itself, checked, and stored', async () => {
    const db = freshDb();
    const env = { DB: d1(db), DASHBOARD_PASSWORD: 'a long enough secret' };
    const ctx = { waitUntil: () => {} };
    const dash = 'https://maplesavings-analytics.example.workers.dev';
    const post = (path: string, payload: unknown, headers: Record<string, string> = {}) => worker.fetch(new Request(`${dash}${path}`, {
      method: 'POST', body: JSON.stringify(payload),
      headers: { authorization: `Basic ${btoa('x:a long enough secret')}`, 'content-type': 'application/json', 'x-ms-dash': '1', origin: dash, ...headers },
    }), env, ctx);
    const today = dayOf(Date.now());
    expect((await post('/api/note', { day: today, text: '  New hero   line\n on the home page ' })).status).toBe(200);
    expect(db.prepare('SELECT day, kind, text FROM notes').all()).toEqual([{ day: today, kind: 'note', text: 'New hero line on the home page' }]);
    // Another site's page can make the browser send the password, but not these headers
    expect((await post('/api/note', { day: today, text: 'x' }, { origin: 'https://evil.example' })).status).toBe(403);
    expect((await post('/api/note', { day: today, text: 'x' }, { 'x-ms-dash': '0' })).status).toBe(403);
    expect((await post('/api/note', { day: today, text: 'x' }, { 'content-type': 'text/plain' })).status).toBe(403);
    expect((await post('/api/note', { day: 'tomorrow', text: 'x' })).status).toBe(400);
    expect((await post('/api/note', { day: today, text: '' })).status).toBe(400);
    expect((await worker.fetch(new Request(`${dash}/api/note`, { method: 'POST', body: '{}' }), env, ctx)).status).toBe(401);
    expect((await post('/api/signups', { day: today, total: 3 })).status).toBe(200);
    expect((await post('/api/signups', { day: today, total: 4 })).status).toBe(200);
    expect((await post('/api/signups', { day: today, total: -1 })).status).toBe(400);
    expect((await post('/api/signups', { day: today, total: 2.5 })).status).toBe(400);
    expect(db.prepare('SELECT day, total FROM signups').all()).toEqual([{ day: today, total: 4 }]);
    const id = (db.prepare('SELECT id FROM notes').get() as { id: number }).id;
    db.prepare("INSERT INTO notes (day, kind, text, ref, created) VALUES (?, 'deploy', 'A change', 'abc', 0)").run(today);
    const deploy = (db.prepare("SELECT id FROM notes WHERE kind = 'deploy'").get() as { id: number }).id;
    expect((await post('/api/note', { delete: deploy })).status).toBe(200);
    expect(db.prepare("SELECT COUNT(*) AS n FROM notes WHERE kind = 'deploy'").get()).toEqual({ n: 1 });
    db.prepare("DELETE FROM notes WHERE kind = 'deploy'").run();
    // A past day can be counted again; today, a day to come or one older than the visits kept cannot
    expect((await post('/api/recount', { day: addDays(today, -1) })).status).toBe(200);
    expect(db.prepare("SELECT COUNT(*) AS n FROM agg WHERE r = '_done'").get()).toEqual({ n: 1 });
    for (const day of [today, addDays(today, 1), addDays(today, -500), 'x']) expect((await post('/api/recount', { day })).status).toBe(400);
    expect((await post('/api/note', { delete: id })).status).toBe(200);
    expect((await post('/api/signups', { day: today, delete: true })).status).toBe(200);
    expect(db.prepare('SELECT (SELECT COUNT(*) FROM notes) + (SELECT COUNT(*) FROM signups) AS n').get()).toEqual({ n: 0 });
    expect(cleanText('a'.repeat(500))).toHaveLength(200);
    expect(cleanText(42)).toBeNull();
  });

  test('date ranges are Toronto days, daylight saving included', () => {
    const r = rangeFrom(new URLSearchParams('from=2026-12-01&to=2026-12-07&bots=0'), 0)!;
    expect(r).toEqual({ fromDay: '2026-12-01', toDay: '2026-12-07' });
    expect(previous(r)).toEqual({ fromDay: '2026-11-24', toDay: '2026-11-30' });
    expect(previous({ fromDay: '2026-12-07', toDay: '2026-12-07' })).toEqual({ fromDay: '2026-12-06', toDay: '2026-12-06' });
    expect(rangeFrom(new URLSearchParams('from=2026-12-07&to=2026-12-01'), 0)).toBeNull();
    expect(rangeFrom(new URLSearchParams('from=x'), 0)).toBeNull();
    expect(rangeFrom(new URLSearchParams('from=2020-01-01&to=2026-12-01'), 0)).toBeNull();
    // Without dates: the last 28 days, ending today in Toronto
    expect(rangeFrom(new URLSearchParams(''), Date.parse('2026-12-08T03:00:00Z'))).toMatchObject({ fromDay: '2026-11-10', toDay: '2026-12-07' });
    // The clocks go forward on 2026-03-08 and back on 2026-11-01: a day is 23 or 25 hours long
    expect(dayStart('2026-03-08')).toBe(Date.parse('2026-03-08T05:00:00Z'));
    expect(dayStart('2026-03-09')).toBe(Date.parse('2026-03-09T04:00:00Z'));
    expect(dayStart('2026-11-01')).toBe(Date.parse('2026-11-01T04:00:00Z'));
    expect(dayStart('2026-11-02')).toBe(Date.parse('2026-11-02T05:00:00Z'));
    expect(dayOf(Date.parse('2026-11-01T04:30:00Z'))).toBe('2026-11-01');
    expect(dayOf(Date.parse('2026-11-01T03:59:00Z'))).toBe('2026-10-31');
    expect(daysBetween('2026-12-30', '2027-01-02')).toEqual(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02']);
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  test('deploys are read from the public feed of commits, once each, without the docs-only ones', async () => {
    const entry = (sha: string, title: string, when: string) => `<entry><id>tag:github.com,2008:Grit::Commit/${sha}</id><link type="text/html" rel="alternate" href="https://github.com/x/y/commit/${sha}"/><title>\n        ${title}\n    </title><updated>${when}</updated></entry>`;
    const a = 'a'.repeat(40);
    const b = 'b'.repeat(40);
    const c = 'c'.repeat(40);
    const xml = `<?xml version="1.0"?><feed>${entry(a, 'Fix the FHSA button &amp; its label', '2026-12-08T03:10:00Z')}${entry(b, 'v8 docs: the handoff', '2026-12-08T02:00:00Z')}${entry(c, 'An old change', '2026-11-01T02:00:00Z')}</feed>`;
    expect(parseFeed(xml)).toEqual([
      { sha: a, title: 'Fix the FHSA button & its label', time: Date.parse('2026-12-08T03:10:00Z') },
      { sha: b, title: 'v8 docs: the handoff', time: Date.parse('2026-12-08T02:00:00Z') },
      { sha: c, title: 'An old change', time: Date.parse('2026-11-01T02:00:00Z') },
    ]);
    expect([isDocsOnly('v8 docs: x'), isDocsOnly('docs: x'), isDocsOnly('Document the rule'), isDocsOnly('v7.1 docs(x): y')]).toEqual([true, true, false, true]);
    const db = freshDb();
    const D = d1(db);
    const now = Date.parse('2026-12-08T04:00:00Z');
    const feed = (async () => new Response(xml)) as unknown as typeof fetch;
    expect(await noteDeploys(D, 'https://github.com/x/y/commits/main.atom', now, feed)).toBe(1);
    expect(await noteDeploys(D, 'https://github.com/x/y/commits/main.atom', now + 3600000, feed)).toBe(0);
    // 03:10 UTC is still December 7 in Toronto
    expect(db.prepare('SELECT day, kind, text, ref FROM notes').all()).toEqual([{ day: '2026-12-07', kind: 'deploy', text: 'Fix the FHSA button & its label', ref: a }]);
    expect(await noteDeploys(D, 'https://example.com/feed', now, feed)).toBe(0);
    // Cloudflare Workers throw on any redirect mode but 'follow' and 'manual': one evening no deploy was noted
    let mode: unknown;
    await noteDeploys(D, 'https://github.com/x/y/commits/main.atom', now, (async (_u: unknown, init?: RequestInit) => { mode = init?.redirect; return new Response('', { status: 302 }); }) as unknown as typeof fetch);
    expect(mode).toBe('manual');
    expect(await noteDeploys(D, 'https://github.com/x/y/commits/main.atom', now, (async () => { throw new Error('down'); }) as unknown as typeof fetch)).toBe(0);
  });
});

describe('storage and reports, on a real SQLite database', () => {
  const T0 = Date.parse('2026-12-07T15:00:00Z');
  const sid1 = 'Visit1aaaaaaaaaaaaaaaaa'.slice(0, 22);
  const sid2 = 'Visit2bbbbbbbbbbbbbbbbb'.slice(0, 22);
  const sid3 = 'Visit3ccccccccccccccccc'.slice(0, 22);
  const sid4 = 'Visit4dddddddddddddddddd'.slice(0, 22);
  const DESKTOP = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
  const RANGE = { fromDay: '2026-12-07', toDay: '2026-12-07' };
  const NOW = T0 + 3_600_000;
  beforeEach(() => forgetLive());

  async function seed() {
    const db = freshDb();
    const D = d1(db);
    const tally = newTally();
    const send = (o: Record<string, unknown>, at: number, f: RequestFacts = facts) => collect(D, JSON.stringify({ v: 1, pv: 1, n: 1, sent: 0, ...o }), f, SITE, at, tally);
    // Visit 1 (the v1 tracker): from an Instagram reel, uses the FHSA calculator, sees the answer and clicks the referral link.
    await send({ sid: sid1, path: '/fhsa-calculator/', tool: 'fhsa', ev: [
      ['session_start', 0, { landing: '/fhsa-calculator/', ref_host: 'l.instagram.com', utm_source: 'instagram', utm_campaign: 'reel-fhsa', device: 'phone', vw: 390, vh: 840, lang: 'en-CA' }],
      ['page_view', 0, { ref: 'external', ref_host: 'l.instagram.com' }],
    ] }, T0);
    await send({ sid: sid1, path: '/fhsa-calculator/', tool: 'fhsa', sent: 30000, ev: [
      ['calculator_viewed', 1200, { form: 'calc' }],
      ['field_edit', 4000, { field: '#c-income', order: 1, form: 'calc' }],
      ['calculator_started', 4001, {}],
      ['answer_valid', 4002, {}],
      ['calculator_completed', 5600, {}],
      ['result_seen', 7000, { form: 'calc' }],
      ['scroll', 8000, { pct: 50 }],
      ['cta_seen', 9000, { placement: 'result_panel' }],
      ['click', 20000, { target: 'cta:result_panel', section: 'result_cta', kind: 'link', x: 50, y: 40, rage: false, dead: false }],
      ['referral_click', 20000, { placement: 'result_panel', section: 'result_cta', scroll: 60, active_ms: 19000, since_start_ms: 20000, page_n: 1, started: true, completed: true, result_seen: true, visit_result_seen: true }],
      ['page_summary', 30000, { active_ms: 25000, scroll_max: 60, section: 'result', last_action: 'click', last_target: 'cta:result_panel', last_field: '#c-income', fields: 1, edits: 5, answers: 1, clicks: 1, interactions: 3, referrals: 1, started: true, completed: true, result_seen: true, cta_seen: true }],
    ] }, T0 + 30000);
    // Visit 2 (v1): from Google, starts the TFSA calculator, stops at the birth year without an answer, leaves from the FAQ.
    await send({ sid: sid2, path: '/tfsa-calculator/', tool: 'tfsa', ev: [
      ['session_start', 0, { landing: '/tfsa-calculator/', ref_host: 'google.com', device: 'desktop', vw: 1440, vh: 900, lang: 'en-CA' }],
      ['page_view', 0, { ref: 'external', ref_host: 'google.com' }],
    ] }, T0 + 60000, { ...facts, ua: DESKTOP });
    await send({ sid: sid2, path: '/tfsa-calculator/', tool: 'tfsa', sent: 40000, ev: [
      ['calculator_viewed', 1000, { form: 'calc' }],
      ['field_edit', 3000, { field: '#x-born', order: 1, form: 'calc' }],
      ['calculator_started', 3001, {}],
      ['answer_prompt', 3002, {}],
      ['click', 9000, { target: 'div.faq-a', section: 'faq', kind: 'other', x: 30, y: 80, rage: true, dead: true }],
      ['page_summary', 40000, { active_ms: 38000, scroll_max: 100, section: 'faq', last_action: 'scroll', last_field: '#x-born', fields: 1, edits: 2, answers: 0, clicks: 1, interactions: 3, referrals: 0, started: true, completed: false, result_seen: false, cta_seen: false }],
    ] }, T0 + 100000);
    // Visit 3: a suspected bot (one page, no interaction, under a second).
    await send({ sid: sid3, path: '/', tool: 'plan', ev: [
      ['session_start', 0, { landing: '/', device: 'desktop' }], ['page_view', 0, { ref: 'none' }],
      ['page_summary', 400, { active_ms: 400, scroll_max: 30, interactions: 0 }],
    ] }, T0 + 200000);
    // Junk that must not be stored: another site's origin, a bot, an unknown event, a figure in a key
    await send({ sid: 'Junkjunkjunkjunkjunkjj', path: '/', tool: 'plan', ev: [['page_view', 0, { ref: 'none' }]] }, T0, { ...facts, origin: 'https://evil.example' });
    await send({ sid: 'Junkjunkjunkjunkjunkjj', path: '/', tool: 'plan', ev: [['page_view', 0, { ref: 'none' }]] }, T0, { ...facts, ua: 'curl/8.4.0 something long enough' });
    await send({ sid: sid1, path: '/fhsa-calculator/', tool: 'fhsa', ev: [['income_entered', 0, { value: 85000 }], ['field_edit', 0, { field: '#c-85000', order: 2, form: 'calc' }]] }, T0 + 31000);
    return { db, D, tally, send };
  }

  /** Visit 4 (the v2 tracker): a guide read on a desktop, then the RRSP calculator; a slow page and a script error. */
  async function seedV2(send: Awaited<ReturnType<typeof seed>>['send']) {
    const f = { ...facts, ua: DESKTOP };
    await send({ v: 2, sid: sid4, path: '/blog/rrsp-deadline/', tool: 'guide', sent: 20000, ev: [
      ['session_start', 0, { landing: '/blog/rrsp-deadline/', ref_host: 'google.com', device: 'desktop', vw: 1280, vh: 700, lang: 'en-CA' }],
      ['page_view', 0, { ref: 'external', ref_host: 'google.com' }],
      ['section_seen', 1500, { section: 'article' }],
      ['js_error', 2000, { kind: 'TypeError', file: 'planner', line: 1, col: 2210 }],
      ['page_summary', 20000, { active_ms: 18000, scroll_max: 75, section: 'article', last_action: 'click', last_target: 'a:/rrsp-calculator/', fields: 0, edits: 0, answers: 0, clicks: 1, interactions: 2, referrals: 0, started: false, completed: false, result_seen: false, cta_seen: false, input: true, lcp: 4000, cls: 50, errors: 1 }],
    ] }, T0 + 300000, f);
    await send({ v: 2, sid: sid4, pv: 2, n: 2, path: '/rrsp-calculator/', tool: 'rrsp', sent: 15000, ev: [
      ['page_view', 0, { ref: 'internal', from: '/blog/rrsp-deadline/' }],
      ['calculator_viewed', 1000, { form: 'calc' }],
      ['page_summary', 15000, { active_ms: 12000, scroll_max: 40, section: 'calc_form', last_action: 'scroll', fields: 0, edits: 0, answers: 0, clicks: 0, interactions: 1, referrals: 0, started: false, completed: false, result_seen: false, cta_seen: false, input: true, lcp: 1500, inp: 100, cls: 50, errors: 0 }],
    ] }, T0 + 330000, f);
  }

  test('only what the dictionary allows is stored', async () => {
    const { db } = await seed();
    expect(db.prepare('SELECT COUNT(*) AS n FROM visits').get()).toEqual({ n: 3 });
    const v1 = db.prepare('SELECT * FROM views WHERE sid = ?').get(sid1) as Record<string, unknown>;
    expect(v1.detail).not.toContain('income_entered');
    // the field_edit with a figure in its key keeps its other properties but loses the key
    expect(v1.detail).toContain('["field_edit",0,{"order":2,"form":"calc"}]');
    // funnel steps are flags, and a click's position is not kept
    expect(v1).toMatchObject({ funnel: 1 | 2 | 4 | 8 | 16 | 32 | 64, referrals: 1, active_ms: 25000, scroll_max: 60, events: 5 });
    expect(v1.detail).toContain('["click",20000,{"target":"cta:result_panel","section":"result_cta","kind":"link","rage":0,"dead":0}]');
    expect(String(v1.detail)).not.toMatch(/"x":|"y":|scroll",/);
    expect(JSON.parse(`[${v1.detail}]`)).toHaveLength(5);
    const s1 = db.prepare('SELECT * FROM visits WHERE sid = ?').get(sid1) as Record<string, unknown>;
    expect(s1).toMatchObject({ landing: '/fhsa-calculator/', utm_source: 'instagram', device: 'phone', country: 'CA', region: 'ON', browser: 'instagram', os: 'ios', dc: 0, v: 1, started: T0 });
    // Nothing anywhere looks like an amount: every stored number is a time, a count, a size or a %
    const all = JSON.stringify([db.prepare('SELECT * FROM visits').all(), db.prepare('SELECT * FROM views').all()]);
    expect(all).not.toContain('85000');
  });

  test('the reports add up', async () => {
    const { D } = await seed();
    const { reports: R, previous: prev, trend, live } = await runReports(D, RANGE, NOW);
    const one = (name: string) => R[name];
    // Today, and yesterday until the hourly job has counted it into the daily totals
    expect(live).toEqual(['2026-12-06', '2026-12-07']);
    expect(one('totals')[0]).toMatchObject({ sessions: 2, pageviews: 2, referral_clicks: 1, sessions_with_click: 1, bounces: 0, sessions_started: 2, sessions_completed: 1, suspected_bots: 1, avg_active_s: 31.5 });
    expect(prev.totals[0]).toMatchObject({ sessions: 0, suspected_bots: 0 });
    expect(one('bots')).toEqual([{ reason: 'instant', visits: 1, pageviews: 1, visits_with_click: 0, referral_clicks: 0 }]);
    expect(trend).toEqual([
      expect.objectContaining({ day: '2026-12-06', sessions: 0, referral_clicks: 0 }),
      { day: '2026-12-07', sessions: 2, pageviews: 2, bounces: 0, sessions_started: 2, sessions_completed: 1, sessions_with_click: 1, referral_clicks: 1, reached_a_calculator: 2 },
    ]);
    expect(one('sources')).toContainEqual(expect.objectContaining({ source: 'instagram', campaign: 'reel-fhsa', content: '', sessions: 1, sessions_completed: 1, referral_clicks: 1 }));
    expect(one('sources')).toContainEqual(expect.objectContaining({ source: 'google.com', sessions: 1, referral_clicks: 0 }));
    const fhsa = one('funnel').find((r) => r.tool === 'fhsa');
    expect(fhsa).toMatchObject({ views: 1, calculator_viewed: 1, calculator_started: 1, answer_valid: 1, calculator_completed: 1, result_seen: 1, cta_seen: 1, referral_click: 1 });
    expect(one('funnel').find((r) => r.tool === 'tfsa')).toMatchObject({ views: 1, calculator_started: 1, answer_valid: 0, calculator_completed: 0 });
    expect(one('funnel_devices')).toContainEqual(expect.objectContaining({ tool: 'fhsa', device: 'phone', views: 1, calculator_started: 1, calculator_completed: 1, result_seen: 1, cta_seen: 1, referral_click: 1 }));
    expect(one('device_types')).toContainEqual(expect.objectContaining({ device: 'phone', sessions: 1, sessions_started: 1, sessions_completed: 1, sessions_with_click: 1, bounces: 0 }));
    expect(one('abandon')).toEqual([{ tool: 'tfsa', stage: 'before an answer', last_field: '#x-born', pageviews: 1 }]);
    expect(one('placements')).toContainEqual({ path: '/fhsa-calculator/', placement: 'result_panel', seen: 1, clicks: 1 });
    expect(one('referral_context')[0]).toMatchObject({ placement: 'result_panel', clicks: 1, avg_scroll_pct: 60, had_answer: 1, avg_time_on_site_s: 20 });
    expect(one('time_to_click')).toEqual([{ time_to_click: '1. under 30 s', clicks: 1, avg_page_n: 1 }]);
    expect(one('frustration')).toEqual([{ path: '/tfsa-calculator/', target: 'div.faq-a', section: 'faq', rage: 1, dead: 1 }]);
    expect(one('clicks')).toContainEqual({ path: '/fhsa-calculator/', target: 'cta:result_panel', section: 'result_cta', kind: 'link', clicks: 1, rage: 0, dead: 0 });
    expect(one('fields')).toContainEqual({ tool: 'tfsa', form: 'calc', field: '#x-born', pageviews: 1, avg_order: 1 });
    expect(one('exits')).toContainEqual({ path: '/tfsa-calculator/', last_section: 'faq', exits: 1, bounces: 0 });
    expect(one('exit_actions')).toContainEqual({ path: '/fhsa-calculator/', last_action: 'click', last_target: 'cta:result_panel', exits: 1 });
    expect(one('validation')).toEqual([{ tool: 'tfsa', field: '(answer)', kind: 'prompt', shown: 1 }]);
    expect(one('devices')).toContainEqual(expect.objectContaining({ device: 'phone', browser: 'instagram', os: 'ios', sessions_with_click: 1 }));
    expect(one('pages')).toContainEqual(expect.objectContaining({ path: '/tfsa-calculator/', tool: 'tfsa', views: 1, avg_active_s: 38, exits: 1, views_with_click: 0, scroll_25: 1, scroll_50: 1, scroll_75: 1, scroll_100: 1 }));
    expect(one('effort')).toContainEqual({ tool: 'fhsa', started: 1, completed: 1, avg_fields_used: 1, avg_answers: 1, avg_active_s: 25 });
    expect(one('landing')).toContainEqual(expect.objectContaining({ landing: '/fhsa-calculator/', sessions: 1, reached_a_calculator: 1, sessions_started: 1, sessions_completed: 1, sessions_with_click: 1 }));
    // Every table is there
    expect(Object.keys(R).sort()).toEqual([...REPORT_NAMES].sort());
    expect(REPORT_NAMES).toHaveLength(27);
  });

  test('the v2 tracker: paths, guides handing on, speed, script errors, and visits with no input', async () => {
    const { D, send } = await seed();
    await seedV2(send);
    // A desktop visit of one page where no pointer, key or wheel was used at all: a suspected bot
    await send({ v: 2, sid: 'Visit5eeeeeeeeeeeeeeeee', path: '/ontario/', tool: 'province', sent: 9000, ev: [
      ['session_start', 0, { landing: '/ontario/', device: 'desktop' }], ['page_view', 0, { ref: 'none' }],
      ['page_summary', 9000, { active_ms: 9000, scroll_max: 20, interactions: 0, input: false }],
    ] }, T0 + 400000, { ...facts, ua: DESKTOP });
    // The same on a phone is a person who looked and left: it counts, as a bounce
    await send({ v: 2, sid: 'Visit6ffffffffffffffff', path: '/ontario/', tool: 'province', sent: 9000, ev: [
      ['session_start', 0, { landing: '/ontario/', device: 'phone' }], ['page_view', 0, { ref: 'none' }],
      ['page_summary', 9000, { active_ms: 9000, scroll_max: 20, interactions: 0, input: false }],
    ] }, T0 + 410000);
    // A request from a hosting company's network: stored, flagged, left out
    await send({ v: 2, sid: 'Visit7gggggggggggggggg', path: '/', tool: 'plan', sent: 60000, ev: [
      ['session_start', 0, { landing: '/', device: 'desktop' }], ['page_view', 0, { ref: 'none' }],
      ['page_summary', 60000, { active_ms: 60000, scroll_max: 100, interactions: 4, input: true }],
    ] }, T0 + 420000, { ...facts, ua: DESKTOP, cf: { country: 'US', regionCode: 'VA', asn: 16509 } });
    const { reports: R } = await runReports(D, RANGE, NOW);
    expect(R.totals[0]).toMatchObject({ sessions: 4, pageviews: 5, bounces: 1, suspected_bots: 3 });
    expect(R.bots.map((b) => [b.reason, b.visits]).sort()).toEqual([['instant', 1], ['network', 1], ['no_input', 1]]);
    expect(R.paths).toContainEqual(expect.objectContaining({ step_1: '/blog/rrsp-deadline/', step_2: '/rrsp-calculator/', step_3: '(left)', sessions: 1, sessions_completed: 0, sessions_with_click: 0 }));
    expect(R.paths).toContainEqual(expect.objectContaining({ step_1: '/fhsa-calculator/', step_2: '(left)', step_3: '', sessions: 1, sessions_completed: 1, sessions_with_click: 1 }));
    expect(R.handoffs).toEqual([{ guide: '/blog/rrsp-deadline/', views: 1, to_a_calculator: 1, to_another_page: 0, left_the_site: 0, views_with_click: 0 }]);
    expect(R.landing).toContainEqual(expect.objectContaining({ landing: '/blog/rrsp-deadline/', sessions: 1, reached_a_calculator: 1, sessions_started: 0, sessions_completed: 0, sessions_with_click: 0 }));
    expect(R.vitals).toContainEqual({ path: '/blog/rrsp-deadline/', device: 'desktop', views: 1, lcp_measured: 1, lcp_good: 0, lcp_poor: 0, inp_measured: 0, inp_good: 0, inp_poor: 0, cls_measured: 1, cls_good: 1, cls_poor: 0 });
    expect(R.vitals).toContainEqual(expect.objectContaining({ path: '/rrsp-calculator/', lcp_good: 1, inp_measured: 1, inp_good: 1 }));
    expect(R.errors).toEqual([{ path: '/blog/rrsp-deadline/', browser: 'chrome', kind: 'TypeError', file: 'planner', line: '1', col: '2210', errors: 1, visits: 1 }]);
    expect(R.sections).toContainEqual({ path: '/blog/rrsp-deadline/', section: 'article', pageviews: 1 });
  });

  test('a finished day is counted into the daily totals once, and reads the same from there', async () => {
    const { db, D, send } = await seed();
    await seedV2(send);
    const liveSet = await runReports(D, RANGE, NOW);
    expect(liveSet.reports.totals[0]).toMatchObject({ sessions: 3, pageviews: 4, sessions_started: 2, sessions_completed: 1, sessions_with_click: 1, referral_clicks: 1, suspected_bots: 1 });
    // While the day is running, only the days before it are due (the oldest first), even when empty
    for (const day of ['2026-12-04', '2026-12-05', '2026-12-06']) {
      const due = await rollupDue(D, NOW);
      expect(due?.day).toBe(day);
      await D.batch(due!.statements);
    }
    expect(await rollupDue(D, NOW)).toBeNull();
    // Not in the two hours after midnight in Toronto (05:00 UTC in winter), when late batches still arrive
    expect(await rollupDue(D, Date.parse('2026-12-08T06:59:00Z'))).toBeNull();
    const due = await rollupDue(D, Date.parse('2026-12-08T07:17:00Z'));
    expect(due?.day).toBe('2026-12-07');
    await D.batch(due!.statements);
    expect(db.prepare("SELECT c1, c2, c7 FROM agg WHERE day = '2026-12-07' AND r = 'totals'").get()).toEqual({ c1: 3, c2: 4, c7: 1 });
    expect(db.prepare("SELECT COUNT(*) AS n FROM agg WHERE r = '_done'").get()).toEqual({ n: 4 });
    // The dashboard now reads the day from the totals, and gets exactly what the live count gave
    forgetLive();
    const stored = await runReports(D, RANGE, NOW + 86_400_000);
    expect(stored.live).toEqual([]);
    expect(stored.reports).toEqual(liveSet.reports);
    expect(stored.trend).toEqual(liveSet.trend);
    // A longer range adds days up, and the period before is read the same way
    const week = await runReports(D, { fromDay: '2026-12-08', toDay: '2026-12-14' }, Date.parse('2026-12-14T15:00:00Z'));
    expect(week.previousRange).toEqual({ fromDay: '2026-12-01', toDay: '2026-12-07' });
    expect(week.reports.totals[0]).toMatchObject({ sessions: 0 });
    expect(week.previous.totals[0]).toMatchObject({ sessions: 3, referral_clicks: 1 });
    expect(week.trend).toHaveLength(14);
    expect(week.trend[6]).toMatchObject({ day: '2026-12-07', sessions: 3 });
    // Counting a day again replaces it: a visit deleted since (a test visit, say) leaves nothing behind
    db.prepare('DELETE FROM views WHERE sid = ?').run(sid1);
    db.prepare('DELETE FROM visits WHERE sid = ?').run(sid1);
    await D.batch(rollupStatements(D, '2026-12-07', NOW + 86_400_000));
    expect(db.prepare("SELECT c1, c7 FROM agg WHERE day = '2026-12-07' AND r = 'totals'").get()).toEqual({ c1: 2, c7: 0 });
    expect(db.prepare("SELECT COUNT(*) AS n FROM agg WHERE k LIKE 'instagram%'").get()).toEqual({ n: 0 });
    expect(db.prepare("SELECT COUNT(*) AS n FROM agg WHERE day = '2026-12-07' AND r = '_done'").get()).toEqual({ n: 1 });
  });

  test('when the day\'s free reads run low, today is left out and the dashboard is told', async () => {
    const { D } = await seed();
    const set = await runReports(D, RANGE, NOW, false);
    expect(set).toMatchObject({ live: [], liveSkipped: true });
    expect(set.reports.totals[0]).toMatchObject({ sessions: 0 });
  });

  test('retention deletes visits older than 13 months, and only those; daily totals stay', async () => {
    const { db, D } = await seed();
    await D.batch(rollupStatements(D, '2026-12-07', NOW));
    await D.batch(purgeStatements(D, T0 + 1000));
    expect((db.prepare('SELECT COUNT(*) AS n FROM visits').get() as { n: number }).n).toBe(3);
    await D.batch(purgeStatements(D, T0 + RETENTION_MS + 300000));
    expect(db.prepare('SELECT (SELECT COUNT(*) FROM visits) + (SELECT COUNT(*) FROM views) AS n').get()).toEqual({ n: 0 });
    expect(db.prepare("SELECT c1 FROM agg WHERE r = 'totals'").get()).toEqual({ c1: 2 });
  });

  test('a referral click is counted once, whichever of its two batches arrives first', async () => {
    // A link that opens in the same tab: the click's batch and the batch sent on leaving go out
    // together, and the second can arrive first (seen on production, 2026-12-07)
    const click = ['referral_click', 2670, { placement: 'plan_steps', section: 'plan', scroll: 29, active_ms: 2670, since_start_ms: 2671, page_n: 1 }];
    const leaving = ['page_summary', 2700, { active_ms: 2700, clicks: 1, interactions: 2, referrals: 1 }];
    for (const order of [[[click], [leaving]], [[leaving], [click]], [[click, leaving], [leaving]], [[leaving], [click, leaving]], [[click], [click], [leaving]]]) {
      const db = freshDb();
      const D = d1(db);
      let at = T0;
      for (const ev of order) await D.batch(statementsFor(D, parseEnvelope(body({ ev }))!, facts, at += 5));
      // two different clicks are two: the same click sent twice is still in the detail twice, so it
      // counts twice there (a browser does not resend a batch)
      const expected = order.filter((ev) => ev.includes(click)).length;
      expect(db.prepare('SELECT referrals FROM views').get()).toEqual({ referrals: expected });
    }
  });

  test('a batch whose first page view was lost still stores; the latest summary wins, an older one arriving late does not', async () => {
    const db = freshDb();
    const D = d1(db);
    const put = (active: number, at: number, extra: Record<string, unknown> = {}) =>
      D.batch(statementsFor(D, parseEnvelope(body({ pv: 2, n: 2, path: '/ontario/', tool: 'province', ev: [['page_summary', 10, { active_ms: active, interactions: active / 1000, ...extra }]] }))!, facts, at));
    await put(5000, T0);
    await put(9000, T0 + 10);
    await put(7000, T0 + 20);
    expect(db.prepare('SELECT active_ms, interactions, n, path FROM views').get()).toEqual({ active_ms: 9000, interactions: 9, n: 2, path: '/ontario/' });
    // The visit exists, without a landing page until its session_start arrives (it never does here)
    expect(db.prepare('SELECT landing, started FROM visits').get()).toEqual({ landing: null, started: T0 - 5000 });
    const { reports: R } = await runReports(D, RANGE, NOW);
    expect(R.totals[0]).toMatchObject({ sessions: 1, pageviews: 1 });
    expect(R.landing).toEqual([expect.objectContaining({ landing: '(unknown)', sessions: 1 })]);
  });

  test('referral clicks are counted once each, from the click or from the summary', async () => {
    const db = freshDb();
    const D = d1(db);
    const t = newTally();
    const click = ['referral_click', 5, { placement: 'closing_band' }];
    await collect(D, body({ ev: [click, ['page_summary', 6, { active_ms: 1000, referrals: 1 }]] }), facts, SITE, T0, t);
    await collect(D, body({ ev: [['page_summary', 9, { active_ms: 2000, referrals: 1 }]] }), facts, SITE, T0 + 1, t);
    expect(db.prepare('SELECT referrals, funnel & 64 AS clicked FROM views').get()).toEqual({ referrals: 1, clicked: 64 });
    await collect(D, body({ ev: [click] }), facts, SITE, T0 + 2, t);
    expect(db.prepare('SELECT referrals FROM views').get()).toEqual({ referrals: 2 });
    await collect(D, body({ ev: [['page_summary', 12, { active_ms: 3000, referrals: 2 }]] }), facts, SITE, T0 + 3, t);
    expect(db.prepare('SELECT referrals FROM views').get()).toEqual({ referrals: 2 });
  });

  test('two tabs of one visit keep their own page views, and the later page is the exit', async () => {
    const db = freshDb();
    const D = d1(db);
    const t = newTally();
    const page = (pv: number, n: number, path: string, at: number) =>
      collect(D, body({ pv, n, path, tool: 'none', ev: [['page_view', 0, { ref: 'internal' }], ['page_summary', 10, { active_ms: 1000 * n }]] }), facts, SITE, at, t);
    await page(777_000_001, 2, '/blog/', T0);
    await page(123, 2, '/disclosure/', T0 + 5);
    await page(55, 3, '/privacy/', T0 + 10);
    expect(db.prepare('SELECT COUNT(*) AS n FROM views').get()).toEqual({ n: 3 });
    const { reports: R } = await runReports(D, RANGE, NOW);
    expect(R.totals[0]).toMatchObject({ sessions: 1, pageviews: 3 });
    expect(R.exits).toEqual([expect.objectContaining({ path: '/privacy/', exits: 1 })]);
  });

  test('a page view stores at most about MAX_EVENTS_PER_PAGE events, whatever is sent', async () => {
    const db = freshDb();
    const D = d1(db);
    const t = newTally();
    const clicks = Array.from({ length: MAX_BATCH }, (_, i) => ['click', i, { target: 'p', section: 'faq', kind: 'other' }]);
    for (let i = 0; i < 20; i++) await collect(D, body({ ev: clicks }), facts, SITE, T0 + i, t);
    const row = db.prepare('SELECT events, detail FROM views').get() as { events: number; detail: string };
    expect(row.events).toBeGreaterThanOrEqual(MAX_EVENTS_PER_PAGE);
    expect(row.events).toBeLessThanOrEqual(MAX_EVENTS_PER_PAGE + MAX_BATCH);
    expect(JSON.parse(`[${row.detail}]`)).toHaveLength(row.events);
  });

  test('the v7 tables are carried over by the migration', () => {
    const db = new DatabaseSync(':memory:');
    db.exec(migration('0001_init.sql'));
    db.exec(`INSERT INTO sessions (sid, started, landing, utm_source, device, country, browser, os, pages, referrals, completed, exit_pv)
               VALUES ('Oldvisitoldvisitoldvis', 1000, '/', 'instagram', 'phone', 'CA', 'safari', 'ios', 1, 1, 1, 7);
             INSERT INTO pageviews (sid, pv, n, events, ts, path, tool, active_ms, scroll_max, referrals, started, completed, result_seen, cta_seen)
               VALUES ('Oldvisitoldvisitoldvis', 7, 1, 4, 1000, '/', 'plan', 9000, 80, 1, 1, 1, 1, 1);
             INSERT INTO events (sid, pv, ts, path, tool, name, props) VALUES
               ('Oldvisitoldvisitoldvis', 7, 1500, '/', 'plan', 'scroll', '{"pct":25}'),
               ('Oldvisitoldvisitoldvis', 7, 2000, '/', 'plan', 'click', '{"target":"#go","section":"top","kind":"button","x":50,"y":10,"rage":0,"dead":0}'),
               ('Oldvisitoldvisitoldvis', 7, 2500, '/', 'plan', 'plan_viewed', '{}'),
               ('Oldvisitoldvisitoldvis', 7, 3000, '/', 'plan', 'referral_click', '{"placement":"plan_steps","page_n":1}');`);
    for (const f of MIGRATIONS.filter((m) => m !== '0001_init.sql')) db.exec(migration(f));
    expect(db.prepare('SELECT landing, utm_source, device, dc, v FROM visits').get()).toEqual({ landing: '/', utm_source: 'instagram', device: 'phone', dc: 0, v: 1 });
    const v = db.prepare('SELECT funnel, events, detail, referrals, active_ms FROM views').get() as { funnel: number; events: number; detail: string };
    expect(v).toMatchObject({ funnel: 2 | 8 | 16 | 32 | 64 | 128, events: 2, referrals: 1, active_ms: 9000 });
    expect(JSON.parse(`[${v.detail}]`)).toEqual([
      ['click', 1000, { target: '#go', section: 'top', kind: 'button', rage: 0, dead: 0 }],
      ['referral_click', 2000, { placement: 'plan_steps', page_n: 1 }],
    ]);
  });
});

describe('what a page view costs, and what happens when the day runs out', () => {
  const T0 = Date.parse('2026-12-07T15:00:00Z');
  const view = (o: Record<string, unknown>) => body({ v: 2, ...o });

  test('rows written per page view', async () => {
    const db = freshDb();
    const D = d1(db);
    let written = 0;
    const put = async (b: string, at: number) => {
      for (const r of await D.batch(statementsFor(D, parseEnvelope(b)!, facts, at))) written += r.meta.rows_written ?? 0;
    };
    // A page that is read and left: the page view on arrival, its summary on leaving
    await put(view({ ev: [['session_start', 0, { landing: '/fhsa-calculator/', device: 'phone' }], ['page_view', 0, { ref: 'external', ref_host: 'google.com' }]] }), T0);
    await put(view({ sent: 40000, ev: [['section_seen', 2000, { section: 'calc_form' }], ['page_summary', 40000, { active_ms: 38000, scroll_max: 50, interactions: 1, input: true }]] }), T0 + 40000);
    // 2 for the visit (its row and its place in the index by date), 1 for the page view, 1 for its update
    expect(written).toBe(4);
    // A second page of the same visit, with a calculator used: five batches, 40 events
    written = 0;
    const clicks = Array.from({ length: 8 }, (_, i) => ['click', 1000 + i, { target: '#c-income', section: 'calc_form', kind: 'field', rage: false, dead: false }]);
    for (let i = 0; i < 5; i++) {
      await put(view({ pv: 2, n: 2, sent: 20000 * (i + 1), ev: [...clicks, ['page_summary', 20000 * (i + 1), { active_ms: 15000 * (i + 1), interactions: 8 * (i + 1) }]] }), T0 + 60000 + 20000 * i);
    }
    expect(written).toBe(5);
    expect((db.prepare('SELECT events FROM views WHERE pv = 2').get() as { events: number }).events).toBe(40);
    // Deleting them 13 months later: 2 for the visit, 1 per page view. v7 wrote about 2 rows per event, twice.
    written = 0;
    for (const r of await D.batch(purgeStatements(D, T0 + RETENTION_MS + 3_600_000))) written += r.meta.rows_written ?? 0;
    expect(written).toBe(4);
  });

  test('the counters ride along with batches, one row per hour', async () => {
    const db = freshDb();
    const D = d1(db);
    const t = newTally();
    await collect(D, view({ ev: [['page_view', 0, { ref: 'none' }], ['referral_click', 5, { placement: 'closing_band' }]] }), facts, SITE, T0, t);
    expect(db.prepare('SELECT req, ok, ev, ref, v_cur, v_old, last FROM health').get()).toEqual({ req: 1, ok: 1, ev: 2, ref: 1, v_cur: 1, v_old: 0, last: T0 });
    // Within the next 10 s nothing is written for the counters; they are kept in memory
    await collect(D, body({ ev: [['page_view', 0, { ref: 'none' }]] }), { ...facts, ua: 'curl/8.4.0 something long enough' }, SITE, T0 + 1000, t);
    await collect(D, 'not json', facts, SITE, T0 + 2000, t);
    await collect(D, body({ v: 9 }), facts, SITE, T0 + 2500, t);
    await collect(D, body({ pv: 3, n: 2, ev: [['page_view', 0, { ref: 'internal' }]] }), { ...facts, cf: { country: 'US', asn: 14061 } }, SITE, T0 + 3000, t);
    expect(db.prepare('SELECT req FROM health').get()).toEqual({ req: 1 });
    expect(t.pending).toMatchObject({ req: 4, rej_bot: 1, rej_json: 1, rej_version: 1, ok: 1, v_old: 1, dc: 1 });
    await flushNow(D, t, T0 + 4000);
    const row = db.prepare('SELECT * FROM health').get() as Record<string, number>;
    expect(row).toMatchObject({ hour: Math.floor(T0 / 3600000), req: 5, ok: 2, ev: 3, rej_bot: 1, rej_json: 1, rej_version: 1, v_cur: 1, v_old: 1, dc: 1, last: T0 + 3000 });
    // rows written so far: visit 2 + view 1 + the counters' own row 1, then the second page view 1
    expect(row.w).toBe(5);
    expect(db.prepare('SELECT COUNT(*) AS n FROM health').get()).toEqual({ n: 1 });
    // The health panel
    const { report } = await loadHealth(D, t, T0 + 5000);
    expect(report).toMatchObject({ status: 'ok', last: T0 + 3000, rejected: { bot: 1, json: 1, version: 1, origin: 0 }, versions: { current: 1, older: 1, refused: 1 }, errors: 0 });
    expect(report.usage).toMatchObject({ requests: 5, level: 0, limits: FREE });
    expect(report.hourly).toHaveLength(48);
    expect(report.hourly.at(-1)).toMatchObject({ req: 5, ok: 2, rejected: 3 });
    expect(report.daily).toHaveLength(14);
    expect(report.daily.at(-1)).toMatchObject({ day: '2026-12-07', req: 5, rejected: 3 });
    // Silence shows: nothing for a day is a warning, for two days an alarm
    expect((await loadHealth(D, t, T0 + 30 * 3600000)).report.status).toBe('watch');
    expect((await loadHealth(D, t, T0 + 50 * 3600000)).report.status).toBe('silent');
    expect((await loadHealth(d1(freshDb()), newTally(), T0)).report.status).toBe('new');
  });

  test('a failed write is counted, and the counters are not lost', async () => {
    const db = freshDb();
    const D = d1(db);
    const t = newTally();
    const broken: D1Database = { ...D, batch: async () => { throw new Error('D1 is down'); } };
    expect(await collect(broken, view({ ev: [['page_view', 0, { ref: 'none' }]] }), facts, SITE, T0, t)).toBe(0);
    expect(t.pending).toMatchObject({ req: 1, errors: 1 });
    expect(t.pending.ok ?? 0).toBe(0);
    await flushNow(D, t, T0 + 1000);
    expect(db.prepare('SELECT req, ok, errors FROM health').get()).toEqual({ req: 1, ok: 0, errors: 1 });
  });

  test('past 60% of the day\'s free writes the detail goes first; past 90% only clicks and completions are kept', async () => {
    expect([levelFor(0), levelFor(59_999), levelFor(60_000), levelFor(89_999), levelFor(90_000)]).toEqual([0, 0, 1, 1, 2]);
    const db = freshDb();
    const D = d1(db);
    const t = newTally();
    const day = Math.floor(T0 / 86_400_000);
    const used = (w: number) => { t.usage = { day, w, r: 0, req: 0, at: T0 + 10_000_000 }; };
    const click = ['click', 100, { target: 'p', section: 'faq', kind: 'other', rage: false, dead: true }];
    const row = () => db.prepare('SELECT active_ms, funnel, events, detail, referrals FROM views').get() as Record<string, unknown>;
    used(61_000);
    await collect(D, view({ ev: [['page_view', 0, { ref: 'none' }], click] }), facts, SITE, T0, t);
    expect(row()).toMatchObject({ active_ms: null, events: 0, detail: '' });
    // The first summary is kept; a later one that moves nothing in the funnel is not written
    await collect(D, view({ sent: 5000, ev: [click, ['page_summary', 5000, { active_ms: 5000 }]] }), facts, SITE, T0 + 5000, t);
    await collect(D, view({ sent: 9000, ev: [['page_summary', 9000, { active_ms: 9000 }]] }), facts, SITE, T0 + 9000, t);
    expect(row()).toMatchObject({ active_ms: 5000, events: 0 });
    // A funnel step is always kept, and so is a referral click, with its context
    await collect(D, view({ sent: 12000, ev: [['calculator_completed', 11000, {}], ['page_summary', 12000, { active_ms: 12000, completed: true }]] }), facts, SITE, T0 + 12000, t);
    expect(row()).toMatchObject({ active_ms: 12000, funnel: 8 });
    await collect(D, view({ sent: 15000, ev: [click, ['referral_click', 14000, { placement: 'result_panel' }]] }), facts, SITE, T0 + 15000, t);
    expect(row()).toMatchObject({ funnel: 8 | 64, referrals: 1, events: 1, detail: '["referral_click",14000,{"placement":"result_panel"}]' });
    expect((db.prepare('SELECT SUM(trimmed) AS n FROM health').get() as { n: number }).n + (t.pending.trimmed ?? 0)).toBe(3);
    used(95_000);
    expect(await collect(D, view({ pv: 9, n: 2, ev: [['page_view', 0, { ref: 'internal' }], click] }), facts, SITE, T0 + 20000, t)).toBe(0);
    expect(t.pending.skipped).toBe(1);
    expect(db.prepare('SELECT COUNT(*) AS n FROM views').get()).toEqual({ n: 1 });
    expect(await collect(D, view({ pv: 9, n: 2, ev: [['referral_click', 10, { placement: 'closing_band' }]] }), facts, SITE, T0 + 21000, t)).toBe(1);
    expect(db.prepare('SELECT COUNT(*) AS n FROM views').get()).toEqual({ n: 2 });
    // The next day starts at full detail again
    expect(levelFor(writesToday(t, T0 + 86_400_000))).toBe(0);
  });

  test('extra values are not bound to a statement that has no place for them', () => {
    const bound: unknown[][] = [];
    const fake = { prepare: () => ({ bind: (...v: unknown[]) => { bound.push(v); return {} as D1PreparedStatement; } }) } as unknown as D1Database;
    bindN(fake, 'SELECT ?1, ?2', [1, 2, 3, 4]);
    bindN(fake, 'SELECT ?4 WHERE ?1', [1, 2, 3, 4]);
    expect(bound).toEqual([[1, 2], [1, 2, 3, 4]]);
  });
});

describe('what to look at: findings worked out from the tables', () => {
  const row = (o: Record<string, string | number>) => o;
  const empty = (): Tables => Object.fromEntries(REPORT_NAMES.map((n) => [n, []]));

  test('the 95% range of a rate (Wilson score)', () => {
    const [lo, hi] = wilson(10, 100);
    expect([Math.round(lo * 1000), Math.round(hi * 1000)]).toEqual([55, 174]);
    expect(wilson(0, 0)).toEqual([0, 1]);
    const zero = wilson(0, 20);
    expect(zero[0]).toBe(0);
    expect(Math.round(zero[1] * 1000)).toBe(161);
    expect(wilson(20, 20)[1]).toBe(1);
    expect(rate(3, 12)).toMatchObject({ x: 3, n: 12 });
  });

  test('nothing yet, and a silent log', () => {
    expect(insights(empty(), empty()).map((i) => i.id)).toEqual(['empty']);
    const silent = healthReport([{ ...Object.fromEntries(COUNTERS.map((k) => [k, 0])), hour: 1000, ok: 1, last: 1000 * 3_600_000 } as HealthRow], 1049 * 3_600_000, 0);
    expect(insights(empty(), empty(), silent)[0]).toMatchObject({ id: 'silent', level: 'act', see: 'health' });
  });

  test('each finding carries its count, and under 30 visits it is a hint', () => {
    const now = empty();
    now.totals = [row({ sessions: 400, sessions_with_click: 20, suspected_bots: 300 })];
    now.funnel = [
      row({ tool: 'fhsa', views: 200, calculator_started: 100, calculator_completed: 40, result_seen: 38, cta_seen: 30, referral_click: 6 }),
      row({ tool: 'rrsp', views: 200, calculator_started: 160, calculator_completed: 150, result_seen: 140, cta_seen: 130, referral_click: 12 }),
      row({ tool: 'tfsa', views: 12, calculator_started: 6, calculator_completed: 2, result_seen: 2, cta_seen: 2, referral_click: 0 }),
    ];
    now.sources = [
      row({ source: 'instagram', campaign: 'a', sessions: 60, sessions_with_click: 12 }), row({ source: 'instagram', campaign: 'b', sessions: 40, sessions_with_click: 8 }),
      row({ source: 'google.com', sessions: 250, sessions_with_click: 5 }), row({ source: 'reddit.com', sessions: 9, sessions_with_click: 4 }),
    ];
    now.placements = [row({ path: '/', placement: 'plan_steps', seen: 120, clicks: 14 }), row({ path: '/blog/x/', placement: 'guide_body', seen: 90, clicks: 1 }), row({ path: '/y/', placement: 'footer', seen: 4, clicks: 0 })];
    now.abandon = [row({ tool: 'fhsa', stage: 'before an answer', last_field: '#c-contrib', pageviews: 33 }), row({ tool: 'fhsa', stage: 'after an answer', last_field: '#c-income', pageviews: 50 })];
    now.device_types = [row({ device: 'phone', sessions: 250, sessions_with_click: 5, sessions_completed: 40 }), row({ device: 'desktop', sessions: 140, sessions_with_click: 15, sessions_completed: 70 })];
    now.handoffs = [row({ guide: '/blog/x/', views: 80, to_a_calculator: 8, left_the_site: 60 })];
    now.vitals = [row({ path: '/', device: 'phone', lcp_measured: 100, lcp_poor: 40 })];
    now.errors = [row({ path: '/', browser: 'safari', kind: 'TypeError', file: 'planner', line: '1', col: '99', errors: 3, visits: 3 })];
    const before = empty();
    before.totals = [row({ sessions: 400, sessions_with_click: 60 })];
    const list = insights(now, before);
    const get = (id: string) => list.find((i) => i.id === id)!;
    expect(get('click_rate')).toMatchObject({ level: 'act', rate: { x: 20, n: 400 }, before: { x: 60, n: 400 }, weak: false });
    expect(get('click_rate').title).toBe('5% of visits clicked a Wealthsimple link (20 of 400)');
    expect(get('least_started').title).toContain('50% of people who open the FHSA calculator start typing, against 80% on the RRSP calculator');
    // The biggest loss after starting: 60 of the 100 who started the FHSA calculator got no answer
    expect(get('drop:fhsa')).toMatchObject({ rate: { x: 60, n: 100 }, weak: false });
    expect(get('drop:fhsa').title).toBe('On the FHSA calculator, 60% of people who started typing never got an answer');
    expect(get('drop:rrsp').rate).toMatchObject({ x: 118, n: 130 });
    expect(get('drop:tfsa')).toMatchObject({ weak: true, rate: { x: 4, n: 6 } });
    // Sources are compared by source, campaigns added up, and only those with 30 visits
    expect(get('sources').title).toBe('Visits from instagram click most often (20%), from google.com least (2%)');
    expect(get('sources').detail).toContain('larger than chance');
    expect(get('button_ignored').title).toBe('The Wealthsimple button inside the text of a guide on /blog/x/ was seen 90 times and clicked 1');
    expect(get('button_best').rate).toMatchObject({ x: 14, n: 120 });
    expect(get('field_abandoned')).toMatchObject({ rate: { x: 33, n: 100 } });
    expect(get('field_abandoned').title).toContain('the "contrib" field');
    expect(get('device_clicks').title).toBe('On a phone, fewer visits click a Wealthsimple link: phone 2%, desktop 11%');
    expect(get('device_answers').title).toContain('phone 16%, desktop 50%');
    expect(get('guide_dead_end').rate).toMatchObject({ x: 8, n: 80 });
    expect(get('slow_page')).toMatchObject({ level: 'act', rate: { x: 40, n: 100 } });
    expect(get('script_errors').detail).toContain('TypeError in planner, line 1, column 99, on /.');
    expect(get('bots').title).toBe('43% of visits look automated and are left out');
    // What needs attention comes first; hints come last
    expect(list[0].level).toBe('act');
    expect(list.at(-1)!.weak).toBe(true);
    expect(list.findIndex((i) => i.weak)).toBeGreaterThan(list.findIndex((i) => i.level === 'info' && !i.weak));
    // Every rate in a finding is a count out of a count, never a bare percentage
    for (const i of list) if (i.rate) expect(i.rate.x).toBeLessThanOrEqual(i.rate.n);
  });

  test('the dashboard script uses the same range formula, and parses', () => {
    expect(DASHBOARD_JS).toContain('const MIN_N = 30;');
    expect(() => new Function(DASHBOARD_JS)).not.toThrow();
    const inner = /const wilson = ([\s\S]*?);\n\nconst \$ =/.exec(DASHBOARD_JS)?.[1];
    expect(inner).toBeTruthy();
    const copy = new Function(`return (${inner})`)() as typeof wilson;
    expect(copy(7, 53)).toEqual(wilson(7, 53));
    // Nothing in the page or its script reaches another host
    expect(`${DASHBOARD_HTML}${DASHBOARD_JS}`).not.toMatch(/https?:\/\/(?!www\.w3\.org\/2000\/svg)/);
  });
});

describe('the browser\'s lean helpers give exactly what the full ones give', () => {
  test('paths', () => {
    for (const p of ['/', '/fhsa-calculator/', '/Blog/RRSP-Deadline/', '/a b/', '/x?y=1', '/income/85000/', '/blog/2026-limits/', '/blog/20261/', '/' + 'a'.repeat(99), '/' + 'a'.repeat(100), '', 'no-slash', '/é/', '/a_b.c-d/']) {
      expect(browserPath(p), p).toBe(pagePath(p, false));
      expect(browserPath(p, true)).toBe(pagePath(p, true));
    }
  });
  test('campaign tags', () => {
    for (const s of ['', '?utm_source=instagram&utm_medium=social&utm_campaign=reels&utm_content=goalswitch-link&utm_term=x', '?utm_source=85000', '?utm_source=reel-2026', '?utm_source=a%3Cb', '?utm_source=%20padded%20',
      '?utm_content=' + 'a'.repeat(120), '?utm_source=two+words&other=1', '?utm_campaign=q4_2026.v2~b', '?utm_source=', '?UTM_SOURCE=x', '?utm_source=a&utm_source=b', '?utm_term=12345678']) {
      expect(browserUtm(s), s).toEqual(utmFrom(s));
    }
  });
  test('error names', () => {
    const named = ERROR_KINDS.filter((k) => k.endsWith('Error'));
    expect(named).toHaveLength(8);
    for (const k of named) expect(ERROR_NAME.test(k), k).toBe(true);
    for (const k of ['promise', 'load', 'other', 'EvalError', 'TypeError: x is not a function', 'MyError', 'error', '']) expect(ERROR_NAME.test(k), k).toBe(false);
  });
});
