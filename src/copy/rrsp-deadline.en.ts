// The RRSP deadline guide (src/pages/blog/rrsp-deadline.astro, and /fr/guides/date-limite-reer/ in French).
// Every figure, date and weekday comes in through `x`, worked out once in the page from the tax engine and
// written out in the page's language; links are `x.L(englishPath)`. Entries with links or emphasis are
// HTML, rendered with set:html. The dated sentences are listed in the page with the days each one holds
// for; their words are here.
import { RRSP_IS, FHSA_GLOSS, TFSA_GLOSS } from './accounts.en';

export interface RrspDeadlineArgs {
  /** link(lang, englishPath) */
  L: (to: string) => string;
  /** This tax year, the one before, the next and the one after it. */
  Y: number;
  prev: number;
  next: number;
  afterNext: number;
  /** The deadline: its weekday, written out, as a day and month ("March 1"), and short for the title ("March 1", or "Feb 29"). */
  weekday: string;
  due: string;
  dueDay: string;
  short: string;
  /** The day after the deadline, written out. */
  dayAfterDue: string;
  /** The first day whose deposits count for this tax year (the day after last year's deadline), written out. */
  windowStart: string;
  /** Last year's deadline moved off a weekend: day 60 and its weekday, the moved date, its weekday and its day and month ("March 2"). */
  moved: boolean;
  prevDay60: string;
  prevDay60Weekday: string;
  prevDue: string;
  prevDueWeekday: string;
  prevDueDay: string;
  /** Filing deadlines (everyone, self-employed) and the FHSA deadline, written out. */
  filing: string;
  selfEmployed: string;
  fhsaDue: string;
  /** January 1 and December 31 as a day and month; January 1 of next year, December 31 of this year and of next year, and the over-contribution tax's due date, written out. */
  jan1: string;
  dec31: string;
  jan1Next: string;
  dec31Y: string;
  dec31Next: string;
  overDue: string;
  /** Money: the RRSP dollar limit, next year's TFSA limit, the example deposit, what it saves at the two example salaries, the salaries, $0 and the $2,000 over-contribution allowance. */
  rrspDollar: string;
  tfsaNext: string;
  deposit: string;
  save60: string;
  save90: string;
  salary60: string;
  salary90: string;
  zero: string;
  buffer: string;
  /** Rates: the share of earned income that becomes room (18%), and the monthly tax on an excess (1%). */
  rate: string;
  penalty: string;
  /** The CRA's sign-in page for My Account, in the page's language. */
  cra: string;
}
type X = RrspDeadlineArgs;

export const en = {
  /** Sunday first, as Date.getUTCDay() counts. */
  days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  title: (x: X) => `RRSP Deadline ${x.next}: ${x.short} (${x.Y} Tax Year)`,
  description: (x: X) => `The RRSP deadline for the ${x.Y} tax year is ${x.weekday}, ${x.due}${x.moved ? `, not ${x.prevDueDay}` : ''}. See what counts, what to do if you miss it, and what a deposit saves.`,
  h1: (x: X) => `RRSP deadline ${x.next}: what counts by ${x.short}`,
  eyebrow: 'RRSP deadline',
  callout: (x: X) => ({ title: 'What will your deposit save?', body: `Your income, your province, your ${x.Y} saving.`, label: 'Open the RRSP calculator' }),
  chip: {
    due: (x: X) => `${x.Y} deposits due by ${x.short}`,
    after: (x: X) => `Deposits made now count for ${x.next}`,
  },
  shortAnswer: {
    label: 'The short answer.',
    before: (x: X) => `To count for ${x.Y}, money has to be in your RRSP by ${x.weekday}, ${x.due}. Your return is due later.`,
    after: (x: X) => `The deadline for the ${x.Y} tax year was ${x.due}. Deposits made now count for ${x.next} or a later year.`,
    later: 'An RRSP deposit counts for the year it is made in, or the year before if made in the first 60 days.',
  },
  age71: {
    before: (x: X) => `If you turn 71 in ${x.Y}, your last day to put money in your own RRSP is ${x.dec31Y}. The 60 extra days don’t apply.`,
    after: (x: X) => `If you turned 71 in ${x.Y}, your last day to put money in your own RRSP was ${x.dec31Y}. The 60 extra days don’t apply.`,
    later: (x: X) => `If you turn 71, your last day to put money in your own RRSP is ${x.dec31} of that year. The 60 extra days don’t apply.`,
  },
  /** The table of other dates: what happens on each, and where to read more. */
  dates: {
    fhsa: (x: X) => `Last day for deposits that count for ${x.Y} in ${FHSA_GLOSS}.`,
    fhsaLink: 'The FHSA deadline',
    tfsa: (x: X) => `New room for ${x.next} in ${TFSA_GLOSS}: ${x.tfsaNext}.`,
    tfsaLink: 'All the limits',
    rrsp: (x: X) => `Last day for RRSP deposits that count for ${x.Y}.`,
    filing: (x: X) => `Your ${x.Y} tax return is due, and so is any balance owing (tax you still have to pay).`,
    filingLink: 'Estimate your whole refund',
    selfEmployed: (x: X) => `Return due if you or your spouse are self-employed. A balance owing is still due ${x.filing}.`,
    allDatesLink: 'Every filing date',
  },
  faq: (x: X) => [
    x.moved
      ? { q: `Is the RRSP deadline ${x.dueDay} or ${x.prevDueDay}, ${x.next}?`, a: `<p>It’s ${x.weekday}, ${x.due}. ${x.prevDueDay} was last year’s date: the ${x.prev} deadline moved to ${x.prevDueWeekday}, ${x.prevDue}, because ${x.prevDay60} was a ${x.prevDay60Weekday}.</p>` }
      : { q: `When is the RRSP deadline for the ${x.Y} tax year?`, a: `<p>It’s ${x.weekday}, ${x.due}, the 60th day of ${x.next}.</p>` },
    { q: `Can I contribute after ${x.dueDay} and still claim it on my ${x.Y} taxes?`, a: `<p>No. Deposits made from ${x.dayAfterDue} go on your ${x.next} return or a later one.</p>` },
    { q: 'Do I have to file my taxes by the RRSP deadline?', a: `<p>No. Your ${x.Y} return is due ${x.filing}. If you or your spouse are self-employed, it is due ${x.selfEmployed}, but any balance owing is still due ${x.filing}. <a href="${x.L('/blog/tax-filing-deadline/')}">Every filing date</a>.</p>` },
    { q: 'What happens if I miss the RRSP deadline?', a: `<p>Nothing is lost. Room you didn’t use (what you were still allowed to deduct) carries forward with no time limit. A deposit made after ${x.due} counts for ${x.next} or a later year, so the tax saving comes later.</p>` },
    { q: 'When will I get my refund from an RRSP contribution?', a: '<p>Usually within about two weeks of an online return filed by the deadline, with direct deposit, once the CRA has processed it.</p><p>The RRSP lowers the tax you owe. Whether that shows up as a refund depends on how much tax was already taken off your pay.</p>' },
    { q: `What is the RRSP deadline for the ${x.next} tax year?`, a: `<p>It’s 60 days after ${x.dec31Next}, so early ${x.afterNext}. We’ll add the exact date once the CRA publishes it.</p>` },
  ],
  body: {
    /** The account, in one line, before the short answer. */
    what: RRSP_IS,
    deadlineH: (x: X) => `Deadline for the ${x.Y} tax year: ${x.weekday}, ${x.due}`,
    sixtieth: (x: X): [string, string][] => [
      ['What it is', `The 60th day of ${x.next}.`],
      [`Put in from ${x.windowStart} to ${x.due}`, `Can go on your ${x.Y} tax return, up to your deduction limit.`],
      ['Put in before that', `Counted for ${x.prev} or an earlier year. Never deducted it? You can still claim it for ${x.Y} or a later year.`],
    ],
    age71H: 'Turning 71?',
    whichH: 'Which tax year does your deposit count for?',
    which: (x: X): [string, string][] => [
      [`From ${x.jan1} to ${x.dueDay}, ${x.next}`, `Your ${x.Y} return or a later one, you choose.`],
      ['After that', `${x.next} or later.`],
      ['You can wait to deduct', 'If your income will be higher next year, the part you keep for then saves more tax.'],
      ['Schedule 7', `List every deposit from ${x.windowStart} to ${x.due} on this RRSP form of your ${x.Y} return, including the part you aren’t deducting yet. Otherwise the CRA (Canada Revenue Agency) may refuse it later.`],
      ['Receipts', 'Your RRSP provider sends one for each deposit. Keep them with your tax papers.'],
      ['In Quebec', 'The same deposits count on your provincial return: line 214 is line 20800 of the federal one.'],
    ],
    howMuchH: 'How much you can put in and deduct',
    limit: (x: X): [string, string][] => [
      ['Where to see yours', `On your latest Notice of Assessment (the summary the CRA sends after you file), in <a href="${x.cra}">CRA My Account</a>, or on Form T1028 if the CRA sent you one.`],
      ['Its names', '“RRSP deduction limit” at the CRA. Many people say “room”.'],
      [`For ${x.Y}`, `${x.rate} of your ${x.prev} earned income (mainly pay and self-employment income, not investment income), up to ${x.rrspDollar}.`],
      ['Added', 'Unused room from earlier years.'],
      ['Subtracted', 'Any pension adjustment (what a workplace pension plan added for you that year).'],
      ['Never filed a return?', `Your limit shows as ${x.zero}. Filing, even late and with little income, is how the CRA records the earnings that give you room.`],
      [`Up to ${x.buffer} over`, `No penalty, but only once you turned 18 in an earlier year. You can’t deduct that ${x.buffer} until new room covers it.`],
      ['Beyond that', `Taxed at ${x.penalty} a month until you take it out or new room covers it. If you owe that tax, file Form T1-OVP and pay by ${x.overDue}.`],
    ],
    limitLink: (x: X) => `<a href="${x.L('/rrsp-calculator/#room')}">Estimate your own limit</a>`,
    savesH: (x: X) => `What a deposit before ${x.short} saves you`,
    savesIntro: (x: X) => `Ontario, a ${x.deposit} deposit for ${x.Y}, salary only:`,
    savesRow: (salary: string) => `${salary} salary`,
    savesAbout: (saved: string) => `about ${saved} of tax saved`,
    saves: 'An estimate of tax saved, not your refund: the refund also depends on how much tax was taken off your pay.',
    work: (x: X) => `<a href="${x.L('/blog/rrsp-tax-refund/')}">How much tax you get back, by income and province</a>`,
    onTimeH: 'Getting your money in on time',
    open: [
      ['What counts', 'Money in your RRSP by the deadline, not just on its way.'],
      ['A bank transfer', 'Can take a few business days. Sent a week ahead, it usually has time to arrive.'],
      ['The last day', 'Each provider sets its own cut-off time.'],
      ['No RRSP yet?', 'It has to be open before money can go in. Opening one can take a day or two.'],
      ['Not invested yet?', 'Cash sitting in an RRSP counts as a deposit, and the deduction is the same.'],
    ] as [string, string][],
    nextStep: { title: 'No RRSP yet?', button: 'Open an RRSP at Wealthsimple', text: 'The account has to be open before a deposit can count.' },
    datesH: (x: X) => `Other dates for the ${x.Y} tax year`,
    datesLabel: (x: X) => `Dates for the ${x.Y} tax year`,
    dateCol: 'Date',
    whatCol: 'What happens',
    rightH: 'How an RRSP compares with a TFSA and an FHSA',
    right: (x: X): [string, string][] => [
      ['RRSP, low income this year', 'A deposit may save little tax now. Room you don’t use stays available for a later year.'],
      ['TFSA', `No deduction, but what it earns is generally not taxed in Canada. <a href="${x.L('/tfsa-calculator/')}">TFSA room calculator</a>`],
      ['FHSA, for a first-time home buyer', 'The same kind of deduction as an RRSP. The money comes out tax-free for that home if the withdrawal qualifies.'],
    ],
    more: (x: X) => [
      { href: x.L('/blog/rrsp-vs-fhsa/'), label: 'RRSP vs FHSA' },
      { href: x.L('/blog/rrsp-tfsa-fhsa-limits/'), label: 'RRSP, TFSA and FHSA limits' },
      { href: x.L('/#plan'), label: 'Which account comes first' },
    ],
  },
};

export type Copy = typeof en;
