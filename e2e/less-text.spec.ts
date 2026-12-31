import { test, expect } from '@playwright/test';

// The owner's brief of 2026-12-31: as much information as possible in as little text as possible, on a phone.
// scripts/check-words.mjs holds the built HTML to it; this holds what the scripts write once a page has loaded and
// once someone has typed, which the build never sees (the province card once opened on a 67-word paragraph).
const MOST = { en: 25, fr: 32 };
const long = (max: number) => {
  const count = (s: string) => (s.match(/[\p{L}\p{N}$][^\s]*/gu) ?? []).length;
  return [...document.querySelectorAll<HTMLElement>('main p, main li, main dd')]
    .filter((e) => e.checkVisibility({ contentVisibilityAuto: true, visibilityProperty: true }) && !e.closest('details:not([open]) > :not(summary)') && !e.querySelector('select, input, p, li, dd'))
    .map((e) => { const c = e.cloneNode(true) as HTMLElement; c.querySelectorAll('button, [hidden], .visually-hidden').forEach((b) => b.remove()); return c.textContent ?? ''; })
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter((s) => count(s) > max)
    .map((s) => `${count(s)} words: ${s}`);
};

for (const path of ['/', '/fr/', '/ontario/', '/fr/quebec/', '/rrsp-calculator/', '/fr/calculateur-reer/', '/fhsa-calculator/', '/fr/calculateur-celiapp/', '/take-home-pay/', '/tax-refund/', '/tfsa-calculator/', '/capital-gains/', '/investment-calculator/']) {
  test(`${path}: no long paragraph in view, before or after typing an income`, async ({ page }) => {
    const max = path.startsWith('/fr/') ? MOST.fr : MOST.en;
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);
    await page.waitForTimeout(400);
    expect(await page.evaluate(long, max), 'as it opens').toEqual([]);
    const income = page.locator('#s-income, #c-income, #t-salary, [data-f="employment"], #g-income').first();
    if (!(await income.count())) return;
    for (const typed of ['20000', '48000', '150000']) {
      await income.fill(typed);
      await income.blur();
      await page.waitForTimeout(250);
      expect(await page.evaluate(long, max), `at ${typed}`).toEqual([]);
    }
  });
}
