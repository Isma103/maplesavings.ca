// The 2027 bracket guide in both languages: its tables, its Quebec row, its links, and a 320px phone.
import { test, expect } from '@playwright/test';

for (const [path, other, quebec, link2026] of [
  ['/blog/tax-brackets-canada-2027/', '/fr/guides/paliers-imposition-canada-2027/', 'not published yet', '/blog/tax-brackets-canada-2026/'],
  ['/fr/guides/paliers-imposition-canada-2027/', '/blog/tax-brackets-canada-2027/', 'pas encore publié', '/fr/guides/paliers-imposition-canada-2026/'],
] as const) {
  test(`${path}: fourteen tables with captions, Quebec said as not published, each province linked, and it fits 320px @webkit`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('link[rel="alternate"][hreflang]').first()).toBeAttached();
    // Its twin in the other language (the English one is also the x-default)
    expect(await page.locator(`link[rel="alternate"][href$="${other}"]`).count()).toBeGreaterThanOrEqual(1);
    // Federal, the overview, and twelve provinces and territories; every table named by its caption
    const tables = page.locator('main table');
    await expect(tables).toHaveCount(14);
    for (const cap of await page.locator('main table caption').allTextContents()) expect(cap.trim().length).toBeGreaterThan(20);
    await expect(page.locator('main [data-quebec]')).toContainText(quebec);
    await expect(page.locator('main [data-quebec] time')).toHaveAttribute('datetime', '2026-12-09');
    await expect(page.locator('main [data-province]')).toHaveCount(12);
    for (const s of await page.locator('main [data-province]').all()) await expect(s.locator('a[href]').last()).toHaveAttribute('href', /^\/(fr\/)?[a-z-]+\/$/);
    await expect(page.locator(`main a[href="${link2026}"]`).first()).toBeAttached();
    // Article and FAQ structured data
    const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
    expect(ld).toContain('"FAQPage"');
    expect(ld).toMatch(/"(Article|BlogPosting)"/);
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
}

test('the 2026 guide links to the 2027 one, in both languages', async ({ page }) => {
  await page.goto('/blog/tax-brackets-canada-2026/');
  await expect(page.locator('main a[href="/blog/tax-brackets-canada-2027/"]').first()).toBeAttached();
  await page.goto('/fr/guides/paliers-imposition-canada-2026/');
  await expect(page.locator('main a[href="/fr/guides/paliers-imposition-canada-2027/"]').first()).toBeAttached();
});
