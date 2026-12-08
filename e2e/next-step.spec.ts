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

// v10: the other guides carry the step where their text says what to do, which is often near the end
for (const path of ['/blog/rrsp-vs-fhsa/', '/blog/how-to-reduce-taxes-canada/', '/blog/marginal-tax-rate-explained/', '/blog/tax-brackets-canada-2026/', '/blog/rrsp-tfsa-fhsa-limits/']) {
  test(`${path} offers the account once, in the text, with our own tool first`, async ({ page }) => {
    await page.goto(path);
    const step = page.locator(card);
    await expect(step).toHaveCount(1);
    await expect(step).toBeVisible();
    const link = step.locator('a[href*="wealthsimple.com/invite"]');
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute('href', INVITE);
    await expect(link).toHaveAttribute('rel', 'sponsored noopener noreferrer');
    await expect(link).toHaveAttribute('data-placement', 'guide_body');
    await expect(step).toContainText('This is our referral link');
    await expect(step.locator('a[href="/disclosure/"]')).toBeVisible();
    // Our own calculator or plan is offered before the button
    const more = step.locator('.next-more a');
    await expect(more).toHaveAttribute('href', /^\/(#plan|rrsp-calculator\/)$/);
    expect(await link.evaluate((a) => getComputedStyle(a).color)).toBe('rgb(255, 255, 255)');
    const y = await page.evaluate(() => {
      const top = (sel: string) => document.querySelector(sel)!.getBoundingClientRect().top + scrollY;
      return { step: top('[data-next-step]'), more: top('[data-next-step] .next-more'), button: top('[data-next-step] .btn'), band: top('#open-account'), inProse: !!document.querySelector('.prose [data-next-step]'), h1s: document.querySelectorAll('h1').length };
    });
    expect(y.inProse).toBe(true);
    expect(y.step).toBeLessThan(y.band);
    expect(y.more).toBeLessThan(y.button);
    expect(y.h1s).toBe(1);
    const box = (await link.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test('the 2025 brackets guide has no account card: a deposit can no longer change 2025 tax', async ({ page }) => {
  await page.goto('/blog/tax-brackets-canada-2025/');
  await expect(page.locator(card)).toHaveCount(0);
});

test('FHSA eligibility names 19 where that is the age of majority', async ({ page }) => {
  await page.goto('/blog/fhsa-deadline/');
  await expect(page.locator('main')).toContainText('at least 18 (19 in the provinces and territories where that is the age of majority) and 71 or younger on December 31 of the year you open it');
  await page.goto('/bc/');
  await expect(page.locator('main')).toContainText('at least 19 (the age of majority in British Columbia) when you open it and 71 or younger on December 31 of that year');
  await page.goto('/ontario/');
  await expect(page.locator('main')).toContainText('at least 18 when you open it and 71 or younger on December 31 of that year');
  await page.goto('/fhsa-calculator/');
  await expect(page.locator('main')).not.toContainText('18 to 71');
  // Other deductions save at the marginal rate too: the card speaks only of the deposit (tax review)
  await page.goto('/blog/marginal-tax-rate-explained/');
  await expect(page.locator(card)).toContainText('An RRSP or FHSA deposit only lowers your tax once the money is in the account');
});

// v10: on a phone, the bar that shows the answer while the form is on screen is a button that jumps to the next step
// To the step where it is about the bar's own figure (a saving); to the answer where the step is general
for (const [path, field, chip, lands] of [['/rrsp-calculator/', '#c-income', 'Next step', '[data-cta]'], ['/tax-refund/', '#f-employment', 'See the answer', '.tool-out']] as const) {
  test(`${path}: the phone bar is a button that jumps to "${chip}" and gets out of the way @webkit`, async ({ page, isMobile }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    const bar = page.locator('button.peek-bar');
    await expect(bar).toHaveCount(1);
    if (!isMobile) { await expect(bar).toBeHidden(); return; } // a phone-only aid
    await expect(bar).toBeHidden(); // nothing typed yet: the figure would be the example's
    await page.locator(field).fill('91000');
    await page.locator(field).blur();
    await expect(bar).toBeVisible();
    await expect(bar).toContainText(chip);
    const box = (await bar.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    // Keyboard: it takes focus and Enter works like a tap
    await bar.focus();
    await expect(bar).toBeFocused();
    await page.keyboard.press('Enter');
    const step = page.locator(lands).first();
    await expect(step).toBeFocused();
    if (chip === 'Next step') await expect(step.locator('a.btn')).toBeInViewport();
    await expect(bar).toBeHidden(); // out of the way, and out of the tab order
    expect(await bar.evaluate((el) => getComputedStyle(el).visibility)).toBe('hidden');
    // The step starts below the sticky header
    const y = await page.evaluate((sel) => ({ step: document.querySelector(sel)!.getBoundingClientRect().top, header: document.querySelector('.site-header')!.getBoundingClientRect().bottom }), lands);
    expect(y.step).toBeGreaterThanOrEqual(y.header);
  });
}

test('the phone bar on the refund page leads to the worked answer, not past it', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone layout');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/tax-refund/');
  await page.locator('#f-employment').fill('91000');
  await page.locator('#f-employment').blur();
  const bar = page.locator('button.peek-bar');
  await expect(bar).toBeVisible();
  await expect(bar).toContainText('See the answer');
  await bar.click();
  await expect(page.locator('.tr-out')).toBeFocused();
});
