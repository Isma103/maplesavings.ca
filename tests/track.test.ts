// The first-party visit log: the privacy rules (src/lib/track.ts), the Worker's checks, and the SQL
// (analytics/worker/migrations + reports) run for real against an in-memory SQLite database.
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { describe, expect, test } from 'vitest';
import { acceptable, collect, purgeStatements, RETENTION_MS, statementsFor } from '../analytics/worker/src/collect';
import type { D1Database, D1PreparedStatement, D1Result } from '../analytics/worker/src/d1';
import worker, { authorised } from '../analytics/worker/src/index';
import { rangeFrom, REPORTS, runReports } from '../analytics/worker/src/reports';
import { browserOf, isBot, osOf } from '../analytics/worker/src/ua';
import { PLACEMENTS as FUNNEL_PLACEMENTS, TOOLS as FUNNEL_TOOLS } from '../src/lib/funnel';
import {
  EVENT_SPECS, LIVE, PLACEMENTS, SECTIONS, SECTION_RULES, TOOLS, checkProp, cleanProps, deviceFor, hasLongNumber, isRage, langCode,
  newMilestones, nextVisit, pagePath, parseEnvelope, pctBucket, randomId, widthClass, heightClass, pageId, safeKey, utmFrom, VISIT_IDLE_MS,
  MAX_BATCH, MAX_EVENTS_PER_PAGE, MAX_PV,
} from '../src/lib/track';

const SITE = 'https://maplesavings.ca';
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 360.0.0.0';
const facts = { origin: SITE, referer: `${SITE}/`, ua: UA, cf: { country: 'CA', regionCode: 'ON' } };

/** D1's Worker API over node:sqlite, so the real statements run in tests. */
function d1(db: DatabaseSync): D1Database {
  const prep = (sql: string, vals: unknown[] = []): D1PreparedStatement => ({
    bind: (...v: unknown[]) => prep(sql, v),
    all: async <T,>() => ({ results: db.prepare(sql).all(...(vals as never[])) as T[], success: true, meta: { rows_read: 0 } }),
    run: async () => { db.prepare(sql).run(...(vals as never[])); return { results: [], success: true, meta: {} } as D1Result; },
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
function freshDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../analytics/worker/migrations/0001_init.sql', import.meta.url), 'utf8'));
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
  });

  test('unknown events and properties are dropped, and no event can carry an amount', () => {
    expect(cleanProps('income_entered', { value: 85000 })).toBeNull();
    expect(cleanProps('field_edit', { field: '#c-income', order: 1, form: 'calc', value: 85000 })).toEqual({ field: '#c-income', order: 1, form: 'calc' });
    expect(cleanProps('referral_click', { placement: 'result_panel', saving: 2372, text: 'save about $2,372' })).toEqual({ placement: 'result_panel' });
    // No event in the dictionary has a property that could hold free text
    for (const spec of Object.values(EVENT_SPECS)) {
      for (const type of Object.values(spec)) expect(['key', 'path', 'host', 'utm', 'lang', 'int', 'bool'].includes(type as string) || Array.isArray(type)).toBe(true);
    }
  });

  test('the envelope is checked from top to bottom', () => {
    expect(parseEnvelope(body({ ev: [['page_view', 10, { ref: 'none' }]] }))?.ev).toEqual([['page_view', 10, { ref: 'none' }]]);
    expect(parseEnvelope(body({ sid: 'short' }))).toBeNull();
    expect(parseEnvelope(body({ v: 2 }))).toBeNull();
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
    const post = new Request(`${SITE}/api/collect`, { method: 'POST', body: body({ ev: [['page_view', 1, { ref: 'none' }]] }), headers: { origin: SITE, 'user-agent': UA } });
    expect((await worker.fetch(post, env, ctx)).status).toBe(204);
    await Promise.all(waits);
    expect(db.prepare('SELECT COUNT(*) AS n FROM pageviews').get()).toEqual({ n: 1 });
    expect((await worker.fetch(new Request(`${SITE}/api/collect`), env, ctx)).status).toBe(405);
    expect((await worker.fetch(new Request(`${SITE}/`), env, ctx)).status).toBe(404);
    const dash = 'https://maplesavings-analytics.example.workers.dev/';
    expect((await worker.fetch(new Request(dash), env, ctx)).status).toBe(401);
    const ok = await worker.fetch(new Request(dash, { headers: { authorization: `Basic ${btoa('x:a long enough secret')}` } }), env, ctx);
    expect(ok.status).toBe(200);
    expect(ok.headers.get('x-robots-tag')).toContain('noindex');
    // The dashboard's own script is a string in dashboard.ts, so the typecheck never sees it: parse it here
    const appJs = await (await worker.fetch(new Request(`${dash}app.js`, { headers: { authorization: `Basic ${btoa('x:a long enough secret')}` } }), env, ctx)).text();
    expect(appJs.length).toBeGreaterThan(1000);
    expect(() => new Function(appJs)).not.toThrow();
    expect((await worker.fetch(new Request(dash), { DB: env.DB }, ctx)).status).toBe(503);
    // The workers.dev address doesn't collect: only the site's own address does
    const side = new Request('https://maplesavings-analytics.example.workers.dev/api/collect', { method: 'POST', body: body({ sid: 'Sidedoorsidedoorsidedo', ev: [['page_view', 1, { ref: 'none' }]] }), headers: { origin: SITE, 'user-agent': UA } });
    expect((await worker.fetch(side, env, ctx)).status).toBe(401);
    await Promise.all(waits);
    expect(db.prepare('SELECT COUNT(*) AS n FROM pageviews').get()).toEqual({ n: 1 });
  });

  test('date ranges for the dashboard', () => {
    const r = rangeFrom(new URLSearchParams('from=2026-12-01&to=2026-12-07&tz=-300&bots=0'), 0);
    expect(r).toEqual({ from: Date.parse('2026-12-01T05:00:00Z'), to: Date.parse('2026-12-08T05:00:00Z'), tz: -18000, bots: 0 });
    expect(rangeFrom(new URLSearchParams('from=2026-12-07&to=2026-12-01'), 0)).toBeNull();
    expect(rangeFrom(new URLSearchParams('from=x'), 0)).toBeNull();
    expect(rangeFrom(new URLSearchParams('tz=9999'), 0)).toBeNull();
  });
});

describe('storage and reports, on a real SQLite database', () => {
  const T0 = Date.parse('2026-12-07T15:00:00Z');
  const sid1 = 'Visit1aaaaaaaaaaaaaaaaa'.slice(0, 22);
  const sid2 = 'Visit2bbbbbbbbbbbbbbbbb'.slice(0, 22);
  const sid3 = 'Visit3ccccccccccccccccc'.slice(0, 22);

  async function seed() {
    const db = freshDb();
    const D = d1(db);
    const send = (o: Record<string, unknown>, at: number, f = facts) => collect(D, JSON.stringify({ v: 1, pv: 1, n: 1, sent: 0, ...o }), f, SITE, at);
    // Visit 1: from an Instagram reel, uses the FHSA calculator, sees the answer and clicks the referral link.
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
      ['cta_seen', 9000, { placement: 'result_panel' }],
      ['click', 20000, { target: 'cta:result_panel', section: 'result_cta', kind: 'link', x: 50, y: 40, rage: false, dead: false }],
      ['referral_click', 20000, { placement: 'result_panel', section: 'result_cta', scroll: 60, active_ms: 19000, since_start_ms: 20000, page_n: 1, started: true, completed: true, result_seen: true, visit_result_seen: true }],
      ['page_summary', 30000, { active_ms: 25000, scroll_max: 60, section: 'result', last_action: 'click', last_target: 'cta:result_panel', last_field: '#c-income', fields: 1, edits: 5, answers: 1, clicks: 1, interactions: 3, referrals: 1, started: true, completed: true, result_seen: true, cta_seen: true }],
    ] }, T0 + 30000);
    // Visit 2: from Google, starts the TFSA calculator, stops at the birth year without an answer, leaves from the FAQ.
    await send({ sid: sid2, path: '/tfsa-calculator/', tool: 'tfsa', ev: [
      ['session_start', 0, { landing: '/tfsa-calculator/', ref_host: 'google.com', device: 'desktop', vw: 1440, vh: 900, lang: 'en-CA' }],
      ['page_view', 0, { ref: 'external', ref_host: 'google.com' }],
    ] }, T0 + 60000, { ...facts, ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' });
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
    return { db, D };
  }

  test('only what the dictionary allows is stored', async () => {
    const { db } = await seed();
    expect(db.prepare('SELECT COUNT(*) AS n FROM sessions').get()).toEqual({ n: 3 });
    expect(db.prepare("SELECT COUNT(*) AS n FROM events WHERE name = 'income_entered'").get()).toEqual({ n: 0 });
    // the field_edit with a figure in its key keeps its other properties but loses the key
    const fe = db.prepare("SELECT props FROM events WHERE name = 'field_edit' AND sid = ? ORDER BY id DESC").get(sid1) as { props: string };
    expect(JSON.parse(fe.props)).toEqual({ order: 2, form: 'calc' });
    const s1 = db.prepare('SELECT * FROM sessions WHERE sid = ?').get(sid1) as Record<string, unknown>;
    expect(s1).toMatchObject({ landing: '/fhsa-calculator/', utm_source: 'instagram', device: 'phone', country: 'CA', region: 'ON', browser: 'instagram', os: 'ios', pages: 1, referrals: 1, completed: 1, exit_pv: 1, active_ms: 25000 });
    // Nothing anywhere looks like an amount: every stored number is a time, a count, a size or a %
    const all = JSON.stringify([db.prepare('SELECT * FROM events').all(), db.prepare('SELECT * FROM pageviews').all()]);
    expect(all).not.toContain('85000');
  });

  test('the reports add up', async () => {
    const { D } = await seed();
    const range = { from: T0 - 3600000, to: T0 + 3600000, tz: -18000, bots: 0 as const };
    const { reports: R } = await runReports(D, range);
    const one = (name: string) => (R[name] as Record<string, unknown>[]);
    expect(one('totals')[0]).toMatchObject({ sessions: 2, pageviews: 2, referral_clicks: 1, sessions_with_click: 1, bounces: 0, sessions_completed: 1, suspected_bots: 1 });
    expect(one('daily')).toEqual([{ day: '2026-12-07', sessions: 2, pageviews: 2, referral_clicks: 1, sessions_with_click: 1, bounces: 0 }]);
    expect(one('sources')).toContainEqual(expect.objectContaining({ source: 'instagram', campaign: 'reel-fhsa', content: '', sessions: 1, sessions_completed: 1, referral_clicks: 1 }));
    expect(one('sources')).toContainEqual(expect.objectContaining({ source: 'google.com', sessions: 1, referral_clicks: 0 }));
    const fhsa = one('funnel').find((r) => r.tool === 'fhsa');
    expect(fhsa).toMatchObject({ views: 1, calculator_viewed: 1, calculator_started: 1, answer_valid: 1, calculator_completed: 1, result_seen: 1, cta_seen: 1, referral_click: 1 });
    expect(one('funnel').find((r) => r.tool === 'tfsa')).toMatchObject({ views: 1, calculator_started: 1, answer_valid: 0, calculator_completed: 0 });
    expect(one('abandon')).toEqual([{ tool: 'tfsa', stage: 'before an answer', last_field: '#x-born', pageviews: 1 }]);
    expect(one('placements')).toContainEqual({ path: '/fhsa-calculator/', placement: 'result_panel', seen: 1, clicks: 1 });
    expect(one('referral_context')[0]).toMatchObject({ placement: 'result_panel', clicks: 1, avg_scroll_pct: 60, had_answer: 1 });
    expect(one('frustration')).toEqual([{ path: '/tfsa-calculator/', target: 'div.faq-a', section: 'faq', rage: 1, dead: 1 }]);
    expect(one('exits')).toContainEqual(expect.objectContaining({ path: '/tfsa-calculator/', last_section: 'faq', exits: 1 }));
    expect(one('validation')).toEqual([{ tool: 'tfsa', field: '(answer)', kind: 'prompt', shown: 1 }]);
    expect(one('devices')).toContainEqual(expect.objectContaining({ device: 'phone', browser: 'instagram', os: 'ios', sessions_with_click: 1 }));
    // With suspected bots included, the third visit counts and is a bounce
    const withBots = await runReports(D, { ...range, bots: 1 });
    expect((withBots.reports.totals as Record<string, unknown>[])[0]).toMatchObject({ sessions: 3, bounces: 1 });
    // Every report runs (none is left out of the batch)
    expect(Object.keys(R).sort()).toEqual(Object.keys(REPORTS).sort());
  });

  test('retention deletes rows older than 13 months, and only those', async () => {
    const { db, D } = await seed();
    await D.batch(purgeStatements(D, Object.keys(EVENT_SPECS), T0 + RETENTION_MS + 300000));
    expect(db.prepare('SELECT COUNT(*) AS n FROM events').get()).toEqual({ n: 0 });
    expect(db.prepare('SELECT COUNT(*) AS n FROM sessions').get()).toEqual({ n: 0 });
    const { db: db2, D: D2 } = await seed();
    await D2.batch(purgeStatements(D2, Object.keys(EVENT_SPECS), T0 + 1000));
    expect((db2.prepare('SELECT COUNT(*) AS n FROM sessions').get() as { n: number }).n).toBe(3);
  });

  test('a batch whose first page view was lost still stores, and repeated summaries overwrite', async () => {
    const db = freshDb();
    const D = d1(db);
    const stmts = statementsFor(D, parseEnvelope(body({ pv: 2, n: 2, path: '/ontario/', tool: 'province', ev: [['page_summary', 10, { active_ms: 5000, interactions: 1 }]] }))!, facts, T0);
    await D.batch(stmts);
    await D.batch(statementsFor(D, parseEnvelope(body({ pv: 2, n: 2, path: '/ontario/', tool: 'province', ev: [['page_summary', 20, { active_ms: 9000, interactions: 2 }]] }))!, facts, T0 + 10));
    expect(db.prepare('SELECT pages, active_ms, interactions, exit_pv FROM sessions').get()).toEqual({ pages: 1, active_ms: 9000, interactions: 2, exit_pv: 2 });
  });

  test('two tabs of one visit keep their own page views, and the later page is the exit', async () => {
    const db = freshDb();
    const D = d1(db);
    const page = (pv: number, n: number, path: string, at: number) =>
      collect(D, body({ pv, n, path, tool: 'none', ev: [['page_view', 0, { ref: 'internal' }], ['page_summary', 10, { active_ms: 1000 * n }]] }), facts, SITE, at);
    await page(777_000_001, 2, '/blog/', T0);
    await page(123, 2, '/disclosure/', T0 + 5);
    await page(55, 3, '/privacy/', T0 + 10);
    expect(db.prepare('SELECT COUNT(*) AS n FROM pageviews').get()).toEqual({ n: 3 });
    expect(db.prepare('SELECT pages, exit_pv FROM sessions').get()).toEqual({ pages: 3, exit_pv: 55 });
  });

  test('a page view stores at most about MAX_EVENTS_PER_PAGE events, whatever is sent', async () => {
    const db = freshDb();
    const D = d1(db);
    const clicks = Array.from({ length: MAX_BATCH }, (_, i) => ['click', i, { target: 'p', section: 'faq', kind: 'other' }]);
    for (let i = 0; i < 20; i++) await collect(D, body({ ev: clicks }), facts, SITE, T0 + i);
    const n = (db.prepare('SELECT COUNT(*) AS n FROM events').get() as { n: number }).n;
    expect(n).toBeGreaterThanOrEqual(MAX_EVENTS_PER_PAGE);
    expect(n).toBeLessThanOrEqual(MAX_EVENTS_PER_PAGE + MAX_BATCH);
  });
});
