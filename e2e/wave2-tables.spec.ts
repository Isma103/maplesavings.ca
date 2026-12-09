// Search wave 2 (2026-12-09): the tables the engine adds to existing pages. Item 8, the province pages' RRSP table:
// what a reader gets is a captioned table whose rows add up (saving + real cost = deposit), grouped by salary, with
// the sentence that works out one row, that fits a phone without widening the page. The figures themselves are
// pinned in tests/province-rrsp.test.ts.
import { test, expect, type Page } from '@playwright/test';

const money = (s: string) => Number(s.replace(/[^\d−-]/g, '').replace('−', '-'));
/** Text with French non-breaking spaces as ordinary ones, to compare with a typed string. */
const norm = (s: string | null) => (s ?? '').replace(/[  ]/g, ' ').replace(/\s+/g, ' ').trim();

async function noPageScroll(page: Page, label: string) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), label).toBeLessThanOrEqual(0);
}

for (const [path, caption, group, explain] of [
  ['/ontario/', 'Estimated tax saved by an RRSP deposit in Ontario, 2026 tax year', 'On a $60,000 salary', 'That makes $2,220'],
  ['/nunavut/', 'Estimated tax saved by an RRSP deposit in Nunavut, 2026 tax year', 'On an $80,000 salary', 'That makes $1,968'],
  ['/fr/quebec/', 'Économie d’impôt estimée d’une cotisation REER au Québec, année d’imposition 2026', 'Salaire de 60 000 $', '2 801 $'],
  ['/fr/colombie-britannique/', 'Économie d’impôt estimée d’une cotisation REER en Colombie-Britannique, année d’imposition 2026', 'Salaire de 80 000 $', '2 210 $'],
] as const) {
  test(`${path}: the RRSP table is captioned, each row adds up, and it fits a phone @webkit`, async ({ page, browserName }) => {
    for (const width of [390, 320, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      const box = page.locator('[data-rrsp-table]');
      await expect(box).toHaveCount(1);
      expect(norm(await box.locator('caption').textContent())).toBe(caption);
      expect(await box.getAttribute('aria-labelledby')).toBe('rrsp-cap');
      await expect(box.locator('tbody')).toHaveCount(2);
      expect((await box.locator('tbody th[scope="rowgroup"]').allTextContents()).map(norm)).toContain(group);
      const rows = box.locator('tbody tr:not(.grp)');
      await expect(rows).toHaveCount(8);
      for (const r of await rows.all()) {
        const [deposit, saved, cost] = (await r.locator('td').allTextContents()).map(money);
        expect(saved + cost, `${deposit}`).toBe(deposit);
        expect(saved).toBeGreaterThan(0);
      }
      // The sentence under the table works out a row, and says these are savings, not refunds (above the table)
      expect(norm(await page.locator('[data-rrsp-explain]').textContent())).toContain(explain);
      await expect(page.locator('.rrsp-sec h2 + p')).toContainText(path.startsWith('/fr/') ? 'pas des montants de remboursement' : 'not refund amounts');
      // Three columns fit at 390 and at 320 without sliding (Chromium's metrics; WebKit's differ by a few pixels)
      if (browserName === 'chromium' && width <= 390) expect(await box.evaluate((el) => el.scrollWidth - el.clientWidth), `${path} ${width}`).toBeLessThanOrEqual(1);
      await noPageScroll(page, `${path} ${width}px`);
    }
  });
}

test('the province pages say what they are as a web application, in their language', async ({ page }) => {
  for (const [path, url, lang] of [['/yukon/', 'https://maplesavings.ca/yukon/', 'en-CA'], ['/fr/yukon/', 'https://maplesavings.ca/fr/yukon/', 'fr-CA']] as const) {
    await page.goto(path);
    const nodes = await page.locator('script[type="application/ld+json"]').evaluateAll((els) => els.map((e) => JSON.parse(e.textContent!)).flat());
    const app = nodes.find((n: { '@type'?: string }) => n['@type'] === 'WebApplication');
    expect(app, path).toBeTruthy();
    expect(app.url).toBe(url);
    expect(app.inLanguage).toBe(lang);
  }
});
