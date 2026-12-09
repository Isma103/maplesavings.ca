// What the pre-merge review of the French site asked for (2026-12-09), in a real browser:
// - a page's French words come in their own chunk, fetched on French pages only (src/scripts/lazy-words.ts). If that
//   chunk can't be fetched the page says so in French and throws nothing; what a visitor types while it is on its way
//   is kept (audit SEO-1, CODE-04, CODE-05);
// - each language has its own share image, served, with its own alt text (N10, SEO-4), and the icons are linked;
// - a French guide was first published the day the French site went up (SEO-2).
import { test, expect, type Page } from '@playwright/test';

const SITE = 'https://maplesavings.ca';
const FAILED_FR = 'Le calculateur n’a pas pu se charger. Rechargez la page pour l’utiliser.';
/** A French copy chunk, by its module's name (Vite names a dynamic chunk after its module: plan-view.fr.<hash>.js) */
const chunk = (name: string) => new RegExp(`/_astro/${name.replace('.', '\\.')}\\.fr\\.[\\w-]+\\.js$`);

function errorsOf(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

test.describe('French words that cannot be fetched', () => {
  const cases: [string, string, string][] = [
    ['/fr/', 'plan-view', '[data-planner]'],
    ['/fr/calculateur-celiapp/', 'savings-calculator', '[data-calc]'],
    ['/fr/salaire-net/', 'take-home-pay', '[data-thp]'],
  ];
  for (const [path, name, root] of cases) {
    test(`${path}: ${name}.fr aborted -> the page says so in French and throws nothing`, async ({ page }) => {
      const errors = errorsOf(page);
      let aborted = 0;
      await page.route(chunk(name), (r) => { aborted++; return r.abort(); });
      await page.goto(path);
      await expect(page.locator(`${root}[data-load-failed]`)).toHaveCount(1);
      const note = page.locator(`${root} [data-load-failed-note]`);
      await expect(note).toBeVisible();
      await expect(note).toHaveText(FAILED_FR);
      await expect(note).toHaveAttribute('role', 'alert');
      expect(aborted, 'the chunk was asked for').toBeGreaterThan(0);
      // The server-rendered French stays: the headline is still the page's own
      await expect(page.locator('h1')).not.toBeEmpty();
      expect(errors).toEqual([]);
    });
  }

  test('when the chunk arrives, no failure note is shown', async ({ page }) => {
    const errors = errorsOf(page);
    await page.goto('/fr/calculateur-celiapp/');
    await expect(page.locator('[data-calc] [data-out="ctaTitle"]')).not.toBeEmpty();
    await expect(page.locator('[data-load-failed-note]')).toHaveCount(0);
    // (the <template data-load-failed> that holds the note is always there)
    await expect(page.locator(':not(template)[data-load-failed]')).toHaveCount(0);
    expect(errors).toEqual([]);
  });
});

test('/fr/: an income typed before the French words arrive is kept and counted', async ({ page }) => {
  const errors = errorsOf(page);
  let release!: () => void;
  const gate = new Promise<void>((ok) => { release = ok; });
  let held = 0;
  await page.route(chunk('plan-view'), async (r) => { held++; await gate; await r.continue(); });
  await page.goto('/fr/', { waitUntil: 'domcontentloaded' });
  await expect.poll(() => held, { message: 'the planner asked for its French words' }).toBeGreaterThan(0);
  await page.locator('#s-income').fill('85000');
  release();
  // The example's 615 $ gives way to the typed income's figure, and the field keeps what was typed
  await expect(page.locator('[data-s="big"]')).not.toHaveText(/^615/);
  await expect(page.locator('#s-income')).toHaveValue(/^85[\s  ,]?000$/);
  await expect(page.locator('[data-stamp]')).toBeHidden();
  expect(errors).toEqual([]);
});

test('English pages never fetch a French chunk', async ({ page }) => {
  const french: string[] = [];
  page.on('request', (r) => { if (/\.fr\.[\w-]+\.js$/.test(r.url())) french.push(r.url()); });
  for (const path of ['/', '/fhsa-calculator/', '/take-home-pay/', '/tax-refund/', '/tfsa-calculator/', '/ontario/']) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
  }
  expect(french).toEqual([]);
});

test.describe('the share image and the icons, per language', () => {
  const cases: [string, string, RegExp][] = [
    ['/', '/og-image.png', /^MapleSavings: a one-sentence savings plan/],
    ['/blog/rrsp-deadline/', '/og-image.png', /^MapleSavings: a one-sentence savings plan/],
    ['/fr/', '/og-image-fr.png', /^MapleSavings : un plan d’épargne en une phrase/],
    ['/fr/guides/date-limite-reer/', '/og-image-fr.png', /^MapleSavings : un plan d’épargne en une phrase/],
  ];
  for (const [path, image, alt] of cases) {
    test(`${path} shares ${image}`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', SITE + image);
      await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', SITE + image);
      await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute('content', alt);
      await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute('content', '1200');
      const res = await page.request.get(image);
      expect(res.status()).toBe(200);
      expect(res.headers()['content-type']).toContain('image/png');
    });
  }

  test('a French guide: its Article markup names the French image and the day the French site went up', async ({ page }) => {
    await page.goto('/fr/guides/date-limite-reer/');
    const article = await page.locator('script[type="application/ld+json"]').evaluateAll((els) =>
      els.flatMap((e) => { const d = JSON.parse(e.textContent ?? 'null'); return Array.isArray(d) ? d : [d]; }).find((d) => d?.['@type'] === 'Article'));
    expect(article.image).toBe(`${SITE}/og-image-fr.png`);
    expect(article.datePublished).toBe('2026-12-09');
    await page.goto('/blog/rrsp-deadline/');
    const en = await page.locator('script[type="application/ld+json"]').evaluateAll((els) =>
      els.flatMap((e) => { const d = JSON.parse(e.textContent ?? 'null'); return Array.isArray(d) ? d : [d]; }).find((d) => d?.['@type'] === 'Article'));
    expect(en.image).toBe(`${SITE}/og-image.png`);
    expect(en.datePublished).toBe('2026-12-02');
  });

  test('the icons are linked and served', async ({ page }) => {
    await page.goto('/fr/');
    for (const [sel, href, type] of [
      ['link[rel="icon"][href="/favicon.ico"]', '/favicon.ico', 'image/x-icon'],
      ['link[rel="icon"][href="/favicon.svg"]', '/favicon.svg', 'image/svg+xml'],
      ['link[rel="icon"][href="/icon-512.png"]', '/icon-512.png', 'image/png'],
      ['link[rel="apple-touch-icon"]', '/apple-touch-icon.png', 'image/png'],
    ] as const) {
      await expect(page.locator(sel)).toHaveAttribute('href', href);
      const res = await page.request.get(href);
      expect(res.status(), href).toBe(200);
      expect(res.headers()['content-type'], href).toContain(type);
    }
  });
});
