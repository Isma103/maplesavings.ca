// The deadlines the JSON guides name (src/content/pages/blog__*.json and their French twins), filled in from
// params.ts when the page is built, so no guide types a date: when DEADLINES moves to the next tax year (docs/PROGRESS.md,
// "the year rollover"), the guides' dates move with it. A guide writes {fhsaDue} or {rrspDue}, and {depositYear} for
// the tax year those deadlines are for ("Contributions made by {rrspDue} count for your {depositYear} tax return"), so
// a date and its year can never part (tax review W3, T-1). Anything else in braces is an error, so a misspelt name
// fails the build instead of reaching a reader.
import { DEADLINES } from './tax/params';
import { formatter } from './i18n/format';
import type { Lang } from './i18n';

export const GUIDE_DATE_TOKENS = ['fhsaDue', 'rrspDue', 'depositYear'] as const;
type Token = (typeof GUIDE_DATE_TOKENS)[number];
/** The part of DEADLINES the guides name: a test passes the next season's to see the guides after the March move. */
export type GuideDeadlines = { taxYear: number; fhsa: { date: string }; rrsp: { date: string } };

/** The guide's text with its date names replaced by the deadlines of the deposit season, written in its language. */
export function fillGuideDates(text: string, lang: Lang, d: GuideDeadlines = DEADLINES): string {
  const F = formatter(lang);
  const values: Record<Token, string> = { fhsaDue: F.longDate(d.fhsa.date), rrspDue: F.longDate(d.rrsp.date), depositYear: String(d.taxYear) };
  return text.replace(/\{([A-Za-z]+)\}/g, (m, k: string) => {
    if (!(GUIDE_DATE_TOKENS as readonly string[]).includes(k)) throw new Error(`guide: unknown date name ${m}`);
    return values[k as Token];
  });
}

/** A whole guide, filled in: its body and every question and answer (the title and description name no deadline). */
export function fillGuide<G extends { body: string; faq: { q: string; a: string }[] }>(page: G, lang: Lang, d: GuideDeadlines = DEADLINES): G {
  return { ...page, body: fillGuideDates(page.body, lang, d), faq: page.faq.map((f) => ({ q: fillGuideDates(f.q, lang, d), a: fillGuideDates(f.a, lang, d) })) };
}
