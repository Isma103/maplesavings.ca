import { test, expect } from '@playwright/test';
import { RATES_CHECKED } from '../src/lib/tax/params';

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
  await expect(step.locator('h2')).toHaveText('Opening a TFSA');
  await expect(step.locator('[data-next-note]')).toBeHidden();
  // Turning 18 this year can mean 17 today, and some provinces sign at 19: the step says so (tax review)
  await born.fill('2008');
  await expect(step.locator('h2')).toHaveText('A TFSA can be opened once you can sign a contract');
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

// v10: a province page with nothing contributed shows what an example RRSP deposit would save at the visitor's income
test('a province page shows a labelled example saving until a contribution is typed @webkit', async ({ page, request }) => {
  // The page as crawlers get it: the same title and headline as before, and the card's heading (plain information since 2026-12-14)
  const html = await (await request.get('/ontario/')).text();
  expect(html).toContain('<title>Ontario Income Tax Calculator 2026 | MapleSavings</title>');
  expect(html).toContain('What makes the deduction count');
  expect(html).not.toContain('Example: $');

  await page.goto('/ontario/');
  const cta = page.locator('[data-cta]');
  const title = cta.locator('h2');
  await expect(title).toHaveText(/^Example: \$5,000 into an RRSP would (take about \$[\d,]+ off this tax|save about \$[\d,]+ in tax, at 2026 rates)$/);
  await expect(cta).toContainText('You haven’t entered a contribution, so this uses $5,000 as an example.');
  await expect(cta).toContainText('It needs $5,000 of RRSP room');
  await expect(cta).toContainText('line 20800');
  await expect(cta).not.toContainText('line 214');
  expect((await cta.locator('[data-try]').boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(cta).toContainText('This is our referral link');
  await expect(cta.locator('a[href*="wealthsimple.com/invite"]')).toHaveText('Open an RRSP at Wealthsimple');
  await expect(page.locator('.res-save')).toBeHidden(); // still no saving in the answer itself
  const shown = (await title.textContent())!.match(/about (\$[\d,]+)/)![1];

  // A lower income gets a smaller example, and a very low one gets none
  await page.locator('#c-income').fill('38000');
  await expect(title).not.toContainText('$5,000');
  await page.locator('#c-income').fill('12000');
  await expect(title).not.toContainText('Example');
  await page.locator('#c-income').fill('60000');
  await expect(title).toContainText(shown);

  // "Try your own amount" opens the fold on the RRSP field; the same deposit gives the same figure in the answer
  await cta.locator('[data-try]').click();
  const rrsp = page.locator('#c-rrsp');
  await expect(rrsp).toBeFocused();
  await rrsp.fill('5000');
  await expect(page.locator('.res-save')).toBeVisible();
  await expect(page.locator('[data-out="savings"]')).toHaveText(shown);
  await expect(title).not.toContainText('Example');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('the example on a province page follows the province and the income', async ({ page }) => {
  await page.goto('/quebec/');
  const title = page.locator('[data-cta] h2');
  await page.locator('#c-income').fill('30000');
  await expect(title).toHaveText(/^Example: \$2,000 into an RRSP would /);
  // Quebec has its own return, and part of the saving is claimed there
  await expect(page.locator('[data-cta]')).toContainText('line 214 of your Québec return');
  // Hand-checked by the tax review: 2,000 × (14% × 0.835 + 14%) = $513.80
  if (await title.textContent().then((t) => t!.includes('off this tax'))) await expect(title).toContainText('$514');
  // The account calculators are not province pages: they open on their own example amount, never this card
  await page.goto('/rrsp-calculator/');
  await expect(page.locator('[data-cta] h2')).not.toContainText('into an RRSP would');
  await expect(page.locator('[data-cta]')).not.toContainText('You haven’t entered a contribution');
});

// v10: the guides' deadline sentences stay true after the day passes, and say who can open each account
test('the two account guides state the FHSA rule, not a date still to come', async ({ page }) => {
  await page.goto('/blog/rrsp-vs-fhsa/');
  const a = page.locator('main');
  await expect(a).toContainText('can be deducted that year or later, never the year before');
  await expect(a).toContainText('19 in the provinces and territories where that is the age of majority');
  await expect(a).toContainText('any yearly repayment you miss is added to your income');
  await expect(a).not.toContainText('open to everyone');
  await expect(a).not.toContainText('must be made by December 31, 2026');
  // The same answer reaches search engines
  const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
  expect(ld).toContain('can be deducted only for the year it is made in or a later year');
  expect(ld).not.toContain('must be made by December 31, 2026');
  await page.goto('/blog/how-to-reduce-taxes-canada/');
  await expect(a).toContainText('a deposit made after December 31 counts toward the next year');
  await expect(a).not.toContainText('must be made by December 31, 2026');
  await expect(a).not.toContainText('Adult Canadian residents');
});

// v10: the closing band no longer offers a TFSA as a deduction; province pages say an FHSA deposit saves
// the same as the RRSP column; every tax result says when its rates were checked; the "more" lists link onward
test('closing band, FHSA line, rates date and onward links say what is true', async ({ request }) => {
  const get = async (p: string) => (await request.get(p)).text();
  const on = await get('/ontario/');
  expect(on).toContain('A TFSA is for anything: it gives no deduction, but what it earns is generally not taxed in Canada');
  expect(on).not.toContain('Open an RRSP, FHSA or TFSA online');
  expect(on).toContain('$1,000 put into an FHSA and claimed on your 2026 tax return saves the same tax as the “$1,000 RRSP saves” column shows');
  expect(on).toContain('up to $8,000 a year and $40,000 in total');
  expect(on).toContain('Saving for a first home? FHSA calculator');
  expect(on).toContain('href="/blog/marginal-tax-rate-explained/"');
  for (const p of ['/take-home-pay/', '/tax-refund/', '/capital-gains/', '/rrsp-calculator/']) {
    expect(await get(p), p).toMatch(new RegExp(`checked <time[^>]*>${RATES_CHECKED}</time>`));
  }
  expect(await get('/investment-calculator/')).toContain('Capital gains tax outside a TFSA or RRSP');
  expect(await get('/take-home-pay/')).toContain('See what regular savings could grow to');
  expect(await get('/fhsa-calculator/')).toContain('Not sure the FHSA comes first? Build my plan');
});

// v10, from the first-time-visitor walk: say what each account is where a page first names it, give the
// first-home card a way forward, answer the couple's question, and tell someone with no T4 where to look
test('province page: the RRSP is defined in the example, and the first-home card turns the FHSA on here @webkit', async ({ page }) => {
  await page.goto('/bc/');
  const cta = page.locator('[data-cta]');
  await expect(cta).toContainText('An RRSP (Registered Retirement Savings Plan) is a retirement savings account');
  await page.locator('[data-insights-fold] > summary').click();
  const card = page.locator('[data-insights] .insight', { hasText: 'Buying a first home?' });
  await expect(card.locator('h3')).toContainText('An FHSA (First Home Savings Account) gives the same deduction');
  const go = card.locator('[data-turn-fhsa]');
  expect((await go.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await go.click();
  await expect(page.locator('input[name="fhsaOn"]')).toBeChecked();
  await expect(page.locator('#c-fhsa')).toBeFocused();
  // Still the page's example until the visitor types: the heading says so
  await expect(page.locator('[data-out="ctaTitle"]')).toHaveText(/^Example: \$8,000 in an FHSA by December 31, 2026 cuts 2026 tax by about \$[\d,]+$|^An FHSA deposit made now counts for 2027$/);
  await expect(page.locator('[data-insights]')).not.toContainText('Buying a first home?');
});

test('the FHSA calculator answers couples, the refund page says where to look without a T4, the guide answers first', async ({ page, request }) => {
  const fhsa = await (await request.get('/fhsa-calculator/')).text();
  expect(fhsa).toContain('We’re buying a home together. Can we each have an FHSA?');
  await page.goto('/tax-refund/');
  await expect(page.locator('#f-withheld-t4')).toContainText('No T4 yet?');
  await expect(page.locator('label[for="f-withheld"]')).toContainText('in Quebec, add RL-1 box E');
  await expect(page.locator('#f-withheld')).toHaveAttribute('aria-describedby', 'f-withheld-t4');
  await page.goto('/blog/rrsp-vs-fhsa/');
  const short = page.locator('main blockquote').first();
  await expect(short).toContainText('The short answer.');
  await expect(short.locator('a[href="/#plan"]')).toBeVisible();
  const box = await short.boundingBox();
  const firstH2 = await page.locator('main h2').first().boundingBox();
  expect(box!.y).toBeLessThan(firstH2!.y);
});

// v10: "is it safe?" answered at the click: the plan's Wealthsimple questions beside every next-step button
for (const path of ['/take-home-pay/', '/fhsa-calculator/', '/ontario/', '/blog/rrsp-vs-fhsa/']) {
  test(`${path}: "Questions about Wealthsimple" opens beside the next-step button`, async ({ page }) => {
    await page.goto(path);
    const card = page.locator(path === '/fhsa-calculator/' || path === '/ontario/' ? '[data-cta]' : '[data-next-step]');
    const fold = card.locator('details.ws-q');
    await expect(fold).toHaveCount(1);
    await expect(fold.locator('dd').first()).toBeHidden();
    await fold.locator('summary').click();
    await expect(fold).toContainText('you choose the account there');
    await expect(fold).toContainText('Canadian Investor Protection Fund');
    await expect(fold).toContainText('Do I have to use Wealthsimple?');
    expect((await fold.locator('summary').boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

// The same referral for someone who signs up in the Wealthsimple app: the code from the link, beside every button
for (const path of ['/', '/take-home-pay/', '/fhsa-calculator/', '/ontario/', '/blog/rrsp-vs-fhsa/']) {
  test(`${path}: the referral code sits beside the button and matches the link`, async ({ page }) => {
    await page.goto(path);
    const area = page.locator(path === '/' ? '.plan-act' : path === '/fhsa-calculator/' || path === '/ontario/' ? '[data-cta]' : '[data-next-step]');
    const href = await area.locator('a[href*="wealthsimple.com/invite/"]').first().getAttribute('href');
    const code = href!.split('/').pop()!;
    expect(code).toMatch(/^[A-Z0-9]{6}$/);
    await expect(area.locator('.ref-code')).toHaveText(code);
    await expect(area.locator('.ref-app')).toContainText('Using the Wealthsimple app instead of our link?');
    // In the app's own order (Wealthsimple, "Confirm your referral"), with when it can still be entered
    await expect(area.locator('.ref-app')).toContainText('(gift icon, Invite friends, Enter referral code), before your first deposit or within 7 days after it.');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test('the disclosure page and the Wealthsimple questions explain when the code can be entered', async ({ page }) => {
  await page.goto('/disclosure/');
  await expect(page.locator('main')).toContainText('in the Wealthsimple app before their first deposit or within 7 days after it');
  await page.goto('/take-home-pay/');
  const fold = page.locator('[data-next-step] details.ws-q');
  await fold.locator('summary').click();
  await expect(fold).toContainText('Can I sign up in the Wealthsimple app instead?');
  await expect(fold).toContainText('before your first deposit or within 7 days after it');
  await expect(fold).toContainText('ask Wealthsimple’s support');
});
