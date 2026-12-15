// The French calculators, driven the way a visitor in Quebec types: "60 000", "62,5k", "60k",
// "1 234,56". Each answer is written the French way ("… $", "… %"), the field gives the figure back as
// "60 000", the estimate line and the disclosed referral button are there, the page stays French after
// the edit, and the same inputs give the same amounts on the English twin (both parsed and compared).
import { test, expect, type Page } from '@playwright/test';
import { ESTIMATE_FR, FR_MONEY, amount, englishOnPage, expectReferral, openFolds, say } from './fr-helpers';

const NB = '[\u00a0\u202f]';
/** The text exactly, with a non-breaking space inside a figure and before its $ or %, any space elsewhere:
 *  FR_DIGITS('8 000 $') matches "8\u00a0000\u00a0$". */
const FR_DIGITS = (s: string) => new RegExp(`^${[...s].map((ch, i) => {
  if (ch !== ' ') return ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return /\d/.test(s[i - 1] ?? '') && /[\d$%]/.test(s[i + 1] ?? '') ? NB : '[ \u00a0\u202f]';
}).join('')}$`);
const FR_PCT = new RegExp(`^\\d{1,2}(,\\d{1,2})?${NB}%$`);

interface Field { sel: string; fr: string; en: string; shows?: string }
interface Calc {
  name: string; en: string; fr: string;
  /** Set before typing (the starting province is guessed from the device). */
  selects?: [string, string][];
  /** Opened before typing, when a field sits in a fold. */
  open?: string;
  fields: Field[];
  /** Results compared between the two languages, the first being the headline. */
  outs: string[];
  pcts?: string[];
  referral: string;
  /** The estimate line, where it isn't the tax calculators' one: the TFSA room and growth calculators work out no
   *  tax, so theirs starts "Estimation(s) seulement" and says what it estimates (docs/FRENCH.md). */
  estimate?: RegExp;
}

const CALCS: Calc[] = [
  {
    name: 'FHSA', en: '/fhsa-calculator/', fr: '/fr/calculateur-celiapp/', selects: [['#c-province', 'ON']],
    fields: [{ sel: '#c-income', fr: '60 000', en: '60000', shows: '60 000' }, { sel: '#c-fhsa', fr: '8 000', en: '8000', shows: '8 000' }],
    outs: ['[data-out="savings"]', '[data-out="taxBefore"]', '[data-out="taxAfter"]', '[data-out="fhsaIn"]', '[data-out="netCost"]', '[data-out="fedSave"]', '[data-out="provSave"]'],
    pcts: ['[data-out="mBefore"]', '[data-out="avgRate"]'], referral: '[data-out="ctaBtn"]',
  },
  {
    name: 'RRSP', en: '/rrsp-calculator/', fr: '/fr/calculateur-reer/', selects: [['#c-province', 'QC']],
    fields: [{ sel: '#c-income', fr: '62,5k', en: '62.5k', shows: '62 500' }, { sel: '#c-rrsp', fr: '5 000', en: '5000', shows: '5 000' }],
    outs: ['[data-out="savings"]', '[data-out="taxBefore"]', '[data-out="taxAfter"]', '[data-out="rrspIn"]', '[data-out="fedSave"]', '[data-out="provSave"]'],
    pcts: ['[data-out="mBefore"]'], referral: '[data-out="ctaBtn"]',
  },
  {
    name: 'Quebec page', en: '/quebec/', fr: '/fr/quebec/',
    fields: [{ sel: '#c-income', fr: '62 000', en: '62000', shows: '62 000' }],
    outs: ['[data-out="taxBefore"]'], pcts: ['[data-out="mNow"]'], referral: '[data-out="ctaBtn"]',
  },
  {
    name: 'Ontario page', en: '/ontario/', fr: '/fr/ontario/',
    fields: [{ sel: '#c-income', fr: '60k', en: '60k', shows: '60 000' }],
    outs: ['[data-out="taxBefore"]'], pcts: ['[data-out="mNow"]'], referral: '[data-out="ctaBtn"]',
  },
  {
    name: 'TFSA', en: '/tfsa-calculator/', fr: '/fr/calculateur-celi/', open: '[data-fold] summary',
    fields: [{ sel: '#x-born', fr: '1990', en: '1990' }, { sel: '#x-in', fr: '40 000', en: '40000', shows: '40 000' }, { sel: '#x-out-now', fr: '2 000', en: '2000', shows: '2 000' }],
    outs: ['[data-o="room"]'], referral: '#next-step a[data-placement="result_panel"]', estimate: /^Estimation seulement, faite à partir de ce que vous inscrivez ici\./,
  },
  {
    name: 'take-home pay', en: '/take-home-pay/', fr: '/fr/salaire-net/', selects: [['#t-province', 'ON']],
    fields: [{ sel: '#t-salary', fr: '60k', en: '60k', shows: '60 000' }],
    outs: ['[data-t="net"]', '[data-t="monthly"]', '[data-t="biweekly"]', '[data-t="fed"]', '[data-t="prov"]', '[data-t="cpp"]', '[data-t="ei"]'],
    pcts: ['[data-t="avg"]', '[data-t="marg"]'], referral: '#next-step a[data-placement="result_panel"]',
  },
  {
    name: 'tax refund', en: '/tax-refund/', fr: '/fr/remboursement-impot/', selects: [['#f-province', 'ON']],
    fields: [{ sel: '[data-f="employment"]', fr: '60 000', en: '60000', shows: '60 000' }, { sel: '#f-withheld', fr: '9 876,54', en: '9876.54' }],
    outs: ['[data-o="amount"]', '[data-o="owed"]', '[data-o="fed"]', '[data-o="prov"]'],
    pcts: ['[data-o="avg"]', '[data-o="marg"]'], referral: '#next-step a[data-placement="result_panel"]',
  },
  {
    name: 'capital gains', en: '/capital-gains/', fr: '/fr/gain-en-capital/', selects: [['#g-province', 'ON']],
    fields: [{ sel: '#g-gain', fr: '20 000', en: '20000', shows: '20 000' }, { sel: '#g-income', fr: '80 000', en: '80000', shows: '80 000' }],
    outs: ['[data-o="tax"]', '[data-o="keep"]', '[data-o="taxable"]'], referral: '#next-step a[data-placement="result_panel"]',
  },
  {
    name: 'investment growth', en: '/investment-calculator/', fr: '/fr/calculateur-placement/',
    fields: [{ sel: '#i-start', fr: '12 500', en: '12500', shows: '12 500' }, { sel: '#i-contrib', fr: '350', en: '350', shows: '350' }],
    outs: ['[data-o="value"]'], referral: '#next-step a[data-placement="result_panel"]', estimate: /^Estimations seulement\. Les vrais placements montent et descendent/,
  },
];

async function fill(page: Page, c: Calc, lang: 'fr' | 'en') {
  for (const [sel, v] of c.selects ?? []) await page.locator(sel).selectOption(v);
  if (c.open) await page.locator(c.open).first().click();
  for (const f of c.fields) {
    if (!(await page.locator(f.sel).isVisible()) && c.open) await page.locator(c.open).first().click();
    await say(page, f.sel, lang === 'fr' ? f.fr : f.en);
  }
  await page.waitForTimeout(700); // the figures count up on screen
}

const read = (page: Page, sels: string[]) => Promise.all(sels.map(async (s) => (await page.locator(s).first().textContent())?.trim() ?? ''));

for (const c of CALCS) {
  test(`${c.name} in French: French typing, French figures, the estimate line, a disclosed button, and the English twin's amounts`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(c.fr);
    await fill(page, c, 'fr');
    // The field gives back what was read, grouped the French way
    for (const f of c.fields) if (f.shows) await expect(page.locator(f.sel), `${f.sel} after "${f.fr}"`).toHaveValue(FR_DIGITS(f.shows));
    await expect(page.locator('[data-example]:visible')).toHaveCount(0);
    // French figures
    const fr = await read(page, c.outs);
    expect(fr[0], `${c.outs[0]}`).toMatch(FR_MONEY);
    expect(amount(fr[0]), 'a real answer, not zero').not.toBe(0);
    for (const [i, s] of fr.entries()) if (s) expect(s, c.outs[i]).toMatch(FR_MONEY);
    for (const s of c.pcts ?? []) expect((await page.locator(s).first().textContent())?.trim(), s).toMatch(FR_PCT);
    // The estimate line, and the next step with the disclosure before the button
    await expect(page.locator('p', { hasText: c.estimate ?? ESTIMATE_FR }).first()).toBeVisible();
    await expectReferral(page, c.referral);
    await openFolds(page);
    expect((await englishOnPage(page)).map((f) => `${f.re} …${f.at}…`)).toEqual([]);
    expect(errors).toEqual([]);
    // The English twin, same inputs: the same amounts
    await page.goto(c.en);
    await fill(page, c, 'en');
    const en = await read(page, c.outs);
    expect(en.map(amount), `${c.en} against ${c.fr}`).toEqual(fr.map(amount));
  });
}

test('the home plan in French: typing, French figures, sums that add up, the same plan as in English', async ({ page }) => {
  await page.goto('/fr/');
  await page.locator('#s-province').selectOption('ON');
  await say(page, '#s-income', '60k');
  await expect(page.locator('#s-income')).toHaveValue(FR_DIGITS('60 000'));
  await page.locator('#s-cadence').selectOption('year');
  await say(page, '#s-amount', '6 500');
  await expect(page.locator('#s-amount')).toHaveValue(FR_DIGITS('6 500'));
  await page.waitForTimeout(700);
  await expect(page.locator('[data-s="title"]')).toHaveText('Ce plan commence par un CELIAPP');
  const big = (await page.locator('[data-s="big"]').textContent())!.trim();
  expect(big).toMatch(FR_MONEY);
  // The worked sum: put in, minus tax no longer paid, equals the cost (from the rounded lines shown)
  const cells = (await page.locator('[data-s="sum"] dd').allTextContents()).map((s) => s.trim());
  expect(cells).toHaveLength(3);
  for (const s of cells) expect(s.replace(/^[−-]/, ''), s).toMatch(FR_MONEY);
  expect(amount(cells[0]) + amount(cells[1])).toBe(amount(cells[2]));
  expect(-amount(cells[1])).toBe(amount(big));
  const work = (await page.locator('[data-s="work"] dd').allTextContents()).map((s) => s.trim()).filter(Boolean);
  for (const s of work) expect(s.replace(/^[−-]/, ''), s).toMatch(FR_MONEY);
  await expect(page.locator('p', { hasText: ESTIMATE_FR }).first()).toBeVisible();
  await expectReferral(page, '[data-r-cta]');
  await expect(page.locator('[data-r-detail]')).toHaveAttribute('href', /^\/fr\/calculateur-celiapp\/#/);
  await openFolds(page);
  expect((await englishOnPage(page)).map((f) => `${f.re} …${f.at}…`)).toEqual([]);
  const growth = (await page.locator('[data-s="gDeposits"], [data-s="gMid"]').allTextContents()).map(amount);
  // The English page, the same sentence
  await page.goto('/');
  await page.locator('#s-province').selectOption('ON');
  await say(page, '#s-income', '60000');
  await page.locator('#s-cadence').selectOption('year');
  await say(page, '#s-amount', '6500');
  await page.waitForTimeout(700);
  expect(amount(await page.locator('[data-s="big"]').textContent())).toBe(amount(big));
  expect((await page.locator('[data-s="sum"] dd').allTextContents()).map(amount)).toEqual(cells.map(amount));
  expect((await page.locator('[data-s="gDeposits"], [data-s="gMid"]').allTextContents()).map(amount)).toEqual(growth);
});

test('the plan’s link to the calculator carries the plan’s own saving, in French', async ({ page }) => {
  await page.goto('/fr/');
  await page.locator('#s-province').selectOption('ON');
  await say(page, '#s-income', '75 000');
  await say(page, '#s-amount', '900'); // 10 800 $ a year: more than a new FHSA takes
  await page.waitForTimeout(700);
  const big = (await page.locator('[data-s="big"]').textContent())!.trim();
  await expect(page.locator('[data-s="sum"] dd').first()).toHaveText(FR_DIGITS('8 000 $'));
  await page.locator('[data-r-detail]').click();
  await expect(page).toHaveURL(/\/fr\/calculateur-celiapp\/#/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr-CA');
  await expect(page.locator('[data-out="savings"]')).toHaveText(big);
  await expect(page.locator('#c-fhsa')).toHaveValue(FR_DIGITS('8 000'));
});

test('capital losses typed the French way give no tax', async ({ page }) => {
  await page.goto('/fr/gain-en-capital/');
  await page.locator('#g-province').selectOption('ON');
  for (const typed of ['-5 000', '(5 000)', '−5 000 $']) {
    await say(page, '#g-gain', typed);
    await page.waitForTimeout(500);
    await expect(page.locator('[data-o="sub"]'), typed).toContainText('Une perte en capital n’est pas imposée');
    await expect(page.locator('[data-o-sum]'), typed).toBeHidden();
    await expect(page.locator('[data-o-how]'), typed).toBeHidden();
    expect(amount(await page.locator('[data-o="tax"]').textContent()), typed).toBe(0);
    await expect(page.locator('#g-gain'), typed).toHaveValue(FR_DIGITS('-5 000'));
  }
  // And a gain again is taxed, in French
  await say(page, '#g-gain', '5 000');
  await expect(page.locator('[data-o-sum]')).toBeVisible();
  expect(amount(await page.locator('[data-o="tax"]').textContent())).toBeGreaterThan(0);
});

test('the French TFSA calculator: room since 18, the fold’s summary and an over-contribution', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-08T10:00:00'));
  await page.goto('/fr/calculateur-celi/');
  await say(page, '#x-born', '1990');
  await expect(page.locator('[data-o="label"]')).toContainText('Vos droits de cotisation au CELI pour 2026');
  await page.locator('[data-fold] summary').click();
  await say(page, '#x-in', '40 000');
  await say(page, '#x-out-now', '2 000');
  await expect(page.locator('#x-in')).toHaveValue(FR_DIGITS('40 000'));
  await expect(page.locator('[data-o="sum"]')).toContainText('Au 1er janvier 2027');
  await page.locator('[data-fold] summary').click();
  await expect(page.locator('[data-fold] [data-recap]')).toHaveText(FR_DIGITS('40 000 $ versés · 2 000 $ retirés'));
  await page.locator('[data-fold] summary').click();
  await say(page, '#x-in', '200 000');
  await expect(page.locator('[data-o="label"]')).toContainText('Vous dépassez vos droits de cotisation au CELI pour 2026');
  await say(page, '#x-in', '0');
  await say(page, '#x-born', '2010');
  await expect(page.locator('[data-o="sub"]')).toContainText('Vos premiers droits arrivent en 2028');
});

test('the French take-home page names the province and Quebec’s plans', async ({ page }) => {
  await page.goto('/fr/salaire-net/');
  await page.locator('#t-province').selectOption('ON');
  await say(page, '#t-salary', '62,5k');
  await expect(page.locator('#t-salary')).toHaveValue(FR_DIGITS('62 500'));
  await expect(page.locator('[data-t="provName"]')).toHaveText('de l’Ontario');
  await page.locator('#t-province').selectOption('QC');
  await expect(page.locator('[data-t="provName"]')).toHaveText('du Québec');
  await expect(page.locator('[data-t="pensionName"]')).toHaveText('RRQ');
  await expect(page.locator('[data-qpip]')).toBeVisible();
  await page.locator('[data-fold] summary').first().click();
  await say(page, '#t-rrsp', '40 000');
  await expect(page.locator('[data-rrsp-note]')).toContainText('On suppose que vous avez 40 000 $ de droits de cotisation REER');
  await expect(page.locator('[data-rrsp-note]')).toContainText('33 810 $');
});

test('the French growth calculator answers each question in French', async ({ page }) => {
  await page.goto('/fr/calculateur-placement/');
  await expect(page.locator('[data-o="label"]')).toHaveText('Solde après 25 ans');
  await page.goto('about:blank'); // a new hash on the same page would not reload it
  await page.goto('/fr/calculateur-placement/#m=contributeamount&t=100000&y=20&r=5');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr-CA');
  await expect(page.locator('[data-o="label"]')).toHaveText('Ce qu’il faut verser par mois');
  await expect(page.locator('[data-o="value"]')).toHaveText(FR_DIGITS('246 $'));
  await page.locator('[data-mode="investlength"]').click();
  await expect(page.locator('[data-o="label"]')).toHaveText('Temps pour atteindre votre objectif');
  await expect(page.locator('[data-o="value"]')).toHaveText(/^\d+\sans?(\set\s\d+\smois)?$|^Déjà\satteint/); // \s: the spaces in "12 ans" are non-breaking
  await openFolds(page);
  expect((await englishOnPage(page)).map((f) => `${f.re} …${f.at}…`)).toEqual([]);
});

test('numbers typed on one side open on the other, written for its language', async ({ page }) => {
  // English → French
  await page.goto('/take-home-pay/');
  await page.locator('#t-province').selectOption('BC');
  await say(page, '#t-salary', '82000');
  await page.goto('/fr/calculateur-reer/');
  await expect(page.locator('#c-income')).toHaveValue(FR_DIGITS('82 000'));
  await expect(page.locator('#c-province')).toHaveValue('BC');
  await page.goto('/fr/salaire-net/');
  await expect(page.locator('#t-salary')).toHaveValue(FR_DIGITS('82 000'));
  await expect(page.locator('#t-province')).toHaveValue('BC');
  await expect(page.locator('[data-example]')).toBeHidden();
  // French → English
  await page.goto('/fr/');
  await say(page, '#s-income', '73 500');
  await page.locator('#s-province').selectOption('MB');
  await page.goto('/rrsp-calculator/');
  await expect(page.locator('#c-income')).toHaveValue('73,500');
  await expect(page.locator('#c-province')).toHaveValue('MB');
  await page.goto('/fr/');
  await expect(page.locator('#s-income')).toHaveValue(FR_DIGITS('73 500'));
  // Forgetting it on a French page forgets it everywhere
  await page.goto('/fr/gain-en-capital/');
  await expect(page.locator('#g-income')).toHaveValue(FR_DIGITS('73 500'));
  await page.locator('[data-forget]').click();
  expect(await page.evaluate(() => sessionStorage.getItem('ms:you:1'))).toBeNull();
  await page.goto('/capital-gains/');
  await expect(page.locator('#g-income')).not.toHaveValue('73,500');
});

// Deadline wording must not outlive its deadline: the French pages carry the same dated versions.
test.describe('French wording that depends on the date', () => {
  /** Every dated element: shown or not, and the years it names, must match the English twin's. */
  async function datedState(page: Page) {
    return page.locator('[data-dated]').evaluateAll((els) => els.map((el) => ({
      hidden: (el as HTMLElement).hidden || (el as HTMLElement).offsetParent === null,
      years: ((el.textContent ?? '').match(/20\d\d/g) ?? []).join(','),
    })));
  }
  for (const when of ['2027-01-05T10:00:00', '2027-03-05T10:00:00']) {
    test(`on ${when.slice(0, 10)} the French dated wording matches the English, page by page`, async ({ page }) => {
      await page.clock.setFixedTime(new Date(when));
      for (const [en, fr] of [['/', '/fr/'], ['/fhsa-calculator/', '/fr/calculateur-celiapp/'], ['/rrsp-calculator/', '/fr/calculateur-reer/'], ['/tfsa-calculator/', '/fr/calculateur-celi/'], ['/blog/fhsa-deadline/', '/fr/guides/date-limite-celiapp/'], ['/blog/rrsp-deadline/', '/fr/guides/date-limite-reer/'], ['/blog/rrsp-tfsa-fhsa-limits/', '/fr/guides/plafonds-reer-celi-celiapp/']]) {
        await page.goto(en);
        const e = await datedState(page);
        await page.goto(fr);
        const f = await datedState(page);
        expect(f, `${fr} against ${en}`).toEqual(e);
      }
    });
  }

  test('from January 1, the French FHSA, TFSA and home pages speak of 2027', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-01-05T10:00:00'));
    await page.goto('/fr/calculateur-celiapp/');
    await expect(page.locator('.masthead .chip')).toHaveText(/Les dépôts faits maintenant comptent pour 2027/);
    await expect(page.locator('.masthead .chip')).not.toHaveClass(/chip-maple/);
    await expect(page.locator('.cta-band h2')).toHaveText('Les droits du CELIAPP commencent l’année où le compte est ouvert');
    await expect(page.locator('[data-out="ctaTitle"]')).toHaveText('Un dépôt fait maintenant dans un CELIAPP compte pour 2027');
    // "The 2026 deadline was December 31, 2026" may be said; asking for a deposit by then may not
    await expect(page.locator('[data-cta]')).not.toContainText('au plus tard le 31 décembre 2026');
    await expect(page.locator('[data-cta]')).not.toContainText('d’ici le 31 décembre');
    await expect(page.locator('[data-cta]')).not.toContainText('Il reste');
    await page.goto('/fr/calculateur-celi/');
    await expect(page.locator('.masthead .chip')).toHaveText(/7[  ]500[  ]\$ de nouveaux droits se sont ajoutés le 1er janvier[  ]2027/);
    // The TFSA answers for 2027: its room, its labels, and no "January 1" line (2028's limit isn't out)
    await expect(page.locator('h1 [data-tfsa-year]')).toHaveText('2027');
    await say(page, '#x-born', '1990');
    await expect(page.locator('[data-o="label"]')).toHaveText('Vos droits de cotisation au CELI pour 2027');
    await expect(page.locator('[data-o="room"]')).toHaveText(FR_DIGITS('116 500 $'));
    await expect(page.locator('[data-o="sum"]')).not.toContainText('1er janvier');
    await page.locator('[data-fold] summary').click();
    await expect(page.locator('label[for="x-out-now"]')).toContainText('2027');
    await expect(page.locator('label[for="x-out-now"]')).not.toContainText('2026');
    await page.goto('/fr/');
    await expect(page.locator('.fact')).toContainText('1er mars');
    await expect(page.locator('.fact')).toContainText('Les cotisations au CELIAPP (épargne pour une première habitation) comptent maintenant pour 2027');
    await expect(page.locator('[data-s="route"]')).not.toContainText('31 déc. 2026');
    await expect(page.locator('[data-s="route"]')).not.toContainText('31 décembre 2026');
    // A TFSA plan counts 2027's room, not 2026's
    await page.locator('#s-goal').selectOption('flex');
    await say(page, '#s-amount', '1 500');
    await expect(page.locator('[data-s="sum"] dd').first()).toHaveText(FR_DIGITS('7 500 $'));
    await page.goto('/');
    await page.locator('#s-goal').selectOption('flex');
    await say(page, '#s-amount', '1500');
    await expect(page.locator('[data-s="sum"] dd').first()).toHaveText('$7,500');
  });

  test('after March 1, the French RRSP wording moves on too', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-03-05T10:00:00'));
    await page.goto('/fr/calculateur-reer/');
    await expect(page.locator('.masthead .chip')).toHaveText(/Les dépôts faits maintenant comptent pour 2027/);
    await expect(page.locator('.cta-band h2')).toHaveText('Un REER peut s’ouvrir à tout moment de l’année');
    await say(page, '#c-income', '120 000');
    await expect(page.locator('[data-out="ctaTitle"]')).toHaveText('Un dépôt fait maintenant dans un REER compte pour 2027');
    await expect(page.locator('[data-cta]')).not.toContainText('1er mars 2027 pour économiser');
    await page.goto('/fr/');
    await expect(page.locator('.fact')).toContainText('30 avr');
  });
});
