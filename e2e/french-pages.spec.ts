// Every French page (src/lib/i18n/routes.ts), in a real browser: it answers, it is French from top to
// bottom once its scripts have run and after a first edit, its figures are written the French way, its
// search-engine links pair it with its English twin both ways, it stays inside /fr/, it passes axe, and
// it fits a 390 px and a 320 px phone without sideways scrolling.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { PAIRS, SITE, englishOnPage, openFolds } from './fr-helpers';

const CHUNKS = 6;

/** href of the first tag matching `re` in an HTML string. */
const hrefIn = (html: string, re: RegExp) => re.exec(html)?.[1];

for (let chunk = 0; chunk < CHUNKS; chunk++) {
  test(`every French page (group ${chunk + 1} of ${CHUNKS}): French, paired, inside /fr/, accessible and the right width`, async ({ page, isMobile }) => {
    test.setTimeout(300_000);
    const pairs = PAIRS.filter((_, i) => i % CHUNKS === chunk);
    const problems: string[] = [];
    let errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    for (const [en, fr] of pairs) {
      errors = [];
      if (isMobile) await page.setViewportSize({ width: 390, height: 844 });
      const res = await page.goto(fr);
      expect(res?.status(), fr).toBe(200);
      await page.waitForTimeout(700); // scripts and number tweens settle
      await expect(page.locator('html'), fr).toHaveAttribute('lang', 'fr-CA');
      await expect(page.locator('h1'), `${fr}: one h1`).toHaveCount(1);
      // Search engines: canonical to itself, the hreflang trio, and the English twin pointing back
      await expect(page.locator('link[rel="canonical"]'), fr).toHaveAttribute('href', SITE + fr);
      await expect(page.locator('link[rel="alternate"][hreflang="fr-CA"]'), fr).toHaveAttribute('href', SITE + fr);
      await expect(page.locator('link[rel="alternate"][hreflang="en-CA"]'), fr).toHaveAttribute('href', SITE + en);
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]'), fr).toHaveAttribute('href', SITE + en);
      const enHtml = await (await page.request.get(en)).text();
      expect(hrefIn(enHtml, /<link[^>]*hreflang="fr-CA"[^>]*href="([^"]+)"/) ?? hrefIn(enHtml, /<link[^>]*href="([^"]+)"[^>]*hreflang="fr-CA"/), `${en} → ${fr}`).toBe(SITE + fr);
      // The switch leads to the twin, and the twin's switch leads back
      await expect(page.locator('.bar > [data-lang-switch]'), fr).toHaveAttribute('href', en);
      expect(hrefIn(enHtml, /<a[^>]*href="([^"]+)"[^>]*data-lang-switch/) ?? hrefIn(enHtml, /<a[^>]*data-lang-switch[^>]*href="([^"]+)"/), `${en} switch`).toBe(fr);
      // Every link to this site stays in French, the switch aside
      const strays = await page.evaluate(() => [...document.querySelectorAll<HTMLAnchorElement>('a[href]')]
        .filter((a) => !a.hasAttribute('data-lang-switch'))
        .map((a) => a.getAttribute('href')!)
        .filter((h) => /^\/(?!\/)/.test(h) || h.startsWith('https://maplesavings.ca'))
        .map((h) => h.replace('https://maplesavings.ca', ''))
        .filter((h) => !/^\/fr(\/|$|#)/.test(h) && !/^\/(_astro|api|favicon|og-image)/.test(h)));
      if (strays.length) problems.push(`${fr}: links out of /fr/: ${strays.join(', ')}`);
      // Accessibility
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      for (const v of axe.violations) problems.push(`${fr}: axe ${v.impact} ${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
      // French once the scripts have run, folds opened
      await openFolds(page);
      for (const f of await englishOnPage(page)) problems.push(`${fr} (loaded): ${f.re} …${f.at}…`);
      // …and after a first edit, where the page has a figure to edit
      const box = page.locator('main input[inputmode="numeric"]:visible').first();
      if (await box.count()) {
        const id = (await box.getAttribute('id')) ?? '';
        await box.click();
        await box.fill(/born/.test(id) ? '1990' : '61 500');
        await box.press('Tab');
        await page.waitForTimeout(900);
        await openFolds(page);
        for (const f of await englishOnPage(page)) problems.push(`${fr} (after typing in #${id}): ${f.re} …${f.at}…`);
      }
      // Width: no sideways scroll on this screen, and on a phone at 390 and 320 px
      const over = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if ((await over()) > 0) problems.push(`${fr}: ${await over()}px of sideways scroll at ${page.viewportSize()!.width}px`);
      if (isMobile) {
        await page.setViewportSize({ width: 320, height: 700 });
        await page.goto(fr);
        await page.waitForTimeout(500);
        if ((await over()) > 0) problems.push(`${fr}: ${await over()}px of sideways scroll at 320px`);
      }
      for (const e of errors) problems.push(`${fr}: console: ${e}`);
    }
    expect(problems).toEqual([]);
  });
}

test('the scan for English does find English: on the English home page and calculators', async ({ page }) => {
  for (const path of ['/', '/fhsa-calculator/', '/take-home-pay/']) {
    await page.goto(path);
    await page.waitForTimeout(500);
    const found = await englishOnPage(page);
    expect(found.length, path).toBeGreaterThan(20);
    expect(found.some((f) => f.re === String(/\$\d/)), `${path}: English figures found`).toBe(true);
  }
});

test('the 404 page answers in the language of the address, under /fr/ and at the root @webkit', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const fr = await page.goto('/fr/zzz/');
  expect(fr?.status()).toBe(404);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr-CA');
  await expect(page).toHaveTitle('Page introuvable | MapleSavings');
  await expect(page.locator('[data-not-found="fr"] h1')).toBeVisible();
  await expect(page.locator('[data-not-found="en"]')).toBeHidden();
  await expect(page.locator('h1:visible')).toHaveCount(1);
  // The header and footer are the French ones (Base.astro swaps them in before the first paint): French
  // labels, the brand and the plan button to the French home page, the switch back to English
  await expect(page.locator('.site-header')).toHaveCount(1);
  await expect(page.locator('.site-footer')).toHaveCount(1);
  await expect(page.locator('.brand')).toHaveAttribute('href', '/fr/');
  await expect(page.locator('.bar > [data-lang-switch]')).toHaveText('EN');
  await expect(page.locator('.bar > [data-lang-switch]')).toHaveAttribute('href', '/');
  expect((await englishOnPage(page, '.site-header')).map((f) => `${f.re} …${f.at}…`)).toEqual([]);
  expect((await englishOnPage(page, '.site-footer')).map((f) => `${f.re} …${f.at}…`)).toEqual([]);
  await expect(page.locator('.skip-link')).toHaveText('Aller au contenu');
  // Its links lead to French pages, and it is French throughout
  const links = await page.locator('[data-not-found="fr"] a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
  expect(links.length).toBeGreaterThan(0);
  for (const h of links) expect(h, 'a French 404 link').toMatch(/^\/fr\//);
  expect((await englishOnPage(page, 'main')).map((f) => `${f.re} …${f.at}…`)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(axe.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
  const en = await page.goto('/zzz/');
  expect(en?.status()).toBe(404);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-CA');
  await expect(page).toHaveTitle('Page not found | MapleSavings');
  await expect(page.locator('[data-not-found="en"] h1')).toBeVisible();
  await expect(page.locator('[data-not-found="fr"]')).toBeHidden();
  await expect(page.locator('h1:visible')).toHaveCount(1);
  expect(errors).toEqual([]);
});
