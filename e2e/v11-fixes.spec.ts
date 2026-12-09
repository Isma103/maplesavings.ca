import { test, expect } from '@playwright/test';

// v11: from January 1 the TFSA calculator answers for the new year, whose limit is already published,
// instead of "for 2026" until the January tax-year update rebuilds the site. The visitor's clock decides.
// Figures: CRA's TFSA dollar limits (src/lib/tfsa.ts): 2009 to 2026 add up to $109,000; with 2027's
// $7,500, $116,500.

test('in December the TFSA room is for 2026, with what January 1 adds', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-20T10:00:00'));
  await page.goto('/tfsa-calculator/');
  await expect(page.locator('h1 [data-tfsa-year]')).toHaveText('2026');
  await page.locator('#x-born').fill('1990');
  await expect(page.locator('[data-o="label"]')).toHaveText('Your TFSA room for 2026');
  await expect(page.locator('[data-o="room"]')).toHaveText('$109,000');
  await expect(page.locator('[data-o="sum"]')).toContainText('On January 1, 2027');
  await expect(page.locator('[data-o="sum"]')).toContainText('$116,500');
  await expect(page.locator('label[for="x-out-now"]')).toContainText('Taken out so far in 2026');
  await expect(page.locator('#x-since option[value="2027"]')).toHaveCount(0);
});

test('from January 1, 2027 it answers for 2027: room, labels and the year someone arrived', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-04T10:00:00'));
  await page.goto('/tfsa-calculator/');
  await expect(page.locator('h1 [data-tfsa-year]')).toHaveText('2027');
  await page.locator('#x-born').fill('1990');
  await expect(page.locator('[data-o="label"]')).toHaveText('Your TFSA room for 2027');
  await expect(page.locator('[data-o="room"]')).toHaveText('$116,500');
  // No 2028 limit is published yet, so there is no "On January 1" line
  await expect(page.locator('[data-o="sum"]')).not.toContainText('On January 1');
  // What came out in 2026 is now an earlier year's withdrawal, and counts as room again
  await page.locator('details.tool-more summary').click();
  await expect(page.locator('label[for="x-out"]')).toContainText('before 2027');
  await expect(page.locator('label[for="x-out-now"]')).toContainText('Taken out so far in 2027');
  await page.locator('#x-in').fill('20000');
  await page.locator('#x-out').fill('5000');
  await expect(page.locator('[data-o="room"]')).toHaveText('$101,500'); // 116,500 + 5,000 − 20,000
  // Someone who came to Canada in 2027 has that year's $7,500
  await page.locator('#x-in').fill('');
  await page.locator('#x-out').fill('');
  await page.locator('#x-since').selectOption('2027');
  await expect(page.locator('[data-o="room"]')).toHaveText('$7,500');
});

test('a clock years ahead never goes past the last published limit', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2029-06-01T10:00:00'));
  await page.goto('/tfsa-calculator/');
  await page.locator('#x-born').fill('1990');
  await expect(page.locator('[data-o="label"]')).toHaveText('Your TFSA room for 2027');
  await expect(page.locator('[data-o="room"]')).toHaveText('$116,500');
});

// v11 (from the v6 QA): the FAQ's "Keep going" links come after the questions for the keyboard,
// and on wide screens still sit under the heading, left of the questions
test('the FAQ questions take focus before the "Keep going" links, which stay beside them on wide screens', async ({ page }) => {
  await page.goto('/fhsa-calculator/');
  const faq = page.locator('.faq');
  const firstQ = faq.locator('summary').first();
  const more = faq.locator('.faq-more a').first();
  await expect(more).toBeAttached();
  const questionsFirst = await faq.evaluate((el) => {
    const q = el.querySelector('summary')!, a = el.querySelector('.faq-more a')!;
    return !!(q.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  expect(questionsFirst).toBe(true);
  const [h, q, a, lastQ] = await Promise.all([faq.locator('h2').boundingBox(), firstQ.boundingBox(), more.boundingBox(), faq.locator('summary').last().boundingBox()]);
  if ((page.viewportSize()?.width ?? 0) > 860) {
    expect(a!.x + a!.width).toBeLessThan(q!.x); // left of the questions
    expect(a!.y).toBeGreaterThan(h!.y + h!.height - 1); // under the heading
    expect(a!.y).toBeLessThan(lastQ!.y + lastQ!.height); // not pushed below the list
  } else {
    expect(a!.y).toBeGreaterThan(lastQ!.y); // after the questions on phones
  }
});

// v11 (from the v6 QA): the refund example's "Tax already taken off" belongs to the example's pay.
// Someone who types their own pay must not be shown a refund worked out from it.
test('typing your own pay on the refund page clears the example tax taken off, and nothing else does', async ({ page }) => {
  await page.goto('/tax-refund/');
  const pay = page.locator('#f-employment'), taken = page.locator('#f-withheld');
  await expect(taken).toHaveValue('14,000');
  await expect(page.locator('[data-o="label"]')).toHaveText('Estimated refund');
  await pay.fill('50000');
  await expect(taken).toHaveValue('');
  await expect(page.locator('[data-o="label"]')).toHaveText('Income tax for 2026');
  await expect(page.locator('[data-o="sub"]')).toContainText('Add the tax already taken off your pay');
  // Their own figure stays when they change their pay again
  await taken.fill('9000');
  await expect(page.locator('[data-o="label"]')).toHaveText(/Estimated (refund|balance owing)/);
  await pay.fill('52000');
  await expect(taken).toHaveValue('9,000'); // grouped when the field is left
  // Typing the tax taken off first keeps it too
  await page.goto('/tax-refund/');
  await taken.fill('11000');
  await pay.fill('60000');
  await expect(taken).toHaveValue('11,000');
});

// v11 QA: "Forget it" is small text, but its tap area is 44px tall
test('the "Forget it" button has a 44px tap area', async ({ page }) => {
  await page.goto('/take-home-pay/');
  await page.locator('#t-salary').fill('120000');
  await page.locator('#t-salary').blur();
  await page.goto('/tax-refund/');
  const forget = page.locator('[data-forget]');
  await expect(forget).toBeVisible();
  await forget.scrollIntoViewIfNeeded(); // the browser only reports what is under a point on screen
  const hit = await forget.evaluate((el) => {
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2;
    const at = (y: number) => document.elementFromPoint(x, y) === el;
    return { above: at(r.top - 10), below: at(r.bottom + 10), h: r.height };
  });
  expect(hit).toMatchObject({ above: true, below: true });
  expect(hit.h + 24).toBeGreaterThanOrEqual(44);
  await forget.click();
  await expect(page.locator('#f-withheld')).toHaveValue('14,000');
});

// v11 (measured): every province page links to the TFSA and capital gains calculators; three guides
// link to the TFSA calculator from words they already had
test('the TFSA and capital gains calculators are linked from the province pages and the guides', async ({ page }) => {
  await page.goto('/ontario/');
  await expect(page.locator('.faq-more a[href="/tfsa-calculator/"]')).toHaveText('TFSA room calculator');
  await expect(page.locator('main a[href="/capital-gains/"]')).toContainText('capital gains calculator');
  await expect(page.locator('main')).toContainText('estimates the tax on the gain in Ontario');
  for (const [path, words] of [['/blog/how-to-reduce-taxes-canada/', 'unused room from earlier years'], ['/blog/rrsp-deadline/', 'A TFSA can be the better start'], ['/blog/rrsp-tax-refund/', 'start with a TFSA']]) {
    await page.goto(path);
    await expect(page.locator('main a[href="/tfsa-calculator/"]', { hasText: words }), path).toHaveCount(1);
  }
});

// v11 (axe, every rule): a table that can scroll is a labelled region the keyboard can reach
test('every table that can scroll can take keyboard focus and has a name', async ({ page }) => {
  for (const path of ['/blog/how-to-reduce-taxes-canada/', '/blog/marginal-tax-rate-explained/', '/blog/rrsp-vs-fhsa/', '/blog/tax-brackets-canada-2026/']) {
    await page.goto(path);
    const wraps = page.locator('.table-wrap');
    const n = await wraps.count();
    expect(n, path).toBeGreaterThan(0);
    for (let i = 0; i < n; i++) {
      await expect(wraps.nth(i), path).toHaveAttribute('tabindex', '0');
      await expect(wraps.nth(i), path).toHaveAttribute('aria-label', /\S/);
    }
  }
});

// v11: every guide tells search engines when it was first published (from git: 06041e1, b0b513d, and the 2026-12-02 guides)
test('every guide has a datePublished no later than its dateModified', async ({ page }) => {
  await page.goto('/blog/');
  const guides = await page.locator('main a[href^="/blog/"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')))].filter((h) => h !== '/blog/'));
  expect(guides.length).toBeGreaterThanOrEqual(9);
  for (const g of guides) {
    await page.goto(g!);
    const art = await page.locator('script[type="application/ld+json"]').evaluateAll((ss) => ss.flatMap((s) => { const j = JSON.parse(s.textContent!); return Array.isArray(j) ? j : [j]; }).find((o) => o['@type'] === 'Article'));
    expect(art?.datePublished, g!).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(art.datePublished <= art.dateModified, g!).toBe(true);
  }
});

// v11, fourth batch (tax-accuracy-reviewer, 2026-12-08): FHSA room starts in the year the account is opened,
// so from January 1 someone without one has $8,000 for the new year, not for 2026. The room card follows the
// visitor's clock like the TFSA calculator, at most one year past the site's tax year.
// Figures (CRA "Contributing to your FHSA"; src/lib/fhsa.ts): $8,000 a year, carry-forward up to $8,000.
test.describe('the FHSA room card follows the year', () => {
  test('in December it answers for 2026', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-20T10:00:00'));
    await page.goto('/fhsa-calculator/');
    const room = page.locator('#room');
    await expect(room.locator('.slip-label')).toHaveText('Your 2026 FHSA room');
    await expect(page.locator('#r-opened')).toHaveValue('2026');
    await expect(page.locator('#r-opened option[value="2027"]')).toHaveCount(0);
    await expect(room.locator('[data-room-out]')).toHaveText('$8,000');
    await expect(room.locator('[data-room-detail]')).toContainText('$8,000 for 2026.');
    // What already went in this year is asked for, and taken off (S2-T05; more in session2-wave.spec.ts)
    await expect(page.locator('#r-dep-2026')).toBeVisible();
    await page.locator('#r-dep-2026').fill('5000');
    await expect(room.locator('[data-room-out]')).toHaveText('$3,000');
  });

  test('from January 1, 2027 it answers for 2027, and 2026 becomes a year already lived', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-01-04T10:00:00'));
    await page.goto('/fhsa-calculator/');
    const room = page.locator('#room');
    await expect(room.locator('.slip-label')).toHaveText('Your 2027 FHSA room');
    await expect(page.locator('#r-opened')).toHaveValue('2027');
    await expect(page.locator('#r-opened option').first()).toHaveText('2027 (or not opened yet)');
    await expect(page.locator('#r-opened option[value="2026"]')).toHaveText('2026');
    await expect(room.locator('[data-room-out]')).toHaveText('$8,000');
    await expect(room.locator('[data-room-detail]')).toContainText('$8,000 for 2027.');
    await expect(page.locator('#r-dep-2026')).toBeHidden();
    // Opened in 2026 with $3,000 in: $5,000 carries forward
    await page.locator('#r-opened').selectOption('2026');
    await expect(page.locator('#r-dep-2026')).toBeVisible();
    await page.locator('#r-dep-2026').fill('3000');
    await expect(room.locator('[data-room-out]')).toHaveText('$13,000');
    await expect(room.locator('[data-room-detail]')).toContainText('$8,000 for 2027 + $5,000 carried forward');
    await expect(room.locator('[data-room-detail]')).toContainText('$37,000 of your $40,000 lifetime limit is left');
    // Opened in 2025, $8,000 in that year, nothing in 2026: $8,000 carries into 2027
    await page.locator('#r-opened').selectOption('2025');
    await page.locator('#r-dep-2025').fill('8000');
    await page.locator('#r-dep-2026').fill('0');
    await expect(room.locator('[data-room-out]')).toHaveText('$16,000');
    await expect(room.locator('[data-room-detail]')).toContainText('$32,000 of your $40,000 lifetime limit is left');
  });

  test('a clock years ahead stops one year past the site\'s tax year', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2029-06-01T10:00:00'));
    await page.goto('/fhsa-calculator/');
    await expect(page.locator('#room .slip-label')).toHaveText('Your 2027 FHSA room');
    await expect(page.locator('#r-opened option[value="2028"]')).toHaveCount(0);
  });
});

test('the RRSP deadline answer counts undeducted deposits from January 1, 2026', async ({ page }) => {
  await page.goto('/rrsp-calculator/');
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.join('')).toContain('from January 1, 2026 to March 1, 2027 that you haven’t deducted on your 2025 return');
  expect(ld.join('')).not.toContain('March 3, 2026');
});
