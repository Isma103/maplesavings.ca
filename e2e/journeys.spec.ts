import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { buildPlan } from '../src/lib/plan';

const fmt = (n: number) => `$${Math.round(n).toLocaleString('en-CA')}`;
const PAGES = ['/', '/rrsp-calculator/', '/fhsa-calculator/', '/ontario/', '/quebec/', '/take-home-pay/', '/tax-refund/', '/capital-gains/', '/investment-calculator/', '/blog/', '/blog/rrsp-vs-fhsa/', '/methodology/', '/disclosure/', '/privacy/'];

async function pick(page: Page, name: string, value: string) {
  await page.locator(`.pb-opt:has(input[name="${name}"][value="${value}"])`).click();
}

test.describe('plan builder', () => {
  test('first-home saver gets an FHSA plan with the engine’s tax saving', async ({ page }) => {
    await page.goto('/');
    await pick(page, 'goal', 'home');
    await expect(page.locator('[data-step="owned"] .pb-q')).toBeVisible();
    await pick(page, 'owned', 'no');
    await page.locator('#pb-income').fill('75000');
    await page.locator('[data-step="income"] [data-next]').click();
    await page.locator('#pb-province').selectOption('ON');
    await page.locator('[data-step="province"] [data-next]').click();
    await page.locator('[data-step="amount"] button[type="submit"]').click();
    const expected = buildPlan({ goal: 'home', ownedRecently: false, income: 75000, province: 'ON', amount: 5000 });
    await expect(page.locator('[data-r-title]')).toHaveText('Start with an FHSA');
    await expect(page.locator('[data-r-num]')).toHaveAttribute('data-value', fmt(expected.taxSaved));
    await expect(page.locator('[data-r-title]')).toBeFocused();
    const cta = page.locator('[data-r-cta]');
    await expect(cta).toHaveAttribute('rel', /sponsored/);
    await expect(cta).toHaveAttribute('href', 'https://www.wealthsimple.com/invite/E7IMSP');
    // Inputs never reach a server: the detailed link carries them in the fragment only
    await expect(page.locator('[data-r-detail]')).toHaveAttribute('href', /^\/fhsa-calculator\/#/);
  });

  test('keyboard path: Continue is required for radios, empty income shows an error, Back works', async ({ page }) => {
    await page.goto('/');
    await page.locator('input[name="goal"][value="flex"]').focus();
    await page.keyboard.press('Space');
    await expect(page.locator('[data-step="goal"]')).toBeVisible();
    await page.locator('[data-step="goal"] [data-next]').click();
    await page.locator('[data-step="income"] [data-next]').click();
    await expect(page.locator('#pb-income-err')).toBeVisible();
    await expect(page.locator('#pb-income')).toHaveAttribute('aria-invalid', 'true');
    await page.locator('#pb-income').fill('30000');
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-step="province"]')).toBeVisible();
    await page.locator('[data-pb-back]').click();
    await expect(page.locator('#pb-income')).toHaveValue(/30,?000/);
  });

  test('flexible saver gets a TFSA plan with a labelled growth illustration', async ({ page }) => {
    await page.goto('/');
    await pick(page, 'goal', 'flex');
    await page.locator('#pb-income').fill('50000');
    await page.keyboard.press('Enter');
    await page.locator('[data-step="province"] [data-next]').click();
    await page.locator('[data-step="amount"] button[type="submit"]').click();
    await expect(page.locator('[data-r-title]')).toHaveText('Start with a TFSA');
    await expect(page.locator('[data-r-sentence]')).toContainText('returns aren’t guaranteed');
  });
});

test('header calculators menu opens and closes from the keyboard', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop navigation');
  await page.goto('/');
  const btn = page.locator('.nav-btn');
  await btn.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#calc-menu')).toBeVisible();
  await expect(btn).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(page.locator('#calc-menu')).toBeHidden();
  await expect(btn).toBeFocused();
});

test('every referral link is the disclosed one with rel=sponsored', async ({ page }) => {
  for (const path of ['/', '/rrsp-calculator/', '/fhsa-calculator/']) {
    await page.goto(path);
    const links = page.locator('a[href*="wealthsimple.com"]');
    const n = await links.count();
    expect(n).toBeGreaterThan(0);
    for (let i = 0; i < n; i++) {
      await expect(links.nth(i)).toHaveAttribute('href', 'https://www.wealthsimple.com/invite/E7IMSP');
      await expect(links.nth(i)).toHaveAttribute('rel', /sponsored/);
    }
  }
});

for (const path of PAGES) {
  test(`a11y + layout: ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(path);
    await page.waitForTimeout(900); // let entrance animations settle before contrast checks
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test('no horizontal scroll at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ['/', '/rrsp-calculator/', '/take-home-pay/', '/tax-refund/']) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});
