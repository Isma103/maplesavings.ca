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
      // The section opens with what an RRSP is (the site's one sentence), then says, still above the table, that
      // these are savings, not refunds (a wide table gets a hint line before it, so "above" is read from the order)
      await expect(page.locator('.rrsp-sec h2 + p')).toContainText(path.startsWith('/fr/') ? 'Un REER (régime enregistré d’épargne-retraite) est un compte d’épargne pour la retraite' : 'An RRSP (Registered Retirement Savings Plan) is a retirement savings account');
      await expect(page.locator('.rrsp-sec [data-rrsp-intro]')).toContainText(path.startsWith('/fr/') ? 'pas des montants de remboursement' : 'not refund amounts');
      await expect(page.locator('.rrsp-sec [data-rrsp-intro] ~ [data-rrsp-table]')).toHaveCount(1);
      // Under the table: the room every row assumes, and a fold that works out a row and opens on a click
      await expect(page.locator('[data-rrsp-table] + p')).toContainText(path.startsWith('/fr/') ? 'droits de cotisation REER (le maximum que vous pouvez verser et déduire)' : 'RRSP room (the most you can put in and deduct)');
      const fold = page.locator('[data-rrsp-explain]');
      expect(norm(await fold.textContent())).toContain(explain);
      await expect(fold.locator('p')).toBeHidden();
      await fold.locator('summary').click();
      await expect(fold.locator('p')).toBeVisible();
      // Three columns fit at 390 and at 320 without sliding (Chromium's metrics; WebKit's differ by a few pixels)
      if (browserName === 'chromium' && width <= 390) expect(await box.evaluate((el) => el.scrollWidth - el.clientWidth), `${path} ${width}`).toBeLessThanOrEqual(1);
      await noPageScroll(page, `${path} ${width}px`);
    }
  });
}

// The deadline sentence under the RRSP table is dated: shown through the RRSP deadline, hidden the day after, so it
// never outlives March 1 on a page that is only rebuilt when it changes (wave-2 code review F5)
test('the province RRSP table’s deadline sentence goes once the RRSP deadline has passed', async ({ page }) => {
  for (const [path, words] of [['/ontario/', 'deposits made by March 1, 2027 count'], ['/fr/colombie-britannique/', 'les cotisations versées au plus tard le 1er mars 2027 comptent']] as const) {
    await page.clock.setFixedTime(new Date('2027-03-01T10:00:00'));
    await page.goto(path);
    const line = page.locator('[data-rrsp-deadline]');
    await expect(line).toBeVisible();
    expect(norm(await line.textContent())).toContain(words);
    await page.clock.setFixedTime(new Date('2027-03-02T10:00:00'));
    await page.goto(path);
    await expect(line).toBeHidden();
    // The rest of its paragraph stays (the room every row assumes), and so does the line above the table that says
    // these are savings, not refunds
    const rest = page.locator('.rrsp-sec p', { has: line });
    await expect(rest).toBeVisible();
    await expect(rest).toContainText(path.startsWith('/fr/') ? 'droits de cotisation REER' : 'RRSP room');
    await expect(page.locator('.rrsp-sec [data-rrsp-intro]')).toContainText(path.startsWith('/fr/') ? 'pas des montants de remboursement' : 'not refund amounts');
  }
});

test('the province pages say what they are as a web application, in their language', async ({ page }) => {
  for (const [path, url, lang] of [['/yukon/', 'https://maplesavings.ca/yukon/', 'en-CA'], ['/fr/yukon/', 'https://maplesavings.ca/fr/yukon/', 'fr-CA'], ['/fr/colombie-britannique/', 'https://maplesavings.ca/fr/colombie-britannique/', 'fr-CA']] as const) {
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
      // Read in one call per table: cell by cell, WebKit took longer than the test's 30 seconds on three widths
      const cells = await common.locator('tbody td.r').evaluateAll((tds) => tds.map((td) => [td.querySelector('b')!.textContent!, td.querySelector('.per')!.textContent!]));
      expect(cells.length).toBe(36);
      for (const [y, w] of cells) expect(Math.abs(money(w) - money(y) / 26)).toBeLessThanOrEqual(0.5);
      const lines = page.locator('[data-breakdown-table]');
      await expect(lines.locator('thead th')).toHaveCount(lineCols);
      for (const texts of await lines.locator('tbody tr').evaluateAll((trs) => trs.map((tr) => [...tr.querySelectorAll('td')].map((td) => td.textContent ?? '')))) {
        const v = texts.map(money);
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
    ['/alberta/', '/take-home-pay/', 'How much is $60,000 a year after tax in Alberta?'],
    ['/fr/quebec/', '/fr/salaire-net/', 'Quel est le salaire net pour 60 000 $ par année au Québec ?'],
  ] as const) {
    await page.goto(path);
    const item = page.locator('details.faq-item').filter({ has: page.locator(`a[href="${href}"]`) });
    await expect(item).toHaveCount(1);
    expect(norm(await item.locator('summary').textContent())).toContain(q);
  }
});

// Item 12, the filing-deadline guide pair (/blog/tax-filing-deadline/, /fr/guides/date-limite-impot/): the short answer
// names every date in its first 100 words, the dates table gives each date as a <time> a machine can read and fits a
// phone (or says it slides), and the dated wording moves on with the calendar. Figures: tests/filing-deadline.test.ts.
const words = (s: string) => norm(s).split(' ').filter((w) => /[\p{L}\p{N}]/u.test(w));
for (const [path, needs, later, chipLater] of [
  ['/blog/tax-filing-deadline/', ['April 30, 2027', 'June 15, 2027', 'March 1, 2027', 'December 31, 2026', 'TP-1', 'September 15', 'weekend', 'NETFILE', 'not announced as of December 9, 2026'], 'was due Friday, April 30, 2027', 'Self-employed: due June 15'],
  ['/fr/guides/date-limite-impot/', ['30 avril 2027', '15 juin 2027', '1er mars 2027', '31 décembre 2026', 'TP-1', '15 septembre', 'fin de semaine', 'IMPÔTNET', 'pas encore annoncée le 9 décembre 2026'], 'était le vendredi 30 avril 2027', 'Travailleurs autonomes : le 15 juin'],
] as const) {
  test(`${path}: the short answer names every date in its first 100 words, and the dates table fits a phone @webkit`, async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-09T10:00:00'));
    for (const width of [390, 320, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      const first100 = words((await page.locator('article .prose').first().innerText())).slice(0, 100).join(' ');
      for (const n of needs) expect(first100, `${path} ${width}px: ${n}`).toContain(n);
      // The NETFILE sentence links the CRA's page
      await expect(page.locator('[data-short-answer] a[href^="https://www.canada.ca/"]')).toHaveCount(1);
      const box = page.locator('[data-dates-table]');
      // Named by its caption, which says the tax year, like the wave's other tables (SEO review SEO-W2-04)
      expect(await box.getAttribute('aria-labelledby')).toBe('dates-cap');
      expect(norm(await box.locator('caption').textContent())).toMatch(path.startsWith('/fr/') ? /^Dates limites fiscales de l’année d’imposition 2026$/ : /^Tax deadlines for the 2026 tax year$/);
      const times = box.locator('tbody time[datetime]');
      await expect(times).toHaveCount(9);
      for (const d of await times.evaluateAll((els) => els.map((e) => e.getAttribute('datetime') ?? ''))) expect(d).toMatch(/^\d{4}-\d{2}(-\d{2})?$/);
      const over = await box.evaluate((el) => el.scrollWidth - el.clientWidth > 1);
      const hint = box.locator('xpath=preceding-sibling::*[1][contains(@class, "table-hint")]');
      if (over) await expect(hint).toBeVisible();
      else if (await hint.count()) await expect(hint).toBeHidden();
      await noPageScroll(page, `${path} ${width}px`);
    }
  });

  test(`${path}: the wording moves on after April 30, and drops the year after 2027`, async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-05-01T10:00:00'));
    await page.goto(path);
    expect(norm(await page.locator('[data-short-answer]').textContent())).toContain(later);
    expect(norm(await page.locator('p.chip').first().textContent())).toContain(chipLater);
    await page.clock.setFixedTime(new Date('2028-01-02T10:00:00'));
    await page.goto(path);
    const text = norm(await page.locator('[data-short-answer]').innerText());
    expect(text).not.toMatch(/20\d\d/);
    await expect(page.locator('[data-short-answer] a')).toBeHidden();
  });
}

test('the RRSP deadline guide and the refund estimator link the filing-deadline guide, in their language', async ({ page }) => {
  for (const [path, href] of [
    ['/blog/rrsp-deadline/', '/blog/tax-filing-deadline/'], ['/fr/guides/date-limite-reer/', '/fr/guides/date-limite-impot/'],
    ['/tax-refund/', '/blog/tax-filing-deadline/'], ['/fr/remboursement-impot/', '/fr/guides/date-limite-impot/'],
    ['/blog/', '/blog/tax-filing-deadline/'], ['/fr/guides/', '/fr/guides/date-limite-impot/'],
  ] as const) {
    await page.goto(path);
    expect(await page.locator(`main a[href="${href}"]`).count(), path).toBeGreaterThan(0);
  }
  await page.goto('/blog/rrsp-deadline/');
  await expect(page.locator('.table-wrap tbody tr').last().locator(`a[href="/blog/tax-filing-deadline/"]`)).toHaveCount(1);
});

test('the filing-deadline pair is in the sitemap with its alternates, and each page names the other', async ({ page, request }) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  const en = 'https://maplesavings.ca/blog/tax-filing-deadline/';
  const fr = 'https://maplesavings.ca/fr/guides/date-limite-impot/';
  for (const loc of [en, fr]) {
    const entry = xml.split('<url>').find((u) => u.startsWith(`<loc>${loc}</loc>`)) ?? '';
    expect(entry, loc).toContain(`hreflang="en-CA" href="${en}"`);
    expect(entry, loc).toContain(`hreflang="fr-CA" href="${fr}"`);
    expect(entry, loc).toContain(`hreflang="x-default" href="${en}"`);
  }
  for (const [path, other, lang] of [['/blog/tax-filing-deadline/', fr, 'fr-CA'], ['/fr/guides/date-limite-impot/', en, 'en-CA']] as const) {
    await page.goto(path);
    await expect(page.locator(`head link[rel="alternate"][hreflang="${lang}"]`)).toHaveAttribute('href', other);
  }
});
