// The visit log on the French pages (the twin of e2e/track.spec.ts): every French calculator replayed
// with distinctive figures typed the French way, and no typed or shown figure, in any of its spellings
// ("91357", "91 357", "91,357"), ever appears in a payload to /api/collect. French pages are recorded
// under their own path. No cookies, nothing new in local storage.
// The tracker is forced on with window.__msTrack (it is off on localhost) and its requests are
// answered here, so nothing leaves the machine.
import { test, expect, type Page } from '@playwright/test';
import { cleanProps } from '../src/lib/track';
import { toolFor } from '../src/lib/funnel';
import { englishPath } from '../src/lib/i18n';

type Ev = [string, number, Record<string, unknown>];
interface Body { v: number; sid: string; pv: number; n: number; path: string; tool: string; sent: number; ev: Ev[] }

async function capture(page: Page) {
  const raw: string[] = [];
  await page.route('**/api/collect', async (route) => { raw.push(route.request().postData() ?? ''); await route.fulfill({ status: 204 }); });
  await page.context().route(/wealthsimple\.com/, (route) => route.fulfill({ status: 200, contentType: 'text/plain', body: 'ok' }));
  await page.addInitScript(() => { (window as Window & { __msTrack?: { force: boolean } }).__msTrack = { force: true }; });
  const bodies = () => raw.map((r) => JSON.parse(r) as Body);
  const events = () => bodies().flatMap((b) => b.ev.map(([name, t, props]) => ({ name, t, props, path: b.path, tool: b.tool })));
  return { raw, bodies, events, names: () => events().map((e) => e.name) };
}
const leave = (page: Page) => page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
async function type(page: Page, sel: string, value: string) {
  await page.locator(sel).click();
  await page.locator(sel).fill(value);
  await page.locator(sel).press('Tab');
}

/** Every figure of 3 or more digits shown in the results, French groups joined ("91 357 $" → 91357), years left out. */
async function shownFigures(page: Page): Promise<string[]> {
  const text = (await page.locator('.tool-out, .plan-answer, .calc-cta, .next-step, .mobile-peek, .plan-peek').allTextContents()).join(' ');
  return [...new Set((text.match(/\d{1,3}(?:[  ]\d{3})+|\d+/g) ?? []).map((s) => s.replace(/[  ]/g, '')).filter((s) => s.length >= 3 && !/^(19|20)\d\d$/.test(s)))];
}

/** Spellings of a figure that must never be sent: as typed, bare, French, English. */
function spellings(v: string): string[] {
  const n = v.replace(/[^\d]/g, '');
  const grouped = (sep: string) => n.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  return [...new Set([v, n, grouped(' '), grouped(' '), grouped(' '), grouped(',')])].filter((s) => s.replace(/\D/g, '').length >= 3);
}

function assertClean(raw: string[], typed: string[], shown: string[]) {
  for (const body of raw) {
    for (const t of typed) for (const s of spellings(t)) expect(body, `typed ${t} as "${s}"`).not.toContain(s.length > 4 ? s : `"${s}"`);
    const b = JSON.parse(body) as Body;
    const strings: string[] = [b.path, b.tool];
    for (const [name, , props] of b.ev) {
      expect(cleanProps(name, props), `${name} ${JSON.stringify(props)}`).toEqual(
        Object.fromEntries(Object.entries(props).map(([k, v]) => [k, typeof v === 'boolean' ? Number(v) : v])),
      );
      for (const v of Object.values(props)) if (typeof v === 'string') strings.push(v);
    }
    for (const s of strings) for (const fig of [...typed.map((t) => t.replace(/\D/g, '')), ...shown]) if (fig.length >= 3) expect(s, `figure ${fig} in "${s}"`).not.toContain(fig);
  }
}

interface Journey { path: string; fields: [string, string][]; selects?: [string, string][]; open?: string; result: string; cta: string }
const JOURNEYS: Journey[] = [
  { path: '/fr/', fields: [['#s-income', '91 357'], ['#s-amount', '6 917']], result: '.plan-answer', cta: 'plan_steps' },
  { path: '/fr/calculateur-celiapp/', fields: [['#c-income', '91 357'], ['#c-fhsa', '6 917']], result: '.tool-sec .tool-out', cta: 'result_panel' },
  { path: '/fr/calculateur-reer/', fields: [['#c-income', '83 461'], ['#c-rrsp', '7 913']], result: '.tool-sec .tool-out', cta: 'result_panel' },
  { path: '/fr/quebec/', fields: [['#c-income', '91 357']], result: '.tool-sec .tool-out', cta: 'result_panel' },
  { path: '/fr/calculateur-celi/', fields: [['#x-born', '1991']], result: '.tool-sec .tool-out', cta: 'closing_band' },
  { path: '/fr/salaire-net/', fields: [['#t-salary', '91 357']], result: '.tool-sec .tool-out', cta: 'closing_band' },
  { path: '/fr/remboursement-impot/', fields: [['#f-employment', '91 357'], ['#f-withheld', '17 531,25']], result: '.tool-sec .tool-out', cta: 'closing_band' },
  { path: '/fr/gain-en-capital/', fields: [['#g-gain', '13 579'], ['#g-income', '91 357']], result: '.tool-sec .tool-out', cta: 'closing_band' },
  { path: '/fr/calculateur-placement/', fields: [['#i-start', '24 681'], ['#i-contrib', '357']], result: '.tool-sec .tool-out', cta: 'closing_band' },
];

test.describe('each French calculator, end to end', () => {
  for (const j of JOURNEYS) {
    test(`${j.path}: the funnel's steps fire, the path is the French one, and no figure leaves the page`, async ({ page }, info) => {
      const c = await capture(page);
      await page.goto(j.path);
      await expect(page.locator('html')).toHaveAttribute('lang', 'fr-CA');
      await page.locator(j.fields[0][0]).scrollIntoViewIfNeeded();
      await page.waitForTimeout(1300);
      for (const [sel, value] of j.fields) await type(page, sel, value);
      await page.waitForTimeout(1800);
      await page.locator(j.result).first().scrollIntoViewIfNeeded();
      await page.waitForTimeout(1300);
      const shown = await shownFigures(page);
      expect(shown.length, 'figures on screen to look for').toBeGreaterThan(0);
      const cta = page.locator(`a[data-placement="${j.cta}"]`).first();
      await cta.scrollIntoViewIfNeeded();
      await page.waitForTimeout(1300);
      const popup = page.waitForEvent('popup');
      await cta.click();
      await (await popup).close();
      await leave(page);
      await expect.poll(() => c.names().includes('page_summary'), { timeout: 5000 }).toBe(true);
      const names = c.names();
      for (const step of ['session_start', 'page_view', 'calculator_viewed', 'field_edit', 'calculator_started', 'answer_valid', 'calculator_completed', 'result_seen', 'cta_seen', 'click', 'referral_click', 'page_summary']) {
        expect(names, `${step} on ${j.path}`).toContain(step);
      }
      const ev = c.events();
      // Recorded under the French path itself
      expect(ev.every((e) => e.path === j.path), 'every event under the French path').toBe(true);
      expect(ev.find((e) => e.name === 'session_start')!.props).toMatchObject({ landing: j.path });
      expect(ev.filter((e) => e.name === 'field_edit').map((e) => e.props.field)).toEqual(j.fields.map(([sel]) => sel.slice(1)));
      const summary = ev.filter((e) => e.name === 'page_summary').at(-1)!;
      expect(summary.props).toMatchObject({ started: true, completed: true, referrals: 1, fields: j.fields.length, edits: j.fields.length, errors: 0 });
      assertClean(c.raw, j.fields.map(([, v]) => v).filter((v) => v.replace(/\D/g, '').length >= 3), shown);
      info.annotations.push({ type: 'tool', description: `${j.path} recorded as tool "${c.bodies()[0].tool}" (its English twin: "${toolFor(englishPath(j.path)!)}")` });
    });
  }
});

// Known gap, reported, not changed here (what is sent is the owner's to change): toolFor() in
// src/lib/funnel.ts knows only the English paths, so a French calculator is recorded as "none" and
// drops out of every calculator report. Marked as expected to fail: when toolFor maps French paths to
// their twin's code, this starts passing, and the marker comes off.
test('a French calculator is recorded under its English twin’s calculator code', async ({ page }) => {
  test.fail(true, 'toolFor() does not know French paths yet (see the comment above)');
  const c = await capture(page);
  await page.goto('/fr/calculateur-celiapp/');
  await expect.poll(() => c.bodies().length, { timeout: 5000 }).toBeGreaterThan(0);
  expect(c.bodies()[0].tool).toBe('fhsa');
});

test('French pages: no cookies, nothing in local storage, the same two session keys at most @webkit', async ({ page, context }) => {
  await capture(page);
  await page.goto('/fr/');
  await type(page, '#s-income', '82 000');
  await page.goto('/fr/calculateur-reer/');
  await page.goto('/fr/salaire-net/');
  await page.goto('/fr/confidentialite/');
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => document.cookie)).toBe('');
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
  expect((await page.evaluate(() => Object.keys(sessionStorage))).sort()).toEqual(['ms:visit:1', 'ms:you:1']);
  // The privacy page says what the site does, in French
  await expect(page.locator('main')).toContainText('cf_clearance');
});

test('the owner’s opt-out holds on French pages too', async ({ page }) => {
  const c = await capture(page);
  await page.goto('/fr/?ms_optout=1');
  await page.goto('/fr/salaire-net/');
  await type(page, '#t-salary', '91 357');
  await page.waitForTimeout(2500);
  await leave(page);
  await page.waitForTimeout(500);
  expect(c.raw).toEqual([]);
});
