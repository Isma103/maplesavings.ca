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

// Item 11, the take-home tables: four provinces' take-home pay on common salaries (each cell's second figure is the
// year over 26), then the example's province line by line, where each row's take-home is the salary less its lines.
// The four-province table fits a 390px phone and the line-by-line one a desktop; when either is wider than its box
// (320px, and the line-by-line table on a phone), the scroll hint says so.
for (const [path, first, lineCols] of [['/take-home-pay/', 'Ontario', 6], ['/fr/salaire-net/', 'Québec', 7]] as const) {
  test(`${path}: the common-salary tables add up, and say so when they slide on a phone @webkit`, async ({ page, browserName }) => {
    for (const width of [390, 320, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      const common = page.locator('[data-common-table]');
      expect(await common.getAttribute('aria-labelledby')).toBe('common-cap');
      expect(norm(await common.locator('thead th').nth(1).textContent())).toBe(first);
      const rows = common.locator('tbody tr');
      await expect(rows).toHaveCount(9);
      for (const r of await rows.all()) {
        for (const cell of await r.locator('td.r').all()) {
          const year = money((await cell.locator('b').textContent())!);
          const twoWeeks = money((await cell.locator('.per').textContent())!);
          expect(Math.abs(twoWeeks - year / 26)).toBeLessThanOrEqual(0.5);
        }
      }
      const lines = page.locator('[data-breakdown-table]');
      await expect(lines.locator('thead th')).toHaveCount(lineCols);
      for (const r of await lines.locator('tbody tr').all()) {
        const v = (await r.locator('td').allTextContents()).map(money);
        const [salary, ...rest] = v;
        const net = rest[rest.length - 1];
        expect(salary - rest.slice(0, -1).reduce((a, b) => a + b, 0), `${path} ${salary}`).toBe(net);
      }
      // A table wider than its box says so above it (src/scripts/tables.ts); one that fits shows no hint
      for (const box of [common, lines]) {
        const over = await box.evaluate((el) => el.scrollWidth - el.clientWidth > 1);
        const hint = box.locator('xpath=preceding-sibling::*[1][contains(@class, "table-hint")]');
        if (over) await expect(hint).toBeVisible();
        else if (await hint.count()) await expect(hint).toBeHidden();
      }
      if (browserName === 'chromium' && width === 390) expect(await common.evaluate((el) => el.scrollWidth - el.clientWidth), `${path} four provinces at 390`).toBeLessThanOrEqual(1);
      if (width === 1440) expect(await lines.evaluate((el) => el.scrollWidth - el.clientWidth), `${path} line by line at 1440`).toBeLessThanOrEqual(1);
      await noPageScroll(page, `${path} ${width}px`);
    }
  });
}

test('every province page answers take-home pay on $60,000 and links to the take-home calculator in its language', async ({ page }) => {
  for (const [path, href, q] of [
    ['/alberta/', '/take-home-pay/', 'What is the take-home pay on a $60,000 salary in Alberta?'],
    ['/fr/quebec/', '/fr/salaire-net/', 'Quel est le salaire net pour un salaire de 60 000 $ au Québec ?'],
  ] as const) {
    await page.goto(path);
    const item = page.locator('details.faq-item').filter({ has: page.locator(`a[href="${href}"]`) });
    await expect(item).toHaveCount(1);
    expect(norm(await item.locator('summary').textContent())).toContain(q);
  }
});
