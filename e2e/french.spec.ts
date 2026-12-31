// The French site (docs/FRENCH.md): the language switch in the bar, a French page that is French from
// header to footer and stays in French, the referral disclosure in French before every button, the
// bilingual 404, and no cookies or local storage. Tagged @webkit: the switch sits in the sticky bar,
// which Safari lays out itself, so these also run in the iPhone project.
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const DISCLOSURE_FR = 'MapleSavings reçoit une prime si vous ouvrez';

/** Every French page the build lists in its sitemap, as a path. */
async function frenchPages(page: Page): Promise<string[]> {
  const res = await page.request.get('/sitemap.xml');
  const xml = await res.text();
  return [...xml.matchAll(/<loc>https:\/\/maplesavings\.ca(\/fr\/[^<]*)<\/loc>/g)].map((m) => m[1]);
}

test('the language switch is in the bar without opening the menu, 44px, and leads to the French page @webkit', async ({ page }) => {
  await page.goto('/about/');
  const sw = page.locator('.bar > [data-lang-switch]');
  await expect(sw).toBeVisible();
  await expect(sw).toHaveText('FR');
  // The name says the language and contains the code on screen, so "click FR" works by voice (WCAG 2.5.3)
  await expect(sw).toHaveAccessibleName('FR, Français');
  await expect(sw).toHaveAttribute('hreflang', 'fr-CA');
  await expect(sw).toHaveAttribute('lang', 'fr');
  const box = (await sw.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
  // Inside the screen, beside the menu button on a phone, and nothing in the bar overlaps
  const vw = page.viewportSize()!.width;
  expect(box.x + box.width).toBeLessThanOrEqual(vw);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(vw);
  const menuBtn = page.locator('.menu-btn');
  if (await menuBtn.isVisible()) {
    const m = (await menuBtn.boundingBox())!;
    expect(m.x).toBeGreaterThanOrEqual(box.x + box.width);
    expect(m.width).toBeGreaterThanOrEqual(44);
    expect(m.x + m.width).toBeLessThanOrEqual(vw);
  }
  await sw.click();
  await expect(page).toHaveURL(/\/fr\/a-propos\/$/);
});

test('the French about page is French from header to footer @webkit', async ({ page }) => {
  await page.goto('/fr/a-propos/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr-CA');
  await expect(page.locator('h1')).toHaveText('À propos de MapleSavings');
  await expect(page).toHaveTitle(/À propos de MapleSavings/);
  await expect(page.locator('a.skip-link')).toHaveText('Aller au contenu');
  await expect(page.locator('.site-header')).not.toContainText('Calculators');
  await expect(page.locator('.menu-btn .visually-hidden')).toHaveText(/Ouvrir le menu/);
  const footer = page.locator('footer.site-footer');
  await expect(footer).toContainText('Provinces et territoires');
  await expect(footer).toContainText('Calculateurs');
  await expect(footer).not.toContainText('Calculators');
  await expect(footer).not.toContainText('Provinces & territories');
  // The facts the English page states, in French
  await expect(page.locator('main')).toContainText('n’est pas conseiller financier et n’est inscrit auprès d’aucun organisme de réglementation des valeurs mobilières');
  // hreflang both ways
  await expect(page.locator('link[rel="alternate"][hreflang="en-CA"]')).toHaveAttribute('href', 'https://maplesavings.ca/about/');
  await expect(page.locator('link[rel="alternate"][hreflang="fr-CA"]')).toHaveAttribute('href', 'https://maplesavings.ca/fr/a-propos/');
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute('href', 'https://maplesavings.ca/about/');
});

test('French pages link only to French pages, except the language switch @webkit', async ({ page }) => {
  test.setTimeout(180_000); // every French page, one after the other
  for (const path of await frenchPages(page)) {
    await page.goto(path);
    const english = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLAnchorElement>('a[href^="/"]')]
        .filter((a) => !a.hasAttribute('data-lang-switch'))
        .map((a) => a.getAttribute('href')!)
        .filter((h) => !/^\/fr(\/|$)/.test(h) && !/^\/(_astro|api|favicon|og-image)/.test(h)));
    expect(english, path).toEqual([]);
  }
});

test('every referral button on a French page has the French disclosure before it, in the same block @webkit', async ({ page }) => {
  test.setTimeout(180_000);
  const paths = await frenchPages(page);
  expect(paths.length).toBeGreaterThan(0);
  for (const path of paths) {
    await page.goto(path);
    const problems = await page.evaluate((sentence) => {
      const out: string[] = [];
      for (const a of document.querySelectorAll<HTMLAnchorElement>('a[href*="wealthsimple.com/invite"]')) {
        if (a.rel !== 'sponsored noopener noreferrer') out.push(`rel "${a.rel}"`);
        // The nearest block that holds both the button and a paragraph saying the sentence before it
        let block: Element | null = a.parentElement;
        let found = false;
        for (let depth = 0; block && depth < 5 && !found; depth++, block = block.parentElement) {
          if (block.matches('main, body')) break;
          found = [...block.querySelectorAll('p')].some((p) => (p.textContent ?? '').includes(sentence) && !!(p.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING));
        }
        if (!found) out.push(`"${a.textContent?.trim()}" has no "${sentence}" before it`);
      }
      return out;
    }, DISCLOSURE_FR);
    expect(problems, path).toEqual([]);
  }
});

test('the phone menu is French, with the switch at its top @webkit', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone navigation');
  await page.goto('/fr/a-propos/');
  await page.locator('.menu-btn').click();
  await expect(page.locator('.menu-btn')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.menu-btn .visually-hidden')).toHaveText(/Fermer le menu/);
  const menu = page.locator('#mobile-menu');
  await expect(menu).toContainText('Calculateur de CELIAPP');
  await expect(menu).toContainText('Par province et territoire');
  await expect(menu).not.toContainText('Calculators');
  await expect(menu.locator('a[href="/fr/calculateur-celiapp/"]')).toHaveCount(1);
  const sw = menu.locator('[data-lang-switch]');
  await expect(sw).toHaveText('English');
  await expect(sw).toHaveAttribute('href', '/about/');
  expect((await sw.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(page.locator('.menu-btn .visually-hidden')).toHaveText(/Ouvrir le menu/);
});

test('the switch leads back to the English page @webkit', async ({ page }) => {
  await page.goto('/fr/a-propos/');
  const sw = page.locator('.bar > [data-lang-switch]');
  await expect(sw).toBeVisible();
  await expect(sw).toHaveText('EN');
  await expect(sw).toHaveAccessibleName('EN, English');
  await sw.click();
  await expect(page).toHaveURL(/\/about\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-CA');
  await expect(page.locator('h1')).toHaveText('About MapleSavings');
});

test('the 404 page answers in the language of the address @webkit', async ({ page }) => {
  await page.goto('/fr/nulle-part/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr-CA');
  await expect(page).toHaveTitle('Page introuvable | MapleSavings');
  await expect(page.locator('[data-not-found="fr"] h1')).toBeVisible();
  await expect(page.locator('[data-not-found="en"]')).toBeHidden();
  await expect(page.locator('[data-not-found="fr"] a[href="/fr/calculateur-celiapp/"]')).toBeVisible();
  await page.goto('/nowhere/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-CA');
  await expect(page).toHaveTitle('Page not found | MapleSavings');
  await expect(page.locator('[data-not-found="en"] h1')).toHaveText('That page isn’t here.');
  await expect(page.locator('[data-not-found="fr"]')).toBeHidden();
});

test('French pages pass the same accessibility and layout checks as the English ones', async ({ page }) => {
  test.setTimeout(300_000); // axe on every French page
  for (const path of [...(await frenchPages(page)), '/fr/nulle-part/']) {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(path);
    await page.waitForTimeout(600);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${path} ${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0);
    expect(errors, path).toEqual([]);
    page.removeAllListeners('pageerror');
  }
});

test('switching languages sets no cookie and writes nothing to local storage @webkit', async ({ page, context }) => {
  await page.goto('/about/');
  await page.locator('.bar > [data-lang-switch]').click();
  await expect(page).toHaveURL(/\/fr\/a-propos\/$/);
  await page.goto('/fr/divulgation/');
  await page.locator('.bar > [data-lang-switch]').click();
  await expect(page).toHaveURL(/\/disclosure\/$/);
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => document.cookie)).toBe('');
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
});
