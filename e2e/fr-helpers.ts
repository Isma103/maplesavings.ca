// Shared by the French browser tests (e2e/french-*.spec.ts): the page list, and the scan that finds
// English left on a French page once its scripts have run.
import { expect, type Page } from '@playwright/test';
import { ROUTES } from '../src/lib/i18n/routes';

export const SITE = 'https://maplesavings.ca';
/** Every page as [English path, French path]. */
export const PAIRS = Object.entries(ROUTES) as [string, string][];
export const FR_OF = (en: string) => ROUTES[en];

/** The sentence every referral button on a French page has before it (src/copy/site.fr.ts). */
export const DISCLOSURE_FR = 'MapleSavings reçoit une prime si vous ouvrez';
export const ESTIMATE_FR = 'Estimations seulement. Vos résultats peuvent différer de votre avis de cotisation.';
export const REFERRAL_HREF = 'https://www.wealthsimple.com/invite/E7IMSP';

/**
 * Words and phrases that only the English side uses, taken from the English copy files
 * (src/copy/*.en.ts) and the scripts' own strings. Each is a regular expression, so a French word that
 * contains it ("Estimateur", "provincial", "contribution-santé") does not count.
 */
export const ENGLISH_TELLS: RegExp[] = [
  / the /i, / and /, / your /i, / you /i, / with /, / for /, / this /i, / of /, / is /, / to /, / or /,
  /Tax saved/i, /Your room/i, /per year/i, / a year\b/, / a month\b/, /\bEstimates?\b/i, /Take-home/i, /\bRefund/i,
  /\bOpen an? /, /Keep going/i, /\bUpdated\b/i,
  /\b(January|February|March|April|June|July|August|September|October|November|December)\b/,
  /\b(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d/,
  /Start over/i, /Copy a link/i, /Next step/i, /\bFederal\b/, /Provincial tax/i, /\bBalance\b/, /\bowing\b/i, /\bwithheld\b/i,
  /\bExample\b/i, /\bContribute\b/i, /\bdeposits?\b/i, /\bCalculators?\b/i, /More options/i, /Learn more/i, /\bincome\b/i,
  /\bsavings\b/i, /\byears?\b/, /\bmonths?\b/, /\b(Show|Hide|How|What|Why|When|Read|See|Forget|Change|Edit) /,
  /\bundefined\b/, /\bNaN\b/, /\bnull\b/, /\[object/,
];
/** Figures written the English way, or French ones missing their non-breaking space. */
export const ENGLISH_FIGURES: RegExp[] = [
  /\$\d/,                                      // $60,000
  /[1-9]\d{0,2},\d{3}(?!\d)(?![   ]?%)/, // 60,000 (but 0,430 % is a French decimal)
  /\d\.\d+\s?%/,                               // 5.5%
  /\d%/,                                       // 5,5% without its space
  /\d \$/,                                     // an ordinary space before $ (the line can break there)
  /\d %/,                                      // the same before %
];

export interface Finding { re: string; at: string }

/** English words and English-style figures in the visible text of the page's main and its bars. */
export async function englishOnPage(page: Page, scope = 'body'): Promise<Finding[]> {
  const text = await page.evaluate((sel) => {
    const root = document.querySelector<HTMLElement>(sel) ?? document.body;
    // The switch to the English page says "English" on purpose, in English (lang="en")
    const skip = [...root.querySelectorAll<HTMLElement>('[lang]:not([lang^="fr"])')];
    skip.forEach((el) => el.setAttribute('data-scan-skip', el.style.display));
    skip.forEach((el) => { el.style.display = 'none'; });
    const t = root.innerText;
    skip.forEach((el) => { el.style.display = el.getAttribute('data-scan-skip') ?? ''; el.removeAttribute('data-scan-skip'); });
    return t.replace(/[ \t]+/g, ' ');
  }, scope);
  const out: Finding[] = [];
  for (const re of [...ENGLISH_TELLS, ...ENGLISH_FIGURES]) {
    const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`);
    for (const m of text.matchAll(g)) out.push({ re: String(re), at: text.slice(Math.max(0, m.index! - 40), m.index! + 40).replace(/\s+/g, ' ') });
  }
  return out;
}

/** Opens every closed fold, so the scan reads what a visitor can open too. */
export async function openFolds(page: Page) {
  await page.evaluate(() => document.querySelectorAll('main details:not([open])').forEach((d) => d.setAttribute('open', '')));
}

/** Type like a visitor and leave the field. */
export async function say(page: Page, sel: string, value: string) {
  const box = page.locator(sel);
  // The plan's room question is in a closed fold: open it first, as a visitor would
  const fold = page.locator('details', { has: box }).first();
  if (sel.startsWith('#r-') && await fold.count() && (await fold.getAttribute('open')) === null) await fold.locator('summary').first().click();
  await box.click();
  await box.fill(value);
  await box.press('Tab');
}

/** A French money figure: "60 000 $", "-500 $", "−5 338 $" (a line taken off), "0 $" (non-breaking or narrow non-breaking spaces). */
export const FR_MONEY = /^[-−]?\d{1,3}([  ]\d{3})*[  ]\$$/;
/** Reads "60 000 $", "$60,000", "−$1,234" or "-1 234 $" as a number. */
export function amount(s: string | null): number {
  const t = (s ?? '').trim();
  const neg = /^[-−]/.test(t);
  const n = Number(t.replace(/[^\d]/g, ''));
  return neg ? -n : n;
}

/** The nearest block holding the link and a paragraph that says `sentence` before it (as e2e/french.spec.ts checks). */
export async function disclosedBefore(page: Page, linkSel: string, sentence = DISCLOSURE_FR): Promise<boolean> {
  return page.locator(linkSel).first().evaluate((a, s) => {
    let block: Element | null = a.parentElement;
    for (let depth = 0; block && depth < 5; depth++, block = block.parentElement) {
      if (block.matches('main, body')) return false;
      const ok = [...block.querySelectorAll('p')].some((p) => (p.textContent ?? '').includes(s) && !!(p.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING) && (p as HTMLElement).offsetParent !== null);
      if (ok) return true;
    }
    return false;
  }, sentence);
}

/** The referral button: the one link, with its rel and a new tab. */
export async function expectReferral(page: Page, sel: string) {
  const a = page.locator(sel).first();
  await expect(a).toBeVisible();
  await expect(a).toHaveAttribute('href', REFERRAL_HREF);
  await expect(a).toHaveAttribute('rel', 'sponsored noopener noreferrer');
  await expect(a).toHaveAttribute('target', '_blank');
  expect(await disclosedBefore(page, sel), `${sel}: "${DISCLOSURE_FR}" before it, in the same block`).toBe(true);
}
