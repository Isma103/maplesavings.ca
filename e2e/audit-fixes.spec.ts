import { test, expect } from '@playwright/test';

// Fixes from the accuracy audit of 2026-12-08. The capital gains and refund scripts are inline in their
// .astro pages, which tsc does not check, so these are their only safety net.

test('a capital loss typed with a minus sign or in brackets is not taxed as a gain', async ({ page }) => {
  await page.goto('/capital-gains/');
  const gain = page.locator('#g-gain');
  await page.locator('#g-province').selectOption('ON');
  await page.locator('#g-income').fill('80000');
  // A gain first: half of $5,000 at Ontario's 29.65% on $80,000 is $741
  await gain.fill('5000');
  await expect(page.locator('[data-o="tax"]')).toHaveText('$741');
  await expect(page.locator('[data-o-sum]')).toBeVisible();
  for (const typed of ['-5,000', '−5000', '(5,000)', '$-5,000']) {
    await gain.fill(typed);
    await expect(page.locator('[data-o="tax"]')).toHaveText('$0');
    await expect(page.locator('[data-o="sub"]')).toContainText('A capital loss isn’t taxed');
    await expect(page.locator('[data-o="sub"]')).toContainText('3 previous years or any later year');
    // No "Your gain $0 … You keep $0" sum for a loss
    await expect(page.locator('[data-o-sum]')).toBeHidden();
    await expect(page.locator('[data-o-how]')).toBeHidden();
  }
  // Leaving the field keeps the sign, so the loss is still a loss
  await gain.fill('-5,000');
  await gain.blur();
  await expect(gain).toHaveValue('-5,000');
  await expect(page.locator('[data-o="tax"]')).toHaveText('$0');
  // Back to a gain: the sum returns
  await gain.fill('20000');
  await expect(page.locator('[data-o-sum]')).toBeVisible();
  await expect(page.locator('[data-o="gain"]')).toHaveText('$20,000');
  await expect(page.locator('[data-o="sub"]')).toContainText('of every dollar of gain goes to tax');
});

test('the refund estimator’s marginal rate just above a bracket threshold', async ({ page }) => {
  // Ontario employee, $54,500 for 2026: net income after the enhanced CPP deduction (510) is 53,990,
  // above Ontario's 53,891 threshold, so the next dollar is taxed at 14% + 9.15% = 23.15%.
  // The page used to subtract the CPP deduction twice and show 19.1%.
  await page.goto('/tax-refund/');
  await page.locator('#f-province').selectOption('ON');
  await page.locator('#f-year').selectOption('2026');
  await page.locator('[data-f="employment"]').fill('54500');
  await page.locator('[data-f="employment"]').blur();
  await expect(page.locator('[data-o="marg"]')).toHaveText(/^23\.[12]%$/);
  // Well inside a bracket nothing changes: $80,000 is 20.5% + 9.15% = 29.65%
  await page.locator('[data-f="employment"]').fill('80000');
  await page.locator('[data-f="employment"]').blur();
  await expect(page.locator('[data-o="marg"]')).toHaveText(/^29\.[67]%$/);
});

test.describe('the home plan counts room for the calendar year', () => {
  test('in December a TFSA plan is about 2026 and says what January 1 adds', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-20T10:00:00'));
    await page.goto('/');
    await page.locator('#s-goal').selectOption('flex');
    await page.locator('#s-amount').fill('1500');
    await page.locator('#s-amount').blur();
    await expect(page.locator('[data-s="sum"] dd').first()).toHaveText('$7,000');
    await expect(page.locator('[data-s="roomText"]')).toContainText('You can put in $7,000 for 2026');
    await expect(page.locator('[data-s="route"]')).toContainText('$7,500 more arrives on January 1, 2027');
    await page.locator('#s-goal').selectOption('home');
    await expect(page.locator('[data-owned] [data-lookback]').first()).toHaveText('2022');
  });

  test('from January 1, 2027 it is about 2027: $7,500 of new room, and no promise for a date that has passed', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-01-05T10:00:00'));
    await page.goto('/');
    await page.locator('#s-goal').selectOption('flex');
    await page.locator('#s-amount').fill('1500');
    await page.locator('#s-amount').blur();
    await expect(page.locator('[data-s="sum"] dd').first()).toHaveText('$7,500');
    await expect(page.locator('[data-s="extras"]')).toContainText('The other $10,500');
    await expect(page.locator('[data-s="roomText"]')).toContainText('You can put in $7,500 for 2027');
    await expect(page.locator('[data-s="route"]')).toContainText('new room arrives on January 1, 2028');
    for (const part of ['#plan', '#your-plan']) {
      await expect(page.locator(part)).not.toContainText('January 1, 2027');
      await expect(page.locator(part)).not.toContainText('$7,000 for 2026');
    }
    // Born in 2009: 18 in 2027, so the room has started
    await page.locator('[data-room-fold] > summary').click();
    await page.locator('#r-born').fill('2009');
    await page.locator('#r-born').blur();
    await expect(page.locator('[data-s="title"]')).toHaveText('This plan starts with a TFSA');
    await expect(page.locator('[data-s="tfsaRoom"]')).toContainText('about $7,500 of room for 2027');
    // An FHSA opened in 2027 looks back to January 1, 2023, and its room is 2027's
    await page.locator('#s-goal').selectOption('home');
    await expect(page.locator('[data-owned] [data-lookback]').first()).toHaveText('2023');
    await expect(page.locator('[data-s="roomText"]')).toHaveText('This assumes a new FHSA, which has $8,000 of room for 2027.');
    await expect(page.locator('label[for="r-fhsa"]')).toContainText('Room left for 2027');
  });
});

// "60k" is how people write pay. Until 2026-12-08 only the plan read it; the other calculators took it for $60.
test('"60k" means $60,000 on the calculators, as it does in the plan', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); // figures are set at once, not counted up
  await page.goto('/take-home-pay/');
  await page.locator('#t-salary').fill('60,000');
  await page.locator('#t-salary').blur();
  await expect(page.locator('[data-t="gross"]').first()).toContainText('60,000');
  const net = await page.locator('[data-t="net"]').first().textContent();
  await page.locator('#t-salary').fill('60k');
  await expect(page.locator('[data-t="gross"]').first()).toContainText('60,000');
  await expect(page.locator('[data-t="net"]').first()).toHaveText(net!);
  await page.locator('#t-salary').blur();
  await expect(page.locator('#t-salary')).toHaveValue('60,000');
  await page.goto('/tax-refund/');
  await page.locator('[data-f="employment"]').fill('62.5k');
  await page.locator('[data-f="employment"]').blur();
  await expect(page.locator('[data-f="employment"]')).toHaveValue('62,500');
  await page.goto('/capital-gains/');
  await page.locator('#g-gain').fill('10k');
  await page.locator('#g-gain').blur();
  await expect(page.locator('#g-gain')).toHaveValue('10,000');
});

// The disclosure comes before the link (Ad Standards' disclosure guidelines: "before a URL"), in the same
// block as the button, on every kind of page that has a referral button.
test('every referral button has its disclosure before it, in the same block', async ({ page }) => {
  const pages = ['/', '/fhsa-calculator/', '/rrsp-calculator/', '/tfsa-calculator/', '/take-home-pay/', '/tax-refund/', '/capital-gains/', '/investment-calculator/', '/ontario/', '/quebec/', '/blog/rrsp-deadline/', '/blog/fhsa-vs-rrsp/', '/blog/'];
  let buttons = 0;
  for (const p of pages) {
    const res = await page.goto(p);
    if (!res || res.status() !== 200) continue; // a guide may be renamed; the sitemap test holds the URLs
    const found = await page.evaluate(() => [...document.querySelectorAll<HTMLAnchorElement>('a.btn[href*="wealthsimple.com/invite/"]')].map((a) => {
      const says = (el: Element) => /referral link/i.test(el.textContent ?? '');
      const before = [...(a.parentElement?.children ?? [])].filter((el) => el !== a && says(el) && (el.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0);
      return { placement: a.dataset.placement ?? '', ok: before.length > 0 };
    }));
    buttons += found.length;
    expect(found.filter((f) => !f.ok), p).toEqual([]);
  }
  expect(buttons).toBeGreaterThan(12);
});

test('About says who runs the site and that they are not registered; the disclosure says who the referrer is', async ({ page }) => {
  await page.goto('/about/');
  await expect(page.locator('main')).toContainText('built and run by one person');
  await expect(page.locator('main')).toContainText('is not a financial adviser and is not registered with any securities regulator');
  await page.goto('/disclosure/');
  await expect(page.locator('main')).toContainText('Under those terms the referrer is a person, not a company');
});
