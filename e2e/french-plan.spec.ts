// The French home page plan (src/scripts/planner.ts): it fetches its French words before wiring itself,
// so these check that nothing jumps while it does, that the sentence card fits its longer words on a
// phone ("à Terre-Neuve-et-Labrador", "dans les Territoires du Nord-Ouest", "ma première propriété")
// with the "$" after the amount, and that the link it copies and the phone's answer bar stay French.
import { test, expect } from '@playwright/test';
import { FR_MONEY, englishOnPage, say } from './fr-helpers';

test('the French sentence card: the amount before its "$", and the first screen keeps the landscape @webkit', async ({ page, isMobile }) => {
  await page.goto('/fr/');
  // "Je gagne [60 000] $ par année": the sign follows the field
  const sign = await page.locator('#s-income').evaluate((el) => {
    const tok = el.parentElement!;
    const s = tok.querySelector('.tok-sign') ?? tok.nextElementSibling;
    const a = el.getBoundingClientRect(), b = (s as HTMLElement | null)?.getBoundingClientRect();
    return { text: s?.textContent?.trim(), after: !!b && b.left >= a.right - 1 };
  });
  expect(sign.text).toBe('$');
  expect(sign.after, 'the $ sits after the amount').toBe(true);
  await expect(page.locator('[data-s="big"]')).toHaveText(FR_MONEY);
  // The first screen (journeys.spec.ts holds the English page to it). On a desktop the French card
  // takes the short-screen spacing (index.astro) and ends on its button, with the hills behind it;
  // the frame's lower edge falls a little below 900 px, which the English page keeps above
  const viewport = page.viewportSize()!;
  const bottom = async (s: string) => { const b = (await page.locator(s).first().boundingBox())!; return b.y + b.height; };
  if (!isMobile) {
    for (const s of ['h1', '#s-goal', '[data-s="title"]', '[data-s="big"]', '.pb-more']) expect(await bottom(s), `${s} on the first screen`).toBeLessThanOrEqual(viewport.height);
    const hills = (await page.locator('.hero .hills').boundingBox())!;
    expect(hills.y, 'the hills start well above the fold').toBeLessThan(viewport.height - 150);
  } else {
    // A phone: the question and the sentence (the answer's figure has its own test below)
    for (const s of ['h1', '#s-goal']) expect(await bottom(s), `${s} on the first screen`).toBeLessThanOrEqual(viewport.height);
  }
});

// The French card was about 200 px longer than the English on a phone, which put the answer below the
// first screen. Since 2026-12-08 it is shorter (the pill gives « CELIAPP » alone, « par an », « et j’épargne »,
// a shorter fine print and hint: tests/home-fr.test.ts), and the answer's figure is back on the first screen.
test('on a phone, the French first screen shows the answer, as the English one does', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone layout');
  await page.goto('/fr/');
  const box = (await page.locator('[data-s="big"]').boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(page.viewportSize()!.height);
});

test('the longest French words fit the card on a phone, at 390 and 320 px @webkit', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone layout');
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/fr/');
    await expect(page.locator('[data-s="big"]')).toHaveText(FR_MONEY);
    for (const [goal, prov] of [['home', 'NL'], ['home', 'NT'], ['retire', 'NL'], ['flex', 'NT']]) {
      await page.locator('#s-goal').selectOption(goal);
      await page.locator('#s-province').selectOption(prov);
      await say(page, '#s-income', '1 250 000');
      const card = (await page.locator('[data-planner]').boundingBox())!;
      for (const id of ['#s-province', '#s-goal', '#s-cadence', '#s-income', '#s-amount', ...(goal === 'home' ? ['#s-owned'] : [])]) {
        const word = (await page.locator(id).locator('xpath=..').boundingBox())!;
        expect(word.x + word.width, `${id} at ${width}px, ${goal} ${prov}`).toBeLessThanOrEqual(card.x + card.width - 8);
        expect(word.x, `${id} at ${width}px`).toBeGreaterThanOrEqual(card.x);
      }
      // The province word shows its whole name, never cut
      const cut = await page.locator('#s-province').evaluate((el: HTMLSelectElement) => {
        const m = el.parentElement!.querySelector<HTMLElement>('.tok-mirror');
        return m ? m.getBoundingClientRect().width * (parseFloat(el.style.fontSize || '100') / 100) - el.getBoundingClientRect().width : 0;
      });
      expect(cut, `${prov} fits its select at ${width}px`).toBeLessThanOrEqual(2);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${width}px ${goal} ${prov}`).toBeLessThanOrEqual(0);
    }
  }
});

test('the French plan loads without a jump, then answers every control', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    (window as Window & { __cls?: number }).__cls = 0;
    new PerformanceObserver((l) => {
      for (const e of l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) (window as Window & { __cls?: number }).__cls! += e.value;
    }).observe({ type: 'layout-shift', buffered: true });
  });
  // The French words arrive late on a slow line: the page must not move when they do
  await page.route('**/_astro/plan-view.fr*.js', async (route) => { await new Promise((r) => setTimeout(r, 1200)); await route.continue(); });
  await page.goto('/fr/');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(2500);
  const cls = await page.evaluate(() => (window as Window & { __cls?: number }).__cls ?? 0);
  expect(cls, 'layout shift on the first load of /fr/').toBeLessThan(0.1);
  // Wired once loaded: each control changes the plan
  const title = page.locator('[data-s="title"]');
  await page.locator('#s-goal').selectOption('retire');
  await expect(title).toHaveText('Ce plan commence par un REER');
  await page.locator('#s-goal').selectOption('flex');
  await expect(title).toHaveText('Ce plan commence par un CELI');
  await page.locator('#s-goal').selectOption('home');
  await page.locator('#s-owned').selectOption('yes');
  await expect(title).toHaveText('Ce plan commence par un CELI');
  await page.locator('#s-owned').selectOption('no');
  await expect(title).toHaveText('Ce plan commence par un CELIAPP');
  const before = await page.locator('[data-s="big"]').textContent();
  await page.locator('#s-province').selectOption('QC');
  await expect(page.locator('[data-s="big"]')).not.toHaveText(before!);
  await page.locator('#s-cadence').selectOption('year');
  await expect(page.locator('#s-amount')).toHaveValue(/^2[  ]400$/);
  await page.locator('.plan-grow > summary').click();
  await page.locator('[data-horizons] button').first().click();
  await expect(page.locator('[data-horizons] button').first()).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-horizons] button').first()).toHaveText(/^\d+[  ]ans$/);
  // A room of 0 moves the plan, and says so in French where it was typed
  await say(page, '#r-fhsa', '0');
  await expect(page.locator('[data-s="roomSwitch"]')).toContainText('Votre plan change : il commence maintenant par un CELI');
  await page.locator('[data-reset]').click();
  await expect(page.locator('[data-reset]')).toHaveText('Recommencer');
  await expect(page.locator('#s-income')).toHaveValue(/^60[  ]000$/);
  expect((await englishOnPage(page, 'main')).map((f) => `${f.re} …${f.at}…`)).toEqual([]);
});

test('"Copier un lien" copies a French link, and the link reopens the plan in French', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'clipboard permissions');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/fr/');
  await page.locator('#s-goal').selectOption('retire');
  await page.locator('#s-province').selectOption('AB');
  await say(page, '#s-income', '120 000');
  await say(page, '#s-amount', '500');
  const btn = page.locator('[data-copy]');
  await expect(btn).toHaveText('Copier un lien vers ce plan');
  await btn.click();
  await expect(btn).toHaveText('Lien copié. Les chiffres sont dans le lien, pas sur un serveur.');
  const url = await page.evaluate(() => navigator.clipboard.readText());
  expect(url).toMatch(/\/fr\/#g=retire&o=no&i=120000&p=AB&a=500&c=month$/);
  await expect(btn).toHaveText('Copier un lien vers ce plan', { timeout: 6000 });
  await page.goto(new URL(url).pathname + new URL(url).hash);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr-CA');
  await expect(page.locator('#s-income')).toHaveValue(/^120[  ]000$/);
  await expect(page.locator('#s-province')).toHaveValue('AB');
  await expect(page.locator('[data-s="title"]')).toHaveText('Ce plan commence par un REER');
  await expect(page.locator('[data-s="big"]')).toHaveText(FR_MONEY);
});

test('the phone answer bar is French @webkit', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone layout');
  await page.goto('/fr/');
  await page.locator('#s-province').selectOption('ON');
  await expect(page.locator('.plan-peek')).toBeHidden();
  await page.locator('#grow-h').scrollIntoViewIfNeeded();
  const peek = page.locator('.plan-peek');
  await expect(peek).toBeVisible();
  await expect(peek.locator('[data-peek-label]')).toHaveText('CELIAPP d’abord, moins d’impôt');
  await expect(peek.locator('[data-peek-value]')).toHaveText(FR_MONEY);
  await expect(peek.locator('button')).toHaveText('Modifier');
  const box = (await peek.boundingBox())!;
  const vw = page.viewportSize()!.width;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(vw);
  // Everything in the bar fits on its line
  const fits = await peek.evaluate((el) => [...el.children].every((c) => (c as HTMLElement).scrollWidth <= (c as HTMLElement).clientWidth + 1));
  expect(fits).toBe(true);
  await peek.locator('button').click();
  await expect(page.locator('#s-income')).toBeFocused();
});

// The calculators' own phone bar (src/scripts/peek.ts), in French, at 390 and 320 px
for (const [path, field, chip, lands] of [['/fr/calculateur-reer/', '#c-income', 'Étape suivante', '[data-cta]'], ['/fr/remboursement-impot/', '#f-employment', 'Voir la réponse', '.tool-out'], ['/fr/salaire-net/', '#t-salary', 'Voir la réponse', '.tool-out']] as const) {
  test(`${path}: the phone bar is French, fits, and jumps to "${chip}" @webkit`, async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phone layout');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 700 });
      await page.goto(path);
      const bar = page.locator('button.peek-bar');
      await expect(bar).toBeHidden();
      await say(page, field, '91 000');
      // The sentence that answers the example under the headline (TS-01) makes the page taller, so Tab can scroll the
      // answer's top onto the screen, where the bar rightly leaves: put it back just under the screen, the form in view
      await page.locator('.tool-out').first().evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - window.innerHeight + 20));
      await expect(bar).toBeVisible();
      await expect(bar).toContainText(chip);
      // The savings calculators write their own bar (SavingsCalculator.astro); the others take peek.ts's
      await expect(bar.locator('.peek-fig b')).toHaveText(FR_MONEY);
      const label = (await bar.locator('.peek-fig > span').first().textContent()) ?? '';
      expect(label.trim().length, 'a French label').toBeGreaterThan(0);
      expect(label).not.toMatch(/\b(the|your|Take-home|Refund|saved)\b/i);
      const box = (await bar.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.x + box.width, `${width}px`).toBeLessThanOrEqual(width);
      // Nothing in the bar is cut off
      const clipped = await bar.evaluate((el) => [...el.querySelectorAll<HTMLElement>('*')].filter((c) => c.scrollWidth > c.clientWidth + 1 && getComputedStyle(c).overflow !== 'visible').map((c) => c.textContent));
      expect(clipped, `${width}px`).toEqual([]);
      // A tap where the bar is. (locator.click() first "scrolls it into view": WebKit then scrolls the page under a
      // fixed bar, the answer comes on screen and the bar rightly leaves before the click lands.) The bar follows
      // IntersectionObserver callbacks, which a loaded machine delivers late, so the answer is put back below the
      // screen before each try.
      await expect(async () => {
        await page.locator('.tool-out').first().evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - window.innerHeight + 20));
        await expect(bar).toBeVisible({ timeout: 2000 });
        const at = (await bar.boundingBox())!;
        await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
        await expect(page.locator(lands).first()).toBeFocused({ timeout: 2000 });
      }).toPass({ timeout: 15000 });
      await expect(bar).toBeHidden();
    }
  });
}

test('the French header, switch and phone menu stay usable at 320 px @webkit', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone navigation');
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of ['/fr/', '/fr/calculateur-celiapp/', '/fr/terre-neuve-et-labrador/']) {
    await page.goto(path);
    const sw = page.locator('.bar > [data-lang-switch]');
    await expect(sw).toBeVisible();
    const s = (await sw.boundingBox())!;
    const m = (await page.locator('.menu-btn').boundingBox())!;
    expect(s.x + s.width, `${path}: the switch before the menu button`).toBeLessThanOrEqual(m.x);
    expect(m.x + m.width, path).toBeLessThanOrEqual(320);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(320);
    await page.locator('.menu-btn').click();
    const menu = page.locator('#mobile-menu');
    await expect(menu).toBeVisible();
    const mb = (await menu.boundingBox())!;
    expect(mb.height, `${path}: the menu has a body`).toBeGreaterThan(400);
    await page.locator('#mobile-menu a[href="/fr/yukon/"]').scrollIntoViewIfNeeded();
    await expect(page.locator('#mobile-menu a[href="/fr/yukon/"]')).toBeInViewport();
    const wide = await menu.evaluate((el) => [...el.querySelectorAll<HTMLElement>('a')].filter((a) => a.getBoundingClientRect().right > window.innerWidth + 1).map((a) => a.textContent?.trim()));
    expect(wide, `${path}: menu items wider than the screen`).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
  }
});
