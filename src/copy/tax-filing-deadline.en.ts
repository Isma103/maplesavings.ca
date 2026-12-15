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
  callout: (x: X) => ({ title: 'Refund or balance owing?', body: `Enter your income and the tax taken off your pay to estimate what your ${x.Y} return comes to before you file.`, label: 'Open the refund estimator' }),
  chip: {
    due: (x: X) => `${x.Y} returns due ${x.filingDay}`,
    selfEmployed: (x: X) => `Self-employed: due ${x.selfEmployedDay}`,
  },
  shortAnswer: {
    label: 'The short answer.',
    text: (x: X, p: Past) => [
      p.filing
        ? `Your ${x.Y} return was due ${x.filingWeekday}, ${x.filing}, as was any balance owing.`
        : `Your ${x.Y} return is due ${x.filingWeekday}, ${x.filing}, as is any balance owing.`,
      p.selfEmployed
        ? `If you or your spouse ran a business, it was due ${x.selfEmployedWeekday}, ${x.selfEmployed}.`
        : `If you or your spouse ran a business: ${x.selfEmployedWeekday}, ${x.selfEmployed}, ${p.filing ? 'but the balance was' : 'with the balance still'} due ${x.filingDay}.`,
      'Quebec’s TP-1 has the same two dates.',
      p.rrsp
        ? `The ${x.Y} RRSP and FHSA deadlines have passed (${x.rrsp} and ${x.fhsa}).`
        : p.fhsa
          ? `RRSP deposits for ${x.Y}: by ${x.rrsp} (the FHSA’s deadline was ${x.fhsa}).`
          : `RRSP deposits for ${x.Y}: by ${x.rrsp}; FHSA: by ${x.fhsa}.`,
      // Only the instalment days still ahead, so no version lists a day that has gone by
      p.instalments.length ? `Instalments, if required: ${list(p.instalments)}, ${x.next}.` : '',
      'A due date on a weekend moves to the next business day.',
    ].filter(Boolean).join(' '),
    /** After the last version: the rule, with no year in it. */
    later: (x: X) => `A tax return is due ${x.filingDay} of the year after, as is any balance owing; ${x.selfEmployedDay} if you or your spouse ran a business, with the balance still due ${x.filingDay}. Quebec’s TP-1 has the same dates. A due date on a weekend moves to the next business day.`,
    netfile: (x: X) => x.netfile.opens
      ? `NETFILE takes ${x.Y} returns from ${x.netfile.opens} (<a href="${x.netfile.href}">the CRA’s NETFILE page</a>).`
      : `NETFILE’s opening date for ${x.Y} returns: not announced as of ${x.netfile.checked} (<a href="${x.netfile.href}">CRA page</a>).`,
  },
  body: {
    datesH: (x: X) => `Every date for your ${x.Y} return`,
    datesIntro: (x: X) => `The table lists the deadlines tied to your ${x.Y} tax return, which goes to the CRA (Canada Revenue Agency). These dates cover the return itself, any balance owing (tax you still have to pay) and the deposits that count on it. The deposits are those made to ${RRSP_GLOSS} or to ${FHSA_GLOSS}. The dates also cover the instalments due in ${x.next} (tax that some people have to pay ahead of time, during the year). In Quebec, the provincial return (the TP-1, which goes to Revenu Québec) is due on the same days as the federal one.`,
    caption: (x: X) => `Tax deadlines for the ${x.Y} tax year`,
    dateCol: 'Date',
    whatCol: 'What is due',
    what: (x: X): Record<DueKind, string> => ({
      lastInstalment: `The last ${x.Y} instalment, if the CRA asked you to pay them.`,
      fhsa: `Last day for FHSA deposits that count for ${x.Y}.`,
      t4: `Employers file T4 slips, and payers T4A slips: the deadline is the last day of February${x.t4Moved ? `, moved to the next business day because ${x.t4Last} is a ${x.t4Weekday}` : ''}.`,
      rrsp: `Last day for RRSP deposits that count for ${x.Y}.`,
      instalment1: `First ${x.next} instalment.`,
      filing: `Your ${x.Y} return (federal, and Quebec’s TP-1) and any balance owing, self-employed or not. Interest starts the next day on what is unpaid.`,
      selfEmployed: `The return, if you or your spouse ran a business in ${x.Y}. Also the second ${x.next} instalment.`,
      instalment3: `Third ${x.next} instalment.`,
      instalment4: `Fourth ${x.next} instalment.`,
    }),
    links: { fhsa: 'The FHSA deadline', rrsp: 'The RRSP deadline', filing: 'Estimate your refund or balance' } as Partial<Record<DueKind, string>>,

    businessH: (x: X) => `Self-employed: ${x.selfEmployedDay} to file, ${x.filingDay} to pay`,
    business: (x: X) => `If you, or your spouse or common-law partner, carried on a business in ${x.Y}, your ${x.Y} return is due ${x.selfEmployed} instead of ${x.filing}. It has to be a business you carried on yourself, alone or as a member of a partnership. A corporation’s business doesn’t count, even if you own the corporation, so your own return stays due ${x.filing} unless you or your spouse also carried on a business personally. The one exception in section 150 of the Income Tax Act is a business whose expenses were mainly tax-shelter investments, which keeps ${x.filingDay}. Any balance owing is still due ${x.filing}, and the CRA charges interest on what is unpaid from ${x.interestFrom}.`,
    businessTool: (x: X) => `<a href="${x.L('/tax-refund/')}">The refund estimator</a> counts the contributions to the Canada Pension Plan (CPP) or the Quebec Pension Plan (QPP) owed on self-employment income, so you can see roughly what you owe before ${x.filingDay}.`,

    quebecH: 'In Quebec: two returns, the same dates',
    quebec: (x: X) => `You file two returns: the federal one with the CRA and the TP-1 with Revenu Québec. Revenu Québec’s deadline is also ${x.filingDay}, or ${x.selfEmployedDay} if you or your spouse operated a business or earned income as a person responsible for a family-type or intermediate resource. Any balance due on the TP-1 must be paid by ${x.filingDay}, and a Quebec deadline on a Saturday or Sunday moves to the next business day.`,

    weekendH: 'When a due date falls on a weekend',
    weekend: (x: X) => `When a CRA due date falls on a Saturday, a Sunday or a public holiday, a return is on time if the CRA receives it, or it is postmarked, by the next business day, and a payment is on time if it is received by the next business day. ${x.filing} is a ${x.filingWeekday} and ${x.selfEmployed} a ${x.selfEmployedWeekday}, so neither return date moves${x.moved ? ', and the instalment dates above are already moved' : ''}.${x.t4Moved ? ` ${x.t4Last} is a ${x.t4Weekday}, so for T4 and T4A slips the table gives the next business day.` : ''}`,

    netfileH: 'Filing online: when NETFILE opens',
    netfile: (x: X) => x.netfile.opens
      ? `NETFILE is the CRA service that takes a return sent from certified tax software. It takes ${x.Y} returns from ${x.netfile.opens}. <a href="${x.netfile.href}">The CRA’s NETFILE page</a> has the details.`
      : `NETFILE is the CRA service that takes a return sent from certified tax software. When we checked <a href="${x.netfile.href}">its page</a> on ${x.netfile.checked}, the CRA had not announced when it opens for ${x.Y} returns. For ${x.prev} returns it opened on ${x.netfile.opened}.`,

    lateH: 'What if I file late?',
    late: (x: X) => `If you owe tax and file after the due date, the CRA adds a late-filing penalty: ${x.rate} of the balance owing, plus ${x.perMonth} of it for each complete month the return is late, up to ${x.months} months. If you were charged that penalty in any of the three years before and the CRA had sent you a demand to file, it is ${x.repeatRate}, plus ${x.repeatPerMonth} a month for up to ${x.repeatMonths} months.`,
    interest: (x: X) => `Interest is separate. The CRA charges it on any balance unpaid after ${x.filing}, compounded daily from ${x.interestFrom} (each day’s interest is added to what you owe). The CRA can change the interest rate every three months. When we checked on ${x.rateChecked}, the latest rate it had published was ${x.interest}, for ${x.interestStart} to ${x.interestEnd}.`,
    exampleH: 'An example',
    example: (x: X) => `You owe ${x.ex.balance} on your ${x.Y} return and file it on ${x.ex.filed}, ${x.ex.months} complete months late, with no late-filing penalty in the three years before. The penalty is ${x.rate} of ${x.ex.balance} (${x.ex.base}) plus ${x.ex.months} × ${x.perMonth} of it (${x.ex.monthly}): ${x.ex.penalty}. Interest on the ${x.ex.balance} from ${x.interestFrom} comes on top. We don’t estimate it, because the rate after ${x.interestEnd} had not been published when we checked.`,
    refund: (x: X) => `If you’re owed a refund, there is no balance for the penalty to be a share of, so it comes to ${x.zero}, but the refund waits until you file. If you can’t pay what you owe, the CRA’s advice is to file on time anyway: the penalty is for filing late, not for paying late.`,

    howH: 'Where these dates come from',
    how: (x: X) => x.pageShowsYear
      ? `The CRA lists these dates on its due-dates page for individuals, which we checked on ${x.pageChecked}. They follow the rule in section 150(1)(d) of the Income Tax Act: ${x.filingDay} of the next year, or ${x.selfEmployedDay} if you or your spouse or common-law partner carried on a business.`
      : `These dates are based on the rule in section 150(1)(d) of the Income Tax Act: ${x.filingDay} of the next year, or ${x.selfEmployedDay} if you or your spouse or common-law partner carried on a business. When we checked on ${x.pageChecked}, the CRA’s due-dates page for individuals still showed ${x.prev} returns, but its page of ${x.next} deadlines for businesses and the self-employed already listed ${x.filing} and ${x.selfEmployed}.`,
    more: (x: X) => `Related: <a href="${x.L('/blog/rrsp-deadline/')}">the RRSP deadline, explained</a>, <a href="${x.L('/blog/fhsa-deadline/')}">the FHSA deadline</a>, <a href="${x.L('/rrsp-calculator/')}">the RRSP calculator</a> and <a href="${x.L('/fhsa-calculator/')}">the FHSA calculator</a> (what a deposit saves), and <a href="${x.L('/take-home-pay/')}">the take-home pay calculator</a> (what comes off each pay).`,
  },
  faq: (x: X) => [
    { q: `When is the tax deadline in ${x.next}?`, a: `<p>${x.filingWeekday}, ${x.filing}, for your ${x.Y} return and any balance owing. If you or your spouse ran a business in ${x.Y}, the return is due ${x.selfEmployedWeekday}, ${x.selfEmployed}, but a balance owing is still due ${x.filing}. Quebec’s TP-1 has the same dates.</p>` },
    { q: `Do the self-employed have until ${x.selfEmployedDay} to pay?`, a: `<p>No. ${x.selfEmployedDay} is only the filing date. Any balance owing on a ${x.Y} return is due ${x.filing}, and the CRA charges interest on what is unpaid from ${x.interestFrom}.</p>` },
    { q: 'What happens if I file my taxes late?', a: `<p>If you owe tax, the CRA adds ${x.rate} of the balance owing plus ${x.perMonth} for each complete month late, up to ${x.months} months, and charges interest on the balance. ${x.ex.balance} owing, filed ${x.ex.months} complete months late, costs a ${x.ex.penalty} penalty plus interest. If you’re owed a refund, there is no penalty, but the refund waits until you file.</p>` },
    { q: `When can I file my ${x.Y} taxes online?`, a: x.netfile.opens
      ? `<p>From ${x.netfile.opens}, when NETFILE opens for ${x.Y} returns. <a href="${x.netfile.href}">The CRA’s NETFILE page</a> has the details.</p>`
      : `<p>When NETFILE opens for ${x.Y} returns. When we checked on ${x.netfile.checked}, the CRA had not announced the date; for ${x.prev} returns it opened on ${x.netfile.opened}. <a href="${x.netfile.href}">The CRA’s NETFILE page</a> gives the date once it is announced.</p>` },
    { q: 'Is the Quebec tax deadline different?', a: `<p>No. Your TP-1 for Revenu Québec is due ${x.filing} too, or ${x.selfEmployed} if you or your spouse operated a business, and any balance due must be paid by ${x.filingDay}. You file it as well as your federal return.</p>` },
    { q: 'Who has to pay tax by instalments?', a: `<p>You do for ${x.next} if your net tax owing is more than ${x.threshold} (${x.quebecThreshold} if you live in Quebec) for ${x.next}, and was also more than that for ${x.Y} or ${x.prev}. The ${x.next} due dates are ${list(x.instalments)}.</p>` },
    { q: 'Is the RRSP deadline the same as the tax deadline?', a: `<p>No. RRSP deposits that count for ${x.Y} have to be in by ${x.rrsp}, before your return is due on ${x.filing}. <a href="${x.L('/blog/rrsp-deadline/')}">The RRSP deadline, explained</a>.</p>` },
  ],
};

export type Copy = typeof en;
