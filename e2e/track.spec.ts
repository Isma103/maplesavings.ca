// The first-party visit log (src/scripts/track.ts) in a real browser: the events each calculator
// fires, that no typed or calculated figure ever appears in a payload (nor a click's position, nor a
// script error's message), the switches that send nothing, and that the page looks and behaves the
// same with the tracker on, off or blocked.
// The tracker is forced on with window.__msTrack (it is off on localhost) and its requests are
// answered here, so nothing leaves the machine.
import { test, expect, type Page } from '@playwright/test';
import { writeFileSync, mkdirSync } from 'node:fs';
import { CLS_BUCKETS, INP_BUCKETS, LCP_BUCKETS, cleanProps } from '../src/lib/track';
import { pixelDiff } from './pixels';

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
      // Version 2 sends no scroll events and never where a click landed
      expect(names).not.toContain('scroll');
      for (const e of ev.filter((e) => e.name === 'click')) { expect(e.props).not.toHaveProperty('x'); expect(e.props).not.toHaveProperty('y'); }
      // The home page's plan: seen with an answer to the visitor's own numbers, once
      expect(names.filter((n) => n === 'plan_viewed')).toHaveLength(j.tool === 'plan' ? 1 : 0);
      const summary = ev.filter((e) => e.name === 'page_summary').at(-1)!;
      expect(summary.props).toMatchObject({ started: true, completed: true, referrals: 1, fields: j.fields.length });
      // One edit per field left (Tab), however many digits were typed
      expect(summary.props.edits).toBe(j.fields.length);
      expect(summary.props).toMatchObject({ input: true, errors: 0 });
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

  test('a tab left for more than 30 minutes starts a new visit when it comes back, from nowhere', async ({ page }) => {
    const c = await capture(page);
    await page.goto('/ontario/?utm_source=instagram&utm_medium=social&utm_campaign=reel-fhsa', { referer: 'https://www.google.com/' });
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
    expect(views.map((e) => [e.n, e.path, e.props.ref])).toEqual([[1, '/ontario/', 'external'], [1, '/ontario/', 'none']]);
    expect(views[1].sid).toBe(starts[1].sid);
    // The campaign tags and the referring site belong to the visit that opened the tab, not to this one
    expect(starts[0].props).toMatchObject({ landing: '/ontario/', ref_host: 'google.com', utm_source: 'instagram', utm_medium: 'social', utm_campaign: 'reel-fhsa' });
    expect(Object.keys(starts[1].props).sort()).toEqual(['device', 'landing', 'lang', 'vh', 'vw']);
    expect(starts[1].props.landing).toBe('/ontario/');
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
    await page.evaluate(() => document.querySelectorAll<HTMLDetailsElement>('main details').forEach((d) => { d.open = true; }));
    const link = page.locator('main a[href*="help.wealthsimple.com"]').first();
    await link.scrollIntoViewIfNeeded();
    await link.click();
    await expect.poll(() => c.names().includes('outbound_click'), { timeout: 5000 }).toBe(true);
    const out = c.events().find((e) => e.name === 'outbound_click')!;
    expect(out.props).toMatchObject({ host: 'help.wealthsimple.com', path: '/other/' });
  });

  test('a click on plain text is named by its first class only, never one a result has set', async ({ page }) => {
    const c = await capture(page);
    await page.goto('/tfsa-calculator/');
    // What the calculators do when a result is of another kind: a second class on the figure
    const figure = page.locator('.slip-big').first();
    await figure.evaluate((el) => el.classList.add('text', 'owing'));
    await figure.click();
    await leave(page);
    await expect.poll(() => c.names().includes('page_summary'), { timeout: 5000 }).toBe(true);
    const targets = c.events().filter((e) => e.name === 'click').map((e) => e.props.target);
    expect(targets).toContain('p.slip-big');
    expect(c.raw.join('')).not.toMatch(/slip-big[.]|owing/);
  });

  test('a warning under a field is not recorded at all: that it appeared says the amount passed a limit', async ({ page }) => {
    const c = await capture(page);
    await page.goto('/fhsa-calculator/');
    await type(page, '#c-fhsa', '20000');
    await expect(page.locator('[data-warn="fhsa"]')).toBeVisible();
    await leave(page);
    await expect.poll(() => c.names().includes('page_summary'), { timeout: 5000 }).toBe(true);
    expect(c.names()).not.toContain('validation_shown');
    expect(c.raw.join('')).not.toMatch(/warn|note|16,000/);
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
    // The deepest scroll goes with the page summary; there are no scroll events
    expect(c.names()).not.toContain('scroll');
    expect(ev.filter((e) => e.name === 'page_summary').at(-1)!.props).toMatchObject({ scroll_max: 100, last_action: 'scroll' });
    expect(ev.filter((e) => e.name === 'section_seen').map((e) => e.props.section)).toContain('closing_band');
    expect(ev.filter((e) => e.name === 'page_summary').at(-1)!.props).toMatchObject({ scroll_max: 100 });
  });
});

test.describe('version 2: any input, speed, script errors, the plan again', () => {
  const lastSummary = (c: Awaited<ReturnType<typeof capture>>) => c.events().filter((e) => e.name === 'page_summary').at(-1)?.props;
  /** Waits until the tracker has started and sent its first batch. */
  const started = (c: Awaited<ReturnType<typeof capture>>) => expect.poll(() => c.names().includes('page_view'), { timeout: 5000 }).toBe(true);
  /** A page shown again from the back/forward cache. */
  const shownAgain = (page: Page) => page.evaluate(() => { window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); });

  test('input: false on a page nobody touched (a scroll alone is not a person), true after a key @webkit', async ({ page }) => {
    const c = await capture(page);
    await page.goto('/methodology/');
    await started(c);
    await page.evaluate(() => window.scrollTo(0, 600));
    await page.waitForTimeout(300);
    await leave(page);
    await expect.poll(() => lastSummary(c)?.input, { timeout: 5000 }).toBe(false);
    expect(lastSummary(c)).toMatchObject({ clicks: 0, errors: 0 });
    await page.keyboard.press('Tab');
    await leave(page);
    await expect.poll(() => lastSummary(c)?.input, { timeout: 5000 }).toBe(true);
  });

  test('input: true after the pointer moves', async ({ page }) => {
    const c = await capture(page);
    await page.goto('/methodology/');
    await started(c);
    await page.mouse.move(120, 160);
    await page.mouse.move(140, 200);
    await leave(page);
    await expect.poll(() => lastSummary(c)?.input, { timeout: 5000 }).toBe(true);
    // Moving the pointer is not a click, nor an interaction
    expect(lastSummary(c)).toMatchObject({ clicks: 0, interactions: 0 });
  });

  test('speed: coarse classes from the lists, on the first page view of the document only @webkit', async ({ page }, info) => {
    const c = await capture(page);
    await page.goto('/rrsp-calculator/');
    await started(c);
    await page.waitForTimeout(500);
    await page.locator('#c-income').click();
    await page.waitForTimeout(300);
    await leave(page);
    await expect.poll(() => lastSummary(c), { timeout: 5000 }).toBeTruthy();
    const first = lastSummary(c)!;
    const lists = { lcp: LCP_BUCKETS, inp: INP_BUCKETS, cls: CLS_BUCKETS } as const;
    for (const [k, list] of Object.entries(lists)) if (k in first) expect(list as readonly number[], `${k} ${first[k]}`).toContain(first[k]);
    // Chromium measures the paint and the layout shift on every page; an interaction faster than
    // 40 ms is not reported, so that one may be missing. Safari may measure none of them.
    if (info.project.name !== 'iphone') { expect(first).toHaveProperty('lcp'); expect(first).toHaveProperty('cls'); }
    info.annotations.push({ type: 'speed', description: JSON.stringify({ lcp: first.lcp, inp: first.inp, cls: first.cls }) });
    // The same document shown again: its speed was the first page view's
    await shownAgain(page);
    await page.waitForTimeout(1300);
    await leave(page);
    await expect.poll(() => c.events().filter((e) => e.name === 'page_view').length, { timeout: 5000 }).toBe(2);
    const again = c.events().filter((e) => e.name === 'page_summary').at(-1)!;
    expect(again.pv).not.toBe(c.events()[0].pv);
    for (const k of Object.keys(lists)) expect(again.props).not.toHaveProperty(k);
  });

  test('script errors: the kind, the file, the line and the column; never the message @webkit', async ({ page }) => {
    const c = await capture(page);
    await page.route('**/_test/boom.js*', (route) => route.fulfill({ contentType: 'text/javascript', body: '\n  throw new TypeError("salary 91357 at https://maplesavings.ca/?income=91357");\n' }));
    await page.route('**/_test/gone.js', (route) => route.abort());
    await page.goto('/methodology/');
    await started(c);
    const inline = (code: string) => page.evaluate((text) => { const s = document.createElement('script'); s.textContent = text; document.head.append(s); s.remove(); }, code);
    const external = (src: string) => page.evaluate((url) => new Promise<void>((done) => {
      const s = document.createElement('script');
      s.src = url;
      s.onload = s.onerror = () => { s.remove(); done(); };
      document.head.append(s);
    }), src);
    // A thrown error in the page's own script, twice at the same place: one event
    await inline('throw new Error("income 91357")');
    await inline('throw new Error("income 91357")');
    // One of our script files, a script that fails to load, a rejected promise, and a thing that is not an Error
    await external('/_test/boom.js?income=91357');
    await external('/_test/gone.js');
    await inline('\n\nPromise.reject(new RangeError("refund 91357"))');
    await page.waitForTimeout(300);
    await leave(page);
    await expect.poll(() => lastSummary(c)?.errors, { timeout: 5000 }).toBe(4);
    const errors = () => c.events().filter((e) => e.name === 'js_error').map((e) => e.props);
    for (const props of errors()) expect(Object.keys(props).sort()).toEqual(['col', 'file', 'kind', 'line']);
    expect(errors().map((p) => [p.kind, p.file])).toEqual([['Error', 'inline'], ['TypeError', 'boom'], ['load', 'gone'], ['promise', 'inline']]);
    expect(errors()[0].line).toBe(1);
    expect(errors()[1].line).toBe(2);
    expect(errors()[2]).toMatchObject({ line: 0, col: 0 });
    expect(errors()[3]).toMatchObject({ line: 0, col: 0 });
    // Three more, each at its own line: five are sent, and no more
    for (let i = 3; i < 6; i++) await inline(`${'\n'.repeat(i)}throw "owing 91357"`);
    await page.waitForTimeout(300);
    await leave(page);
    await expect.poll(() => lastSummary(c)?.errors, { timeout: 5000 }).toBe(5);
    expect(errors()).toHaveLength(5);
    expect(errors()[4]).toMatchObject({ kind: 'other', file: 'inline', line: 4 });
    const all = c.raw.join('\n');
    for (const word of ['91357', 'income', 'salary', 'refund', 'owing', 'http', 'boom.js', '_test']) expect(all).not.toContain(word);
    assertClean(c.raw, ['91357'], []);
  });

  test('the plan is counted again when the page is shown again and the rule holds again @webkit', async ({ page }) => {
    const c = await capture(page);
    const viewed = () => c.events().filter((e) => e.name === 'plan_viewed');
    const toPlan = () => page.evaluate(() => document.querySelector('#your-plan')!.scrollIntoView());
    await page.goto('/');
    await started(c);
    // In view, but with no answer of the visitor's own and no "See the full plan": not counted
    await toPlan();
    await page.waitForTimeout(600);
    await leave(page);
    expect(viewed()).toHaveLength(0);
    await type(page, '#s-income', '91357');
    await page.waitForTimeout(1800); // the answer stands 1.5 s
    await toPlan();
    await page.waitForTimeout(300);
    await leave(page);
    await expect.poll(() => viewed().length, { timeout: 5000 }).toBe(1);
    // From the back/forward cache: a new page view, in which nothing has been answered yet
    await shownAgain(page);
    await page.waitForTimeout(600);
    await leave(page);
    expect(viewed()).toHaveLength(1);
    await page.locator('.pb-more').click();
    await page.waitForTimeout(1500); // the page scrolls to the plan
    await leave(page);
    await expect.poll(() => viewed().length, { timeout: 5000 }).toBe(2);
    expect(viewed()[1].pv).not.toBe(viewed()[0].pv);
    // And once only in each page view
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    await toPlan();
    await page.waitForTimeout(600);
    await leave(page);
    expect(viewed()).toHaveLength(2);
    assertClean(c.raw, ['91357'], []);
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
    /** Everything a visitor could see, as text: each rendered element's box on the page, how it is shown (display,
     *  visibility, opacity, transform, filter) and painted (colours, borders, outline, shadow, SVG fill and stroke),
     *  the same for its ::before and ::after, then the page's text.
     *  The tracker may change none of it, by a pixel or a colour unit. Elements that are not rendered at all (no box:
     *  `display: none` or inside one) are left out: a visitor cannot see them, and the tables' "Slide sideways" line,
     *  created and hidden again when a table is measured wider than its box for a moment, is one of them in some
     *  loads and absent in others, with or without the tracker (in 2 of 462 comparisons on 2026-12-09, one of them
     *  between two loads with the tracker on; the pictures matched). */
    const picture = () => page.evaluate(() => {
      const lines: string[] = [];
      for (const el of document.querySelectorAll('*')) {
        if (!el.getClientRects().length) continue;
        const r = el.getBoundingClientRect();
        const paint = (s: CSSStyleDeclaration) => [s.display, s.visibility, s.opacity, s.transform, s.filter, s.color, s.backgroundColor,
          s.backgroundImage, s.borderColor, s.borderWidth, s.outline, s.boxShadow, s.fill, s.stroke];
        lines.push([`${el.tagName}${el.id ? `#${el.id}` : ''}`, [r.x, r.y + scrollY, r.width, r.height].map((v) => v.toFixed(2)).join(','), ...paint(getComputedStyle(el))].join(' '));
        // ::before and ::after have no box of their own to read; their content, place, size and paint stand for it
        for (const pseudo of ['::before', '::after']) {
          const p = getComputedStyle(el, pseudo);
          if (p.content !== 'none' && p.content !== 'normal') lines.push([pseudo, p.content, p.position, p.top, p.left, p.width, p.height, ...paint(p)].join(' '));
        }
      }
      return `${lines.join('\n')}\n${document.body.innerText}`;
    });
    const shot = async (path: string) => {
      await page.goto(path, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(250);
      // `scale: 'css'`: one screenshot pixel per CSS pixel on phones too (the mobile project draws 2.6 device pixels
      // per CSS pixel), so a decoded picture stays small enough to compare in memory
      const img = await page.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide', scale: 'css' });
      const seen = await picture();
      const cls = await page.evaluate(() => (window as Window & { __cls?: number }).__cls ?? 0);
      await leave(page);
      return { img, seen, cls };
    };
    const differ: string[] = [];
    let maxCls = 0;
    // Two loads of a page can paint differently by noise the tracker has nothing to do with: on 2026-12-09 a page
    // now and then painted 14 to 80 pixels along a text field's right border one colour unit (of 255) apart, between
    // two loads with the tracker on as well as with it blocked, every box, colour and word identical (METRICS v14.2).
    // So two loads match when what a visitor could see (`picture()`: boxes, styles, text) is identical AND at most
    // MAX_DIFF_PIXEL_RATIO of the pixels changed at all. 0.01% is 16 times the largest share seen (80 pixels of a
    // 1440 x 8,896 page, 0.0006%) and far under what any visible change makes: a 20px strip across a 1440 x 10,000
    // page is 28,800 pixels, 20 times the 1,440 allowed, and it also moves every box below it. A change in colour,
    // size, position or text anywhere fails on `picture()` alone, whatever its number of pixels. Each mode still gets
    // up to three loads, and a page passes when some load with the tracker on matches one with it blocked and one
    // with its endpoint blocked.
    const MAX_DIFF_PIXEL_RATIO = 0.0001;
    type Shot = Awaited<ReturnType<typeof shot>>;
    const pixels = (x: Shot, y: Shot) => (x.img.equals(y.img) ? 0 : pixelDiff(x.img, y.img).ratio);
    const same = (x: Shot, y: Shot) => x.seen === y.seen && pixels(x, y) <= MAX_DIFF_PIXEL_RATIO;
    const match = (xs: Shot[], ys: Shot[]) => xs.some((x) => ys.some((y) => same(x, y)));
    /** For the failure message: the closest pair, as "what a visitor sees differs" or the share of pixels. */
    const closest = (xs: Shot[], ys: Shot[]) => {
      const seenSame = xs.some((x) => ys.some((y) => x.seen === y.seen));
      if (!seenSame) {
        const [a, b] = [xs[0].seen.split('\n'), ys[0].seen.split('\n')];
        const i = a.findIndex((l, k) => l !== b[k]);
        return `boxes, styles or text differ (first at line ${i}: "${a[i]}" / "${b[i]}")`;
      }
      return `pixels: ${Math.min(...xs.flatMap((x) => ys.filter((y) => x.seen === y.seen).map((y) => pixels(x, y)))) * 100}% changed`;
    };
    for (const path of paths) {
      const ons: Shot[] = [], offs: Shot[] = [], cuts: Shot[] = [], clsOn: number[] = [], clsOff: number[] = [];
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
        ons.push(on); offs.push(off); cuts.push(cut); clsOn.push(on.cls); clsOff.push(off.cls);
        if (match(ons, offs) && match(ons, cuts) && noWorse()) break;
      }
      if (!match(ons, offs)) differ.push(`${path} with the tracker's script blocked: ${closest(ons, offs)}`);
      if (!match(ons, cuts)) differ.push(`${path} with its endpoint blocked: ${closest(ons, cuts)}`);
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
