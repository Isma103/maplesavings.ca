// The layout fixes from the post-deploy design review of 2026-12-09 (private audit folder, session2/POSTDEPLOY.json),
// held in both languages: referral buttons that wrap as one centred label (F1), the home page's first screen in
// French on a tablet and a desktop (F2), wide tables on a phone (F3, F4), the French 404's own header and footer
// (F5), the province grid at 320px (F8) and the comparison table that follows the plan (F15).
import { test, expect, type Page } from '@playwright/test';
import { openFolds, say } from './fr-helpers';

const PHONES = [320, 360, 390];
const noSidewaysScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

// F1: "Ouvrir un CELIAPP chez Wealthsimple" split into two side-by-side columns at 390px, because a span made
// " chez Wealthsimple" a second flex item of the button. Every line of a label must be centred in its button.
async function referralLabels(page: Page) {
  return page.locator('a.btn[rel~="sponsored"]').evaluateAll((as) => as.filter((a) => (a as HTMLElement).offsetParent).map((a) => {
    const btn = a.getBoundingClientRect();
    const mid = btn.left + btn.width / 2;
    // Every visible child of the button is text: a hidden "opens in a new tab" span is the only element allowed
    const shown = [...a.children].filter((c) => getComputedStyle(c).position !== 'absolute');
    const lines: { top: number; mid: number }[] = [];
    for (const node of a.childNodes) {
      if (node.nodeType !== Node.TEXT_NODE || !node.textContent!.trim()) continue;
      const r = document.createRange(); r.selectNodeContents(node);
      for (const rect of r.getClientRects()) if (rect.width > 1) lines.push({ top: Math.round(rect.top), mid: rect.left + rect.width / 2 });
    }
    const tops = new Set(lines.map((l) => l.top));
    return {
      label: (a.firstChild?.textContent ?? '').trim(),
      shown: shown.length,
      oneRectPerLine: tops.size === lines.length,
      offCentre: Math.max(0, ...lines.map((l) => Math.abs(l.mid - mid))),
      inside: btn.left >= -0.5 && btn.right <= innerWidth + 0.5,
    };
  }));
}

test.describe('on a phone @webkit', () => {
  test('every referral button wraps as one centred label, and the calculators’ ones name Wealthsimple (F1)', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phone widths');
    test.setTimeout(120_000);
    for (const path of ['/fhsa-calculator/', '/fr/calculateur-celiapp/', '/quebec/', '/fr/quebec/', '/rrsp-calculator/', '/fr/calculateur-reer/']) {
      for (const w of PHONES) {
        await page.setViewportSize({ width: w, height: 844 });
        await page.goto(path);
        await expect(page.locator('[data-out="ctaBtn"]')).toContainText('Wealthsimple');
        const labels = await referralLabels(page);
        expect(labels.length, `${path} at ${w}px`).toBeGreaterThan(0);
        for (const l of labels) {
          const at = `${path} at ${w}px: «${l.label}»`;
          expect(l.shown, `${at}: one run of text`).toBe(0);
          expect(l.oneRectPerLine, `${at}: lines stacked, not side by side`).toBe(true);
          expect(l.offCentre, `${at}: every line centred`).toBeLessThanOrEqual(2);
          expect(l.inside, `${at}: inside the screen`).toBe(true);
        }
      }
    }
  });

  test('the home page’s province grid fits a 320px screen, in both languages (F8)', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phone widths');
    for (const path of ['/', '/fr/']) {
      for (const w of PHONES) {
        await page.setViewportSize({ width: w, height: 844 });
        await page.goto(path);
        await page.locator('.provinces .sec-fold > summary').click();
        const cells = await page.locator('.prov-grid a').evaluateAll((as) => {
          const grid = as[0].parentElement!.closest('.prov-grid')!.getBoundingClientRect();
          return as.map((a) => {
            const r = a.getBoundingClientRect();
            return { name: a.textContent!.trim().slice(0, 30), inside: r.left >= grid.left - 0.5 && r.right <= grid.right + 0.5, clipped: a.scrollWidth > a.clientWidth + 1 };
          });
        });
        expect(cells.length, path).toBe(13);
        for (const c of cells) {
          expect(c.inside, `${path} at ${w}px: ${c.name}`).toBe(true);
          expect(c.clipped, `${path} at ${w}px: ${c.name} cut`).toBe(false);
        }
        expect(await noSidewaysScroll(page), `${path} at ${w}px`).toBe(true);
      }
    }
  });

  test('a table wider than the screen says it scrolls, keeps its first column and fades its edge (F3)', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phone widths');
    for (const path of ['/', '/fr/', '/blog/tax-brackets-canada-2026/', '/fr/guides/paliers-imposition-canada-2026/']) {
      for (const w of [320, 390]) {
        await page.setViewportSize({ width: w, height: 844 });
        await page.goto(path);
        // The home page's table is in a fold: opening it is when the table first has a width to measure
        await openFolds(page);
        const wraps = page.locator('main .table-wrap');
        const n = await wraps.count();
        let wide = 0;
        for (let i = 0; i < n; i++) {
          const wrap = wraps.nth(i);
          if (!(await wrap.isVisible())) continue;
          const over = await wrap.evaluate((e) => e.scrollWidth > e.clientWidth + 1);
          if (!over) continue;
          wide++;
          const at = `${path} at ${w}px, table ${i + 1}`;
          await expect(wrap, at).toHaveAttribute('tabindex', '0');
          await expect(wrap, at).toHaveAttribute('aria-label', /\S/);
          await expect(wrap, at).toHaveAttribute('data-overflow', /right/);
          const hint = wrap.locator('xpath=preceding-sibling::*[1][contains(@class, "table-hint")]');
          await expect(hint, at).toBeVisible();
          await expect(hint, at).toHaveText(path.startsWith('/fr/') ? 'Glissez de côté pour voir toutes les colonnes' : 'Slide sideways to see every column');
          expect(await wrap.locator('tr :is(th, td):first-child').first().evaluate((c) => getComputedStyle(c).position), at).toBe('sticky');
          // At the far end the fade moves to the left edge, where the first column now covers the rest
          await wrap.evaluate((e) => { e.scrollLeft = e.scrollWidth; });
          await expect(wrap, at).toHaveAttribute('data-overflow', 'left');
        }
        expect(wide, `${path} at ${w}px: a wide table to check`).toBeGreaterThan(0);
        expect(await noSidewaysScroll(page), `${path} at ${w}px`).toBe(true);
      }
    }
  });

  test('the RRSP or FHSA guide’s table fits a 390px screen in both languages, so it needs no hint (F4)', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phone widths');
    await page.setViewportSize({ width: 390, height: 844 });
    for (const path of ['/blog/rrsp-vs-fhsa/', '/fr/guides/reer-ou-celiapp/']) {
      await page.goto(path);
      const wrap = page.locator('main .table-wrap').first();
      expect(await wrap.evaluate((e) => e.scrollWidth <= e.clientWidth + 1), path).toBe(true);
      await expect(page.locator('main .table-hint:visible'), path).toHaveCount(0);
      // The empty corner cell still has a name for screen readers
      await expect(wrap.locator('thead th').first(), path).toHaveText(path.startsWith('/fr/') ? 'Caractéristique' : 'Feature');
    }
  });

  test('the French 404’s phone menu opens, in French (F5)', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phone menu');
    await page.goto('/fr/zzz/');
    const btn = page.locator('.menu-btn');
    await expect(btn.locator('.visually-hidden')).toHaveText(/Ouvrir le menu/);
    await btn.click();
    await expect(btn).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#mobile-menu .mm-list a').first()).toBeVisible();
    await expect(page.locator('#mobile-menu .mm-list a[href^="/fr/"]').first()).toBeVisible();
  });
});

test.describe('on a desktop', () => {
  test('wide screens show no scroll hint (F3)', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop layout');
    for (const path of ['/', '/fr/', '/blog/tax-brackets-canada-2026/', '/fr/guides/paliers-imposition-canada-2026/']) {
      await page.goto(path);
      await expect(page.locator('main .table-hint:visible'), path).toHaveCount(0);
    }
  });

  // F2: at 768x1024 and 1440x900 the French answer fell below the first screen
  for (const size of [{ width: 1440, height: 900 }, { width: 768, height: 1024 }]) {
    test(`the French first screen at ${size.width}x${size.height} keeps the hills, the sentence card and the answer (F2)`, async ({ page, isMobile }) => {
      test.skip(isMobile, 'desktop and tablet layouts');
      await page.setViewportSize(size);
      for (const path of ['/fr/', '/']) {
        await page.goto(path);
        const bottom = async (s: string) => { const b = (await page.locator(s).first().boundingBox())!; return b.y + b.height; };
        const hills = (await page.locator('.hero .hills').boundingBox())!;
        // A tablet stacks the headline over the card, so less of the landscape shows (English 155px, French 112px)
        expect(hills.y, `${path}: the hills start well above the fold`).toBeLessThan(size.height - (size.width > 1020 ? 150 : 100));
        for (const s of ['h1', '#s-goal', '[data-s="title"]', '[data-s="big"]']) expect(await bottom(s), `${path} ${s} on the first screen`).toBeLessThanOrEqual(size.height);
        if (size.width > 1020) {
          expect(await bottom('.pb-more'), `${path}: the card's button on the first screen`).toBeLessThanOrEqual(size.height);
          expect(await bottom('.hero .frame'), `${path}: the whole landscape fits the first screen`).toBeLessThanOrEqual(size.height);
        }
      }
    });
  }
});

// F15: the comparison table tinted the FHSA column whatever the plan said
test('the comparison table tints the account the plan recommends, in both languages (F15)', async ({ page }) => {
  const tinted = () => page.locator('.compare tbody tr').first().locator('td').evaluateAll((tds) =>
    tds.filter((td) => getComputedStyle(td).fontWeight === '600').map((td) => td.getAttribute('data-acct')));
  for (const path of ['/', '/fr/']) {
    await page.goto(path);
    // The answers given in English follow the visitor to the French page (src/lib/profile.ts): start afresh
    await page.evaluate(() => sessionStorage.clear());
    await page.reload();
    await expect(page.locator('[data-planner]')).toHaveAttribute('data-world', 'sun');
    expect(await tinted(), `${path}: the example plan`).toEqual(['fhsa']);
    await page.locator('#s-goal').selectOption('retire');
    await say(page, '#s-income', '120000');
    await expect(page.locator('[data-planner]')).toHaveAttribute('data-world', 'pine');
    expect(await tinted(), `${path}: retirement`).toEqual(['rrsp']);
    await page.locator('#s-goal').selectOption('flex');
    await expect(page.locator('[data-planner]')).toHaveAttribute('data-world', 'lake');
    expect(await tinted(), `${path}: flexible savings`).toEqual(['tfsa']);
  }
});

// F5: the French 404's plan button and links lead to the French home page
test('the 404 page’s plan links go to the planner in the address’s language (F5)', async ({ page }) => {
  await page.goto('/fr/zzz/');
  await expect(page.locator('.brand')).toHaveAttribute('href', '/fr/');
  await expect(page.locator('a.header-cta')).toHaveAttribute('href', '/fr/#plan');
  await expect(page.locator('[data-lang-switch]').first()).toHaveAttribute('href', '/');
  await page.goto('/zzz/');
  await expect(page.locator('.brand')).toHaveAttribute('href', '/');
  await expect(page.locator('a.header-cta')).toHaveAttribute('href', '/#plan');
  await expect(page.locator('[data-lang-switch]').first()).toHaveAttribute('href', '/fr/');
});
