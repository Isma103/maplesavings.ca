// The RRSP deadline guide (src/pages/blog/rrsp-deadline.astro, and /fr/guides/date-limite-reer/ in French).
// Every figure, date and weekday comes in through `x`, worked out once in the page from the tax engine and
// written out in the page's language; links are `x.L(englishPath)`. Entries with links or emphasis are
// HTML, rendered with set:html. The dated sentences are listed in the page with the days each one holds
// for; their words are here.
import { RRSP, FHSA_GLOSS, TFSA_GLOSS } from './accounts.en';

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
  callout: (x: X) => ({ title: 'What will your deposit save?', body: `Enter your income and province to see what an RRSP deposit takes off your ${x.Y} tax, and how much you can put in and deduct.`, label: 'Open the RRSP calculator' }),
  chip: {
    due: (x: X) => `${x.Y} deposits due by ${x.short}`,
    after: (x: X) => `Deposits made now count for ${x.next}`,
  },
  shortAnswer: {
    label: 'The short answer.',
    before: (x: X) => `The RRSP deadline for the ${x.Y} tax year is ${x.weekday}, ${x.due}. To go on your ${x.Y} tax return, a deposit has to be in your RRSP by then. Deposits made since ${x.windowStart} count, up to your deduction limit. You don’t have to file by then: your return is due ${x.filing}.`,
    after: (x: X) => `The RRSP deadline for the ${x.Y} tax year was ${x.due}. Deposits made now count for ${x.next}, or a later year if you choose, and room you didn’t use carries forward with no time limit.`,
    later: 'An RRSP deposit counts for the year it is made in, or for the year before if it is made in the first 60 days of the new year. Room you don’t use carries forward with no time limit.',
  },
  onTime: (x: X) => `Money has to be in your RRSP by ${x.due}, not just on its way. A transfer from your bank can take a few business days, and each provider sets its own cut-off time on the last day. A transfer sent a week ahead usually has time to arrive.`,
  missed: {
    before: (x: X) => `Nothing is lost. A deposit made after ${x.due} counts for ${x.next} or a later year, and RRSP room you don’t use carries forward with no time limit. The only difference is that the tax saving comes a year later.`,
    after: (x: X) => `Nothing is lost. A deposit made now counts for ${x.next} or a later year, and RRSP room you didn’t use carries forward with no time limit. The only difference is that the tax saving comes a year later.`,
    later: 'Nothing is lost. A deposit made after the deadline counts for the next tax year or a later one, and RRSP room you don’t use carries forward with no time limit.',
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
    { q: 'Do I have to file my taxes by the RRSP deadline?', a: `<p>No. Your ${x.Y} return is due ${x.filing} (${x.selfEmployed} if you or your spouse are self-employed, but any balance owing is still due ${x.filing}). <a href="${x.L('/blog/tax-filing-deadline/')}">Every filing date</a>.</p>` },
    { q: 'What happens if I miss the RRSP deadline?', a: `<p>Nothing is lost. Room you didn’t use (what you were still allowed to deduct) carries forward with no time limit, and the deposit counts for ${x.next} or a later year.</p>` },
    { q: 'When will I get my refund from an RRSP contribution?', a: '<p>After you file and the CRA has processed your return: usually within about two weeks of an online return filed by the deadline, with direct deposit. The RRSP lowers the tax you owe. Whether that shows up as a refund depends on how much tax was already taken off your pay.</p>' },
    { q: `What is the RRSP deadline for the ${x.next} tax year?`, a: `<p>It’s 60 days after ${x.dec31Next}, so early ${x.afterNext}. We’ll add the exact date once the CRA publishes it.</p>` },
  ],
  body: {
    /** Before the short answer: the account in the site's one plain sentence (./accounts.en.ts), then the two words the page uses all the way down. */
    get what() { return `${RRSP} The amount that comes off your income is called a deduction. The most you can deduct for a year is your RRSP deduction limit, often called your contribution room, or simply your room.`; },
    deadlineH: (x: X) => `Deadline for the ${x.Y} tax year: ${x.weekday}, ${x.due}`,
    sixtieth: (x: X) => `The RRSP deadline is the 60th day of the new year. In ${x.next} the 60th day falls on ${x.weekday}, ${x.dueDay}. Everything you put into your RRSP from ${x.windowStart} to ${x.due} can go on your ${x.Y} tax return, up to your deduction limit. Money you put in before ${x.windowStart} counted for ${x.prev} or an earlier year; if you never deducted it, you can still claim it for ${x.Y} or a later year.`,
    moved: (x: X) => `Why do some sites say ${x.prevDueDay}? Last year the 60th day, ${x.prevDay60}, was a ${x.prevDay60Weekday}, so the deadline moved to ${x.prevDueWeekday}, ${x.prevDue}. Some sites copied that date forward.`,
    whichH: 'Which tax year does your deposit count for?',
    which: (x: X) => `A deposit made in the first 60 days of ${x.next} (${x.jan1} to ${x.dueDay}) can go on your ${x.Y} return or a later one: you choose. A deposit made after that counts for ${x.next} or later.`,
    schedule7: (x: X) => `You don’t have to deduct it all now. If your income will be higher next year, you can keep part of the deduction for then, when it saves more tax. Either way, every deposit from ${x.windowStart} to ${x.due} has to be listed on your ${x.Y} return, on <strong>Schedule 7</strong> (its RRSP form), including the part you aren’t deducting yet. Otherwise the CRA (Canada Revenue Agency) may refuse it later. Your RRSP provider sends you a receipt for each deposit; keep them with your tax papers.`,
    quebec: 'In Quebec, the same deposits count on your provincial return: the deduction on line 214 is the one on line 20800 of your federal return.',
    howMuchH: 'How much you can put in and deduct',
    limit: (x: X) => `The CRA calls it your RRSP deduction limit. It is on your latest Notice of Assessment (the summary the CRA sends after you file), in <a href="${x.cra}">CRA My Account</a>, the CRA’s online account, or on Form T1028 if the CRA sent you one. For ${x.Y} it is ${x.rate} of your ${x.prev} earned income (mainly pay and self-employment income; investment income doesn’t count), up to ${x.rrspDollar}. Any pension adjustment (what a workplace pension plan added for you that year) is subtracted, and room you haven’t used since you started filing is added. See <a href="${x.L('/blog/rrsp-tfsa-fhsa-limits/')}">this year’s RRSP limit</a>, or <a href="${x.L('/rrsp-calculator/#room')}">estimate your own limit</a> from last year’s income.`,
    neverFiled: (x: X) => `If you have never filed a tax return, the CRA has no record of your earnings and your limit shows as ${x.zero}. Filing, even late and even for a year with little income, is how the CRA records the earnings that give you room.`,
    over: (x: X) => `Going over your limit by up to ${x.buffer} has no penalty, but only once you turned 18 in an earlier year. You can’t deduct that ${x.buffer} until new room covers it. Beyond that, the excess is taxed at ${x.penalty} a month until you take it out or new room covers it. If you owe that tax, file Form T1-OVP and pay by ${x.overDue}.`,
    savesH: (x: X) => `What a deposit before ${x.short} saves you`,
    saves: (x: X) => `A deposit lowers your taxable income (the income your tax is worked out on), so it saves the tax you would have paid on those dollars. In Ontario, a ${x.deposit} deposit for ${x.Y} saves about <strong>${x.save60}</strong> of tax on a ${x.salary60} salary, and about <strong>${x.save90}</strong> on ${x.salary90}. That is an estimate of tax saved, not your refund: the refund also depends on how much tax was taken off your pay.`,
    work: (x: X) => `<a href="${x.L('/rrsp-calculator/')}">Work out what your deposit saves</a> for your own province and income, or see <a href="${x.L('/blog/rrsp-tax-refund/')}">how much tax you get back, by income and province</a>.`,
    onTimeH: 'Getting your money in on time',
    open: 'An RRSP has to be open before money can go in, and opening one can take a day or two. Investments don’t have to be chosen before the deadline: cash sitting in an RRSP counts as a deposit and can be invested later. The deduction is the same either way.',
    nextStep: { title: 'No RRSP yet?', button: 'Open an RRSP at Wealthsimple', text: 'The account has to be open before a deposit can count. In a self-directed RRSP (one where you choose the investments yourself), the money can stay as cash until you invest it: the deduction is the same either way.' },
    missH: 'If you miss the deadline',
    datesH: (x: X) => `Other dates for the ${x.Y} tax year`,
    datesLabel: (x: X) => `Dates for the ${x.Y} tax year`,
    dateCol: 'Date',
    whatCol: 'What happens',
    rightH: 'How an RRSP compares with a TFSA and an FHSA',
    right: (x: X) => `If your income is low this year, an RRSP deposit may save little tax now. A TFSA gives no deduction, but what it earns is generally not taxed in Canada. RRSP room you don’t use stays available for a later year. <a href="${x.L('/tfsa-calculator/')}">The TFSA room calculator</a> adds up how much you can put in a TFSA. For a first-time home buyer, an FHSA gives the same kind of deduction as an RRSP, and the money comes out tax-free for that home if the withdrawal qualifies. <a href="${x.L('/#plan')}">The plan on the home page</a> estimates which account comes first from one sentence about you, and <a href="${x.L('/blog/rrsp-vs-fhsa/')}">RRSP vs FHSA</a> compares those two accounts.`,
    examples: (x: X) => `Examples: one person with employment income only, ${x.Y} rules, from the same engine as our calculators.`,
  },
};

export type Copy = typeof en;
