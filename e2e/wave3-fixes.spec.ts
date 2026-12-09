// Wave 3 (2026-12-09): the production QA of waves 1 and 2 (private qa-wave2), both languages.
// QA-W2-01 (should-fix): typing replaced the "Example" line by nothing, so the answer under it jumped up 42 to 109px
// while the visitor typed (beside the form at 1440, under it at 390). "Your figures" now takes the label's place and
// the sentence names the visitor's figures, on a line that holds its height. The markup is in .astro files the type
// check doesn't see, so this file is its safety net.
import { test, expect, type Page } from '@playwright/test';

/** Each calculator that opens on an example: its first field, the answer's figure, and the typed amount as the
 *  sentence then writes it. */
const CALCS = [
  ['/rrsp-calculator/', '#c-income', '[data-out="savings"]', '$72,000'],
  ['/fr/calculateur-reer/', '#c-income', '[data-out="savings"]', '72 000 $'],
  ['/fhsa-calculator/', '#c-income', '[data-out="savings"]', '$72,000'],
  ['/fr/calculateur-celiapp/', '#c-income', '[data-out="savings"]', '72 000 $'],
  ['/ontario/', '#c-income', '.res-tax [data-out="taxBefore"]', '$72,000'],
  ['/fr/quebec/', '#c-income', '.res-tax [data-out="taxBefore"]', '72 000 $'],
  ['/take-home-pay/', '#t-salary', '[data-t="net"]', '$72,000'],
  ['/fr/salaire-net/', '#t-salary', '[data-t="net"]', '72 000 $'],
  ['/tax-refund/', '#f-employment', '[data-o="amount"]', '$72,000'],
  ['/fr/remboursement-impot/', '#f-employment', '[data-o="amount"]', '72 000 $'],
  ['/capital-gains/', '#g-gain', '[data-o="tax"]', '$72,000'],
  ['/fr/gain-en-capital/', '#g-gain', '[data-o="tax"]', '72 000 $'],
  ['/investment-calculator/', '#i-start', '[data-o="value"]', '$72,000'],
  ['/fr/calculateur-placement/', '#i-start', '[data-o="value"]', '72 000 $'],
] as const;

/** Waits until the calculator's script has run (a French page fetches its words first). */
const settled = async (page: Page) => { await page.waitForLoadState('networkidle'); await page.waitForTimeout(400); };
/** Where an element's top is in the page, whatever the scroll. */
const pageTop = (page: Page, sel: string) => page.locator(sel).first().evaluate((el) => el.getBoundingClientRect().top + scrollY);
/** The thin spaces of French amounts, as plain spaces. */
const plain = (s: string | null) => (s ?? '').replace(/[  ]/g, ' ');

for (const [path, field, figure, typed] of CALCS) {
  test(`QA-W2-01 ${path}: the first keystroke swaps "Example" for "Your figures" and the answer stays put @webkit`, async ({ page }) => {
    await page.goto(path);
    await settled(page);
    await expect(page.locator('[data-example]')).toBeVisible();
    await expect(page.locator('[data-yours]')).toBeHidden();
    const before = await pageTop(page, figure);
    // The visitor clears the field and types, one key at a time, without the page scrolling to the field
    await page.locator(field).evaluate((el: HTMLInputElement) => { el.focus({ preventScroll: true }); el.select(); });
    await page.keyboard.press('7');
    await page.waitForTimeout(150);
    await expect(page.locator('[data-example]')).toBeHidden();
    await expect(page.locator('[data-yours]')).toBeVisible();
    expect(Math.abs((await pageTop(page, figure)) - before), `${path}: the answer moved on the first keystroke`).toBeLessThan(2);
    await page.keyboard.type('2000');
    await page.waitForTimeout(150);
    expect(Math.abs((await pageTop(page, figure)) - before), `${path}: the answer moved while typing`).toBeLessThan(2);
    // The sentence beside "Your figures" names what was typed
    expect(plain(await page.locator('[data-example-says]').textContent())).toContain(plain(typed));
  });
}

test('QA-W2-01: "Forget it" brings the example back, label and sentence, and the refund line names the tax taken off only once it is known', async ({ page }) => {
  await page.goto('/tax-refund/');
  await settled(page);
  const example = await page.locator('[data-example-says]').textContent();
  await page.locator('#f-employment').fill('52000');
  // The example's tax taken off was the example's: the line says nothing about it until the visitor gives theirs
  await expect(page.locator('[data-example-says]')).toHaveText('A $52,000 salary in Ontario, 2026.');
  await page.locator('#f-withheld').fill('9000');
  await expect(page.locator('[data-example-says]')).toHaveText('A $52,000 salary in Ontario, $9,000 of tax taken off, 2026.');
  // A new visit to the page opens on the figures given earlier, labelled as the visitor's; "Forget it" goes back
  await page.goto('/tax-refund/');
  await settled(page);
  await expect(page.locator('[data-yours]')).toBeVisible();
  await expect(page.locator('[data-example]')).toBeHidden();
  await page.locator('[data-you] button').click();
  await expect(page.locator('[data-example]')).toBeVisible();
  await expect(page.locator('[data-yours]')).toBeHidden();
  await expect(page.locator('[data-example-says]')).toHaveText(example ?? '');
});

test('QA-W2-01: an RRSP calculator line never says "$0 into an RRSP"; the growth calculator names a question worked backwards', async ({ page }) => {
  await page.goto('/rrsp-calculator/');
  await settled(page);
  await page.locator('#c-rrsp').fill('0');
  await expect(page.locator('[data-example-says]')).toHaveText('An $80,000 salary in Ontario, 2026.');
  await page.goto('/investment-calculator/');
  await settled(page);
  await page.locator('#i-contrib').fill('500');
  await expect(page.locator('[data-example-says]')).toHaveText(/^\$\S+ to start, \$500 a month, \S+ a year for \d+ years\.$/);
  await page.locator('[data-fold="goal"] summary').click();
  await page.locator('[data-mode="contributeamount"]').click();
  await expect(page.locator('[data-example-says]')).toHaveText('Working out: how much to put in.');
});
