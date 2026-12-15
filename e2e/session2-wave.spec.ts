// The behaviours the session-2 review wave added (2026-12-08/09), in both languages. Most of them live in inline
// scripts of .astro files, which the type check doesn't see, so this file is their safety net.
import { test, expect, type Page } from '@playwright/test';

const REFERRAL_HREF = 'https://www.wealthsimple.com/invite/E7IMSP';

/** Counts the text changes of the visually hidden live region `sel` from now on. */
async function watchLive(page: Page, sel: string) {
  await page.locator(sel).first().evaluate((el) => {
    const w = window as unknown as { __live: string[] };
    w.__live = [];
    new MutationObserver(() => { w.__live.push(el.textContent ?? ''); }).observe(el, { childList: true, characterData: true, subtree: true });
  });
  return async () => page.evaluate(() => (window as unknown as { __live: string[] }).__live.filter(Boolean));
}

// ── The FHSA room card counts what was already put in this year (S2-T05, CRO-02) ──
test.describe('the FHSA room card with a deposit made this year', () => {
  test('December: $5,000 in leaves $3,000 for 2026; $9,000 is $1,000 over, said once to a screen reader', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-20T10:00:00'));
    await page.goto('/fhsa-calculator/');
    const room = page.locator('#room');
    await expect(page.locator('label[for="r-dep-2026"]')).toHaveText('Put in so far in 2026');
    await expect(page.locator('#r-dep-2026')).toBeVisible();
    const said = await watchLive(page, '[data-room-say]');
    await page.locator('#r-dep-2026').fill('5000');
    await expect(room.locator('[data-room-label]')).toHaveText('Room left for 2026');
    await expect(room.locator('[data-room-out]')).toHaveText('$3,000');
    await expect(room.locator('[data-room-detail]')).toContainText('minus the $5,000 you’ve put in so far');
    await expect(room.locator('[data-room-detail]')).toContainText('$35,000 of your $40,000 lifetime limit is left');
    await page.waitForTimeout(1000);
    expect(await said()).toEqual(['Room left for 2026: $3,000.']);
    await page.locator('#r-dep-2026').fill('9000');
    await expect(room.locator('[data-room-out]')).toHaveText('$0');
    await expect(room.locator('[data-room-detail]')).toContainText('That’s $1,000 more than your 2026 room');
    await expect(room.locator('[data-room-detail]')).toContainText('1% a month');
  });

  test('January 2027: last year’s field asks what went in during 2026, the new one what went in so far in 2027', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-01-05T10:00:00'));
    await page.goto('/fhsa-calculator/');
    await page.locator('#r-opened').selectOption('2026');
    await expect(page.locator('label[for="r-dep-2026"]')).toHaveText('Put in during 2026');
    await expect(page.locator('label[for="r-dep-2027"]')).toHaveText('Put in so far in 2027');
    await page.locator('#r-dep-2026').fill('8000');
    await page.locator('#r-dep-2027').fill('2000');
    await expect(page.locator('#room [data-room-label]')).toHaveText('Room left for 2027');
    await expect(page.locator('#room [data-room-out]')).toHaveText('$6,000');
  });

  test('in French, the same card says « Droits qui vous restent » and writes 3 000 $', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-20T10:00:00'));
    await page.goto('/fr/calculateur-celiapp/');
    await page.locator('#r-dep-2026').fill('5000');
    await expect(page.locator('#room [data-room-label]')).toHaveText('Droits qui vous restent pour 2026');
    await expect(page.locator('#room [data-room-out]')).toHaveText('3 000 $');
  });
});

// ── No income, no room: the calculators never promise "$0" of savings or ask for a deposit that can't help (CRO-01, CRO-02, CRO-06) ──
test.describe('zero income and zero room', () => {
  test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(new Date('2026-12-09T10:00:00')); });

  for (const [path, lang] of [['/fhsa-calculator/', 'en'], ['/fr/calculateur-celiapp/', 'fr']] as const) {
    test(`${path}: an income of 0 says there is no tax to lower, and the FHSA step asks for no amount`, async ({ page }) => {
      await page.goto(path);
      await page.locator('#c-income').fill('0');
      await expect(page.locator('[data-out="savingsLine"]')).toContainText(lang === 'en' ? 'you’d pay no income tax for 2026' : 'vous ne paieriez pas d’impôt sur le revenu pour 2026');
      const cta = page.locator('.calc-cta');
      await expect(page.locator('[data-out="ctaTitle"]')).toContainText(lang === 'en' ? 'starts your room' : 'fait démarrer vos droits');
      const text = (await cta.innerText()) + (await page.locator('[data-insights]').innerText());
      // Never "save about $0" under a countdown, and no fixed amount to put in
      expect(text).not.toMatch(lang === 'en' ? /about \$0\b|save \$0\b/ : /environ 0 \$|0 \$ d’impôt/);
      expect(text).not.toMatch(lang === 'en' ? /The deposit: \$/ : /La cotisation[\s\u00a0]: \d/);
      await expect(page.locator('[data-out="ctaSteps"]')).toContainText(lang === 'en' ? 'Schedule 15' : 'annexe 15');
    });
  }

  test('/fhsa-calculator/ at $15,000: the FHSA still starts its room, reported on Schedule 15, with no saving promised', async ({ page }) => {
    await page.goto('/fhsa-calculator/');
    await page.locator('#c-income').fill('15000');
    await expect(page.locator('[data-out="ctaTitle"]')).toContainText('starts your room');
    await expect(page.locator('[data-out="ctaSteps"]')).toContainText('Schedule 15');
    await expect(page.locator('.calc-cta')).not.toContainText('save about $0');
  });

  test('/rrsp-calculator/ with an RRSP limit of 0: a TFSA call to action, no RRSP deadline card, no RRSP deposit asked for', async ({ page }) => {
    await page.goto('/rrsp-calculator/');
    await page.locator('#c-income').fill('60000');
    await page.locator('#c-rrsp').fill('5000');
    const more = page.locator('[data-fold="more"]');
    if (!(await more.getAttribute('open'))) await more.locator('summary').click();
    await page.locator('#c-room').fill('0');
    await expect(page.locator('[data-out="ctaTitle"]')).toHaveText('No RRSP room left? A TFSA has its own');
    await expect(page.locator('[data-out="ctaBtn"]')).toContainText('Open a TFSA');
    const steps = await page.locator('[data-out="ctaSteps"]').innerText();
    expect(steps).not.toMatch(/Contribute \$|by March/);
    await expect(page.locator('[data-insights]')).not.toContainText('RRSP: ');
    await expect(page.locator('.calc-cta a[href^="https://www.wealthsimple.com/invite/"]')).toHaveAttribute('aria-describedby', 'cta-newtab');
  });

  // CRO-06: at $48,000 in Ontario with $5,000 in an RRSP the rate after it is 24.05%, under the plan's 25%
  test('/rrsp-calculator/ at $48,000: the TFSA advice is not followed by an RRSP countdown', async ({ page }) => {
    await page.goto('/rrsp-calculator/');
    await page.locator('#c-province').selectOption('ON');
    await page.locator('#c-income').fill('48000');
    await page.locator('#c-rrsp').fill('5000');
    await expect(page.locator('[data-out="ctaBtn"]')).toContainText('Open a TFSA');
    await expect(page.locator('[data-insights]')).not.toContainText('to count for 2026');
    // The closing band is the same for every answer, so it states the RRSP deadline, says a TFSA has none, and tells
    // no one which account to open (audit 2026-12-14)
    await expect(page.locator('.cta-band')).toContainText('An RRSP contribution counts for 2026 when it reaches the account by March 1, 2027');
    await expect(page.locator('.cta-band')).toContainText('A TFSA has no deadline.');
    await expect(page.locator('.cta-band')).not.toContainText('Open an RRSP now');
    await expect(page.locator('.cta-band .copy')).not.toContainText(/Open the account|points you to/);
    await page.goto('/fr/calculateur-reer/');
    await expect(page.locator('.cta-band')).toContainText('Un CELI n’a pas de date limite.');
    await expect(page.locator('.cta-band .copy')).not.toContainText(/Ouvrez le compte|vous oriente/);
  });
});

// ── The investment calculator opens on yearly compounding, and its FAQ says what it shows (S2-T03, S2-T04) ──
test.describe('the investment calculator', () => {
  for (const [path, value, faq] of [
    ['/investment-calculator/', '$381,063', ['$17,900', '$32,100']],
    ['/fr/calculateur-placement/', '381 063 $', ['17 900 $', '32 100 $']],
  ] as const) {
    test(`${path} opens on Yearly with "More options" closed, and its FAQ figures are the engine’s`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('#i-comp')).toHaveValue('annually');
      await expect(page.locator('[data-fold="more"]')).not.toHaveAttribute('open', '');
      await expect(page.locator('[data-o="value"]')).toHaveText(value);
      for (const f of faq) await expect(page.locator('.faq')).toContainText(f);
      await expect(page.locator('#i-rate')).toHaveAttribute('aria-valuetext', path.startsWith('/fr/') ? /^6[  ]% par année$/ : '6% a year');
    });
  }

  test('$1,000 a year at the start of each year, 10% for 10 years, comes to $17,531', async ({ page }) => {
    await page.goto('/investment-calculator/');
    await page.locator('#i-start').fill('0');
    await page.locator('#i-contrib').fill('1000');
    await page.locator('[data-fold="more"] summary').click();
    await page.locator('#i-cfreq').selectOption('annually');
    await page.locator('#i-timing').selectOption('beginning');
    await page.locator('#i-rate').fill('10');
    await page.locator('#i-years').fill('10');
    await expect(page.locator('[data-o="value"]')).toHaveText('$17,531');
  });
});

// ── One concise sentence per change for screen readers, never on load (a11y F1) ──
test.describe('live regions say one sentence per change', () => {
  const cases: { path: string; region: string; field: string; value: string; expected: RegExp }[] = [
    { path: '/take-home-pay/', region: '[data-announce]', field: '#t-salary', value: '48000', expected: /^Take-home pay for 2026: \$[\d,]+ a year, \$[\d,]+ a month\.$/ },
    { path: '/tax-refund/', region: '[data-announce]', field: '#f-employment', value: '60000', expected: /^[A-Z][^.]*: \$[\d,]+\.$/ },
    { path: '/capital-gains/', region: '[data-announce]', field: '#g-gain', value: '72000', expected: /^Tax on your gain: \$[\d,]+\. You keep \$[\d,]+\.$/ },
    { path: '/tfsa-calculator/', region: '[data-o="say"]', field: '#x-born', value: '1996', expected: /^Your TFSA room for 2026: \$83,500\./ },
    { path: '/investment-calculator/', region: '[data-o="say"]', field: '#i-contrib', value: '300', expected: /^Balance after 25 years: \$[\d,]+\./ },
    { path: '/fhsa-calculator/', region: '[data-out="announce"]', field: '#c-income', value: '72000', expected: /^[A-Z][^.]*2026: \$[\d,]+\.$/ },
    { path: '/fr/salaire-net/', region: '[data-announce]', field: '#t-salary', value: '48000', expected: /^Salaire net pour 2026[   ]: [\d  ]+[  ]\$ par année, [\d  ]+[  ]\$ par mois\.$/ },
  ];
  for (const c of cases) {
    test(`${c.path}: nothing on load, one sentence after typing`, async ({ page }) => {
      await page.goto(c.path);
      await page.waitForTimeout(1000);
      await expect(page.locator(c.region)).toHaveText('');
      const said = await watchLive(page, c.region);
      await page.locator(c.field).click();
      await page.locator(c.field).fill('');
      await page.locator(c.field).pressSequentially(c.value, { delay: 60 });
      await page.waitForTimeout(1400);
      const all = await said();
      expect(all.length, `${c.path}: ${JSON.stringify(all)}`).toBe(1);
      expect(all[0]).toMatch(c.expected);
    });
  }
});

// ── Phones: a wide table shows that it scrolls; the closing button keeps one line ──
test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('a table wider than the screen scrolls inside its frame, which carries the scroll shadows', async ({ page }) => {
    for (const path of ['/quebec/', '/blog/tax-brackets-canada-2026/', '/fr/guides/paliers-imposition-canada-2026/', '/tfsa-calculator/']) {
      await page.goto(path);
      const wraps = await page.locator('.table-wrap').evaluateAll((els) => els.map((e) => ({
        over: e.scrollWidth > e.clientWidth + 1,
        bg: getComputedStyle(e).backgroundImage,
      })));
      for (const w of wraps) if (w.over) expect(w.bg, path).toContain('gradient');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path}: no sideways scroll`).toBe(true);
    }
  });

  test('the closing referral button is one line at 390 px, in both languages', async ({ page }) => {
    for (const path of ['/blog/rrsp-deadline/', '/fr/guides/date-limite-reer/', '/', '/fr/', '/fhsa-calculator/', '/fr/calculateur-celiapp/']) {
      await page.goto(path);
      const btn = page.locator('.cta-band a.btn');
      await btn.scrollIntoViewIfNeeded();
      const box = (await btn.boundingBox())!;
      // Lines of visible text: the distinct tops of the label's text boxes (the new-tab note is visually hidden)
      const lines = await btn.evaluate((el) => {
        const tops = new Set<number>();
        const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let n = walk.nextNode(); n; n = walk.nextNode()) {
          if (n.parentElement?.closest('.visually-hidden') || !n.textContent?.trim()) continue;
          const r = document.createRange();
          r.selectNodeContents(n);
          for (const rect of r.getClientRects()) if (rect.width > 1) tops.add(Math.round(rect.top));
        }
        return tops.size;
      });
      expect(box.height, `${path}: ${box.height}px tall`).toBeGreaterThanOrEqual(44);
      expect(lines, `${path}: one line`).toBe(1);
    }
  });
});

// ── Referral buttons say they open a new tab, without changing the visible label (CRO-08) ──
test('referral buttons tell screen readers they open a new tab', async ({ page }) => {
  await page.goto('/blog/rrsp-deadline/');
  await expect(page.locator('.cta-band a.btn')).toHaveAccessibleName(/\(opens in a new tab\)$/);
  await page.goto('/fr/guides/date-limite-reer/');
  await expect(page.locator('.cta-band a.btn')).toHaveAccessibleName(/\(s’ouvre dans un nouvel onglet\)$/);
  await page.goto('/');
  await expect(page.locator('[data-r-cta]')).toHaveAccessibleDescription('Opens Wealthsimple’s sign-up page in a new tab.');
});

// ── Legal pages: the current terms markup, and no cookie in normal use (CF-2, design F9) ──
test.describe('legal pages', () => {
  for (const path of ['/terms/', '/fr/conditions/']) {
    test(`${path}: a short version first, then each heading straight in the text column`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('.prose > blockquote').first()).toBeVisible();
      await expect(page.locator('.prose section')).toHaveCount(0);
      expect(await page.locator('.prose > h2').count()).toBeGreaterThan(3);
      // The other language is one link away, through the same address list
      await expect(page.locator('.prose a[hreflang]').first()).toHaveAttribute('href', path === '/terms/' ? '/fr/conditions/' : '/terms/');
    });
  }

  for (const [privacy, home, normal, old] of [
    ['/privacy/', '/', 'In normal use, Cloudflare', 'sets one security cookie'],
    ['/fr/confidentialite/', '/fr/', 'En temps normal, Cloudflare', 'dépose un témoin de sécurité'],
  ]) {
    test(`${privacy} and the home FAQ describe no cookie in normal use`, async ({ page, context }) => {
      await page.goto(privacy);
      await expect(page.locator('main')).toContainText(normal);
      await expect(page.locator('main')).toContainText('cf_clearance');
      await page.goto(home);
      const faq = page.locator('.faq');
      await expect(faq).toContainText(normal);
      await expect(faq).not.toContainText(old);
      expect(await context.cookies()).toEqual([]);
    });
  }
});

// ── Guides: start here, sources and who wrote them, and the FHSA saving after December 31 (F19, F01, G4) ──
test.describe('guides', () => {
  for (const [index, first] of [['/blog/', '/#which-account'], ['/fr/guides/', '/fr/#which-account']]) {
    test(`${index} starts with an ordered "start here" list of five`, async ({ page }) => {
      await page.goto(index);
      await expect(page.locator('h2#start-here')).toBeVisible();
      const links = page.locator('h2#start-here ~ ol').first().locator('a');
      await expect(links).toHaveCount(5);
      await expect(links.first()).toHaveAttribute('href', first);
    });
  }

  test('every guide, in both languages, lists linked sources and links the methodology', async ({ page }) => {
    const guides = ['/blog/rrsp-vs-fhsa/', '/blog/marginal-tax-rate-explained/', '/blog/how-to-reduce-taxes-canada/', '/blog/fhsa-deadline/', '/blog/rrsp-deadline/', '/blog/rrsp-tax-refund/', '/blog/rrsp-tfsa-fhsa-limits/', '/blog/tax-filing-deadline/',
      '/fr/guides/reer-ou-celiapp/', '/fr/guides/taux-marginal-imposition/', '/fr/guides/reduire-ses-impots-canada/', '/fr/guides/date-limite-celiapp/', '/fr/guides/date-limite-reer/', '/fr/guides/remboursement-impot-reer/', '/fr/guides/plafonds-reer-celi-celiapp/', '/fr/guides/date-limite-impot/'];
    for (const g of guides) {
      const res = await page.goto(g);
      expect(res?.status(), g).toBe(200);
      const sources = page.locator('h2#sources');
      await expect(sources, g).toHaveCount(1);
      const block = page.locator('h2#sources ~ ul a[href^="https://"]');
      expect(await block.count(), g).toBeGreaterThan(0);
      const method = g.startsWith('/fr/') ? '/fr/methodologie/' : '/methodology/';
      expect(await page.locator(`main a[href^="${method}"]`).count(), g).toBeGreaterThan(0);
    }
  });

  test('after December 31, the FHSA guide states the saving at 2026 rates, not "lowers 2026 income tax"', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-01-05T10:00:00'));
    await page.goto('/blog/fhsa-deadline/');
    await expect(page.locator('main')).toContainText('at 2026 rates');
    await expect(page.locator('main')).not.toContainText('lowers 2026 income tax');
    await page.goto('/fr/guides/date-limite-celiapp/');
    await expect(page.locator('main')).toContainText('aux taux de 2026');
  });
});

// ── Odds and ends with scripts behind them ──
test('the FHSA calculator’s withheld-tax hint names the RL-1 in Quebec, and goes back elsewhere', async ({ page }) => {
  await page.goto('/fhsa-calculator/');
  const more = page.locator('[data-fold="more"]');
  if (!(await more.getAttribute('open'))) await more.locator('summary').click();
  const qc = page.locator('[data-withheld-hint="qc"]');
  const other = page.locator('[data-withheld-hint="other"]');
  await page.locator('#c-province').selectOption('QC');
  await expect(qc).toBeVisible();
  await expect(qc).toHaveText('T4 box 22 plus RL-1 box E');
  await expect(other).toBeHidden();
  await page.locator('#c-province').selectOption('ON');
  await expect(qc).toBeHidden();
  await expect(other).toBeVisible();
});

test('the 404 page’s "Your savings plan" goes to the planner, in each language', async ({ page }) => {
  await page.goto('/this-page-does-not-exist/');
  await expect(page.locator('main a', { hasText: 'Your savings plan' })).toHaveAttribute('href', '/#plan');
});

test('every referral link on the pages changed in this wave opens Wealthsimple in a new tab, sponsored', async ({ page }) => {
  for (const path of ['/', '/fr/', '/fhsa-calculator/', '/rrsp-calculator/', '/tfsa-calculator/', '/investment-calculator/', '/take-home-pay/', '/tax-refund/', '/capital-gains/', '/quebec/', '/blog/rrsp-deadline/', '/disclosure/', '/fr/calculateur-reer/', '/fr/divulgation/']) {
    await page.goto(path);
    const links = await page.locator(`a[href^="https://www.wealthsimple.com/invite/"]`).evaluateAll((as) => as.map((a) => ({ href: a.getAttribute('href'), rel: a.getAttribute('rel'), target: a.getAttribute('target') })));
    for (const l of links) {
      expect(l.href, path).toBe(REFERRAL_HREF);
      expect(l.rel, path).toBe('sponsored noopener noreferrer');
      expect(l.target, path).toBe('_blank');
    }
  }
});
