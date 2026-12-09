// The day each page's text or figures last changed, as YYYY-MM-DD. One list, read by the sitemap
// (`lastmod`), the page's `dateModified` markup and the "Updated" line a visitor sees, so the
// three never disagree. Bump a page's date in the same commit that changes what it says; a page
// with no date here fails the build (sitemap.xml.ts). Guides keep their date in their own JSON
// (`updated`), because their text lives there too.
//
// Dates were set on 2026-12-02 from the last commit that changed each page's source.

/** Every province and territory page is one template fed by the tax engine. */
export const PROVINCE_PAGES_UPDATED = '2026-12-09';

export const UPDATED: Record<string, string> = {
  '/': '2026-12-09',
  '/fhsa-calculator/': '2026-12-09',
  '/rrsp-calculator/': '2026-12-09',
  '/tfsa-calculator/': '2026-12-09',
  '/take-home-pay/': '2026-12-09',
  '/tax-refund/': '2026-12-09',
  '/capital-gains/': '2026-12-09',
  '/investment-calculator/': '2026-12-09',
  '/blog/': '2026-12-09',
  '/blog/fhsa-deadline/': '2026-12-09',
  '/blog/rrsp-deadline/': '2026-12-09',
  '/blog/tax-filing-deadline/': '2026-12-09',
  '/blog/rrsp-tax-refund/': '2026-12-09',
  '/blog/rrsp-tfsa-fhsa-limits/': '2026-12-09',
  '/blog/tax-brackets-canada-2025/': '2026-12-09',
  '/blog/tax-brackets-canada-2026/': '2026-12-09',
  '/blog/tax-brackets-canada-2027/': '2026-12-09',
  '/about/': '2026-12-09',
  '/methodology/': '2026-12-09',
  '/disclosure/': '2026-12-09',
  '/privacy/': '2026-12-09',
  '/terms/': '2026-12-09',
};

/** The day the French pages went up. A French page's date is its English page's, but never earlier than this:
 *  its text is no older than the page (the "Mis à jour" line, dateModified, the sitemap's lastmod), and a French
 *  guide was first published that day (datePublished). */
export const FR_LAUNCH = '2026-12-09';

/** The date a page shows and gives search engines, in its language: the English page's date, or FR_LAUNCH for a
 *  French page whose English date is earlier. */
export const dateIn = (lang: 'en' | 'fr', day: string) => (lang === 'fr' && day < FR_LAUNCH ? FR_LAUNCH : day);

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "2026-12-02" → "December 2, 2026" */
export function longDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

export const isIsoDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));
