// Search wave 1, items 6 and 7 (2026-12-09): the combined federal + Quebec rate table on the Quebec pages, and the
// RRSP refund guide's slice-by-slice section. Both are built from the engine (tests/quebec-combined-rates.test.ts,
// tests/rrsp-guides.test.ts); this checks what a reader gets: a captioned table whose rows add up, that scrolls inside
// its own box on a phone instead of widening the page, and the calculator's question that leads to the guide.
import { test, expect, type Page } from '@playwright/test';

const pct = (s: string) => Number(s.replace(/[%\s  ]/g, '').replace(',', '.'));
const money = (s: string) => Number(s.replace(/[^\d−-]/g, '').replace('−', '-'));

/** At 390px the answer column is on screen without sliding (Chromium's font metrics; WebKit's differ by a few pixels). */
async function fitsAt390(page: Page, sel: string, width: number, browserName: string) {
  if (width !== 390 || browserName !== 'chromium') return;
  expect(await page.locator(sel).evaluate((el) => el.scrollWidth - el.clientWidth), sel).toBeLessThanOrEqual(1);
}

async function noPageScroll(page: Page, label: string) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), label).toBeLessThanOrEqual(0);
}

for (const [path, caption, over] of [
  ['/quebec/', 'Combined federal and Quebec marginal tax rates, 2026', 'Over $258,482'],
  ['/fr/quebec/', 'Taux d’imposition marginaux combinés, fédéral et Québec, 2026', 'Plus de 258 482 $'],
] as const) {
  test(`${path}: the combined rate table is captioned, adds up row by row and stays in its box on a phone @webkit`, async ({ page, browserName }) => {
    for (const width of [390, 320, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      const box = page.locator('[data-combined]');
      await expect(box).toHaveCount(1);
      await expect(box).toHaveAccessibleName(caption);
      await expect(box.locator('caption')).toHaveText(caption);
      const rows = box.locator('tbody tr');
      await expect(rows).toHaveCount(8);
      await expect(rows.last().locator('td').first()).toHaveText(over);
      for (const r of await rows.all()) {
        const [, fed, prov, total] = (await r.locator('td').allTextContents()).map((t) => t.trim());
        expect(pct(fed) + pct(prov), `${fed} + ${prov}`).toBeCloseTo(pct(total), 6);
      }
      expect(pct((await rows.last().locator('td').last().textContent())!)).toBeCloseTo(53.305, 6);
      // Its sources are links
      await expect(box.locator('xpath=following-sibling::p[1]').locator('a')).toHaveCount(2);
      await fitsAt390(page, '[data-combined]', width, browserName);
      await noPageScroll(page, `${path} ${width}px`);
    }
  });
}

test('only the Quebec page carries the combined table', async ({ page }) => {
  for (const path of ['/ontario/', '/fr/ontario/', '/alberta/']) {
    const res = await page.goto(path);
    if (res?.status() === 404) continue;
    await expect(page.locator('[data-combined]'), path).toHaveCount(0);
  }
});

for (const [path, total] of [['/blog/rrsp-tax-refund/', '$2,220'], ['/fr/guides/remboursement-impot-reer/', '2 220 $']] as const) {
  test(`${path}: the slices of a $10,000 deposit add up to its saving, and the table scrolls in its box @webkit`, async ({ page, browserName }) => {
    for (const width of [390, 320, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      const box = page.locator('[data-drop]');
      await expect(box).toHaveCount(1);
      const body = box.locator('tbody tr');
      const lines = await body.evaluateAll((trs) => trs.map((tr) => tr.lastElementChild!.textContent!.trim()));
      expect(lines.at(-1)).toBe(total);
      const parts = lines.slice(0, -1).map(money);
      expect(parts.reduce((a, b) => a + b, 0), lines.join(' + ')).toBe(money(total));
      // Three slices at three combined rates, top down: 29.65%, 23.15%, 19.05%
      const rates = await body.evaluateAll((trs) => trs.filter((tr) => tr.children.length === 4).map((tr) => tr.children[2].textContent!.trim()));
      expect(rates.map(pct)).toEqual([29.65, 23.15, 19.05]);
      // The province table gains the $10,000 column, Ontario's equal to this total
      const ontario = page.locator('table tr', { hasText: /^\s*Ontario\s*\d/ }).first();
      await expect(ontario.locator('td').last()).toHaveText(total);
      await fitsAt390(page, '[data-drop]', width, browserName);
      await noPageScroll(page, `${path} ${width}px`);
    }
  });
}

for (const [path, q] of [
  ['/rrsp-calculator/', 'Does a $10,000 RRSP contribution save twice what $5,000 does?'],
  ['/fr/calculateur-reer/', 'Une cotisation REER de 10 000 $ fait-elle économiser deux fois plus que 5 000 $ ?'],
] as const) {
  test(`${path}: the question on a bigger deposit opens and leads to the guide's worked slices`, async ({ page }) => {
    await page.goto(path);
    const item = page.locator('details', { hasText: q });
    await expect(item).toHaveCount(1);
    await item.locator('summary').click();
    const a = item.locator('a[href*="#drop"]');
    await expect(a).toBeVisible();
    await a.click();
    await expect(page).toHaveURL(/#drop$/);
    await expect(page.locator('#drop')).toBeInViewport();
  });
}
