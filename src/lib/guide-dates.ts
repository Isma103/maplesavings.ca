// The deadlines the JSON guides name (src/content/pages/blog__*.json and their French twins), filled in from
// params.ts when the page is built, so no guide types a date: when DEADLINES moves to the next tax year (docs/PROGRESS.md,
// "the year rollover"), the guides' dates move with it. A guide writes {fhsaDue} or {rrspDue}; anything else in braces
// is an error, so a misspelt name fails the build instead of reaching a reader.
import { DEADLINES } from './tax/params';
import { formatter } from './i18n/format';
import type { Lang } from './i18n';

export const GUIDE_DATE_TOKENS = ['fhsaDue', 'rrspDue'] as const;
type Token = (typeof GUIDE_DATE_TOKENS)[number];

/** The guide's text with its date names replaced by the deadlines of the deposit season, written in its language. */
export function fillGuideDates(text: string, lang: Lang): string {
  const F = formatter(lang);
  const values: Record<Token, string> = { fhsaDue: F.longDate(DEADLINES.fhsa.date), rrspDue: F.longDate(DEADLINES.rrsp.date) };
  return text.replace(/\{([A-Za-z]+)\}/g, (m, k: string) => {
    if (!(GUIDE_DATE_TOKENS as readonly string[]).includes(k)) throw new Error(`guide: unknown date name ${m}`);
    return values[k as Token];
  });
}

/** A whole guide, filled in: its body and every question and answer (the title and description name no deadline). */
export function fillGuide<G extends { body: string; faq: { q: string; a: string }[] }>(page: G, lang: Lang): G {
  return { ...page, body: fillGuideDates(page.body, lang), faq: page.faq.map((f) => ({ q: fillGuideDates(f.q, lang), a: fillGuideDates(f.a, lang) })) };
}
