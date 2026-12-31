// The filing-deadline guide (src/pages/blog/tax-filing-deadline.astro, and /fr/guides/date-limite-impot/ in French).
// Every date, rate and amount comes in through `x`, worked out once in the page from src/lib/tax/params.ts and
// src/lib/deadlines.ts and written out in the page's language; links are `x.L(englishPath)`. Entries with links are
// HTML, rendered with set:html. The short answer is built for each stretch of the year (`past` says which deadlines
// are behind the reader), so it never asks for something by a day that has gone by (DECISIONS, "Wording tied to a date").
import type { DueKind } from '../lib/deadlines';
import { RRSP_GLOSS, FHSA_GLOSS } from './accounts.en';

export interface FilingDeadlineArgs {
  /** link(lang, englishPath) */
  L: (to: string) => string;
  /** The tax year the return is for, the year it is filed in, and the year before. */
  Y: number;
  next: number;
  prev: number;
  /** Written out: the return's due date and the self-employed one, each with its weekday and as a day and month;
   *  the RRSP and FHSA deadlines; the day interest starts on an unpaid balance. */
  filing: string;
  filingWeekday: string;
  filingDay: string;
  selfEmployed: string;
  selfEmployedWeekday: string;
  selfEmployedDay: string;
  rrsp: string;
  fhsa: string;
  interestFrom: string;
  /** The next year's four instalment days as a day and month, in order. */
  instalments: string[];
  /** Whether an instalment date in the table was moved off a weekend. */
  moved: boolean;
  /** The T4 slips: whether the last day of February falls on a weekend (so the table gives the next business day),
   *  that day written out, and its weekday. */
  t4Moved: boolean;
  t4Last: string;
  t4Weekday: string;
  /** Instalment thresholds: net tax owing, elsewhere and in Quebec. */
  threshold: string;
  quebecThreshold: string;
  /** The late-filing penalty: first share, monthly share and cap in months; the same for a repeat. */
  rate: string;
  perMonth: string;
  months: number;
  repeatRate: string;
  repeatPerMonth: string;
  repeatMonths: number;
  /** The latest published interest rate on overdue tax, the days it holds for, and the day we checked. */
  interest: string;
  interestStart: string;
  interestEnd: string;
  rateChecked: string;
  /** The example: the balance, the day filed, complete months late, and the penalty in two parts and in total. */
  ex: { balance: string; filed: string; months: number; base: string; monthly: string; penalty: string };
  /** No dollars, written out. */
  zero: string;
  /** NETFILE: the day it opens for this year's returns (null until announced), the day we checked, the day it
   *  opened the year before, and the CRA's page. */
  netfile: { opens: string | null; checked: string; opened: string; href: string };
  /** The CRA's due-dates page for individuals: whether it shows this tax year yet, and the day we checked it. */
  pageShowsYear: boolean;
  pageChecked: string;
}
type X = FilingDeadlineArgs;
/** Which deadlines are behind the reader on the day a version of the short answer is for, and the instalment days
 *  still ahead then (day and month), in order. */
export interface Past { fhsa: boolean; rrsp: boolean; filing: boolean; selfEmployed: boolean; instalments: string[] }

/** "a, b, c and d" */
const list = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);

export const en = {
  /** Sunday first, as Date.getUTCDay() counts. */
  days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  title: (x: X) => `Tax Filing Deadline ${x.next}: ${x.filingDay} or ${x.selfEmployedDay}`,
  description: (x: X) => `Your ${x.Y} tax return is due ${x.filingWeekday}, ${x.filing}, or ${x.selfEmployed} if you or your spouse are self-employed. Every date, and what filing late costs.`,
  h1: (x: X) => `Tax filing deadline ${x.next}: every date for your ${x.Y} return`,
  eyebrow: 'Tax filing deadline',
  callout: (x: X) => ({ title: 'Refund or balance owing?', body: `Your income, the tax taken off your pay, your ${x.Y} result.`, label: 'Open the refund estimator' }),
  chip: {
    due: (x: X) => `${x.Y} returns due ${x.filingDay}`,
    selfEmployed: (x: X) => `Self-employed: due ${x.selfEmployedDay}`,
  },
  shortAnswer: {
    label: 'The short answer.',
    // The tax is due on the return's date even for the self-employed, so June 15 is never given without April 30
    // (tax review of 2026-12-31, blocker 1).
    text: (x: X, p: Past) => `Your ${x.Y} return and any tax owing${p.filing ? ' were due' : ': due'} ${x.filing}. Self-employed: ${p.selfEmployed ? `it was due ${x.selfEmployed}; the tax was due ${x.filingDay}` : `file by ${x.selfEmployed}${p.filing ? '; the tax was due' : ', but pay by'} ${x.filingDay}`}.`,
    /** After the last version: the rule, with no year in it. */
    later: (x: X) => `A tax return and any tax owing are due ${x.filingDay} of the year after. Self-employed: file by ${x.selfEmployedDay}, but pay by ${x.filingDay}.`,
  },
  body: {
    datesH: (x: X) => `Every date for your ${x.Y} return`,
    caption: (x: X) => `Tax deadlines for the ${x.Y} tax year`,
    dateCol: 'Date',
    whatCol: 'What is due',
    what: (x: X): Record<DueKind, string> => ({
      lastInstalment: `The last ${x.Y} instalment (tax some people pay ahead, during the year), if the CRA (Canada Revenue Agency) asked you to pay them.`,
      fhsa: `Last day for deposits that count for ${x.Y} in ${FHSA_GLOSS}.`,
      t4: `T4 slips from employers, T4A slips from other payers${x.t4Moved ? ` (${x.t4Last} is a ${x.t4Weekday}, so the next business day)` : ''}.`,
      rrsp: `Last day for deposits that count for ${x.Y} in ${RRSP_GLOSS}.`,
      instalment1: `First ${x.next} instalment.`,
      filing: `Your ${x.Y} return (federal, and Quebec’s TP-1) and any tax still owing, self-employed or not. Interest starts the next day.`,
      selfEmployed: `The return, if you or your spouse ran a business in ${x.Y}. The tax itself is due ${x.filingDay}. Also the second ${x.next} instalment.`,
      instalment3: `Third ${x.next} instalment.`,
      instalment4: `Fourth ${x.next} instalment.`,
    }),
    links: { fhsa: 'The FHSA deadline', rrsp: 'The RRSP deadline', filing: 'Estimate your refund or balance' } as Partial<Record<DueKind, string>>,

    businessH: (x: X) => `Self-employed: ${x.selfEmployedDay} to file, ${x.filingDay} to pay`,
    business: (x: X): [string, string][] => [
      ['Who', `You, or your spouse or common-law partner, carried on a business in ${x.Y}. The return is then due ${x.selfEmployed} instead of ${x.filing}.`],
      ['The tax', `Still due ${x.filing}. The CRA charges interest on what is unpaid from ${x.interestFrom}.`],
      ['What counts', 'A business you carried on yourself, alone or in a partnership. A corporation’s business doesn’t count, even if you own the corporation.'],
      ['One exception', `A business whose expenses were mainly tax-shelter investments keeps ${x.filingDay} (section 150 of the Income Tax Act).`],
    ],
    businessTool: (x: X) => `<a href="${x.L('/tax-refund/')}">The refund estimator</a> counts the Canada or Quebec Pension Plan contributions owed on self-employment income.`,

    quebecH: 'In Quebec: two returns, the same dates',
    quebec: (x: X): [string, string][] => [
      ['Two returns', 'The federal one with the CRA, and the TP-1 with Revenu Québec.'],
      ['Filing the TP-1', `Also ${x.filingDay}, or ${x.selfEmployedDay} if you or your spouse operated a business or earned income as a person responsible for a family-type or intermediate resource.`],
      ['Paying', `By ${x.filingDay}, for everyone.`],
      ['On a weekend', 'A deadline on a Saturday or Sunday moves to the next business day.'],
    ],

    weekendH: 'When a due date falls on a weekend',
    weekend: (x: X): [string, string][] => [
      ['The rule', 'On a Saturday, a Sunday or a public holiday, a CRA due date moves: the next business day still counts as on time.'],
      ['What counts', 'The return received or postmarked by then, the payment received by then.'],
      [`In ${x.next}`, `${x.filing} is a ${x.filingWeekday} and ${x.selfEmployed} a ${x.selfEmployedWeekday}, so neither return date moves${x.moved ? ', and the instalment dates above are already moved' : ''}.`],
    ],
    otherH: 'Other dates: slips and instalments',


    lateH: 'What if I file late?',
    late: (x: X): [string, string][] => [
      ['Penalty, if you owe tax', `${x.rate} of the balance owing, plus ${x.perMonth} of it for each complete month the return is late, up to ${x.months} months.`],
      ['A repeat costs more', `${x.repeatRate}, plus ${x.repeatPerMonth} a month for up to ${x.repeatMonths} months, if you were charged that penalty in any of the three years before and the CRA had sent you a demand to file.`],
      ['Interest is separate', `Charged on any balance unpaid after ${x.filing}, compounded daily from ${x.interestFrom}.`],
      ['The interest rate', `Can change every three months. When we checked on ${x.rateChecked}, the latest rate published was ${x.interest}, for ${x.interestStart} to ${x.interestEnd}.`],
      ['Owed a refund?', `The penalty is a share of the balance owing, so it comes to ${x.zero}, but the refund waits until you file.`],
      ['Can’t pay?', 'The CRA’s advice is to file on time anyway: the penalty is for filing late, not for paying late.'],
    ],
    exampleH: 'An example',
    example: (x: X) => `You owe ${x.ex.balance} on your ${x.Y} return and file it on ${x.ex.filed}, ${x.ex.months} complete months late, with no late-filing penalty in the three years before.`,
    exampleRows: (x: X): [string, string][] => [[`${x.rate} of ${x.ex.balance}`, x.ex.base], [`${x.ex.months} × ${x.perMonth} of ${x.ex.balance}`, x.ex.monthly], ['Penalty', x.ex.penalty]],
    exampleAfter: (x: X) => `Interest from ${x.interestFrom} comes on top. We don’t estimate it, because the rate after ${x.interestEnd} had not been published when we checked.`,

    howH: 'Where these dates come from',
    how: (x: X): [string, string][] => [
      ['The law', `Section 150(1)(d) of the Income Tax Act: ${x.filingDay} of the next year, or ${x.selfEmployedDay} if you or your spouse or common-law partner carried on a business.`],
      ['The CRA’s pages', x.pageShowsYear
        ? `Its due-dates page for individuals lists these dates (checked ${x.pageChecked}).`
        : `Checked ${x.pageChecked}: the page for individuals still showed ${x.prev} returns, but the page of ${x.next} deadlines for businesses and the self-employed already listed ${x.filing} and ${x.selfEmployed}.`],
    ],
    more: (x: X) => [
      { href: x.L('/blog/rrsp-deadline/'), label: 'The RRSP deadline' },
      { href: x.L('/blog/fhsa-deadline/'), label: 'The FHSA deadline' },
      { href: x.L('/rrsp-calculator/'), label: 'RRSP calculator' },
      { href: x.L('/fhsa-calculator/'), label: 'FHSA calculator' },
      { href: x.L('/take-home-pay/'), label: 'Take-home pay calculator' },
    ],
  },
  faq: (x: X) => [
    { q: `When is the tax deadline in ${x.next}?`, a: `<p>${x.filingWeekday}, ${x.filing}, for your ${x.Y} return and any balance owing. Quebec’s TP-1 has the same dates.</p><p>If you or your spouse ran a business in ${x.Y}, the return is due ${x.selfEmployedWeekday}, ${x.selfEmployed}, but a balance owing is still due ${x.filing}.</p>` },
    { q: `Do the self-employed have until ${x.selfEmployedDay} to pay?`, a: `<p>No. ${x.selfEmployedDay} is only the filing date. Any balance owing on a ${x.Y} return is due ${x.filing}.</p>` },
    { q: 'What happens if I file my taxes late?', a: `<p>If you owe tax, the CRA adds ${x.rate} of the balance owing plus ${x.perMonth} for each complete month late, up to ${x.months} months, and interest.</p><p>If you’re owed a refund, there is no penalty, but the refund waits until you file.</p>` },
    { q: `When can I file my ${x.Y} taxes online?`, a: x.netfile.opens
      ? `<p>From ${x.netfile.opens}, when NETFILE (the CRA service that takes a return sent from certified tax software) opens for ${x.Y} returns. <a href="${x.netfile.href}">The CRA’s NETFILE page</a> has the details.</p>`
      : `<p>Once NETFILE opens for ${x.Y} returns: it is the CRA service that takes a return sent from certified tax software.</p><p>When we checked on ${x.netfile.checked}, the CRA had not announced the date. For ${x.prev} returns it opened on ${x.netfile.opened}. <a href="${x.netfile.href}">The CRA’s NETFILE page</a></p>` },
    { q: 'Is the Quebec tax deadline different?', a: `<p>No, the dates are the same. You file a TP-1 with Revenu Québec as well as your federal return, by ${x.filing} (or ${x.selfEmployed} if you or your spouse operated a business), and pay by ${x.filingDay}.</p>` },
    { q: 'Who has to pay tax by instalments?', a: `<p>You do for ${x.next} if your net tax owing is more than ${x.threshold} (${x.quebecThreshold} if you live in Quebec) for ${x.next}, and was also more than that for ${x.Y} or ${x.prev}.</p><p>The ${x.next} due dates are ${list(x.instalments)}.</p>` },
    { q: 'Is the RRSP deadline the same as the tax deadline?', a: `<p>No. RRSP deposits that count for ${x.Y} have to be in by ${x.rrsp}, before your return is due on ${x.filing}. <a href="${x.L('/blog/rrsp-deadline/')}">The RRSP deadline, explained</a>.</p>` },
  ],
};

export type Copy = typeof en;
