// The arithmetic behind the filing-deadline guide (src/pages/blog/tax-filing-deadline.astro, and
// /fr/guides/date-limite-impot/): which dates belong to a tax year's return, moving a date off a weekend,
// counting the complete months a return is late, and the late-filing penalty those months cost.
// The rules and their sources are in src/lib/tax/params.ts (FILING, INSTALMENTS, LATE_FILING). FILING, not DEADLINES:
// the guide is about the return being filed until its last deadline, June 15, even after the deposit season has moved
// on to the next tax year in March.
import { FILING, INSTALMENTS, LATE_FILING, DUE_DATES_PAGE, NETFILE, PRESCRIBED_RATE } from './tax/params';
import { dayAfter, type DatedText } from './dated';
import { link, type Lang } from './i18n';
import { formatter } from './i18n/format';
import { en as copyEn, type FilingDeadlineArgs, type Past } from '../copy/tax-filing-deadline.en';
import { fr as copyFr } from '../copy/tax-filing-deadline.fr';
import { GUIDE_SOURCES } from '../copy/guide-sources';

/** 0 = Sunday … 6 = Saturday, for a YYYY-MM-DD day. */
export const weekdayOf = (iso: string): number => new Date(`${iso}T00:00:00Z`).getUTCDay();

/** A due date on a Saturday or Sunday moves to the Monday after (CRA and Revenu Québec). The CRA also moves a
 *  date off a public holiday, which this does not know: tests/filing-deadline.test.ts checks that none of the dates
 *  the guide shows falls on one. */
export function businessDay(iso: string): string {
  const d = weekdayOf(iso);
  if (d !== 0 && d !== 6) return iso;
  const [y, m, day] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, day + (d === 6 ? 2 : 1))).toISOString().slice(0, 10);
}

/** Complete months from a due date to the day a return is filed, as Income Tax Act s. 162(1) counts them: a month
 *  is complete on the same day of a later month, or on that month's last day when it is shorter. */
export function completeMonths(due: string, filed: string): number {
  const [y1, m1, d1] = due.split('-').map(Number);
  const [y2, m2, d2] = filed.split('-').map(Number);
  let months = (y2 - y1) * 12 + (m2 - m1);
  const lastDay = new Date(Date.UTC(y2, m2, 0)).getUTCDate();
  if (d2 < Math.min(d1, lastDay)) months -= 1;
  return Math.max(0, months);
}

/** The late-filing penalty on a balance owing (LATE_FILING): a share of the balance plus a share for each complete
 *  month late, up to the cap; the repeat rule when `repeat`. Rounded to the cent. Nothing owing, no penalty. */
export function lateFilingPenalty(balance: number, months: number, repeat = false): number {
  if (!(balance > 0)) return 0;
  const r = repeat ? LATE_FILING.repeat : LATE_FILING;
  const m = Math.min(Math.max(0, Math.floor(months)), r.months);
  return Math.round(balance * (r.rate + r.perMonth * m) * 100) / 100;
}

/** The last day of February of a year: the CRA's rule for T4 and T4A information returns ("the last day of February
 *  after the preceding calendar year"), before any move off a weekend. */
export const lastDayOfFebruary = (year: number): string => new Date(Date.UTC(year, 2, 0)).toISOString().slice(0, 10);

/** Every date the guide lists for FILING.taxYear's return, in order: `kind` says what falls due. Each is the day a
 *  filing or payment is on time by: a rule's day moved off a weekend (the T4 slips' last day of February, the
 *  instalments), or a date the law or the CRA gives. */
export type DueKind = 'lastInstalment' | 'fhsa' | 't4' | 'rrsp' | 'instalment1' | 'filing' | 'selfEmployed' | 'instalment3' | 'instalment4';
export interface DueDate { kind: DueKind; date: string }

export function dueDates(): DueDate[] {
  const Y = FILING.taxYear;
  const next = Y + 1;
  const [, i2, i3, i4] = INSTALMENTS.days;
  if (`${next}-${i2}` !== FILING.selfEmployed.date) throw new Error('deadlines: the second instalment no longer shares June 15 with the self-employed return; give it its own row');
  return [
    { kind: 'lastInstalment', date: businessDay(`${Y}-${i4}`) },
    { kind: 'fhsa', date: FILING.fhsa.date },
    { kind: 't4', date: businessDay(lastDayOfFebruary(next)) },
    { kind: 'rrsp', date: FILING.rrsp.date },
    { kind: 'instalment1', date: businessDay(`${next}-${INSTALMENTS.days[0]}`) },
    { kind: 'filing', date: FILING.filing.date },
    { kind: 'selfEmployed', date: FILING.selfEmployed.date },
    { kind: 'instalment3', date: businessDay(`${next}-${i3}`) },
    { kind: 'instalment4', date: businessDay(`${next}-${i4}`) },
  ];
}

/** The year after the tax year's instalments, each moved off a weekend. */
export const nextInstalments = (): string[] => INSTALMENTS.days.map((d) => businessDay(`${FILING.taxYear + 1}-${d}`));

/** The guide's late-filing example: a balance owing on the tax year's return, filed on a day after the due date
 *  (with no late-filing penalty in the three years before). */
export const LATE_EXAMPLE = { balance: 2000, filed: `${FILING.taxYear + 1}-08-15` } as const;

// ── The guide's view: every figure and date it prints, written out in a language (the page and the tests share it) ──

/** Where a row of the dates table links, by its kind (English paths). */
const ROW_LINKS: Partial<Record<DueKind, string>> = { fhsa: '/blog/fhsa-deadline/', rrsp: '/blog/rrsp-deadline/', filing: '/tax-refund/' };

export function filingDeadlineView(lang: Lang) {
  const t = lang === 'fr' ? copyFr : copyEn;
  const F = formatter(lang);
  // The tax year the return is for (FILING.taxYear), not CURRENT_YEAR: until the return is due, the guide is about
  // last year's return, even after the January tax-year update and the March move of DEADLINES.
  const Y = FILING.taxYear;
  const next = Y + 1;
  const { filing, selfEmployed, rrsp, fhsa } = FILING;
  const dayName = (iso: string) => t.days[weekdayOf(iso)];
  // The weekend paragraph says the two return dates stay where they are: true only while neither is on a weekend
  if (businessDay(filing.date) !== filing.date || businessDay(selfEmployed.date) !== selfEmployed.date) {
    throw new Error('deadlines: a return date falls on a weekend; the weekend paragraph must say it moves');
  }
  // Whether an instalment the table shows (the tax year's last, the next year's four) was moved off a weekend
  const moved = [`${Y}-${INSTALMENTS.days[3]}`, ...INSTALMENTS.days.map((d) => `${next}-${d}`)].some((d) => businessDay(d) !== d);
  // The T4 slips: the last day of February, and whether it falls on a weekend (2027: a Sunday, so March 1)
  const feb = lastDayOfFebruary(next);

  // The late-filing example: complete months from the due date to the day filed, and the penalty in its two parts,
  // each rounded to the dollar so the parts add up to the total shown.
  const months = completeMonths(filing.date, LATE_EXAMPLE.filed);
  if (!(months > 0 && months < LATE_FILING.months)) throw new Error('deadlines: the example must be late by part of the year');
  const base = Math.round(LATE_EXAMPLE.balance * LATE_FILING.rate);
  const monthly = Math.round(LATE_EXAMPLE.balance * LATE_FILING.perMonth * months);
  const penalty = lateFilingPenalty(LATE_EXAMPLE.balance, months);
  if (base + monthly !== penalty) throw new Error(`deadlines: ${base} + ${monthly} is not the penalty ${penalty}`);

  const x: FilingDeadlineArgs = {
    L: (to: string) => link(lang, to),
    Y, next, prev: Y - 1,
    filing: F.longDate(filing.date), filingWeekday: dayName(filing.date), filingDay: F.monthDay(filing.date),
    selfEmployed: F.longDate(selfEmployed.date), selfEmployedWeekday: dayName(selfEmployed.date), selfEmployedDay: F.monthDay(selfEmployed.date),
    rrsp: F.longDate(rrsp.date), fhsa: F.longDate(fhsa.date), interestFrom: F.longDate(dayAfter(filing.date)),
    instalments: nextInstalments().map((d) => F.monthDay(d)),
    moved,
    t4Moved: businessDay(feb) !== feb, t4Last: F.longDate(feb), t4Weekday: dayName(feb),
    threshold: F.money(INSTALMENTS.threshold), quebecThreshold: F.money(INSTALMENTS.quebecThreshold),
    rate: F.pct(LATE_FILING.rate, 0), perMonth: F.pct(LATE_FILING.perMonth, 0), months: LATE_FILING.months,
    repeatRate: F.pct(LATE_FILING.repeat.rate, 0), repeatPerMonth: F.pct(LATE_FILING.repeat.perMonth, 0), repeatMonths: LATE_FILING.repeat.months,
    interest: F.pct(PRESCRIBED_RATE.overdue, 0), interestStart: F.longDate(PRESCRIBED_RATE.from), interestEnd: F.longDate(PRESCRIBED_RATE.to), rateChecked: F.longDate(PRESCRIBED_RATE.checked),
    ex: { balance: F.money(LATE_EXAMPLE.balance), filed: F.longDate(LATE_EXAMPLE.filed), months, base: F.money(base), monthly: F.money(monthly), penalty: F.money(penalty) },
    zero: F.money(0),
    netfile: { opens: NETFILE.opens && F.longDate(NETFILE.opens), checked: F.longDate(NETFILE.checked), opened: F.longDate(NETFILE.opened), href: GUIDE_SOURCES[lang].netfile.href },
    pageShowsYear: DUE_DATES_PAGE.showsYear >= Y, pageChecked: F.longDate(DUE_DATES_PAGE.checked),
  };

  // The short answer, one version for each stretch between two days that change it (a deadline, or an instalment
  // going by), saying "was" for what has passed and naming only the instalments still ahead; after the last, the
  // rule with no year in it.
  const lastDay = `${next}-12-31`;
  const instalmentDays = nextInstalments();
  const ends = [...new Set([fhsa.date, rrsp.date, filing.date, selfEmployed.date, ...instalmentDays, lastDay])].sort();
  const pastOn = (day: string): Past => ({
    fhsa: day > fhsa.date, rrsp: day > rrsp.date, filing: day > filing.date, selfEmployed: day > selfEmployed.date,
    instalments: instalmentDays.filter((d) => d >= day).map((d) => F.monthDay(d)),
  });
  const shortAnswer: DatedText[] = [
    ...ends.map((until, i): DatedText => {
      if (!i) return { until, text: t.shortAnswer.text(x, pastOn(`${Y}-01-01`)) };
      const from = dayAfter(ends[i - 1]);
      return { from, until, text: t.shortAnswer.text(x, pastOn(from)) };
    }),
    { from: dayAfter(lastDay), text: t.shortAnswer.later(x) },
  ];
  // The NETFILE sentence names this tax year, so it ends with the dated versions: an empty dated marker hides its
  // group after lastDay (src/scripts/dated.ts), and its link stays HTML until then.
  const netfileUntil: DatedText[] = [{ until: lastDay, text: '' }];
  // The chip turns maple for the last month before the return is due.
  const chip: DatedText[] = [
    { until: `${next}-03-31`, text: t.chip.due(x) },
    { from: `${next}-04-01`, until: filing.date, text: t.chip.due(x), urgent: true },
    { from: dayAfter(filing.date), until: selfEmployed.date, text: t.chip.selfEmployed(x) },
  ];

  const b = t.body;
  const what = b.what(x);
  const rows = dueDates().map((d) => {
    const to = ROW_LINKS[d.kind];
    const label = b.links[d.kind];
    return {
      datetime: d.date,
      label: `${dayName(d.date)}${lang === 'fr' ? ' ' : ', '}${F.longDate(d.date)}`,
      /** The label in two parts, shown on two lines in the table (QA-W2-02): `day` ends with its comma in English. */
      day: `${dayName(d.date)}${lang === 'fr' ? '' : ','}`,
      date: F.longDate(d.date),
      what: what[d.kind],
      link: to && label ? { href: link(lang, to), label } : undefined,
    };
  });
  return { t, x, shortAnswer, netfileUntil, chip, rows, example: { months, base, monthly, penalty } };
}
