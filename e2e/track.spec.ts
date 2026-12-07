// The first-party visit log (src/scripts/track.ts) in a real browser: the events each calculator
// fires, that no typed or calculated figure ever appears in a payload, the switches that send
// nothing, and that the page looks and behaves the same with the tracker on, off or blocked.
// The tracker is forced on with window.__msTrack (it is off on localhost) and its requests are
// answered here, so nothing leaves the machine.
import { test, expect, type Page } from '@playwright/test';
import { writeFileSync, mkdirSync } from 'node:fs';
import { cleanProps } from '../src/lib/track';

type Ev = [string, number, Record<string, unknown>];
interface Body { v: number; sid: string; pv: number; n: number; path: string; tool: string; sent: number; ev: Ev[] }

async function capture(page: Page, force = true) {
  const raw: string[] = [];
  await page.route('**/api/collect', async (route) => {
    raw.push(route.request().postData() ?? '');
    await route.fulfill({ status: 204 });
  });
  await page.context().route(/wealthsimple\.com/, (route) => route.fulfill({ status: 200, contentType: 'text/plain', body: 'ok' }));
  if (force) await page.addInitScript(() => { (window as Window & { __msTrack?: { force: boolean } }).__msTrack = { force: true }; });
  const bodies = () => raw.map((r) => JSON.parse(r) as Body);
  const events = () => bodies().flatMap((b) => b.ev.map(([name, t, props]) => ({ name, t, props, path: b.path, pv: b.pv, n: b.n, sid: b.sid })));
  const names = () => events().map((e) => e.name);
  return { raw, bodies, events, names };
}

/** What leaving the page does: the tracker sends what it has, with the page summary. */
async function leave(page: Page) {
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
}

/** Types like a visitor and leaves the field. */
async function type(page: Page, sel: string, value: string) {
  await page.locator(sel).click();
  await page.locator(sel).fill(value);
  await page.locator(sel).press('Tab');
}

/** Every number of 3 or more digits shown in the results (commas removed), years left out. */
async function shownFigures(page: Page): Promise<string[]> {
  const text = (await page.locator('.tool-out, .plan-answer, .calc-cta, .mobile-peek').allTextContents()).join(' ');
  return [...new Set((text.match(/\d[\d,]*/g) ?? []).map((s) => s.replace(/,/g, '')).filter((s) => s.length >= 3 && !/^(19|20)\d\d$/.test(s)))];
}

/** The privacy rule, checked on every payload: no typed or shown figure in any string, and nothing
 *  outside the event dictionary (every property survives the Worker's own check unchanged). */
function assertClean(raw: string[], typed: string[], shown: string[]) {
  for (const body of raw) {
    for (const v of typed) {
      const formatted = Number(v).toLocaleString('en-CA');
      expect(body, `typed ${v}`).not.toContain(formatted.length > v.length ? formatted : `"${v}"`);
      expect(body).not.toContain(`$${formatted}`);
    }
    const b = JSON.parse(body) as Body;
    const strings: string[] = [b.path, b.tool];
    for (const [name, , props] of b.ev) {
      expect(cleanProps(name, props), `${name} ${JSON.stringify(props)}`).toEqual(
        Object.fromEntries(Object.entries(props).map(([k, v]) => [k, typeof v === 'boolean' ? Number(v) : v])),
      );
      for (const v of Object.values(props)) if (typeof v === 'string') strings.push(v);
    }
    for (const s of strings) for (const fig of [...typed, ...shown]) expect(s, `figure ${fig} in "${s}"`).not.toContain(fig);
  }
}

/** The events a journey fired, kept for the record in test-results/track-events/. */
function record(project: string, name: string, events: { name: string; props: Record<string, unknown> }[]) {
  mkdirSync('test-results/track-events', { recursive: true });
  writeFileSync(`test-results/track-events/${project}-${name.replace(/[^a-z0-9]+/gi, '_')}.json`, JSON.stringify(events, null, 1));
}

interface Journey { path: string; tool: string; fields: [string, string][]; result: string; cta?: string; before?: (p: Page) => Promise<void> }
const JOURNEYS: Journey[] = [
  { path: '/', tool: 'plan', fields: [['#s-income', '91357'], ['#s-amount', '6917']], result: '.plan-answer', cta: 'plan_steps' },
  { path: '/fhsa-calculator/', tool: 'fhsa', fields: [['#c-income', '91357'], ['#c-fhsa', '6917']], result: '.tool-sec .tool-out', cta: 'result_panel' },
  { path: '/rrsp-calculator/', tool: 'rrsp', fields: [['#c-income', '91357'], ['#c-rrsp', '7913']], result: '.tool-sec .tool-out', cta: 'result_panel' },
  { path: '/ontario/', tool: 'province', fields: [['#c-income', '91357']], result: '.tool-sec .tool-out', cta: 'result_panel' },
  { path: '/tfsa-calculator/', tool: 'tfsa', fields: [['#x-born', '1991']], result: '.tool-sec .tool-out', cta: 'closing_band' },
  { path: '/take-home-pay/', tool: 'take_home', fields: [['#t-salary', '91357']], result: '.tool-sec .tool-out', cta: 'closing_band' },
  { path: '/tax-refund/', tool: 'tax_refund', fields: [['#f-employment', '91357'], ['#f-withheld', '17531']], result: '.tool-sec .tool-out', cta: 'closing_band' },
  { path: '/capital-gains/', tool: 'capital_gains', fields: [['#g-gain', '13579'], ['#g-income', '91357']], result: '.tool-sec .tool-out', cta: 'closing_band' },
  { path: '/investment-calculator/', tool: 'investment', fields: [['#i-start', '24681'], ['#i-contrib', '357']], result: '.tool-sec .tool-out', cta: 'closing_band' },
];

test.describe('each calculator, end to end', () => {
  for (const j of JOURNEYS) {
    test(`${j.path}: the funnel's steps fire, and no figure leaves the page`, async ({ page }, info) => {
      const c = await capture(page);
      await page.goto(j.path);
      await page.locator(j.fields[0][0]).scrollIntoViewIfNeeded();
      await page.waitForTimeout(1300); // the form in view for 1 s
      for (const [sel, value] of j.fields) await type(page, sel, value);
      await page.waitForTimeout(1800); // the answer stands 1.5 s
      await page.locator(j.result).first().scrollIntoViewIfNeeded();
      await page.waitForTimeout(1300); // the result in view for 1 s
      const shown = await shownFigures(page);
      const cta = page.locator(`a[data-placement="${j.cta}"]`).first();
      await cta.scrollIntoViewIfNeeded();
      await page.waitForTimeout(1300);
      const popup = page.waitForEvent('popup');
      await cta.click();
      await (await popup).close();
      await leave(page);
      await expect.poll(() => c.names().includes('page_summary'), { timeout: 5000 }).toBe(true);

      const names = c.names();
      record(info.project.name, j.path, c.events().map(({ name, props }) => ({ name, props })));
      for (const step of ['session_start', 'page_view', 'calculator_viewed', 'field_edit', 'calculator_started', 'answer_valid', 'calculator_completed', 'result_seen', 'cta_seen', 'click', 'referral_click', 'page_summary']) {
        expect(names, `${step} on ${j.path}`).toContain(step);
      }
      // In the funnel's order
      const at = (n: string) => names.indexOf(n);
      expect(at('calculator_started')).toBeLessThan(at('calculator_completed'));
      expect(at('calculator_completed')).toBeLessThan(at('result_seen'));
      expect(at('cta_seen')).toBeLessThan(at('referral_click'));
      const ev = c.events();
      expect(new Set(ev.map((e) => e.sid)).size).toBe(1);
      expect(ev.every((e) => e.path === j.path)).toBe(true);
      expect(c.bodies()[0].tool).toBe(j.tool);
      const click = ev.find((e) => e.name === 'referral_click')!;
      expect(click.props).toMatchObject({ placement: j.cta, completed: true, started: true });
      expect(ev.filter((e) => e.name === 'field_edit').map((e) => e.props.field)).toEqual(j.fields.map(([sel]) => sel.slice(1)));
      const summary = ev.filter((e) => e.name === 'page_summary').at(-1)!;
      expect(summary.props).toMatchObject({ started: true, completed: true, referrals: 1, fields: j.fields.length });
      // One edit per field left (Tab), however many digits were typed
      expect(summary.props.edits).toBe(j.fields.length);
      assertClean(c.raw, j.fields.map(([, v]) => v).filter((v) => v.length >= 3), shown);
      info.annotations.push({ type: 'events', description: names.join(' > ') });
    });
  }
});

test.describe('visits, clicks and exits', () => {
  test('one visit across pages: one session_start, page views numbered, the previous page recorded', async ({ page }) => {
    const c = await capture(page);
    await page.goto('/');
    await page.waitForTimeout(300);
    // As a link would: the next page knows where the visitor came from
    await page.evaluate(() => { location.href = '/rrsp-calculator/'; });
    await page.waitForURL('**/rrsp-calculator/');
    await page.waitForTimeout(300);
    await leave(page);
    await expect.poll(() => c.names().filter((n) => n === 'page_view').length, { timeout: 5000 }).toBe(2);
    const ev = c.events();
    expect(ev.filter((e) => e.name === 'session_start')).toHaveLength(1);
    expect(new Set(ev.map((e) => e.sid)).size).toBe(1);
    const views = ev.filter((e) => e.name === 'page_view');
    expect(views.map((e) => [e.n, e.path])).toEqual([[1, '/'], [2, '/rrsp-calculator/']]);
    expect(views[0].pv).not.toBe(views[1].pv);
    expect(views[1].props).toEqual({ ref: 'internal', from: '/' });
    expect(ev.find((e) => e.name === 'session_start')!.props).toMatchObject({ landing: '/' });
  });

  test('leaving by a real link sends the page summary once, with the click as the last action', async ({ page }) => {
    // Playwright cannot catch a request sent by a page that is unloading (and a headless browser sends
    // it with its own user agent, which the Worker drops as a bot). So the tracker's test hook keeps a
    // copy of each batch in session storage, where the next page can read it.
    await page.addInitScript(() => {
      (window as Window & { __msTrack?: { force: boolean; sink: (b: string) => void } }).__msTrack = {
        force: true,
        sink: (b) => sessionStorage.setItem('test:sent', JSON.stringify([...JSON.parse(sessionStorage.getItem('test:sent') ?? '[]'), b])),
      };
    });
    await page.route('**/api/collect', (route) => route.fulfill({ status: 204 }));
    await page.goto('/');
    await page.waitForTimeout(1200);
    await page.locator('main a[href="/rrsp-calculator/"]:visible').first().click();
    await page.waitForURL('**/rrsp-calculator/');
    const sent = (JSON.parse(await page.evaluate(() => sessionStorage.getItem('test:sent') ?? '[]')) as string[]).map((b) => JSON.parse(b) as Body);
    const home = sent.filter((b) => b.n === 1).flatMap((b) => b.ev);
    const summaries = home.filter(([name]) => name === 'page_summary');
    expect(summaries).toHaveLength(1);
    expect(summaries[0][2]).toMatchObject({ last_action: 'click', last_target: 'a:/rrsp-calculator/' });
    expect(summaries[0][2].section).not.toBe('other');
    expect(home.map(([name]) => name)).toContain('click');
  });

  test('a tab left for more than 30 minutes starts a new visit when it comes back', async ({ page }) => {
    const c = await capture(page);
    await page.goto('/ontario/');
    await page.waitForTimeout(1500);
    const setVisibility = (state: 'hidden' | 'visible') => page.evaluate((s) => {
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => s });
      document.dispatchEvent(new Event('visibilitychange'));
    }, state);
    await setVisibility('hidden');
    // 31 minutes later
    await page.evaluate(() => { const real = Date.now; Date.now = () => real() + 31 * 60 * 1000; });
    await setVisibility('visible');
    await page.waitForTimeout(1500);
    await leave(page);
    await expect.poll(() => c.names().filter((n) => n === 'session_start').length, { timeout: 5000 }).toBe(2);
    const ev = c.events();
    const starts = ev.filter((e) => e.name === 'session_start');
    expect(new Set(starts.map((e) => e.sid)).size).toBe(2);
    const views = ev.filter((e) => e.name === 'page_view');
    expect(views.map((e) => [e.n, e.path, e.props.ref])).toEqual([[1, '/ontario/', 'none'], [1, '/ontario/', 'none']]);
    expect(views[1].sid).toBe(starts[1].sid);
  });

  test('check boxes and lists are not recorded at all, and typing counts as one edit', async ({ page }) => {
    const c = await capture(page);
    await page.goto('/tax-refund/');
    await type(page, '#f-employment', '91357');
    const box = page.locator('input[data-c="disability"]');
    await page.locator('details', { has: box }).locator('summary').click();
    await page.locator('label.switch', { has: box }).click();
    await page.locator('label.switch', { has: page.locator('input[data-c="age65"]') }).click();
    await page.locator('label.switch', { has: box }).click();
    await page.locator('select').first().selectOption({ index: 1 });
    // Typed key by key, then left: still one edit
    await page.locator('#f-withheld').pressSequentially('17531');
    await page.locator('#f-withheld').press('Tab');
    await page.waitForTimeout(500);
    await leave(page);
    await expect.poll(() => c.names().includes('page_summary'), { timeout: 5000 }).toBe(true);
    const all = c.raw.join('\n');
    for (const word of ['disability', 'age65', 'switch', 'choice', 'checkbox', 'select']) expect(all).not.toContain(word);
    const ev = c.events();
    expect(ev.filter((e) => e.name === 'field_edit').map((e) => e.props.field)).toEqual(['f-employment', 'f-withheld']);
    const summary = ev.filter((e) => e.name === 'page_summary').at(-1)!;
    expect(summary.props).toMatchObject({ fields: 2, edits: 2, last_field: 'f-withheld' });
  });

  test('ticking a box and nothing else leaves no funnel step behind', async ({ page }) => {
    const c = await capture(page);
    await page.goto('/tax-refund/');
    const box = page.locator('input[data-c="disability"]');
    await page.locator('details', { has: box }).locator('summary').click();
    await page.locator('label.switch', { has: box }).click();
    await page.waitForTimeout(2500); // longer than an answer needs to count as completed
    await leave(page);
    await expect.poll(() => c.names().includes('page_summary'), { timeout: 5000 }).toBe(true);
    for (const step of ['field_edit', 'calculator_started', 'answer_valid', 'answer_prompt', 'calculator_completed', 'result_seen']) {
      expect(c.names(), step).not.toContain(step);
    }
    expect(c.events().filter((e) => e.name === 'page_summary').at(-1)!.props).toMatchObject({ started: false, completed: false, fields: 0, edits: 0 });
  });

  test('a slider: no position for its clicks, and arrow-key steps count as one edit', async ({ page }) => {
    const c = await capture(page);
    await page.goto('/fhsa-calculator/');
    const slider = page.locator('input[type="range"][data-for="c-income"]');
    await slider.scrollIntoViewIfNeeded();
    await slider.click();
    for (let i = 0; i < 6; i++) await slider.press('ArrowRight');
    await slider.press('Tab');
    const value = await slider.inputValue();
    await page.waitForTimeout(500);
    await leave(page);
    await expect.poll(() => c.names().includes('page_summary'), { timeout: 5000 }).toBe(true);
    const ev = c.events();
    const clicks = ev.filter((e) => e.name === 'click' && String(e.props.target).includes('slider'));
    expect(clicks.length).toBeGreaterThan(0);
    for (const e of clicks) { expect(e.props).not.toHaveProperty('x'); expect(e.props).not.toHaveProperty('y'); }
    expect(ev.filter((e) => e.name === 'field_edit').map((e) => e.props.field)).toEqual(['c-income:slider']);
    expect(ev.filter((e) => e.name === 'page_summary').at(-1)!.props).toMatchObject({ fields: 1, edits: 1 });
    expect(value.length).toBeGreaterThanOrEqual(4);
    assertClean(c.raw, [value], []);
  });

  test('campaign tags are kept, and nothing else from the address', async ({ page }) => {
    const c = await capture(page);
    await page.goto('/fhsa-calculator/?utm_source=instagram&utm_medium=social&utm_campaign=reel-fhsa&utm_content=v021-link&utm_term=salary+91357&income=91357#i=91357');
    await expect.poll(() => c.names().includes('session_start'), { timeout: 5000 }).toBe(true);
    const start = c.events().find((e) => e.name === 'session_start')!;
    expect(start.props).toMatchObject({ landing: '/fhsa-calculator/', utm_source: 'instagram', utm_medium: 'social', utm_campaign: 'reel-fhsa', utm_content: 'v021-link' });
    expect(start.props).not.toHaveProperty('utm_term');
    expect(c.raw.join('')).not.toContain('91357');
  });

  test('rage and dead clicks are flagged, by element, never by text', async ({ page }) => {
    const c = await capture(page);
    await page.goto('/methodology/');
    const p = page.locator('main p').first();
    const box = (await p.boundingBox())!;
    for (let i = 0; i < 4; i++) await page.mouse.click(box.x + 20, box.y + 5);
    await leave(page);
    await expect.poll(() => c.names().includes('page_summary'), { timeout: 5000 }).toBe(true);
    const clicks = c.events().filter((e) => e.name === 'click');
    expect(clicks.some((e) => e.props.rage === true && e.props.dead === true)).toBe(true);
    // The burst is one rage event, not four rows
    expect(clicks.length).toBeLessThanOrEqual(3);
    for (const e of clicks) expect(String(e.props.target)).toMatch(/^[a-z#[]/);
  });

  test('a link to another site is an outbound click, with long numbers removed from its path', async ({ page }) => {
    const c = await capture(page);
    await page.goto('/disclosure/');
    const link = page.locator('main a[href*="help.wealthsimple.com"]').first();
    await link.scrollIntoViewIfNeeded();
    await link.click();
    await expect.poll(() => c.names().includes('outbound_click'), { timeout: 5000 }).toBe(true);
    const out = c.events().find((e) => e.name === 'outbound_click')!;
    expect(out.props).toMatchObject({ host: 'help.wealthsimple.com', path: '/other/' });
  });

  test('a warning under a field is counted by field, never by its words', async ({ page }) => {
    const c = await capture(page);
    await page.goto('/fhsa-calculator/');
    await type(page, '#c-fhsa', '20000');
    await expect(page.locator('[data-warn="fhsa"]')).toBeVisible();
    await leave(page);
    await expect.poll(() => c.names().includes('validation_shown'), { timeout: 5000 }).toBe(true);
    expect(c.events().filter((e) => e.name === 'validation_shown').map((e) => e.props)).toContainEqual({ field: 'fhsa', kind: 'warn' });
    expect(c.raw.join('')).not.toContain('16,000');
  });

  test('scroll depth, regions seen and the region on screen at exit', async ({ page }) => {
    const c = await capture(page);
    await page.goto('/blog/rrsp-vs-fhsa/');
    // Down past the closing band, stopping on it as a reader would, then to the very end
    await page.locator('.cta-band').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1300);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(300);
    await leave(page);
    await expect.poll(() => c.names().includes('page_summary'), { timeout: 5000 }).toBe(true);
    const ev = c.events();
    expect(ev.filter((e) => e.name === 'scroll').map((e) => e.props.pct)).toEqual(expect.arrayContaining([25, 50, 75, 100]));
    expect(ev.filter((e) => e.name === 'section_seen').map((e) => e.props.section)).toContain('closing_band');
    expect(ev.filter((e) => e.name === 'page_summary').at(-1)!.props).toMatchObject({ scroll_max: 100 });
  });
});

test.describe('when nothing is sent', () => {
  test('on this machine by default: the switch is off outside maplesavings.ca', async ({ page }) => {
    const c = await capture(page, false);
    await page.goto('/fhsa-calculator/');
    await type(page, '#c-income', '91357');
    await page.waitForTimeout(2500);
    await leave(page);
    await page.waitForTimeout(500);
    expect(c.raw).toEqual([]);
  });

  for (const [label, script] of [
    ['Global Privacy Control', () => Object.defineProperty(Navigator.prototype, 'globalPrivacyControl', { get: () => true })],
    ['Do Not Track', () => Object.defineProperty(Navigator.prototype, 'doNotTrack', { get: () => '1' })],
  ] as const) {
    test(`with ${label}`, async ({ page }) => {
      await page.addInitScript(script);
      const c = await capture(page);
      await page.goto('/rrsp-calculator/');
      await type(page, '#c-income', '91357');
      await page.waitForTimeout(2500);
      await leave(page);
      await page.waitForTimeout(500);
      expect(c.raw).toEqual([]);
    });
  }

  test('the owner\'s ms_optout stays on after ?analytics=on', async ({ page }) => {
    const c = await capture(page);
    await page.goto('/?ms_optout=1');
    await page.goto('/?analytics=on');
    await page.goto('/ontario/');
    await type(page, '#c-income', '91357');
    await page.waitForTimeout(2500);
    await leave(page);
    await page.waitForTimeout(500);
    expect(c.raw).toEqual([]);
    expect(await page.evaluate(() => localStorage.getItem('ms_optout'))).not.toBeNull();
  });

  for (const flag of ['?ms_optout=1', '?analytics=off']) {
    test(`after the owner's opt-out (${flag}), on every later page`, async ({ page }) => {
      const c = await capture(page);
      await page.goto(`/${flag}`);
      await page.goto('/ontario/');
      await type(page, '#c-income', '91357');
      await page.waitForTimeout(2500);
      await leave(page);
      await page.waitForTimeout(500);
      expect(c.raw).toEqual([]);
    });
  }
});

test.describe('the page is unchanged', () => {
  test('storage: no cookies, nothing in local storage, two session keys at most', async ({ page, context }) => {
    await capture(page);
    await page.goto('/');
    await type(page, '#s-income', '82000');
    await page.goto('/rrsp-calculator/');
    await page.goto('/privacy/');
    expect(await context.cookies()).toEqual([]);
    expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
    expect((await page.evaluate(() => Object.keys(sessionStorage))).sort()).toEqual(['ms:visit:1', 'ms:you:1']);
    const visit = JSON.parse((await page.evaluate(() => sessionStorage.getItem('ms:visit:1')))!);
    expect(Object.keys(visit).sort()).toEqual(['id', 'last', 'n', 'seen', 'start']);
    expect(visit.id).toMatch(/^[A-Za-z0-9_-]{22}$/);
  });

  // Every page of the sitemap and the 404 page, in CHUNKS groups (page i goes to group i % CHUNKS)
  const CHUNKS = 7;
  for (let chunk = 0; chunk < CHUNKS; chunk++) test(`every page (group ${chunk + 1} of ${CHUNKS}): same picture, no layout shift and no errors with the tracker on, blocked, or its endpoint blocked`, async ({ page }, info) => {
    test.setTimeout(300_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const sitemap = await (await page.request.get('/sitemap.xml')).text();
    const all = [...sitemap.matchAll(/<loc>https:\/\/maplesavings\.ca([^<]*)<\/loc>/g)].map((m) => m[1]);
    all.push('/no-such-page/');
    expect(all.length).toBeGreaterThan(30);
    const paths = all.filter((_, i) => i % CHUNKS === chunk);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED|404/.test(m.text())) errors.push(`${page.url()}: ${m.text()}`); });
    await page.addInitScript(() => {
      (window as Window & { __cls?: number }).__cls = 0;
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) (window as Window & { __cls?: number }).__cls! += e.value;
      }).observe({ type: 'layout-shift', buffered: true });
    });
    let mode: 'on' | 'script-blocked' | 'endpoint-blocked' = 'on';
    await page.addInitScript(() => { (window as Window & { __msTrack?: { force: boolean } }).__msTrack = { force: true }; });
    await page.route('**/_astro/*.js', async (route) => {
      const res = await route.fetch();
      const text = await res.text();
      if (mode === 'script-blocked' && text.includes('ms:visit:1')) return route.abort();
      return route.fulfill({ response: res, body: text });
    });
    let sent = 0;
    await page.route('**/api/collect', (route) => { sent++; return mode === 'endpoint-blocked' ? route.abort() : route.fulfill({ status: 204 }); });
    const shot = async (path: string) => {
      await page.goto(path, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(250);
      const img = await page.screenshot({ fullPage: true, animations: 'disabled' });
      const cls = await page.evaluate(() => (window as Window & { __cls?: number }).__cls ?? 0);
      await leave(page);
      return { img, cls };
    };
    const differ: string[] = [];
    let maxCls = 0;
    // A few pages repaint a slider's edge a few pixels differently from one load to the next, with or
    // without the tracker. So each mode gets up to three loads, and a page passes when some load with
    // the tracker on is pixel-identical to one with it blocked and one with its endpoint blocked.
    type Img = Awaited<ReturnType<Page['screenshot']>>;
    const match = (xs: Img[], ys: Img[]) => xs.some((x) => ys.some((y) => x.equals(y)));
    for (const path of paths) {
      const ons: Img[] = [], offs: Img[] = [], cuts: Img[] = [], clsOn: number[] = [], clsOff: number[] = [];
      // A few pages shift a little by themselves (fonts, a busy machine), by an amount that varies from
      // load to load. The tracker changes nothing on the page, so some load with it on must shift no
      // more than the worst load with it blocked.
      const noWorse = () => Math.min(...clsOn) <= Math.max(...clsOff) + 0.001;
      for (let attempt = 0; attempt < 3; attempt++) {
        mode = 'on';
        const on = await shot(path);
        mode = 'script-blocked';
        const off = await shot(path);
        mode = 'endpoint-blocked';
        const cut = await shot(path);
        ons.push(on.img); offs.push(off.img); cuts.push(cut.img); clsOn.push(on.cls); clsOff.push(off.cls);
        if (match(ons, offs) && match(ons, cuts) && noWorse()) break;
      }
      if (!match(ons, offs) || !match(ons, cuts)) differ.push(path);
      expect(noWorse(), `layout shift on ${path}: tracker on ${clsOn.join(', ')}, blocked ${clsOff.join(', ')}`).toBe(true);
      expect(Math.max(...clsOn), `layout shift on ${path} with the tracker on`).toBeLessThan(0.1);
      maxCls = Math.max(maxCls, ...clsOn);
    }
    expect(sent, 'the tracker did send while on').toBeGreaterThan(0);
    expect(errors).toEqual([]);
    expect(differ, 'pages that render differently with the tracker on').toEqual([]);
    info.annotations.push({ type: 'pages', description: `${paths.length} pages compared; largest layout shift with the tracker on: ${maxCls.toFixed(4)}` });
  });
});
