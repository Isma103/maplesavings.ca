import { test, expect } from '@playwright/test';

// The next step sits right under a calculator's answer, with the referral disclosure beside the button.
const INVITE = 'https://www.wealthsimple.com/invite/E7IMSP';
const card = '[data-next-step]';

for (const path of ['/take-home-pay/', '/tax-refund/', '/capital-gains/', '/investment-calculator/']) {
  test(`${path} shows one next step under the answer, disclosed @webkit`, async ({ page }) => {
    await page.goto(path);
    const step = page.locator(card);
    await expect(step).toBeVisible();
    const link = step.locator('a[href*="wealthsimple.com/invite"]');
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute('href', INVITE);
    await expect(link).toHaveAttribute('rel', 'sponsored noopener noreferrer');
    await expect(link).toHaveAttribute('data-placement', 'result_panel');
    await expect(step).toContainText('This is our referral link');
    await expect(step.locator('a[href="/disclosure/"]')).toBeVisible();
    // Under the answer and above the questions: nothing else comes between the result and the step
    const below = await page.evaluate(() => {
      const top = (s: string) => document.querySelector(s)!.getBoundingClientRect().top + scrollY;
      const slip = document.querySelector('.slip')!.getBoundingClientRect();
      return { step: top('[data-next-step]'), slipEnd: slip.bottom + scrollY, faq: top('.faq, [data-faq], section.section') };
    });
    expect(below.step).toBeGreaterThan(below.slipEnd - 1);
    expect(below.step).toBeLessThan(below.faq);
    // A phone button is a full 44px target
    const box = (await link.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test('the TFSA next step appears only for an adult with room', async ({ page }) => {
  await page.goto('/tfsa-calculator/');
  const step = page.locator(card);
  await expect(step).toBeHidden(); // no birth year yet: the answer is only a prompt
  const born = page.locator('#x-born');
  await born.fill('1998');
  await expect(step).toBeVisible();
  await expect(step.locator('a[href*="wealthsimple.com/invite"]')).toHaveAttribute('href', INVITE);
  await expect(page.locator('[data-o="next"] a')).toHaveAttribute('href', '#next-step');
  await expect(step.locator('h2')).toHaveText('Next: open a TFSA');
  await expect(step.locator('[data-next-note]')).toBeHidden();
  // Turning 18 this year can mean 17 today, and some provinces sign at 19: the step says so (tax review)
  await born.fill('2008');
  await expect(step.locator('h2')).toHaveText('Next: open a TFSA once you can sign a contract');
  await expect(step.locator('[data-next-note]')).toHaveText('You need to be 18, or 19 in some provinces and territories.');
  await born.fill('2007');
  await expect(page.locator('[data-o="next"] a')).toContainText('once you can sign a contract');
  await born.fill('2012'); // not 18 yet: never told to open an account
  await expect(step).toBeHidden();
  await born.fill('1998');
  await page.locator('details:has(#x-in) summary').click();
  await page.locator('#x-in').fill('500000'); // over the limit: no "open an account" beside an over-contribution
  await expect(step).toBeHidden();
});

test('the refund page offers a deposit only for the year a deposit can still change', async ({ page }) => {
  await page.goto('/tax-refund/');
  const step = page.locator(card);
  await expect(step).toBeVisible();
  await page.locator('#f-year').selectOption('2025');
  await expect(step).toBeHidden();
  await page.locator('#f-year').selectOption('2026');
  await expect(step).toBeVisible();
});

for (const path of ['/fhsa-calculator/', '/rrsp-calculator/']) {
  test(`${path} puts the next step above the bracket chart`, async ({ page }) => {
    await page.goto(path);
    const y = await page.evaluate(() => {
      const top = (s: string) => document.querySelector(s)!.getBoundingClientRect().top + scrollY;
      return { cta: top('[data-cta]'), ladder: top('[data-ladder-fold]'), slipEnd: document.querySelector('.slip')!.getBoundingClientRect().bottom + scrollY };
    });
    expect(y.cta).toBeGreaterThan(y.slipEnd - 1);
    expect(y.cta).toBeLessThan(y.ladder);
  });
}

for (const path of ['/blog/rrsp-deadline/', '/blog/fhsa-deadline/', '/blog/rrsp-tax-refund/']) {
  test(`${path} offers the account once, inside the guide, disclosed`, async ({ page }) => {
    await page.goto(path);
    const step = page.locator(card);
    await expect(step).toHaveCount(1);
    const link = step.locator('a[href*="wealthsimple.com/invite"]');
    await expect(link).toHaveAttribute('href', INVITE);
    await expect(link).toHaveAttribute('rel', 'sponsored noopener noreferrer');
    await expect(link).toHaveAttribute('data-placement', 'guide_body');
    await expect(step).toContainText('This is our referral link');
    // The guide's own link colour must not reach the button: white text on the ink pill
    expect(await link.evaluate((a) => getComputedStyle(a).color)).toBe('rgb(255, 255, 255)');
    // Well before the closing band, and inside the text column
    const y = await page.evaluate(() => {
      const top = (s: string) => document.querySelector(s)!.getBoundingClientRect().top + scrollY;
      return { step: top('[data-next-step]'), band: top('#open-account'), inProse: !!document.querySelector('.prose [data-next-step]') };
    });
    expect(y.inProse).toBe(true);
    expect(y.step).toBeLessThan(y.band * 0.6);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
