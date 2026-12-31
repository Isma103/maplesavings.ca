import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { planView, type ViewInput } from '../src/lib/plan-view';

const fmt = (n: number) => `$${Math.round(n).toLocaleString('en-CA')}`;
const PAGES = ['/', '/rrsp-calculator/', '/fhsa-calculator/', '/tfsa-calculator/', '/ontario/', '/quebec/', '/take-home-pay/', '/tax-refund/', '/capital-gains/', '/investment-calculator/', '/blog/', '/blog/rrsp-vs-fhsa/', '/methodology/', '/disclosure/', '/privacy/'];
const EXAMPLE: ViewInput = { goal: 'home', ownedRecently: false, income: 60000, province: 'ON', amount: 2400, cadence: 'month', entered: 200 };

/** Open the closed fold a control sits in, as a visitor would (the plan's room question and growth picture, a calculator's details). */
async function reveal(page: Page, id: string) {
  const fold = page.locator('details', { has: page.locator(id) }).first();
  if (await fold.count() && (await fold.getAttribute('open')) === null) await fold.locator('summary').first().click();
}
/** Type into one of the sentence's money words and leave it, the way a visitor would. */
async function say(page: Page, id: string, value: string) {
  if (id.startsWith('#r-')) await reveal(page, id);
  await page.locator(id).fill(value);
  await page.locator(id).blur();
}

test.describe('the planner', () => {
  test('opens with a complete example plan before any input, marked as an example', async ({ page }) => {
    await page.goto('/');
    await page.locator('#s-province').selectOption('ON');
    const v = planView(EXAMPLE);
    await expect(page.locator('[data-s="title"]')).toHaveText('This plan starts with an FHSA');
    await expect(page.locator('[data-s="big"]')).toHaveText(fmt(v.plan.leadSave));
    await expect(page.locator('[data-planner]')).toHaveAttribute('data-world', 'sun');
    // The worked sum on screen: put in, minus tax no longer paid, equals the cost
    const cells = await page.locator('[data-s="sum"] dd').allTextContents();
    expect(cells).toEqual(['$2,400', `−${fmt(v.plan.leadSave)}`, fmt(2400 - v.plan.leadSave)]);
  });

  test('first-home saver: FHSA plan with the engine’s saving, sponsored referral link, inputs kept in the fragment', async ({ page, isMobile }) => {
    await page.goto('/');
    // The plan says it is an example until something is changed: a hint on a phone, a stamp on a desktop
    const example = page.locator(isMobile ? '[data-hint]' : '[data-stamp]');
    await expect(example).toBeVisible();
    await say(page, '#s-income', '75000');
    await page.locator('#s-province').selectOption('ON');
    await page.locator('#s-cadence').selectOption('year');
    await say(page, '#s-amount', '5000');
    const v = planView({ goal: 'home', ownedRecently: false, income: 75000, province: 'ON', amount: 5000, cadence: 'year', entered: 5000 });
    await expect(page.locator('[data-s="title"]')).toHaveText('This plan starts with an FHSA');
    await expect(page.locator('[data-s="big"]')).toHaveText(fmt(v.plan.leadSave));
    await expect(example).toBeHidden();
    const cta = page.locator('[data-r-cta]');
    await expect(cta).toHaveAttribute('rel', /sponsored/);
    await expect(cta).toHaveAttribute('href', 'https://www.wealthsimple.com/invite/E7IMSP');
    // Inputs never reach a server: the detailed link carries them in the fragment only
    await expect(page.locator('[data-r-detail]')).toHaveAttribute('href', /^\/fhsa-calculator\/#/);
  });

  test('retirement saver: RRSP on its own colour, conditional until the limit is entered, capped once it is', async ({ page }) => {
    await page.goto('/');
    await page.locator('#s-goal').selectOption('retire');
    await say(page, '#s-income', '120000');
    await page.locator('#s-province').selectOption('ON');
    await page.locator('#s-cadence').selectOption('year');
    await say(page, '#s-amount', '6000');
    await expect(page.locator('[data-s="title"]')).toHaveText('This plan starts with an RRSP');
    await expect(page.locator('[data-planner]')).toHaveAttribute('data-world', 'pine');
    await expect(page.locator('[data-owned]')).toBeHidden();
    await expect(page.locator('[data-s="bigNote"]')).toContainText('RRSP room');
    await say(page, '#r-rrsp', '2500');
    await expect(page.locator('[data-s="sum"] dd').first()).toHaveText('$2,500');
    await expect(page.locator('[data-s="extras"]')).toContainText('The other $3,500');
    await expect(page.locator('[data-s="bigNote"]')).not.toContainText('RRSP room');
  });

  test('flexible saver: TFSA, zero tax on growth, and a room estimate from a birth year', async ({ page }) => {
    await page.goto('/');
    await page.locator('#s-goal').selectOption('flex');
    await expect(page.locator('[data-s="title"]')).toHaveText('This plan starts with a TFSA');
    await expect(page.locator('[data-planner]')).toHaveAttribute('data-world', 'lake');
    // The headline is what goes in ($200 a month), and the note says there is no tax break today
    await expect(page.locator('[data-s="bigLabel"]')).toHaveText('Into your TFSA each year');
    await expect(page.locator('[data-s="big"]')).toHaveText('$2,400');
    await expect(page.locator('[data-s="bigNote"]')).toContainText('No tax break today');
    await expect(page.locator('[data-s="growCaveat"]')).toContainText('never guaranteed');
    await say(page, '#r-born', '1998');
    await expect(page.locator('[data-s="tfsaRoom"]')).toContainText('$68,000');
  });

  test('someone who has lived in a home they or a partner owned is not sent to an FHSA', async ({ page }) => {
    await page.goto('/');
    await page.locator('#s-owned').selectOption('yes');
    await expect(page.locator('[data-s="title"]')).toHaveText('This plan starts with a TFSA');
    await expect(page.locator('[data-s="whyMore"]')).toBeVisible();
    await expect(page.locator('[data-s="whyMore"]')).toContainText('isn’t open to you');
  });

  test('keyboard: “48k” and Enter set the income, and the plan is announced', async ({ page }) => {
    await page.goto('/');
    await page.locator('#s-income').focus();
    await page.keyboard.type('48k');
    await page.keyboard.press('Enter');
    await expect(page.locator('#s-income')).toHaveValue('48,000');
    await expect(page.locator('[data-s="announce"]')).toContainText('This plan starts with');
    // An amount of zero is allowed and does not break the page
    await say(page, '#s-amount', '0');
    await expect(page.locator('[data-s="big"]')).toHaveText('$0');
  });

  test('a shared link reopens the same plan', async ({ page }) => {
    await page.goto('/#g=retire&o=no&i=120000&p=AB&a=500&c=month');
    await expect(page.locator('#s-income')).toHaveValue('120,000');
    await expect(page.locator('#s-province')).toHaveValue('AB');
    await expect(page.locator('[data-s="title"]')).toHaveText('This plan starts with an RRSP');
  });

  test('the TFSA plan’s growth figure is reproduced by the investment calculator it links to', async ({ page }) => {
    await page.goto('/');
    await page.locator('#s-goal').selectOption('flex');
    await page.locator('#s-province').selectOption('ON');
    const mid = await page.locator('[data-s="gMid"]').textContent();
    await page.locator('[data-r-detail]').click();
    await expect(page).toHaveURL(/\/investment-calculator\/#/);
    await expect(page.locator('[data-o="value"]')).toHaveText(mid!);
  });

  // Reported 2026-12-02: "$8,000 a year for 10 years is $80,000 from you" in an account that holds $40,000.
  test('the FHSA growth picture stops adding money at the $40,000 lifetime limit, and says so above the chart @webkit', async ({ page }) => {
    await page.goto('/');
    await page.locator('#s-province').selectOption('ON');
    await page.locator('#s-cadence').selectOption('year');
    await say(page, '#s-amount', '8000');
    const text = page.locator('[data-s="growLead"]'); // the sentence above the chart
    const why = page.locator('[data-s="growWhy"]');   // the rule, shown only when a limit shaped the figures
    const put = page.locator('[data-s="gDeposits"]');
    await reveal(page, '[data-horizons]');
    // 3 years: the plain sum. 5 years: exactly the limit. 10 years: the deposits stop at year 5.
    await page.locator('[data-horizons] button[data-h="3"]').click();
    await expect(text).toHaveText('$8,000 a year for 3 years is $24,000 from you.');
    await expect(why).toBeHidden();
    await expect(put).toHaveText('$24,000');
    await page.locator('[data-horizons] button[data-h="5"]').click();
    await expect(text).toHaveText('$8,000 a year for 5 years is $40,000 from you, the most an FHSA takes in a lifetime.');
    await expect(put).toHaveText('$40,000');
    await page.locator('[data-horizons] button[data-h="10"]').click();
    await expect(text).toHaveText('$8,000 a year is $40,000 from you by year 5.');
    await expect(why).toHaveText('That is the FHSA’s lifetime limit, so the deposits stop there and the money keeps growing. What you save after year 5 would go in another account.');
    await expect(put).toHaveText('$40,000');
    const v = planView({ goal: 'home', ownedRecently: false, income: 60000, province: 'ON', amount: 8000, cadence: 'year', entered: 8000, horizon: 10 });
    await expect(page.locator('[data-s="gMid"]')).toHaveText(fmt(v.growth.projection.mid));
    // What it could grow to is in the legend, once, with the same figures the chart draws
    await expect(page.locator('.grow-key')).toContainText('If it earned 5% a year');
    await expect(page.locator('[data-s="gRange"]')).toHaveText(`${fmt(v.growth.projection.low)} to ${fmt(v.growth.projection.high)}`);
    await expect(page.locator('.plan-grow')).not.toContainText('it would be about');
    for (const wrong of ['$80,000', '$100,623']) await expect(page.locator('#your-plan')).not.toContainText(wrong);
    // The line of what was put in is flat once the deposits stop: its last two points share a height
    const d = (await page.locator('[data-g="deposits"]').getAttribute('d'))!;
    const ys = d.split(/[ML]/).filter(Boolean).map((pt) => Number(pt.trim().split(' ')[1]));
    expect(ys.at(-1)).toBe(ys.at(-2));
    expect(ys.at(-1)).toBe(ys[5]);
    // More than $8,000 a year: only the FHSA's share is counted, at every horizon
    await page.locator('#s-cadence').selectOption('month');
    await say(page, '#s-amount', '1500');
    for (const [h, total] of [['3', '$24,000'], ['5', '$40,000'], ['10', '$40,000']]) {
      await page.locator(`[data-horizons] button[data-h="${h}"]`).click();
      await expect(put, `${h} years`).toHaveText(total);
      await expect(text).toContainText('Of your $1,500 a month, an FHSA takes $8,000 a year:');
    }
  });

  test('the FHSA and RRSP calculators the plan links to show the plan’s own saving', async ({ page }) => {
    await page.goto('/');
    await page.locator('#s-province').selectOption('ON');
    await say(page, '#s-income', '75000');
    await say(page, '#s-amount', '900'); // $10,800 a year: more than a new FHSA takes
    // The figure counts up on screen, so wait for the engine's own value before reading it
    const fhsaPlan = planView({ goal: 'home', ownedRecently: false, income: 75000, province: 'ON', amount: 10800, cadence: 'month', entered: 900 });
    await expect(page.locator('[data-s="big"]')).toHaveText(fmt(fhsaPlan.plan.leadSave));
    const fhsa = fmt(fhsaPlan.plan.leadSave);
    await expect(page.locator('[data-s="sum"] dd').first()).toHaveText('$8,000');
    await page.locator('[data-r-detail]').click();
    await expect(page).toHaveURL(/\/fhsa-calculator\/#/);
    await expect(page.locator('[data-out="savings"]')).toHaveText(fhsa);
    await expect(page.locator('#c-fhsa')).toHaveValue('8,000');
    await page.goto('/');
    await page.locator('#s-goal').selectOption('retire');
    await say(page, '#s-income', '120000');
    const rrspPlan = planView({ goal: 'retire', income: 120000, province: 'ON', amount: 10800, cadence: 'month', entered: 900 });
    await expect(page.locator('[data-s="title"]')).toHaveText('This plan starts with an RRSP');
    await expect(page.locator('[data-s="big"]')).toHaveText(fmt(rrspPlan.plan.leadSave));
    const rrsp = fmt(rrspPlan.plan.leadSave);
    await page.locator('[data-r-detail]').click();
    await expect(page).toHaveURL(/\/rrsp-calculator\/#/);
    await expect(page.locator('[data-out="savings"]')).toHaveText(rrsp);
  });

  test('a TFSA plan counts only room it can see: this year’s new room, then the rest once the birth year is given', async ({ page }) => {
    // The plan counts room for the calendar year (2027 from January 1): these are 2026's figures
    await page.clock.setFixedTime(new Date('2026-12-08T10:00:00'));
    await page.goto('/');
    await page.locator('#s-goal').selectOption('flex');
    await say(page, '#s-amount', '1500');
    await expect(page.locator('[data-s="sum"] dt').first()).toHaveText('Into your TFSA this year');
    await expect(page.locator('[data-s="sum"] dd').first()).toHaveText('$7,000');
    await expect(page.locator('[data-s="extras"]')).toContainText('The other $11,000');
    await expect(page.locator('[data-s="growLead"]')).toHaveText('This picture puts in $7,000 this year and $7,500 a year after that: $74,500 from you over 10 years.');
    await expect(page.locator('[data-s="growWhy"]')).toContainText('the plan can’t count it without the year you were born');
    await expect(page.locator('#your-plan')).not.toContainText('$180,000');
    // A picture with a room limit is not sent to the growth calculator, which knows nothing about room
    await expect(page.locator('[data-r-detail]')).toHaveAttribute('href', '/tfsa-calculator/');
    await say(page, '#r-born', '1998');
    await expect(page.locator('[data-s="sum"] dd').first()).toHaveText('$18,000');
    await expect(page.locator('[data-s="growLead"]')).toContainText('fits for the first 5 years');
    await expect(page.locator('[data-s="growWhy"]')).toContainText('If you’ve lived in Canada since 2016 and never put money in a TFSA');
    await expect(page.locator('[data-s="gDeposits"]')).toHaveText('$135,500');
  });

  test('an RRSP plan bigger than the room a salary creates is counted at that room after the first year', async ({ page }) => {
    await page.goto('/');
    await page.locator('#s-goal').selectOption('retire');
    await page.locator('#s-province').selectOption('ON');
    await say(page, '#s-income', '60000');
    await say(page, '#s-amount', '1500');
    await expect(page.locator('[data-s="title"]')).toHaveText('This plan starts with an RRSP');
    await expect(page.locator('[data-s="growLead"]')).toContainText('$18,000 this year, if you have the room, and $10,800 a year after that: $223,200 from you over 20 years');
    await expect(page.locator('[data-s="growWhy"]')).toContainText('18% of what you earned the year before');
    await expect(page.locator('[data-s="gDeposits"]')).toHaveText('$223,200');
    await expect(page.locator('#your-plan')).not.toContainText('$360,000');
  });

  test('works with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.locator('#s-goal').selectOption('retire');
    await say(page, '#s-income', '130000');
    await expect(page.locator('[data-planner]')).toHaveAttribute('data-world', 'pine');
  });
});

test('the first desktop screen keeps the landscape: the hills, the sentence and the answer', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop layout');
  await page.goto('/');
  const viewport = page.viewportSize()!;
  const hills = await page.locator('.hero .hills').boundingBox();
  expect(hills!.y, 'the hills start well above the fold').toBeLessThan(viewport.height - 150);
  const frame = await page.locator('.hero .frame').boundingBox();
  expect(frame!.y + frame!.height, 'the whole landscape fits the first screen').toBeLessThanOrEqual(viewport.height);
  for (const sel of ['h1', '#s-goal', '[data-s="title"]', '[data-s="big"]', '.pb-more']) {
    const box = await page.locator(sel).boundingBox();
    expect(box!.y + box!.height, sel).toBeLessThanOrEqual(viewport.height);
  }
  // The plan is its own section below, reached from the card
  await page.locator('.pb-more').click();
  await expect(page.locator('#plan-h')).toBeInViewport();
  await expect(page.locator('#plan-h')).toHaveText('Your FHSA plan, step by step');
});

test('on a phone, "See how to start" lands with the button to open the account on the screen, in both languages @webkit', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone layout');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 664 }); // an iPhone with Safari's bars showing
  for (const path of ['/', '/fr/']) {
    await page.goto(path);
    await page.locator('.pb-more').click();
    await expect.poll(async () => { const b = (await page.locator('[data-r-cta]').boundingBox())!; return b.y > 0 && b.y + b.height <= 664; }, { message: path }).toBe(true);
  }
});

test('opening a fold under the plan never moves it, and the sum never covers it', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop layout');
  await page.goto('/');
  for (const sel of ['.plan-work', '[data-room-fold]', '.plan-grow']) {
    const head = page.locator(`${sel} > summary`);
    await head.scrollIntoViewIfNeeded();
    const before = (await head.boundingBox())!.y;
    await head.click();
    await expect(page.locator(sel)).toHaveAttribute('open', '');
    expect(Math.abs((await head.boundingBox())!.y - before), sel).toBeLessThan(2);
    const sum = (await page.locator('.plan-cost').boundingBox())!;
    expect(sum.y + sum.height, sel).toBeLessThanOrEqual((await page.locator('.plan-more').boundingBox())!.y);
  }
});

test('the longest province name fits the card on a phone', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone layout');
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await page.locator('#s-province').selectOption('NL');
    const card = (await page.locator('[data-planner]').boundingBox())!;
    for (const id of ['#s-province', '#s-goal', '#s-cadence', '#s-owned']) {
      const word = (await page.locator(id).locator('xpath=..').boundingBox())!;
      expect(word.x + word.width, `${id} at ${width}px`).toBeLessThanOrEqual(card.x + card.width - 8);
    }
  }
});

test('room fields: letters mean “not known”, and a typed zero can be corrected where it was typed', async ({ page }) => {
  await page.goto('/');
  await page.locator('#s-province').selectOption('ON');
  await say(page, '#r-fhsa', 'abc');
  await expect(page.locator('[data-s="title"]')).toHaveText('This plan starts with an FHSA');
  await expect(page.locator('#r-fhsa')).toHaveValue('');
  await say(page, '#r-fhsa', '0');
  await expect(page.locator('[data-s="title"]')).toHaveText('This plan starts with a TFSA');
  await expect(page.locator('#r-fhsa')).toBeVisible();
  await say(page, '#r-fhsa', '8000');
  await expect(page.locator('[data-s="title"]')).toHaveText('This plan starts with an FHSA');
});

test('an amount above the room is named for what goes in, and switching the unit keeps the amount', async ({ page }) => {
  await page.goto('/');
  await say(page, '#s-amount', '1000');
  await expect(page.locator('[data-s="sum"] dt').first()).toHaveText('Into your FHSA this year');
  await expect(page.locator('[data-s="sum"] dd').first()).toHaveText('$8,000');
  await expect(page.locator('[data-s="extras"]')).toContainText('The other $4,000');
  await page.locator('#s-cadence').selectOption('year');
  await say(page, '#s-amount', '1000');
  await page.locator('#s-cadence').selectOption('month');
  await expect(page.locator('#s-amount')).toHaveValue('83');
  await page.locator('#s-cadence').selectOption('year');
  await expect(page.locator('#s-amount')).toHaveValue('1,000');
  // A figure beyond the cap is shown as the figure the plan uses
  await say(page, '#s-income', '60000000000');
  await expect(page.locator('#s-income')).toHaveValue('5,000,000');
});

// The same class of mistake as the FHSA growth picture, on the calculators: a deposit bigger than
// an account takes in a year is never shown as a plain saving. It says what room it needs.
test('calculators say what a deposit needs when it is more than a year of room', async ({ page }) => {
  const type = async (sel: string, value: string) => { await page.locator(sel).fill(value); await page.locator(sel).blur(); };
  // FHSA: $8,000 for a new account, $16,000 at most with carried-forward room
  await page.goto('/fhsa-calculator/');
  await expect(page.locator('[data-note="fhsa"]')).toBeHidden();
  await type('#c-fhsa', '12000');
  await expect(page.locator('[data-note="fhsa"]')).toContainText('More than $8,000 only fits if your FHSA was open before this year');
  await expect(page.locator('[data-warn="fhsa"]')).toBeHidden();
  await page.locator('#c-fhsa').fill('20000');
  await expect(page.locator('[data-warn="fhsa"]')).toContainText('The most you can put in an FHSA in one year is $16,000');
  await expect(page.locator('[data-note="fhsa"]')).toBeHidden(); // one box per field: the warning replaces the note
  await page.locator('#c-fhsa').blur();
  await expect(page.locator('#c-fhsa')).toHaveValue('16,000');
  await expect(page.locator('[data-out="fhsaIn"]')).toHaveText('$16,000');
  // The reason the figure changed stays on screen until the field is edited again (QA, 2026-12-02)
  await expect(page.locator('[data-warn="fhsa"]')).toBeVisible();
  await type('#c-fhsa', '9000');
  await expect(page.locator('[data-warn="fhsa"]')).toBeHidden();
  await expect(page.locator('[data-note="fhsa"]')).toBeVisible();
  // Take-home pay: the RRSP line assumes room, and says when one year cannot create that much
  await page.goto('/take-home-pay/');
  await expect(page.locator('[data-rrsp-note]')).toBeHidden();
  await type('#t-salary', '150000');
  await page.locator('[data-fold] summary', { hasText: 'More options' }).click();
  await type('#t-rrsp', '5000');
  await expect(page.locator('[data-rrsp-note]')).toHaveText('Assumes $5,000 of RRSP room (the most you can put in and deduct). Your limit is on your latest Notice of Assessment from the CRA.');
  await type('#t-rrsp', '50000');
  await expect(page.locator('[data-rrsp-note]')).toContainText('One year adds $33,810 at most');
  await type('#t-rrsp', '500000');
  await expect(page.locator('[data-rrsp-note]')).toContainText('More than the salary above, so we’ve used $150,000.');
  // Refund estimator: FHSA above a year of room, and never more than the lifetime limit
  await page.goto('/tax-refund/');
  await page.locator('summary', { hasText: 'RRSP, FHSA and other deductions' }).click();
  await type('[data-f="fhsa"]', '12000');
  await expect(page.locator('[data-n="fhsa"]')).toContainText('More than $8,000 only fits with FHSA room you didn’t use in an earlier year ($16,000 in one year at most)');
  // FHSAs began in 2023, so $32,000 is the most anyone can have put in by the end of 2026
  await type('[data-f="fhsa"]', '32000');
  await expect(page.locator('[data-n="fhsa"]')).toContainText('More than $8,000 only fits');
  const capped = await page.locator('[data-o="owed"]').first().textContent();
  await type('[data-f="fhsa"]', '90000');
  await expect(page.locator('[data-n="fhsa"]')).toContainText('no one can have put more than $32,000 into one by the end of 2026');
  await expect(page.locator('[data-n="fhsa"]')).toContainText('so we’ve used $32,000.'); // the field still shows what was typed, so the note names the figure used
  await expect(page.locator('[data-n="fhsa"]')).toHaveClass(/field-warn/); // red: we changed the number that was typed
  await expect(page.locator('[data-o="owed"]').first()).toHaveText(capped!);
  await page.locator('#f-year').selectOption('2025');
  await expect(page.locator('[data-n="fhsa"]')).toContainText('more than $24,000 into one by the end of 2025');
  await page.locator('#f-year').selectOption('2026');
  await type('[data-f="rrsp"]', '40000');
  await expect(page.locator('[data-n="rrsp"]')).toContainText('One year adds $33,810 at most');
  await expect(page.locator('[data-n="rrsp"]')).toHaveClass(/field-note/); // grey: it rests on room we can't see
  // Capital gains: the combined RRSP or FHSA field
  await page.goto('/capital-gains/');
  await expect(page.locator('[data-rrsp-note]')).toBeHidden();
  await page.locator('[data-fold] summary').click();
  await type('#g-rrsp', '5000');
  await expect(page.locator('[data-rrsp-note]')).toContainText('Assumes you have the room');
  // The growth calculator says it does not check room
  await page.goto('/investment-calculator/');
  await expect(page.locator('.inv-out .slip-fine')).toContainText('It doesn’t check how much you can put into a registered account');
});

// v5 simplification: one next step, under the first stop of the route and before the growth picture
// (it used to sit after the chart, 4.9 phone screens down).
test('the plan leads to one next step: the button sits under the first step, before the growth picture', async ({ page }) => {
  await page.goto('/');
  const btn = (await page.locator('[data-r-cta]').boundingBox())!;
  const first = (await page.locator('[data-s="routeFirst"]').boundingBox())!;
  const rest = (await page.locator('[data-s="route"]').boundingBox())!;
  const grow = (await page.locator('.plan-grow').boundingBox())!;
  expect(btn.y).toBeGreaterThan(first.y);
  expect(btn.y).toBeLessThan(rest.y);
  expect(btn.y).toBeLessThan(grow.y);
  // The disclosure stays beside it, and the Wealthsimple questions are one tap away
  await expect(page.locator('.plan-act p[data-act-open]:not(.ref-app):not(.ref-terms)')).toContainText('Referral link: MapleSavings earns a bonus');
  await page.locator('.plan-act .ws-q summary').click();
  await expect(page.locator('.plan-act .ws-q')).toContainText('Is my money protected?');
});

test('a room figure that changes the account says so where it was typed, and the field stays to correct it', async ({ page }) => {
  await page.goto('/');
  const note = page.locator('[data-s="roomSwitch"]');
  await expect(note).toBeHidden();
  await say(page, '#r-fhsa', '0');
  await expect(note).toBeVisible();
  await expect(note).toContainText('now starts with a TFSA');
  await expect(note.locator('a[href="#plan"]')).toBeVisible();
  await expect(page.locator('#r-fhsa')).toBeVisible();
  // Clearing it brings the FHSA back, and the note follows
  await say(page, '#r-fhsa', '');
  await expect(note).toContainText('now starts with an FHSA');
  // Any other change takes the note away
  await page.locator('#s-province').selectOption('AB');
  await expect(note).toBeHidden();
});

test('no beginner is greeted by a $0 headline, and flexible money is not steered to an RRSP', async ({ page }) => {
  await page.goto('/');
  // A student with no income saving for anything: the headline is what goes in, not "$0"
  await say(page, '#s-income', '0');
  await page.locator('#s-goal').selectOption('flex');
  await expect(page.locator('[data-s="title"]')).toContainText('TFSA');
  await expect(page.locator('[data-s="bigLabel"]')).toHaveText('Into your TFSA each year');
  await expect(page.locator('[data-s="big"]')).toHaveText('$2,400');
  // The same student saving for a first home keeps the FHSA deduction for later
  await page.locator('#s-goal').selectOption('home');
  await expect(page.locator('[data-s="bigLabel"]')).toHaveText('A deduction you can keep for a later year');
  await expect(page.locator('[data-s="big"]')).toHaveText('$2,400');
  // A taxpayer with a flexible goal sees the RRSP only as a closed side question
  await say(page, '#s-income', '60,000');
  await page.locator('#s-goal').selectOption('flex');
  const folds = page.locator('[data-s="extras"] details.extra-fold');
  const fold = folds.filter({ hasText: 'Could an RRSP lower my tax?' });
  await expect(fold).toHaveCount(1);
  await expect(fold).not.toHaveAttribute('open', '');
  // v11: and, last and closed too, whether a first home is possible: FHSA room starts only once it's opened
  await expect(folds.last().locator('summary')).toHaveText('Might you buy your first home one day?');
  await expect(folds.last()).not.toHaveAttribute('open', '');
  await folds.last().locator('summary').click();
  await expect(folds.last()).toContainText(/opened (by December 31, 2026, it has 2026|in 2027, it has 2027)’s room/); // the date decides which
  await expect(folds.last().locator('a[href="/fhsa-calculator/"]')).toBeVisible();
  // A first-home goal doesn't ask it: the plan itself is about the FHSA
  await page.locator('#s-goal').selectOption('home');
  await expect(page.locator('[data-s="extras"]')).not.toContainText('Might you buy your first home one day?');
});

test('a saver who is not 18 yet is not told to open a TFSA or put money in now', async ({ page }) => {
  await page.goto('/');
  await page.locator('#s-goal').selectOption('flex');
  await say(page, '#r-born', '2010');
  await expect(page.locator('[data-s="title"]')).toHaveText('This plan starts with a TFSA when you turn 18');
  await expect(page.locator('[data-s="sum"] dd').first()).toHaveText('$0');
  await expect(page.locator('[data-s="roomText"]')).toHaveText('Your TFSA room starts in 2028, the year you turn 18.');
  await expect(page.locator('[data-s="tfsaRoom"]')).toBeHidden(); // it would say the same thing a second time
  await expect(page.locator('[data-s="growLead"]')).toContainText('puts in nothing until 2028');
  await expect(page.locator('[data-s="route"]')).toContainText('From 2028');
  await expect(page.locator('[data-s="route"]')).not.toContainText('$7,000 for 2026');
  await expect(page.locator('[data-s="extras"]')).toContainText('Not 18 yet');
  // No account can be opened yet, so the referral button is not offered (design review P1); the first step says when
  await expect(page.locator('[data-s="routeFirst"]')).toContainText('In 2028');
  await expect(page.locator('.plan-act')).toBeHidden();
  await expect(page.locator('[data-r-cta]')).toBeHidden();
  await expect(page.locator('.plan-act p:visible')).toHaveCount(0); // the referral sentences (before and after the button) leave with it
  await expect(page.locator('.plan-act .ref-app')).toBeHidden(); // and so does the code for the app
  await expect(page.locator('.plan-act details').first()).toBeHidden();
  await expect(page.locator('.plan-act details').last()).toBeHidden();
  await expect(page.locator('.cta-band')).toBeHidden(); // nor the closing band's sign-up link (QA 2026-12-02)
  // An adult gets the button back, under the first step, with its disclosure beside it
  await say(page, '#r-born', '1998');
  await expect(page.locator('.plan-act')).toBeVisible();
  await expect(page.locator('[data-r-cta]')).toBeVisible();
  await expect(page.locator('.cta-band')).toBeVisible();
  await expect(page.locator('.plan-act .ref-terms')).toBeVisible(); // the terms after the button
  await expect(page.locator('.plan-act p[data-act-open]:not(.ref-app):not(.ref-terms)')).toContainText('Referral link: MapleSavings earns a bonus');
  await page.locator('.plan-act .ref-how summary').click();
  await expect(page.locator('.plan-act a[href="/disclosure/"]')).toBeVisible(); // the full disclosure, one tap away
});

// Deadline wording must not outlive its deadline on a site that is only rebuilt when it changes.
test.describe('wording that depends on the date', () => {
  test('today, the FHSA deadline is ahead and is the one the pages lead with', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-02T10:00:00'));
    await page.goto('/fhsa-calculator/');
    await expect(page.locator('.masthead .chip')).toHaveText(/Contributions must be in by December 31, 2026/);
    await expect(page.locator('.masthead .chip')).toHaveClass(/chip-maple/);
    await expect(page.locator('.cta-band h2')).toHaveText('An FHSA opened by December 31 has room for 2026');
    await expect(page.locator('[data-out="ctaBody"]')).toContainText('29 days left to count for 2026');
    await expect(page.locator('[data-insights]')).not.toContainText('days left'); // said once, in the button's heading block
    // The page's own example is labelled as one, in the heading as on the answer
    await expect(page.locator('[data-out="ctaTitle"]')).toHaveText(/^Example: \$8,000 in an FHSA by December 31, 2026 cuts 2026 tax by about \$[\d,]+$/);
    await expect(page.locator('[data-out="ctaSteps"]')).toContainText('The deposit: $8,000 by December 31, 2026');
    await page.locator('#c-fhsa').fill('6000');
    await expect(page.locator('[data-out="ctaTitle"]')).toContainText('In an FHSA by December 31, this deposit would save about');
    await expect(page.locator('[data-out="ctaBody"]')).toContainText('to count for 2026');
    // More than a year of new room: the steps no longer read as if a new account could take it
    await page.locator('#c-fhsa').fill('16000');
    await page.locator('#c-fhsa').blur();
    await expect(page.locator('[data-out="ctaTitle"]')).toContainText('By December 31, this deposit would save about');
    await expect(page.locator('[data-out="ctaSteps"]')).toContainText('The account: an FHSA, a new one or the one you have');
    await expect(page.locator('[data-out="ctaSteps"]')).toContainText('The deposit: $16,000 by December 31, 2026, if your FHSA has that much room (a new one has $8,000)');
    await page.goto('/rrsp-calculator/');
    await expect(page.locator('.cta-band h2')).toHaveText('The RRSP deadline for 2026 is March 1, 2027');
    await expect(page.locator('[data-out="ctaTitle"]')).toHaveText(/^Example: \$[\d,]+ in an RRSP by March 1, 2027 cuts 2026 tax by about \$[\d,]+$/);
    await page.locator('#c-income').fill('70000');
    await expect(page.locator('[data-out="ctaTitle"]')).toContainText('By March 1, 2027, this deposit would save about');
    await page.goto('/');
    await expect(page.locator('.fact')).toContainText('Dec 31');
  });
  test('on December 31 it is "today is the last day", not "1 days left"', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-30T21:00:00'));
    await page.goto('/fhsa-calculator/');
    await expect(page.locator('[data-out="ctaBody"]')).toContainText('1 day left to count for 2026');
    await page.clock.setFixedTime(new Date('2026-12-31T09:00:00'));
    await page.goto('/fhsa-calculator/');
    await expect(page.locator('[data-out="ctaBody"]')).toContainText('Today is the last day to count for 2026');
    await expect(page.locator('.masthead .chip')).toHaveText(/Contributions must be in by December 31, 2026/);
  });
  test('from January 1, nothing asks for an FHSA deposit "by December 31", and the RRSP deadline leads', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-01-05T10:00:00'));
    await page.goto('/fhsa-calculator/');
    await expect(page.locator('.masthead .chip')).toHaveText(/Deposits made now count for 2027/);
    await expect(page.locator('.masthead .chip')).not.toHaveClass(/chip-maple/);
    await expect(page.locator('.cta-band h2')).toHaveText('FHSA room starts the year the account is opened');
    await expect(page.locator('.cta-band')).toContainText('$8,000 of room for 2027');
    await expect(page.locator('[data-out="ctaTitle"]')).toHaveText('An FHSA deposit made now counts for 2027');
    await expect(page.locator('[data-insights]')).not.toContainText('count for 2027'); // the heading already says it
    await expect(page.locator('[data-cta]')).not.toContainText('by December 31, 2026');
    await expect(page.locator('[data-cta]')).not.toContainText('days left');
    // The RRSP calculator still has its deadline ahead
    await page.goto('/rrsp-calculator/');
    await expect(page.locator('.masthead .chip')).toHaveText(/Deposits count for 2026 until March 1, 2027/);
    await expect(page.locator('[data-out="ctaBody"]')).toContainText('days left to count for 2026');
    // The home page leads with the RRSP date, and the plan no longer quotes December 31
    await page.goto('/');
    await expect(page.locator('.fact')).toContainText('Mar 1');
    await expect(page.locator('.fact')).toContainText('FHSA (first home) deposits now count for 2027');
    await expect(page.locator('[data-s="route"]')).not.toContainText('Dec 31, 2026');
    // The TFSA page speaks of January 1 in the past
    await page.goto('/tfsa-calculator/');
    await expect(page.locator('.masthead .chip')).toHaveText(/\$7,500 of new room arrived on January 1, 2027/);
  });
  test('after March 1, the RRSP wording moves on too, and after April 30 the dated fact leaves', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-03-15T10:00:00'));
    await page.goto('/rrsp-calculator/');
    await expect(page.locator('.masthead .chip')).toHaveText(/Deposits made now count for 2027/);
    await expect(page.locator('.cta-band h2')).toHaveText('An RRSP can be opened at any time of year');
    await page.locator('#c-income').fill('120000');
    await page.locator('#c-income').blur();
    await expect(page.locator('[data-out="ctaTitle"]')).toHaveText('An RRSP deposit made now counts for 2027');
    await expect(page.locator('[data-cta]')).not.toContainText('by March 1, 2027 to save');
    await expect(page.locator('[data-insights]')).not.toContainText('count for 2027'); // the heading already says it
    await page.goto('/');
    await expect(page.locator('.fact')).toContainText('Apr 30');
    await expect(page.locator('.fact')).toContainText('is the day most 2026 tax returns, and any tax owing, are due.');
    await page.clock.setFixedTime(new Date('2027-05-10T10:00:00'));
    await page.goto('/');
    await expect(page.locator('.fact')).toBeHidden();
  });
  test('the deadline guides follow the calendar like the calculators', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-02T10:00:00'));
    await page.goto('/blog/fhsa-deadline/');
    await expect(page.locator('.masthead .chip')).toHaveText(/2026 deposits due by December 31/);
    await expect(page.locator('.art-body blockquote')).toContainText('has to be in the account by December 31, 2026');
    await page.goto('/blog/rrsp-tfsa-fhsa-limits/');
    await expect(page.locator('.art-body > .prose')).toContainText('can go on your 2026 return, up to your deduction limit. Bank transfers');
    await expect(page.locator('.art-body > .prose')).toContainText('only if it’s in the account by December 31, 2026');
    // January: the FHSA wording moves on, the RRSP deadline is still ahead
    await page.clock.setFixedTime(new Date('2027-01-05T10:00:00'));
    await page.goto('/blog/fhsa-deadline/');
    await expect(page.locator('.masthead .chip')).toHaveText(/Deposits made now count for 2027/);
    await expect(page.locator('.art-body blockquote')).toContainText('The 2026 deadline has passed');
    await expect(page.locator('.art-body > .prose')).not.toContainText('has to be in the account by December 31, 2026');
    await page.goto('/blog/rrsp-tfsa-fhsa-limits/');
    await expect(page.locator('.art-body > .prose')).toContainText('The 2026 FHSA deadline has passed');
    await expect(page.locator('.art-body > .prose')).toContainText('can go on your 2026 return');
    // After March 1 nothing asks for an RRSP deposit for 2026
    await page.clock.setFixedTime(new Date('2027-03-15T10:00:00'));
    await page.goto('/blog/rrsp-tfsa-fhsa-limits/');
    await expect(page.locator('.art-body > .prose')).toContainText('The deadline for the 2026 tax year has passed');
    await expect(page.locator('.art-body > .prose')).not.toContainText('sent on the last day may arrive too late');
    // A year on, no year is promised at all
    await page.clock.setFixedTime(new Date('2028-03-05T10:00:00'));
    await page.goto('/blog/fhsa-deadline/');
    await expect(page.locator('.masthead .chip')).toBeHidden();
    await expect(page.locator('.art-body > .prose')).not.toContainText('count for 2027');
  });
  test('a page nobody rebuilt for over a year stops saying "count for 2027"', async ({ page }) => {
    // The last day it is still true for an FHSA
    await page.clock.setFixedTime(new Date('2027-12-31T15:00:00'));
    await page.goto('/fhsa-calculator/');
    await expect(page.locator('.masthead .chip')).toHaveText(/Deposits made now count for 2027/);
    await expect(page.locator('[data-out="ctaTitle"]')).toHaveText('An FHSA deposit made now counts for 2027');
    await page.clock.setFixedTime(new Date('2028-03-05T10:00:00'));
    await page.goto('/fhsa-calculator/');
    await expect(page.locator('.masthead .chip')).toBeHidden();
    await expect(page.locator('.cta-band h2')).toHaveText('FHSA room starts the year the account is opened');
    await expect(page.locator('.cta-band .copy')).toContainText('$8,000 of room that year');
    await expect(page.locator('.cta-band .copy')).not.toContainText('2027');
    await expect(page.locator('[data-insights]')).not.toContainText('count for 2027');
    await expect(page.locator('[data-out="ctaTitle"]')).toHaveText('What makes the deduction count');
    await expect(page.locator('[data-out="ctaSteps"]')).toBeEmpty();
    await page.goto('/rrsp-calculator/');
    await expect(page.locator('.masthead .chip')).toBeHidden();
    await expect(page.locator('.cta-band h2')).toHaveText('An RRSP can be opened at any time of year');
    await expect(page.locator('.cta-band .copy')).not.toContainText('2027');
    await page.locator('#c-income').fill('120000');
    await page.locator('#c-income').blur();
    await expect(page.locator('[data-insights]')).not.toContainText('count for 2027');
    await expect(page.locator('[data-out="ctaTitle"]')).toHaveText('What makes the deduction count');
    await page.goto('/tfsa-calculator/');
    await expect(page.locator('.masthead .chip')).toBeHidden();
    await page.goto('/');
    await expect(page.locator('.fact')).toBeHidden();
  });
});

test('the growth calculator never shows a negative return or negative growth', async ({ page }) => {
  await page.goto('/investment-calculator/');
  await page.locator('[data-fold="goal"] summary').click();
  await page.locator('[data-mode="returnrate"]').click();
  await page.locator('#i-target').fill('100000');
  await page.locator('#i-target').blur();
  await expect(page.locator('[data-o="value"]')).toHaveText('None needed');
  await expect(page.locator('[data-o="sum"]')).not.toContainText('−');
  await expect(page.locator('[data-o="sum"]')).toContainText('What you’d have with no growth');
});

test('every calculator that fills itself in from the visit can forget it', async ({ page }) => {
  await page.goto('/');
  await say(page, '#s-income', '82000');
  await page.locator('#s-province').selectOption('BC');
  for (const [path, income, province] of [['/take-home-pay/', '#t-salary', '#t-province'], ['/tax-refund/', '[data-f="employment"]', '#f-province'], ['/capital-gains/', '#g-income', '#g-province']]) {
    await page.goto(path);
    await expect(page.locator(income), path).toHaveValue('82,000');
    await expect(page.locator(province), path).toHaveValue('BC');
    await page.locator('[data-forget]').click();
    await expect(page.locator(income), path).not.toHaveValue('82,000');
    await expect(page.locator(province), path).toHaveValue('ON');
    expect(await page.evaluate(() => sessionStorage.getItem('ms:you:1')), path).toBeNull();
    // Put it back for the next page
    await page.evaluate(() => sessionStorage.setItem('ms:you:1', JSON.stringify({ income: 82000, province: 'BC' })));
  }
});

test('the first phone screen shows the question, the sentence and the answer', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone layout');
  await page.goto('/');
  const viewport = page.viewportSize()!;
  for (const sel of ['h1', '#s-goal', '[data-s="title"]', '[data-s="big"]']) {
    const box = await page.locator(sel).boundingBox();
    expect(box!.y + box!.height, sel).toBeLessThanOrEqual(viewport.height);
  }
});

test('numbers entered once follow the visitor to the calculators, and can be forgotten', async ({ page }) => {
  await page.goto('/');
  await say(page, '#s-income', '82000');
  await page.locator('#s-province').selectOption('BC');
  await page.goto('/take-home-pay/');
  await expect(page.locator('#t-salary')).toHaveValue('82,000');
  await expect(page.locator('#t-province')).toHaveValue('BC');
  await page.goto('/ontario/');
  await expect(page.locator('#c-income')).toHaveValue('82,000');
  await expect(page.locator('#c-province')).toHaveValue('ON'); // a province page stays on its province
  await page.goto('/rrsp-calculator/');
  await expect(page.locator('#c-income')).toHaveValue('82,000');
  await expect(page.locator('#c-province')).toHaveValue('BC');
  await page.locator('[data-forget]').click();
  await expect(page.locator('#c-income')).toHaveValue('80,000');
  await expect(page.locator('[data-example]')).toBeVisible(); // the example again, and it says so
  expect(await page.evaluate(() => sessionStorage.getItem('ms:you:1'))).toBeNull();
});

test('calculators open on a worked example, marked as one, and never greet anyone with $0', async ({ page }) => {
  for (const path of ['/rrsp-calculator/', '/fhsa-calculator/']) {
    await page.goto(path);
    await expect(page.locator('[data-out="savings"]'), path).not.toHaveText('$0');
    await expect(page.locator('[data-out="taxBefore"]'), path).not.toHaveText('$0');
    await expect(page.locator('[data-example]'), path).toBeVisible();
  }
  // A province page leads with the tax; with no contribution yet there is no saving on screen at all
  await page.goto('/ontario/');
  await expect(page.locator('[data-out="taxBefore"]')).not.toHaveText('$0');
  await expect(page.locator('[data-out="mNow"]')).toHaveText(/%/);
  await expect(page.locator('.res-save')).toBeHidden();
  for (const [path, sel] of [['/take-home-pay/', '[data-t="net"]'], ['/capital-gains/', '[data-o="tax"]'], ['/investment-calculator/', '[data-o="value"]'], ['/tax-refund/', '[data-o="amount"]']]) {
    await page.goto(path);
    await expect(page.locator(sel), path).not.toHaveText('$0');
    await expect(page.locator('[data-example]'), path).toBeVisible();
  }
  // The first edit makes the figures the visitor's own
  await page.locator('[data-f="employment"]').fill('70000');
  await expect(page.locator('[data-example]')).toBeHidden();
});

// v6: a beginner sees the two or three fields that change the answer; the rest wait under "More
// options", which opens by itself when a link or the visit has already set something inside it.
test('the savings calculators show the few fields that matter and keep the rest under More options', async ({ page }) => {
  await page.goto('/rrsp-calculator/');
  for (const shown of ['#c-income', '#c-rrsp', '#c-province']) await expect(page.locator(shown), shown).toBeVisible();
  for (const kept of ['[data-year="2025"]', 'input[name="fhsaOn"]', '#c-other', '#c-withheld']) await expect(page.locator(kept), kept).toBeHidden();
  await expect(page.locator('[data-more] summary')).toContainText('More options');
  await expect(page.locator('[data-out="taxBefore"]')).toBeHidden(); // the breakdown is folded under the answer
  await page.locator('[data-more] summary').click();
  await expect(page.locator('input[name="fhsaOn"]')).toBeVisible();
  // A province page asks for income only: contributions wait under "An RRSP or FHSA can lower tax",
  // the picker under More options, and the tax leads
  await page.goto('/ontario/');
  await expect(page.locator('#c-province')).toBeHidden();
  await expect(page.locator('#c-rrsp')).toBeHidden();
  await expect(page.locator('[data-out="taxBefore"]')).toBeVisible();
  await page.locator('[data-fold="lower"] summary').click();
  await page.locator('#c-rrsp').fill('5000');
  await page.locator('#c-rrsp').blur();
  await expect(page.locator('.res-save')).toBeVisible();
  await expect(page.locator('[data-out="savings"]')).not.toHaveText('$0');
  await page.locator('[data-fold="lower"] summary').click(); // closed, its summary says what it holds
  await expect(page.locator('[data-fold="lower"] [data-recap]')).toHaveText('RRSP $5,000');
  // The FHSA page has no switch that turns the FHSA off
  await page.goto('/fhsa-calculator/');
  await expect(page.locator('#c-fhsa')).toBeVisible();
  await expect(page.locator('input[name="fhsaOn"]')).toBeHidden();
  await expect(page.locator('#c-rrsp')).toBeHidden();
  // A shared scenario that uses a setting under More options opens it, so nothing it counts is out of sight
  await page.goto('/rrsp-calculator/#p=ON&i=80000&r=5000&f=8000&y=2025');
  await expect(page.locator('[data-more]')).toHaveAttribute('open', '');
  await expect(page.locator('[data-example]')).toBeHidden(); // a shared scenario is someone's own numbers
  await expect(page.locator('#c-fhsa')).toBeVisible();
  await expect(page.locator('[data-year="2025"]')).toHaveAttribute('aria-pressed', 'true');
});

test('TFSA room: limits since 18, withdrawals added back, contributions taken off', async ({ page }) => {
  await page.goto('/tfsa-calculator/');
  // No one is greeted by someone else's $109,000: the answer waits for the birth year
  await expect(page.locator('[data-o="room"]')).toHaveText('Add your birth year');
  await expect(page.locator('[data-o="sub"]')).toContainText('The limits since 2009 add up to $109,000 for 2026.');
  await expect(page.locator('#x-in')).toBeHidden();
  await page.locator('#x-born').fill('1996');
  // Nothing entered yet: the sum shows only what January 1 adds, not the big number twice
  await expect(page.locator('[data-o="room"]')).toHaveText('$83,500');
  await expect(page.locator('[data-o="sum"] dt')).toHaveCount(1);
  await expect(page.locator('[data-o="sum"] dt')).toHaveText('On January 1, 2027');
  await expect(page.locator('[data-o="next"] a')).toHaveAttribute('href', '#next-step');
  await expect(page.locator('#next-step')).toHaveCount(1);
  await page.locator('[data-fold] summary').click();
  await page.locator('#x-in').fill('24000');
  await page.locator('#x-out').fill('5000');
  await page.locator('#x-out').blur();
  await expect(page.locator('[data-o="room"]')).toHaveText('$64,500');
  await expect(page.locator('[data-o="sum"] dd').first()).toHaveText('$83,500');
  await page.locator('[data-fold] summary').click();
  await expect(page.locator('[data-fold] [data-recap]')).toHaveText('$24,000 in · $5,000 out');
  await page.locator('[data-fold] summary').click();
  await page.locator('#x-in').fill('120000');
  await page.locator('#x-in').blur();
  await expect(page.locator('[data-o="label"]')).toContainText('over your TFSA limit');
  await expect(page.locator('[data-o="next"]')).toBeHidden();
  // At 18 some provinces don't let you sign the contract yet: the step says so
  await page.locator('#x-in').fill('0');
  await page.locator('#x-born').fill('2008');
  await expect(page.locator('[data-o="next"]')).toContainText('once you can sign a contract (18 or 19, depending on your province)');
  // Under 18 there is no room yet, and no step that opens an account
  await page.locator('#x-born').fill('2010');
  await expect(page.locator('[data-o="sub"]')).toContainText('Your first room arrives in 2028');
  await expect(page.locator('[data-o="next"]')).toBeHidden();
});

// A video's link can open the growth calculator on its own question (HalfTheTime: $100,000 in 20 years at 5%)
test('the growth calculator can open on "how much to put in" from a link, with that question shown', async ({ page }) => {
  await page.goto('/investment-calculator/#m=contributeamount&t=100000&y=20&r=5');
  await expect(page.locator('[data-o="label"]')).toHaveText('What to put in, a month');
  await expect(page.locator('[data-o="value"]')).toHaveText('$246');
  await expect(page.locator('[data-fold="goal"]')).toHaveAttribute('open', '');
  await expect(page.locator('[data-mode="contributeamount"]')).toHaveAttribute('aria-pressed', 'true');
  // Yearly compounding is the calculator's own default now (S2-T04): nothing in "More options" changed, so it stays closed
  await expect(page.locator('[data-fold="more"]')).not.toHaveAttribute('open', '');
  await expect(page.locator('#i-comp')).toHaveValue('annually');
  await expect(page.locator('[data-example]')).toBeHidden();
  await page.locator('[data-mode="endamount"]').click();
  await expect(page.locator('[data-o="label"]')).toHaveText('Balance after 20 years');
  await expect(page.locator('[data-mode="endamount"]')).toBeHidden();
});

test('on a phone, the answer stays in reach while the plan is read', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone layout');
  await page.goto('/');
  await expect(page.locator('.plan-peek')).toBeHidden();
  await page.locator('#grow-h').scrollIntoViewIfNeeded(); // far enough that the answer itself has left the screen
  await expect(page.locator('.plan-peek')).toBeVisible();
  await page.locator('.plan-peek button').click();
  await expect(page.locator('#s-income')).toBeFocused();
});

test('the RRSP room estimate can be sent up to the calculator', async ({ page }) => {
  await page.goto('/rrsp-calculator/');
  await expect(page.locator('[data-room-out]')).toHaveText('Add last year’s income'); // never a bare $0
  await page.locator('#r-earned').fill('50000');
  await page.locator('[data-room-use]').click();
  await expect(page.locator('#c-room')).toHaveValue('9,000');
  await expect(page.locator('#c-room')).toBeVisible(); // More options opens to show where the figure went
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

/** True when the centre of the element is what a tap or click at that point would actually reach. */
const reachable = (page: Page, selector: string) => page.evaluate((sel) => {
  const el = document.querySelector(sel)!;
  const r = el.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  if (y < 0 || y > innerHeight || x < 0 || x > innerWidth) return false;
  const hit = document.elementFromPoint(x, y);
  return hit === el || el.contains(hit);
}, selector);

// Reported 2026-12-02: the panel was 689px tall and hung off the bottom of a laptop window, so its
// last calculators could not be seen or clicked.
test('the Calculators panel fits a laptop window, and every item in it can be reached', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop navigation');
  for (const [width, height] of [[1366, 650], [1280, 600], [1024, 640]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.locator('.nav-btn').click();
    const panel = (await page.locator('#calc-menu').boundingBox())!;
    expect(panel.y + panel.height, `panel bottom at ${width}x${height}`).toBeLessThanOrEqual(height);
    expect(panel.x, 'panel inside the window').toBeGreaterThanOrEqual(0);
    expect(panel.x + panel.width).toBeLessThanOrEqual(width);
    const links = await page.locator('#calc-menu a').evaluateAll((as) => as.map((a) => ({ href: a.getAttribute('href'), bottom: a.getBoundingClientRect().bottom })));
    expect(links).toHaveLength(8 + 13); // eight calculators, thirteen provinces and territories
    for (const l of links) expect(l.bottom, `${l.href} at ${width}x${height}`).toBeLessThanOrEqual(height);
    expect(await reachable(page, '#calc-menu a[href="/investment-calculator/"]')).toBe(true);
  }
  await page.locator('#calc-menu a[href="/investment-calculator/"]').click();
  await expect(page).toHaveURL(/\/investment-calculator\/$/);
});

test('on a very short window the panel scrolls inside itself, by mouse and by keyboard', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop navigation');
  await page.setViewportSize({ width: 1366, height: 420 });
  await page.goto('/');
  const btn = page.locator('.nav-btn');
  await btn.focus();
  await page.keyboard.press('Enter');
  const panel = (await page.locator('#calc-menu').boundingBox())!;
  expect(panel.y + panel.height).toBeLessThanOrEqual(420);
  expect(await page.locator('#calc-menu').evaluate((m) => m.scrollHeight > m.clientHeight)).toBe(true);
  // A click on the panel itself (its padding, its scrollbar) leaves it open
  await page.mouse.click(panel.x + 10, panel.y + panel.height / 2); // in the padding, clear of the rounded corners and of any link
  await expect(page.locator('#calc-menu')).toBeVisible();
  // Tabbing through reaches the last link and brings it into view
  await btn.focus();
  for (let i = 0; i < 8 + 13; i++) await page.keyboard.press('Tab');
  await expect(page.locator('#calc-menu .mega-prov a').last()).toBeFocused();
  expect(await reachable(page, '#calc-menu .mega-prov li:last-child a')).toBe(true);
  // One more Tab leaves the panel, which closes it
  await page.keyboard.press('Tab');
  await expect(page.locator('#calc-menu')).toBeHidden();
  // Escape closes it and hands focus back to the button
  await btn.click();
  await page.locator('#calc-menu a').first().focus();
  await page.keyboard.press('Escape');
  await expect(page.locator('#calc-menu')).toBeHidden();
  await expect(btn).toBeFocused();
});

// Reported 2026-12-02: on iPhones the button turned into an X and nothing else happened. Safari
// sized the menu against the header (72px) instead of the screen, so it had no height. Chromium
// did not, which is why this also runs in WebKit (@webkit).
test('the phone menu covers the screen, scrolls to its last link and closes @webkit', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone navigation');
  for (const path of ['/', '/take-home-pay/']) {
    await page.goto(path);
    await page.evaluate(() => window.scrollTo(0, 700)); // opened from the middle of a page, as a reader would
    await page.locator('.menu-btn').click();
    await expect(page.locator('.menu-btn')).toHaveAttribute('aria-expanded', 'true');
    const viewport = page.viewportSize()!;
    const menu = (await page.locator('#mobile-menu').boundingBox())!;
    expect(menu.height, `${path}: the menu has a body`).toBeGreaterThan(viewport.height * 0.6);
    expect(menu.y + menu.height, `${path}: down to the bottom of the screen`).toBeGreaterThanOrEqual(viewport.height - 2);
    expect(await reachable(page, '#mobile-menu a[href="/fhsa-calculator/"]'), `${path}: a link can be tapped`).toBe(true);
    // The page behind is out of reach while the menu is open
    expect(await page.evaluate(() => document.querySelector('main')!.hasAttribute('inert'))).toBe(true);
    // The last link (the last province) is reachable by scrolling inside the menu
    await page.locator('#mobile-menu a[href="/yukon/"]').scrollIntoViewIfNeeded();
    expect(await reachable(page, '#mobile-menu a[href="/yukon/"]'), `${path}: the last link`).toBe(true);
    await page.keyboard.press('Escape');
    await expect(page.locator('#mobile-menu')).toBeHidden();
    expect(await page.evaluate(() => document.querySelector('main')!.hasAttribute('inert') || document.documentElement.classList.contains('menu-open'))).toBe(false);
  }
  // A link in the menu goes where it says
  await page.locator('.menu-btn').click();
  await page.locator('#mobile-menu a[href="/tfsa-calculator/"]').click();
  await expect(page).toHaveURL(/\/tfsa-calculator\/$/);
  await expect(page.locator('#mobile-menu')).toBeHidden();
  // While the menu is open on a phone its own button is the only "Build my plan" on screen
  await page.locator('.menu-btn').click();
  expect(await page.locator('.header-cta').evaluate((el) => getComputedStyle(el).visibility)).toBe('hidden');
  await page.keyboard.press('Escape');
  expect(await page.locator('.header-cta').evaluate((el) => getComputedStyle(el).visibility)).toBe('visible');
});

test('the phone menu works on a small, short phone too @webkit', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone navigation');
  await page.setViewportSize({ width: 320, height: 480 });
  await page.goto('/rrsp-calculator/');
  await page.locator('.menu-btn').click();
  const menu = (await page.locator('#mobile-menu').boundingBox())!;
  expect(menu.y + menu.height).toBeGreaterThanOrEqual(478);
  expect(await reachable(page, '#mobile-menu a[href="/#plan"]')).toBe(true);
  await page.locator('#mobile-menu a[href="/yukon/"]').scrollIntoViewIfNeeded();
  expect(await reachable(page, '#mobile-menu a[href="/yukon/"]')).toBe(true);
  // The button closes it again
  await page.locator('.menu-btn').click();
  await expect(page.locator('#mobile-menu')).toBeHidden();
});

// /privacy/ says the site sets no cookies of its own and keeps the visit's numbers in session storage
// only. (On production, since no-transform on the home pages (2026-12-08), Cloudflare sets no cookie in
// normal use; the page names the one a Cloudflare security check may still set, cf_clearance. That
// cannot be tested against a local build: the deploy skill's production cookie check covers it.)
test('our own pages set no cookies and keep only the visit’s numbers, in session storage', async ({ page, context }) => {
  await page.goto('/');
  await say(page, '#s-income', '82000');
  await page.goto('/rrsp-calculator/');
  await page.goto('/tfsa-calculator/');
  await page.goto('/privacy/');
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => document.cookie)).toBe('');
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
  expect(await page.evaluate(() => Object.keys(sessionStorage))).toEqual(['ms:you:1']);
  await expect(page.locator('main')).toContainText('MapleSavings sets no cookies of its own');
  await expect(page.locator('main')).toContainText('sets no cookie either');
  await expect(page.locator('main')).toContainText('cf_clearance');
  await expect(page.locator('main')).toContainText('Cloudflare Web Analytics');
});

test('every referral link is the disclosed one with rel=sponsored', async ({ page }) => {
  for (const path of ['/', '/rrsp-calculator/', '/fhsa-calculator/']) {
    await page.goto(path);
    const links = page.locator('a[href*="wealthsimple.com/invite"]');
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
    await page.waitForTimeout(600); // let number tweens settle before contrast checks
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test('the planner passes the accessibility checks in every colour world', async ({ page }) => {
  await page.goto('/');
  for (const goal of ['home', 'retire', 'flex']) {
    await page.locator('#s-goal').selectOption(goal);
    await say(page, '#s-income', '110000');
    await page.waitForTimeout(900);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${goal} ${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
  }
});

test('no horizontal scroll at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ['/', '/rrsp-calculator/', '/take-home-pay/', '/tax-refund/', '/investment-calculator/', '/newfoundland/']) {
    await page.goto(path);
    if (path === '/') await page.locator('#s-province').selectOption('NL'); // the longest word in the sentence
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test('pressing Enter in a calculator never sends the form or puts a number in the address', async ({ page }) => {
  for (const [path, field] of [['/', '#s-income'], ['/rrsp-calculator/', '#c-income'], ['/rrsp-calculator/', '#r-earned'], ['/tfsa-calculator/', '#x-in'], ['/take-home-pay/', '#t-salary'], ['/tax-refund/', '[data-f="employment"]'], ['/capital-gains/', '#g-gain'], ['/investment-calculator/', '#i-start']] as const) {
    await page.goto(path);
    const box = page.locator(field).first();
    if (!(await box.isVisible())) continue;
    await box.fill('72000');
    await box.press('Enter');
    await page.waitForTimeout(150);
    expect(page.url(), `${path} ${field}`).not.toContain('?');
    expect(page.url(), `${path} ${field}`).not.toContain('72000');
    await expect(box, `${path} ${field}`).not.toHaveValue('');
  }
});

test.describe('funnel events (MapleGrowth event dictionary v1): once per page load, fixed codes only', () => {
  type Ev = { name: string; props: Record<string, string> };
  const events = (page: Page) => page.evaluate(() => (window as unknown as { __funnel: Ev[] }).__funnel);
  test.beforeEach(async ({ page, context }) => {
    await page.addInitScript(() => {
      (window as unknown as { __funnel: Ev[] }).__funnel = [];
      document.addEventListener('ms:analytics', (e) => (window as unknown as { __funnel: Ev[] }).__funnel.push((e as CustomEvent<Ev>).detail));
    });
    await context.route('https://www.wealthsimple.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: 'stub' }));
  });

  test('the example gives nothing; twenty keystrokes give one start and one completion; a referral click names its place', async ({ page, context }) => {
    await page.goto('/fhsa-calculator/');
    await page.waitForTimeout(2000);
    expect(await events(page)).toEqual([]);
    const box = page.locator('#c-income');
    await box.click();
    await box.press('End');
    for (let i = 0; i < 20; i++) await box.press(i % 2 ? 'Backspace' : '5');
    await page.waitForTimeout(2200);
    expect(await events(page)).toEqual([
      { name: 'calculator_started', props: { tool: 'fhsa' } },
      { name: 'calculator_completed', props: { tool: 'fhsa' } },
    ]);
    const [tab] = await Promise.all([context.waitForEvent('page'), page.locator('[data-out="ctaBtn"]').click()]);
    await tab.close();
    expect((await events(page)).at(-1)).toEqual({ name: 'referral_clicked', props: { tool: 'fhsa', placement: 'result_panel' } });
    expect(JSON.stringify(await events(page))).not.toMatch(/\d/);
  });

  test('no completion while the answer is only a prompt (TFSA without a birth year)', async ({ page }) => {
    await page.goto('/tfsa-calculator/');
    await page.locator('#x-born').fill('19');
    await page.waitForTimeout(2000);
    expect((await events(page)).map((e) => e.name)).toEqual(['calculator_started']);
    await page.locator('#x-born').fill('1995');
    await page.waitForTimeout(2000);
    expect((await events(page)).map((e) => e.name)).toEqual(['calculator_started', 'calculator_completed']);
  });

  test('typing an amount and pressing Enter or leaving the field at once still completes', async ({ page }) => {
    await page.goto('/fhsa-calculator/');
    await page.locator('#c-income').fill('81,500');
    await page.locator('#c-income').press('Enter');
    await page.waitForTimeout(2000);
    expect((await events(page)).map((e) => e.name)).toEqual(['calculator_started', 'calculator_completed']);
    await page.goto('/rrsp-calculator/');
    await page.locator('#c-income').fill('64,000');
    await page.locator('#c-income').press('Tab');
    await page.waitForTimeout(2000);
    expect((await events(page)).map((e) => e.name)).toEqual(['calculator_started', 'calculator_completed']);
  });

  test('no completion while the capital gains answer asks for a gain', async ({ page }) => {
    await page.goto('/capital-gains/');
    await page.locator('#g-gain').fill('');
    await page.waitForTimeout(2000);
    expect((await events(page)).map((e) => e.name)).toEqual(['calculator_started']);
    await page.locator('#g-gain').fill('50000');
    await page.waitForTimeout(2000);
    expect((await events(page)).map((e) => e.name)).toEqual(['calculator_started', 'calculator_completed']);
  });

  test('the plan counts as viewed only after a completed plan, once', async ({ page }) => {
    await page.goto('/');
    await page.locator('#your-plan').scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    expect(await events(page)).toEqual([]);
    await page.evaluate(() => window.scrollTo(0, 0));
    await say(page, '#s-income', '72000');
    await page.waitForTimeout(2200);
    await page.locator('#your-plan').evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await page.waitForTimeout(800);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('#your-plan').evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await page.waitForTimeout(800);
    expect((await events(page)).map((e) => `${e.name}:${e.props.tool}`)).toEqual(['calculator_started:plan', 'calculator_completed:plan', 'plan_viewed:plan']);
  });

  test('the closing band on a guide is its own placement', async ({ page, context }) => {
    await page.goto('/blog/rrsp-deadline/');
    const [tab] = await Promise.all([context.waitForEvent('page'), page.locator('#open-account a[href*="wealthsimple.com/invite"]').click()]);
    await tab.close();
    expect(await events(page)).toEqual([{ name: 'referral_clicked', props: { tool: 'guide', placement: 'closing_band' } }]);
  });
});

// The owner's request of 2026-12-30: the best possible experience on a phone (DECISIONS v15.1)
test.describe('a phone: ready at once, no zoom, no stutter', () => {
  test.use({ viewport: { width: 390, height: 664 } });
  for (const path of ['/', '/fr/', '/rrsp-calculator/', '/fr/calculateur-reer/']) {
    test(`${path}: the first words are not held back, and no field makes an iPhone zoom in @webkit`, async ({ page }) => {
      await page.goto(path);
      const held = await page.locator('[data-enter] > *').evaluateAll((els) => els.filter((e) => getComputedStyle(e).animationName !== 'none').length);
      expect(held).toBe(0);
      // Every field, the ones in closed folds too: under 16px Safari zooms the page when a field is tapped
      const small = await page.locator('main input:not([type=range]):not([type=checkbox]):not([type=radio]), main select').evaluateAll((els) => els.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16 && !(e as HTMLElement).style.fontSize).map((e) => e.id));
      expect(small).toEqual([]);
    });
  }

  for (const path of ['/', '/fr/']) {
    test(`${path}: a tap anywhere on a highlighted word opens that word, not the one on the next line @webkit`, async ({ page }) => {
      for (const width of [320, 390]) {
        await page.setViewportSize({ width, height: 664 });
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(150);
        const lost = await page.locator('.say .tok').evaluateAll((words) => words.flatMap((word) => {
          word.scrollIntoView({ block: 'center' });
          const r = word.getBoundingClientRect();
          const id = word.querySelector('input, select')!.id;
          const wrong: string[] = [];
          for (let y = 2; y < r.height - 1; y++) for (const x of [0.1, 0.3, 0.5, 0.7, 0.9]) {
            const hit = document.elementFromPoint(r.left + r.width * x, r.top + y)?.closest('.tok');
            if (hit && hit !== word) wrong.push(`${id} at ${y}px opens ${hit.querySelector('input, select')!.id}`);
          }
          return wrong;
        }));
        expect(lost, `${width}px wide`).toEqual([]);
        const short = await page.locator('.say .tok :is(input, select)').evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().height < 44).map((e) => `${e.id} ${e.getBoundingClientRect().height}`));
        expect(short, `${width}px wide`).toEqual([]);
      }
    });
  }

  test('the address bar sliding away does not make the plan measure itself again', async ({ page }) => {
    await page.goto('/');
    const income = page.locator('#s-income');
    await expect(income).toHaveAttribute('style', /width/);
    await income.evaluate((e) => { (e as HTMLElement).style.width = '123px'; });
    await page.setViewportSize({ width: 390, height: 744 });
    await page.waitForTimeout(150);
    expect(await income.evaluate((e) => (e as HTMLElement).style.width)).toBe('123px');
    await page.setViewportSize({ width: 430, height: 744 });
    await expect.poll(() => income.evaluate((e) => (e as HTMLElement).style.width)).not.toBe('123px');
  });
});
