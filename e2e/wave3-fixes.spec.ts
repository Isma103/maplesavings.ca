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

// The design notes of the same QA (QA-W2-02 to 05), both languages.
/** Every element matched lays out on one line (a name or a date never broken). */
const oneLine = (page: Page, sel: string) => page.locator(sel).evaluateAll((els) => els.filter((e) => e.getClientRects().length !== 1 || e.getBoundingClientRect().height > parseFloat(getComputedStyle(e).lineHeight) * 1.5).map((e) => e.textContent));

for (const path of ['/blog/tax-filing-deadline/', '/fr/guides/date-limite-impot/']) {
  test(`QA-W2-02 ${path}: each date reads as a weekday above a date that never breaks @webkit`, async ({ page }) => {
    await page.goto(path);
    const table = page.locator('[data-dates-table]');
    await expect(table.locator('.dt-day')).toHaveCount(9);
    expect(await oneLine(page, '[data-dates-table] td .nobr')).toEqual([]);
    const { day, date, width } = await table.locator('tbody tr').first().evaluate((tr) => {
      const td = tr.querySelector('td')!; const r = (s: string) => td.querySelector(s)!.getBoundingClientRect();
      return { day: r('.dt-day'), date: r('.nobr'), width: td.getBoundingClientRect().width };
    });
    expect(date.top, 'the date sits under its weekday').toBeGreaterThanOrEqual(day.bottom - 1);
    expect(width).toBeGreaterThanOrEqual((page.viewportSize()!.width >= 768 ? 12 : 9.5) * 16 - 1);
  });
}

for (const [path, legend] of [['/take-home-pay/', 'a year · every two weeks'], ['/fr/salaire-net/', 'par année · aux deux semaines']]) {
  test(`QA-W2-03 ${path}: the common-salaries table says what its two figures are, and its first column keeps its inset`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('.thp-legend')).toBeVisible();
    expect(plain(await page.locator('.thp-legend').textContent())).toBe(legend);
    const pads = await page.locator('[data-common-table] tr').evaluateAll((trs) => trs.map((tr) => getComputedStyle(tr.firstElementChild!).paddingLeft));
    expect(new Set(pads).size, 'the heading and the salaries share their left padding').toBe(1);
    expect(parseFloat(pads[0])).toBeGreaterThanOrEqual(8);
  });
}

test('QA-W2-04: French province names never break at a hyphen, in the RRSP refund table and in the footer, and the footer fits 320px @webkit', async ({ page }) => {
  await page.goto('/fr/guides/remboursement-impot-reer/');
  expect(await page.locator('main td .nobr').count()).toBeGreaterThanOrEqual(6);
  expect(await oneLine(page, 'main td .nobr')).toEqual([]);
  expect(await oneLine(page, '.site-footer .nobr')).toEqual([]);
  // The name is still written as it is, hyphens and all
  await expect(page.locator('.site-footer a', { hasText: 'Terre-Neuve-et-Labrador' })).toHaveAttribute('href', /\/fr\//);
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/fr/');
  expect(await oneLine(page, '.site-footer .nobr')).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

test('QA-W2-05: a total row is one band, and « Assurance-emploi » heads its column on one line @webkit', async ({ page }) => {
  for (const path of ['/blog/rrsp-tax-refund/', '/fr/guides/remboursement-impot-reer/']) {
    await page.goto(path);
    const bg = await page.locator('[data-drop] tr.row-total > *').evaluateAll((cells) => cells.map((c) => getComputedStyle(c).backgroundColor));
    expect(bg.length).toBe(2);
    expect(bg[0], `${path}: the total's figure sits on its row's colour`).toBe(bg[1]);
  }
  await page.goto('/fr/salaire-net/');
  await expect(page.locator('[data-breakdown-table] th .nobr', { hasText: 'Assurance-emploi' })).toHaveCount(1);
  expect(await oneLine(page, '[data-breakdown-table] th .nobr')).toEqual([]);
});

// The refund estimator's filing-season questions (critique item 12): when a refund comes, in the CRA's and Revenu
// Québec's own terms, in both languages, in the page and in its FAQ structured data.
for (const [path, qs, guide] of [
  ['/tax-refund/', ['When will I get my 2026 tax refund?', 'When will I get my Quebec tax refund?', 'Why is my tax refund taking longer?'], '/blog/tax-filing-deadline/'],
  ['/fr/remboursement-impot/', ['Quand vais-je recevoir mon remboursement d’impôt de 2026', 'Quand vais-je recevoir mon remboursement d’impôt du Québec', 'Pourquoi mon remboursement d’impôt prend-il plus de temps'], '/fr/guides/date-limite-impot/'],
] as const) {
  test(`${path}: the refund timing questions, sourced, and the link to the filing deadline guide`, async ({ page }) => {
    await page.goto(path);
    const ld = plain((await page.locator('script[type="application/ld+json"]').allTextContents()).join(' '));
    for (const q of qs) {
      await expect(page.locator('main').getByText(q, { exact: false }).first()).toBeAttached();
      expect(ld, q).toContain(plain(q));
    }
    const main = plain(await page.locator('main').textContent());
    expect(main).toMatch(path.startsWith('/fr/') ? /dans les 2 semaines/ : /within 2 weeks/);
    expect(main).toMatch(path.startsWith('/fr/') ? /dans les 14 jours/ : /within 14 days/);
    expect(main, 'the two weeks are not tied to direct deposit').not.toMatch(/two weeks of an electronic return filed with direct deposit|avec le dépôt direct, et plus tard/);
    await expect(page.locator(`main a[href="${guide}"]`).first()).toBeAttached();
  });
}
