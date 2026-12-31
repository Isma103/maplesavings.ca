// Every calculator answers its own example in its HTML (TS-01, 2026-12-09): with scripts off, a crawler or an AI
// fetcher reads the figures, the sentence under the headline and the "Example" line, never "$0". With scripts on,
// the page opens on the same example (Ontario in English, Quebec in French, in Eastern time), so the figures don't
// change and nothing moves; the first edit makes them the visitor's own and the example line goes. The markup is in
// .astro files the type check doesn't see, so this file is its safety net.
import { test, expect, type Browser, type Page } from '@playwright/test';

const PAGES = [
  ['/fhsa-calculator/', '[data-out="savings"]'],
  ['/fr/calculateur-celiapp/', '[data-out="savings"]'],
  ['/rrsp-calculator/', '[data-out="savings"]'],
  ['/fr/calculateur-reer/', '[data-out="savings"]'],
  ['/ontario/', '.res-tax [data-out="taxBefore"]'],
  ['/fr/quebec/', '.res-tax [data-out="taxBefore"]'],
  ['/yukon/', '.res-tax [data-out="taxBefore"]'],
  ['/take-home-pay/', '[data-t="net"]'],
  ['/fr/salaire-net/', '[data-t="net"]'],
  ['/tax-refund/', '[data-o="amount"]'],
  ['/fr/remboursement-impot/', '[data-o="amount"]'],
  ['/capital-gains/', '[data-o="tax"]'],
  ['/fr/gain-en-capital/', '[data-o="tax"]'],
  ['/investment-calculator/', '[data-o="value"]'],
  ['/fr/calculateur-placement/', '[data-o="value"]'],
] as const;

/** What the page says before any script runs. */
async function withoutScripts(browser: Browser, baseURL: string, path: string, figure: string) {
  const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL, locale: 'en-CA', timezoneId: 'America/Toronto' });
  const page = await ctx.newPage();
  await page.goto(path);
  const said = {
    figure: (await page.locator(figure).first().textContent())?.trim() ?? '',
    example: (await page.locator('[data-example-says]').textContent())?.trim() ?? '',
    answer: (await page.locator('[data-answer]').textContent())?.trim() ?? '',
    panel: await page.locator('.slip').first().innerText(),
  };
  await ctx.close();
  return said;
}

/** Waits until the calculator's script has run (a French page fetches its words first). */
const settled = async (page: Page) => { await page.waitForLoadState('networkidle'); await page.waitForTimeout(400); };

for (const [path, figure] of PAGES) {
  test(`${path}: the example is answered in the HTML, and the script opens on the same figures`, async ({ page, browser, baseURL }) => {
    const before = await withoutScripts(browser, baseURL!, path, figure);
    // Scripts off: a real figure, a sentence that states it, and no zero in the answer panel
    expect(before.figure).toMatch(/\d/);
    expect(before.figure).not.toMatch(/^[−-]?(\$0|0\s?\$)$/);
    expect(before.answer).toContain(before.figure.replace(/^−/, ''));
    expect(before.example).toMatch(/\d/);
    expect(before.panel).not.toMatch(/(^|\s)(\$0|0[   ]\$|0[   ]?%)(\s|$)/m);
    // Scripts on, in Eastern time: the same figure and the same example line
    await page.goto(path);
    await settled(page);
    await expect(page.locator(figure).first()).toHaveText(before.figure);
    await expect(page.locator('[data-example-says]')).toHaveText(before.example);
    await expect(page.locator('[data-example]')).toBeVisible();
  });
}

test('the first edit makes the figures the visitor’s own: the example line goes, the answer follows the input @webkit', async ({ page }) => {
  await page.goto('/rrsp-calculator/');
  await settled(page);
  const before = await page.locator('[data-out="savings"]').textContent();
  await page.locator('#c-income').fill('120000');
  await expect(page.locator('[data-example]')).toBeHidden();
  await expect(page.locator('[data-out="savings"]')).not.toHaveText(before ?? '');
  // The sentence under the headline is the page's example, not the visitor's: it stays as written
  await expect(page.locator('[data-answer]')).toContainText('$80,000');
});

test('the answer panel does not move when the script takes over (layout shift under 0.01)', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'layout-shift entries are a Chromium API');
  for (const path of ['/rrsp-calculator/', '/fr/quebec/', '/tax-refund/', '/fr/gain-en-capital/']) {
    await page.goto(path);
    await settled(page);
    const shift = await page.evaluate(() => new Promise<number>((done) => {
      let sum = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) sum += e.value;
      }).observe({ type: 'layout-shift', buffered: true });
      setTimeout(() => done(sum), 300);
    }));
    expect(shift, path).toBeLessThan(0.01);
  }
});

test('a visit that already gave its income opens on it, not on the example', async ({ page }) => {
  await page.goto('/tax-refund/');
  // What src/lib/profile.ts keeps for the visit (its KEY)
  await page.evaluate(() => sessionStorage.setItem('ms:you:1', JSON.stringify({ income: 52000, province: 'BC' })));
  await page.goto('/tax-refund/');
  await settled(page);
  await expect(page.locator('[data-you]')).toBeVisible();
  await expect(page.locator('#f-employment')).toHaveValue('52,000');
  await expect(page.locator('#f-province')).toHaveValue('BC');
  // The example's tax taken off was the example's: it is not left under someone else's pay
  await expect(page.locator('#f-withheld')).toHaveValue('');
  await expect(page.locator('[data-example]')).toBeHidden();
});

test('opening a calculator on its example is not a person typing: the visit log’s input flag stays false @webkit', async ({ page }) => {
  const raw: string[] = [];
  await page.route('**/api/collect', async (route) => { raw.push(route.request().postData() ?? ''); await route.fulfill({ status: 204 }); });
  await page.addInitScript(() => { (window as Window & { __msTrack?: { force: boolean } }).__msTrack = { force: true }; });
  const summary = () => raw.flatMap((r) => (JSON.parse(r) as { ev: [string, number, Record<string, unknown>][] }).ev).filter(([n]) => n === 'page_summary').at(-1)?.[2];
  for (const path of ['/fr/calculateur-celiapp/', '/take-home-pay/']) {
    raw.length = 0;
    await page.goto(path);
    await settled(page);
    await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    await expect.poll(() => summary()?.input, { timeout: 5000 }).toBe(false);
  }
});

// Wave-1 code review CODE-6: the "Example" label never sits on figures the example doesn't name
test('the example label follows what the figures are: a room estimate makes them the visitor’s, an FHSA turned on is named', async ({ page }) => {
  await page.goto('/rrsp-calculator/');
  await settled(page);
  await expect(page.locator('[data-example]')).toBeVisible();
  // The room card further down hands its figure to the calculator: the visitor's own number, not the example
  await page.evaluate(() => document.dispatchEvent(new CustomEvent('ms:rrsp-room', { detail: 12000 })));
  await expect(page.locator('[data-example]')).toBeHidden();

  await page.goto('/bc/');
  await settled(page);
  await expect(page.locator('[data-example-says]')).not.toContainText('FHSA');
  await page.locator('[data-insights-fold] > summary').click();
  await page.locator('[data-insights] [data-turn-fhsa]').click();
  // Still the page's example (the visitor typed nothing), and its sentence now names the deposit it includes
  await expect(page.locator('[data-example]')).toBeVisible();
  await expect(page.locator('[data-example-says]')).toHaveText('$8,000 into an FHSA on a $60,000 salary in British Columbia, 2026.');
});
