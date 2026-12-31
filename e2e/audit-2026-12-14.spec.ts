// The audit of 2026-12-14, in a browser, in both languages. Two of its fixes live in scripts inside .astro pages,
// which the type check doesn't see, so this file is their safety net:
//  - the refund estimator's answer names box E of the RL-1 beside box 22 of the T4 once Quebec is picked;
//  - a province page states its income tax once, as its calculator shows it (Ontario at $60,000: $8,321; the
//    take-home answer used to say $8,320, each tax rounded on its own).
import { test, expect, type Page } from '@playwright/test';

/** Waits until the calculator's script has run (a French page fetches its words first). */
const settled = async (page: Page) => { await page.waitForLoadState('networkidle'); await page.waitForTimeout(400); };
/** Non-breaking and thin spaces as plain ones. */
const plain = (s: string | null) => (s ?? '').replace(/[  ]/g, ' ');

test('the refund estimator names the RL-1 beside the T4 in Quebec, and only there', async ({ page }) => {
  await page.goto('/tax-refund/');
  await settled(page);
  const sub = page.locator('[data-o="sub"]');
  // No tax taken off yet: the answer is the year's tax, with where to find the tax already paid
  await page.locator('[data-f="withheld"]').fill('');
  await page.locator('#f-province').selectOption('ON');
  await expect(sub).toContainText('(box 22 of your T4)');
  await page.locator('#f-province').selectOption('QC');
  await expect(sub).toContainText('(box 22 of your T4 plus box E of your RL-1)');
  await page.locator('#f-province').selectOption('BC');
  await expect(sub).not.toContainText('RL-1');
});

test('/fr/remboursement-impot/ : le relevé 1 est nommé au Québec, pas ailleurs', async ({ page }) => {
  await page.goto('/fr/remboursement-impot/');
  await settled(page);
  const sub = page.locator('[data-o="sub"]');
  await page.locator('[data-f="withheld"]').fill('');
  await page.locator('#f-province').selectOption('QC');
  await expect.poll(async () => plain(await sub.textContent())).toContain('(case 22 de votre feuillet T4 et case E de votre relevé 1)');
  await page.locator('#f-province').selectOption('ON');
  await expect.poll(async () => plain(await sub.textContent())).toContain('(case 22 de votre feuillet T4)');
});

for (const [path, calc, other] of [['/ontario/', '$8,321', '$8,320'], ['/fr/ontario/', '8 321 $', '8 320 $']] as const) {
  test(`${path} states the income tax on $60,000 once, as its calculator shows it`, async ({ page }) => {
    await page.goto(path);
    await settled(page);
    // Everything the page says, the answers inside closed folds included (innerText would leave them out)
    const main = plain(await page.locator('main').evaluate((el) => {
      const copy = el.cloneNode(true) as HTMLElement;
      copy.querySelectorAll('script, style, template').forEach((n) => n.remove());
      return copy.textContent ?? '';
    }));
    expect(main).toContain(calc);
    expect(main).not.toContain(other);
    // The take-home answer still gives the year's take-home pay and sends the reader to the lines
    expect(main).toMatch(/47[ ,]340/);
    await expect(page.locator(`main a[href="${path.startsWith('/fr/') ? '/fr/salaire-net/' : '/take-home-pay/'}"]`).first()).toBeAttached();
  });
}

test('the home plan describes itself and says where its button goes', async ({ page }) => {
  await page.goto('/');
  await settled(page);
  await expect(page.locator('[data-s="title"]')).toHaveText('This plan starts with an FHSA');
  await expect(page.locator('[data-s="ctaLead"]')).toHaveText('Any bank or investing app that offers these accounts follows the same tax rules. This button opens Wealthsimple’s sign-up page, where you choose the account.');
  await expect(page.locator('main')).not.toContainText('We suggest');
  await page.goto('/fr/');
  await settled(page);
  await expect(page.locator('[data-s="title"]')).toHaveText('Ce plan commence par un CELIAPP');
  await expect(page.locator('main')).not.toContainText('Nous suggérons');
});
