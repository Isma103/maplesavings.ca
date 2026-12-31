// Search-season wave 1 (2026-12-09), in both languages: the links that reach the least-linked guides, the dates
// as <time> elements, and the one-query-per-page headlines. The home page's row of calculator links and the footer's
// Guides column are markup in .astro files, which the type check doesn't see, so this file is their safety net.
import { test, expect, type Page } from '@playwright/test';

const noSideScroll = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

// v15: the row of links under the hero is gone; the account cards and "More calculators" hold them, each calculator once
test.describe('the home page links every calculator from its own sections', () => {
  for (const [path, all] of [
    ['/', ['/rrsp-calculator/', '/fhsa-calculator/', '/tfsa-calculator/', '/take-home-pay/', '/tax-refund/', '/capital-gains/', '/investment-calculator/']],
    ['/fr/', ['/fr/calculateur-reer/', '/fr/calculateur-celiapp/', '/fr/calculateur-celi/', '/fr/salaire-net/', '/fr/remboursement-impot/', '/fr/gain-en-capital/', '/fr/calculateur-placement/']],
  ] as const) {
    test(`${path}: all seven, visible, big enough to tap, below the hero @webkit`, async ({ page }) => {
      await page.goto(path);
      const heroBottom = await page.locator('main section').first().evaluate((el) => el.getBoundingClientRect().bottom + window.scrollY);
      for (const href of all) {
        const link = page.locator(`.accounts a[href="${href}"], .tools a[href="${href}"]`).first();
        await expect(link, href).toBeVisible();
        const box = await link.evaluate((el) => { const r = el.getBoundingClientRect(); return { h: r.height, top: r.top + window.scrollY }; });
        expect(box.h, href).toBeGreaterThanOrEqual(44);
        expect(box.top, href).toBeGreaterThanOrEqual(heroBottom - 1);
      }
      await noSideScroll(page);
    });
  }
});

test.describe('the footer: a Guides column', () => {
  for (const [path, name, deadline] of [
    ['/', 'Guides', '/blog/rrsp-deadline/'],
    ['/fr/', 'Guides', '/fr/guides/date-limite-reer/'],
  ] as const) {
    test(`${path}: the eight guides, in the page’s language, and the footer still fits a phone @webkit`, async ({ page }) => {
      await page.goto(path);
      // On a phone each footer column is a fold
      const fold = page.locator('footer details > summary', { hasText: name });
      if (await fold.isVisible() && !(await fold.evaluate((s) => (s.parentElement as HTMLDetailsElement).open))) await fold.click();
      const col = page.locator('footer').getByRole('navigation', { name, exact: true });
      const links = col.getByRole('link');
      await expect(links).toHaveCount(8);
      await expect(links.first()).toHaveAttribute('href', deadline);
      for (const href of await links.evaluateAll((as) => as.map((a) => a.getAttribute('href') ?? ''))) {
        if (path === '/fr/') expect(href).toMatch(/^\/fr\/guides\//);
        else expect(href).toMatch(/^\/blog\//);
      }
      await col.scrollIntoViewIfNeeded();
      await expect(col).toBeVisible();
      await noSideScroll(page);
    });
  }
});

test.describe('province pages: “Keep going” reaches the RRSP deadline and refund guides', () => {
  for (const [path, deadline, refund] of [
    ['/ontario/', '/blog/rrsp-deadline/', '/blog/rrsp-tax-refund/'],
    ['/fr/quebec/', '/fr/guides/date-limite-reer/', '/fr/guides/remboursement-impot-reer/'],
  ] as const) {
    test(path, async ({ page }) => {
      await page.goto(path);
      const more = page.locator('.faq-more');
      await expect(more.locator(`a[href="${deadline}"]`)).toHaveCount(1);
      await expect(more.locator(`a[href="${refund}"]`)).toHaveCount(1);
    });
  }
});

test.describe('dates a machine can read', () => {
  for (const path of ['/blog/rrsp-deadline/', '/fr/guides/date-limite-reer/']) {
    test(`${path}: the “updated” date is a <time> with its ISO day`, async ({ page }) => {
      await page.goto(path);
      const time = page.locator('main time[datetime]').first();
      await expect(time).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}$/);
      await expect(time).not.toHaveText('');
    });
  }
  for (const path of ['/rrsp-calculator/', '/fr/salaire-net/', '/tax-refund/', '/fr/gain-en-capital/']) {
    test(`${path}: the day the rates were checked is a <time>`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('.slip-fine time[datetime]').first()).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}$/);
    });
  }
});

test.describe('one query per page, in the headline', () => {
  test('the TFSA calculator says “by year of birth”, in both languages, and the year stays in its own element @webkit', async ({ page }) => {
    await page.goto('/tfsa-calculator/');
    await expect(page.locator('h1')).toHaveText(/^TFSA room calculator \d{4}, by year of birth$/);
    await page.goto('/fr/calculateur-celi/');
    await expect(page.locator('h1')).toHaveText(/^Calculateur de droits CELI \d{4}, selon l’année de naissance$/);
    await expect(page.locator('h1 [data-tfsa-year]')).toHaveText(/^\d{4}$/);
    await noSideScroll(page);
  });
  test('the French refund estimator is the « Calculateur de retour d’impôt », and says what that is', async ({ page }) => {
    await page.goto('/fr/remboursement-impot/');
    await expect(page.locator('h1')).toContainText('Calculateur de retour d’impôt');
    await expect(page.locator('main')).toContainText('Le retour d’impôt, c’est le remboursement');
    await expect(page).toHaveTitle(/^Retour d’impôt \d{4}/);
  });
  test('the RRSP calculator’s title names the contribution, never the refund', async ({ page }) => {
    await page.goto('/rrsp-calculator/');
    await expect(page).toHaveTitle(/^RRSP Contribution Calculator Canada \d{4} \| MapleSavings$/);
  });
});
