// The calculators' first screen on a phone, in both languages (the plain-language pass, night of 2026-12-14).
// The pass had put each account's whole definition into its calculator's intro. Measured at 390x844 against the live
// site, the intro went from 5 lines to 10 or 11 in English and from 7 to 12 or 16 in French, and the first field slid
// from about y=500 to y=633 and 660, and to y=795 of 844 on the French FHSA calculator (docs/METRICS.md, v14.4).
// The intro now holds one sentence about the account, and what money put in does is said under the account's own
// field: 8 lines in English, 9 and 11 in French, the first field at y=579, 606 and 660. That field is written in
// src/components/SavingsField.astro, which the type check does not see, so this file is its safety net;
// tests/short-sentences.test.ts holds the words.
import { test, expect, type Page } from '@playwright/test';
import { RRSP_IS as RRSP_IS_EN, RRSP_TAX as RRSP_TAX_EN, FHSA_IS as FHSA_IS_EN, FHSA_TAX as FHSA_TAX_EN, RRSP as RRSP_EN, FHSA as FHSA_EN, TFSA_IS as TFSA_IS_EN, TFSA_OUT as TFSA_OUT_EN } from '../src/copy/accounts.en';
import { RRSP_IS as RRSP_IS_FR, RRSP_TAX as RRSP_TAX_FR, FHSA_IS as FHSA_IS_FR, FHSA_TAX as FHSA_TAX_FR, RRSP as RRSP_FR, FHSA as FHSA_FR, TFSA_IS as TFSA_IS_FR, TFSA_OUT as TFSA_OUT_FR } from '../src/copy/accounts.fr';

/** Non-breaking and thin spaces as plain ones. */
const plain = (s: string | null) => (s ?? '').replace(/[  ]/g, ' ').replace(/\s+/g, ' ').trim();
const ready = async (page: Page) => { await page.waitForLoadState('networkidle'); await page.evaluate(() => document.fonts.ready); };

/** Every page with a calculator at its top, and the lowest its first field may start on a 390x844 phone: where it
 *  starts on 2026-12-15 plus one line of the intro (27px), so an example that wraps differently in another tax year
 *  passes and a sentence added to an intro does not. On the live site the same fields started at 452 to 567 in English
 *  and 506 to 691 in French; with the whole definitions in the intros, at up to 660 and 795. */
const CALCULATORS: [path: string, firstFieldTop: number][] = [
  ['/rrsp-calculator/', 610], ['/fhsa-calculator/', 610], ['/tfsa-calculator/', 650], ['/tax-refund/', 510], ['/take-home-pay/', 620],
  ['/capital-gains/', 615], ['/investment-calculator/', 540], ['/ontario/', 540], ['/quebec/', 540],
  ['/fr/calculateur-reer/', 640], ['/fr/calculateur-celiapp/', 690], ['/fr/calculateur-celi/', 775], ['/fr/remboursement-impot/', 750], ['/fr/salaire-net/', 700],
  ['/fr/gain-en-capital/', 730], ['/fr/calculateur-placement/', 635], ['/fr/ontario/', 565], ['/fr/quebec/', 565],
];

for (const [path, ceiling] of CALCULATORS) {
  test(`${path}: the first field is whole on a phone's first screen`, async ({ page, isMobile }) => {
    test.skip(!isMobile, 'a phone check');
    await page.goto(path);
    await ready(page);
    const viewport = page.viewportSize()!;
    const first = page.locator('main').locator('input:not([type=hidden]):visible, select:visible').first();
    const box = (await first.boundingBox())!;
    expect(box.y + box.height, 'the first field ends inside the first screen').toBeLessThanOrEqual(viewport.height);
    expect(box.y, `the intro has not grown: the first field starts at ${Math.round(box.y)}`).toBeLessThanOrEqual(ceiling);
  });
}

const OWN: [path: string, field: string, is: string, tax: string, whole: string, other: string][] = [
  ['/rrsp-calculator/', 'c-rrsp', RRSP_IS_EN, RRSP_TAX_EN, RRSP_EN, FHSA_EN],
  ['/fr/calculateur-reer/', 'c-rrsp', RRSP_IS_FR, RRSP_TAX_FR, RRSP_FR, FHSA_FR],
  ['/fhsa-calculator/', 'c-fhsa', FHSA_IS_EN, FHSA_TAX_EN, FHSA_EN, RRSP_EN],
  ['/fr/calculateur-celiapp/', 'c-fhsa', FHSA_IS_FR, FHSA_TAX_FR, FHSA_FR, RRSP_FR],
];

for (const [path, field, is, tax, whole, other] of OWN) {
  test(`${path}: the intro says what the account is, and its own field says what money put in does @webkit`, async ({ page }) => {
    await page.goto(path);
    await ready(page);
    // The intro: the first sentence of the definition, without the rest
    const lede = plain(await page.locator('main .lede').first().textContent());
    expect(lede.startsWith(plain(is)), lede).toBe(true);
    expect(lede).not.toContain(plain(tax));
    // Under the account's own field: the rest, visible without opening anything, and read out with the field
    const about = page.locator(`#${field}-about`);
    await expect(about).toBeVisible();
    expect(plain(await about.textContent())).toBe(plain(tax));
    await expect(page.locator(`#${field}`)).toHaveAttribute('aria-describedby', `${field}-about`);
    // The line sits between the field's label and its box
    const label = (await page.locator(`label[for="${field}"]`).boundingBox())!;
    const line = (await about.boundingBox())!;
    const input = (await page.locator(`#${field}`).boundingBox())!;
    expect(line.y).toBeGreaterThanOrEqual(label.y + label.height - 1);
    expect(line.y + line.height).toBeLessThanOrEqual(input.y + 1);
    // Together the page still says the whole definition before any fold is opened
    const main = plain(await page.locator('main').innerText());
    for (const sentence of plain(whole).split(/(?<=\.)\s+/)) expect(main, sentence).toContain(sentence);
    // The other account keeps its whole definition beside its own field, in the fold
    await page.locator('details[data-more] > summary').click();
    const otherAbout = page.locator(field === 'c-rrsp' ? '#c-fhsa-about' : '#c-rrsp-about');
    await expect(otherAbout).toBeVisible();
    expect(plain(await otherAbout.textContent())).toBe(plain(other));
  });
}

// The TFSA calculator has no deposit field to carry the rest of the definition: its intro says the first sentence,
// which already says what a TFSA does to your tax, then what the calculator shows.
for (const [path, is, out] of [['/tfsa-calculator/', TFSA_IS_EN, TFSA_OUT_EN], ['/fr/calculateur-celi/', TFSA_IS_FR, TFSA_OUT_FR]]) {
  test(`${path}: the intro says what a TFSA is in one sentence`, async ({ page }) => {
    await page.goto(path);
    await ready(page);
    const lede = plain(await page.locator('main .lede').first().textContent());
    expect(lede.startsWith(plain(is)), lede).toBe(true);
    expect(lede).not.toContain(plain(out));
  });
}
