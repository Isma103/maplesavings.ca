// The 2027 bracket guide, worked out in one place for its page (src/pages/blog/tax-brackets-canada-2027.astro, both
// languages) and its tests (tests/brackets-2027.test.ts): every 2027 figure from src/lib/tax/brackets-2027.ts, each
// compared with the 2026 tables the calculators use, written out in a language.
import { BRACKETS, type Bracket } from './tax/brackets';
import { CURRENT_YEAR, FILING, PARAMS, SK_BPA_STEP } from './tax/params';
import { FEDERAL_2027, PROVINCES_2027, NOTES_2027, PAGES_2027, CHECKED_2027, YEAR_2027, type Jurisdiction2027, type Indexing2027 } from './tax/brackets-2027';
import { num } from './provinces';
import { formatter } from './i18n/format';
import { link, type Lang } from './i18n';
import { provinceName } from './site';
import { PROVINCE_SLUGS } from './chrome';
import { en, type X, type Step, type Band } from '../copy/brackets-2027.en';
import { fr } from '../copy/brackets-2027.fr';
import { sourcesFor } from '../copy/guide-sources';

export { YEAR_2027 };
const PREV = 2026;

/** One schedule against the year before: each bracket's range, rate, and how far its lower threshold moved. The two
 *  must have the same number of brackets (they do for every jurisdiction in 2027; a test holds it). */
export function compare(now: readonly Bracket[], before: readonly Bracket[]) {
  if (now.length !== before.length) throw new Error(`a schedule changed its number of brackets (${before.length} to ${now.length})`);
  return now.map(([from, rate], i) => ({ from, to: now[i + 1]?.[0], rate, change: from - before[i][0], rateBefore: before[i][1] }));
}

/** The Jurisdiction2027 codes in the alphabetical order of their names in a language. */
function places(lang: Lang) {
  return (Object.keys(PROVINCES_2027) as Jurisdiction2027[]).sort((a, b) => provinceName(lang, a).localeCompare(provinceName(lang, b), lang === 'fr' ? 'fr-CA' : 'en-CA'));
}

/** Everything the 2027 guide shows, in a language. */
export function guide2027(lang: Lang) {
  const t = lang === 'fr' ? fr : en;
  const n = num(lang);
  const F = formatter(lang);
  /** A date in a sentence, marked up for machines: the copy that holds one is rendered as HTML. */
  const time = (iso: string) => `<time datetime="${iso}">${F.longDate(iso)}</time>`;
  const change = (d: number) => (d === 0 ? t.table.none : d > 0 ? t.table.up(n.money(d)) : `−${n.money(-d)}`);
  const steps = (lines: ReturnType<typeof compare>): Step[] => lines.map((l, i) => ({
    range: i === 0 ? t.table.first(n.money(l.to!)) : l.to ? t.table.range(n.money(l.from), n.money(l.to)) : t.table.over(n.money(l.from)),
    rate: n.rate(l.rate),
    change: i === 0 ? '' : change(l.change),
  }));
  const bands = (b: readonly Bracket[]): Band[] => b.map(([, rate], i) => ({ rate: n.rate(rate), to: b[i + 1] ? n.money(b[i + 1][0]) : undefined }));
  const index = (i: Indexing2027) => (typeof i === 'number' ? n.rate(i) : i === 'paused' ? t.glance.paused : i === 'fixed' ? t.glance.fixed : t.glance.notIndexed);

  const fed = compare(FEDERAL_2027.brackets, BRACKETS[PREV].federal.brackets);
  const fedBefore = PARAMS[PREV].federal;
  const provs = places(lang).map((p) => {
    const s = PROVINCES_2027[p];
    const lines = compare(s.brackets, BRACKETS[PREV][p].brackets);
    const bpaBefore = BRACKETS[PREV][p].bpa;
    return {
      // `id`: the section's anchor, the province page's own slug (/blog/tax-brackets-canada-2027/#ontario), which the
      // province pages link to (SEO-W3-11)
      p, id: PROVINCE_SLUGS[p], name: provinceName(lang, p), href: link(lang, `/${PROVINCE_SLUGS[p]}/`), steps: steps(lines), lines,
      bpa: s.bpa, bpaBefore, bpaChange: s.bpa === bpaBefore ? null : change(s.bpa - bpaBefore), index: index(s.index), source: s.source,
      unmoved: s.bpa === bpaBefore && lines.every((l) => l.change === 0),
      ratesSame: lines.every((l) => l.rate === l.rateBefore),
    };
  });
  const each = <T>(f: (p: Jurisdiction2027) => T) => Object.fromEntries(provs.map((r) => [r.p, f(r.p)])) as Record<Jurisdiction2027, T>;
  const mb = PROVINCES_2027.MB.brackets;

  const x: X = {
    // The return being filed (FILING) and the calculators' year (CURRENT_YEAR) move in different months (code review W3-07)
    year: YEAR_2027, prev: PREV, taxYear: FILING.taxYear, calcYear: CURRENT_YEAR, filingDue: time(FILING.filing.date), returnYear: YEAR_2027 + 1,
    checked: time(CHECKED_2027), fedPage: time(PAGES_2027.indexation2027), payrollPage: time(PAGES_2027.t4127jan2027), jan1: F.longDate(`${YEAR_2027}-01-01`),
    fedIndex: n.rate(FEDERAL_2027.index), fedBands: bands(FEDERAL_2027.brackets),
    fedRatesSame: fed.every((l) => l.rate === l.rateBefore),
    allRatesSame: fed.every((l) => l.rate === l.rateBefore) && provs.every((r) => r.ratesSame),
    bpa: n.money(FEDERAL_2027.bpa), bpaBefore: n.money(fedBefore.bpaMax), bpaChange: n.money(FEDERAL_2027.bpa - fedBefore.bpaMax), bpaMin: n.money(FEDERAL_2027.bpaMin),
    bpaFrom: n.money(FEDERAL_2027.brackets[3][0]), bpaTo: n.money(FEDERAL_2027.brackets[4][0]),
    count: provs.length,
    unmoved: places(lang).filter((p) => provs.find((r) => r.p === p)!.unmoved).map((p) => ({ code: p, name: provinceName(lang, p) })),
    bpaOf: each((p) => n.money(PROVINCES_2027[p].bpa)),
    bandsOf: each((p) => bands(PROVINCES_2027[p].brackets)),
    indexOf: each((p) => { const i = PROVINCES_2027[p].index; return typeof i === 'number' ? n.rate(i) : ''; }),
    abatement: n.rate(NOTES_2027.quebecAbatement),
    bcFrom: NOTES_2027.bcPause.from, bcTo: NOTES_2027.bcPause.to, bcAnnounced: time(NOTES_2027.bcPause.announced),
    bcAct: NOTES_2027.bcPause.act, bcActYear: NOTES_2027.bcPause.actYear,
    nlBase: n.money(NOTES_2027.nlBpaBase), skStep: n.money(SK_BPA_STEP.amount), mb: [n.money(mb[1][0]), n.money(mb[2][0])], mbSince: NOTES_2027.mbSince,
    mbPhase: [n.money(NOTES_2027.mbBpaPhaseOut[0]), n.money(NOTES_2027.mbBpaPhaseOut[1])],
    onSurtax: [{ from: n.money(NOTES_2027.onSurtax[0][0]), rate: n.rate(NOTES_2027.onSurtax[0][1]) }, { from: n.money(NOTES_2027.onSurtax[1][0]), rate: n.rate(NOTES_2027.onSurtax[1][1]) }],
    links: {
      guide2026: link(lang, '/blog/tax-brackets-canada-2026/'), deadline: link(lang, '/blog/tax-filing-deadline/'), quebec: link(lang, '/quebec/'),
      marginal: link(lang, '/blog/marginal-tax-rate-explained/'),
      rqRates: sourcesFor(lang, ['rqRates'])[0].href, rqChanges: sourcesFor(lang, ['rqChanges2027'])[0].href,
    },
  };
  return { t, x, n, fed: { steps: steps(fed), lines: fed }, provs, quebecName: provinceName(lang, 'QC'), quebecId: PROVINCE_SLUGS.QC, quebecHref: link(lang, '/quebec/') };
}
