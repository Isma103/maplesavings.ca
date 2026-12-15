// The FHSA deadline guide (src/pages/blog/fhsa-deadline.astro, and /fr/guides/date-limite-celiapp/ in
// French). Every figure and date comes in through `x`, worked out once in the page from the tax engine and
// written out in the page's language; links are `x.L(englishPath)`. Entries with links or emphasis are
// HTML, rendered with set:html. The dated sentences (chip, short answer, "open now") are listed in the
// page with the days each one holds for; their words are here.
import { FHSA, RRSP_GLOSS, TFSA_GLOSS } from './accounts.en';

export interface FhsaDeadlineArgs {
  /** link(lang, englishPath) */
  L: (to: string) => string;
  /** This tax year and the next. */
  Y: number;
  next: number;
  /** The deadline written out ("December 31, 2026"), as a day and month ("December 31") and short ("Dec 31"). */
  due: string;
  dueDay: string;
  dueShort: string;
  /** The first day of a year, as a day and month ("January 1"). */
  jan1: string;
  /** FHSA limits: each year, the most carried forward, lifetime, and the most in a single year. */
  annual: string;
  carry: string;
  lifetime: string;
  twoYears: string;
  /** Tax an annual deposit saves in Ontario at the two example salaries, and the salaries. */
  save60: string;
  save90: string;
  salary60: string;
  salary90: string;
  /** The RRSP deadline for this tax year, written out. */
  rrspDue: string;
  /** The monthly tax on an over-contribution ("1%"). */
  penalty: string;
}
type X = FhsaDeadlineArgs;

export const en = {
  title: (x: X) => `FHSA Deadline ${x.Y}: What Counts by ${x.dueShort}`,
  description: (x: X) => `The FHSA deadline for ${x.Y} is ${x.dueDay}, with no grace period. What counts, how opening early gives you room, and what happens if you miss it.`,
  /** Title and description from the day after the deadline, picked when the page is built (audit 2026-12-08, F8):
   *  in January people search whether they can still contribute for last year. */
  titleAfter: (x: X) => `FHSA Deadline: ${x.dueShort}, No 60-Day Grace Period`,
  descriptionAfter: (x: X) => `An FHSA deposit made in January or February counts for ${x.next}, not ${x.Y}. The RRSP is the account with 60 extra days: see what it can still save for ${x.Y}.`,
  h1: (x: X) => `FHSA deadline: what counts by ${x.dueDay}`,
  eyebrow: 'FHSA deadline',
  callout: { title: 'Check your FHSA room', body: 'Enter the year you opened your FHSA and what you’ve put in. You’ll see how much you can still deposit and what it saves in tax.', label: 'Open the FHSA calculator' },
  chip: {
    due: (x: X) => `${x.Y} deposits due by ${x.dueDay}`,
    after: (x: X) => `Deposits made now count for ${x.next}`,
  },
  short: {
    label: 'The short answer.',
    before: (x: X) => `To count for ${x.Y}, an FHSA deposit has to be in the account by ${x.due}. There is no grace period (no extra days) after that. A first FHSA opened by then also gives you ${x.Y}’s ${x.annual} of room, even with nothing in it.`,
    after: (x: X) => `The ${x.Y} deadline has passed, so deposits made now count for ${x.next} and go on your ${x.next} return or a later one. Room you didn’t use carries forward, up to ${x.carry}, and your ${x.lifetime} lifetime limit doesn’t shrink.`,
    later: (x: X) => `An FHSA deposit counts for the calendar year it’s made in, with no grace period after ${x.dueDay}. Room you don’t use carries forward, up to ${x.carry}.`,
  },
  openNow: {
    before: (x: X) => `If you open your first FHSA by ${x.due} and put nothing in, you still get ${x.annual} of room for ${x.Y}. It carries forward, so in ${x.next} you could put in up to ${x.twoYears}.`,
    after: (x: X) => `If you open your first FHSA during ${x.next} and put nothing in, you still get ${x.annual} of room for ${x.next}, and it carries forward to the year after.`,
    later: (x: X) => `A first FHSA opened during a year, even with nothing in it, gives you ${x.annual} of room for that year, which carries forward to the next.`,
  },
  faq: (x: X) => [
    { q: 'Is there a 60-day grace period for the FHSA?', a: `<p>No. An FHSA contribution counts for the calendar year it’s made in, so the last day is ${x.dueDay}. The 60-day period at the start of the year <a href="${x.L('/blog/rrsp-deadline/')}">applies to the RRSP</a>, not the FHSA.</p>` },
    { q: 'Does opening an FHSA with no money in it give me room?', a: `<p>Yes. Your room starts the year you open your first FHSA, whether or not you deposit anything. Unused room carries forward, up to ${x.carry}, so the following year you could put in up to ${x.twoYears}.</p>` },
    { q: 'What happens if I miss the FHSA deadline?', a: `<p>Nothing is lost for good. Room you didn’t use carries forward to the next year, up to ${x.carry}. Anything beyond that doesn’t carry forward, but the ${x.lifetime} lifetime limit stays the same; it just takes longer to reach.</p>` },
    { q: 'Do I have to claim the FHSA deduction in the year I contribute?', a: '<p>No. You can carry the deduction forward and claim it in any later year. That helps if your income is low now and will be higher later, because the same deduction saves more tax at a higher rate.</p>' },
    { q: `Can I put more than ${x.annual} into my FHSA in one year?`, a: `<p>Only with carried-forward room: at most ${x.twoYears} in a year (${x.annual} for the year plus up to ${x.carry} carried forward). Putting in more than your room is taxed at ${x.penalty} a month on the highest excess in the month, until you withdraw it or new room on ${x.jan1} absorbs it (which leaves you with less room that year).</p>` },
  ],
  body: {
    /** Before the short answer: the account in the site's one plain sentence (./accounts.en.ts), who it is for, and the word "room". */
    get what() { return `${FHSA} This account is only for first-time home buyers. How much you can put in is called your room; the CRA (Canada Revenue Agency) calls it your participation room.`; },
    deadlineH: (x: X) => `The deadline is ${x.dueDay}, with no grace period`,
    calendar: (x: X) => `An FHSA follows the calendar year. A deposit made on ${x.dueDay} counts for that year; one made on ${x.jan1} counts for the next. This is the main difference from ${RRSP_GLOSS}, where deposits made in the first 60 days of the new year can still go on last year’s return.`,
    lands: 'What matters is when the money lands in your FHSA, not when you file your taxes. Bank transfers can take a few business days to arrive, so money sent on the last day may land too late. A transfer sent a week or so before the end of December usually has time to arrive.',
    openH: 'Opening the account is what starts your room',
    open: (x: X) => `Your FHSA room doesn’t build up from age 18, as it does in ${TFSA_GLOSS}. It starts the year you open your first FHSA. So a first FHSA opened by ${x.dueDay} of a year gives you that year’s room, even with no money in it yet.`,
    who: (x: X) => `You can open one if you live in Canada, are at least 18 (19 in the provinces and territories where that is the age of majority) and 71 or younger on ${x.dueDay} of the year you open it, and haven’t lived in a home you or your partner owned this year or in the previous four. Opening your first FHSA also starts the 15-year limit on how long your FHSAs can stay open; a second one doesn’t restart it.`,
    nextStep: { title: 'No FHSA yet?', button: 'Open an FHSA at Wealthsimple', text: 'An FHSA is only for first-time home buyers. If you qualify, your room starts the year your first FHSA is opened, even with nothing in it.' },
    howMuchH: 'How much you can put in',
    table: {
      label: 'FHSA limits',
      limit: 'Limit',
      amount: 'Amount',
      year: 'Each year',
      carry: 'Unused room you can carry into the next year',
      upTo: (amount: string) => `Up to ${amount}`,
      single: 'Most in a single year',
      lifetime: 'In your lifetime',
    },
    over: (x: X) => `Putting in more than your room costs ${x.penalty} of the excess for every month it stays in. If you already moved money from an RRSP into your FHSA, that used room too.`,
    missH: 'If you miss it',
    miss: (x: X) => `Room you didn’t use carries forward to the next year, but only up to ${x.carry}. Skip two years in a row and only ${x.carry} of the ${x.twoYears} you didn’t use carries over. Your ${x.lifetime} lifetime limit doesn’t shrink, though: it just takes longer to reach.`,
    laterH: 'You don’t have to use the deduction this year',
    later: 'A deposit lowers your taxable income (the income your tax is worked out on), which is why it saves tax. That is called a deduction, and you choose the year you claim it. If you’re a student or your income is low this year, you can deposit now and keep the deduction for a year when you earn more, because the same deduction saves more at a higher tax rate.',
    savesH: 'What it saves you',
    /** Dated (plain text): until the deadline a deposit still lowers this year's tax; after it, a deposit
     *  counts for the next year, so the figures are given as what they are, at this year's rates (audit 2026-12-08, G4). */
    saves: {
      before: (x: X) => `In Ontario, an ${x.annual} deposit lowers ${x.Y} income tax by about ${x.save60} on a ${x.salary60} salary, and about ${x.save90} on ${x.salary90}.`,
      after: (x: X) => `In Ontario, an ${x.annual} deposit lowers your income tax by about ${x.save60} on a ${x.salary60} salary and ${x.save90} on ${x.salary90}, at ${x.Y} rates.`,
    },
    savesRest: (x: X) => `That is an estimate of tax saved, not your refund: the refund also depends on how much tax was taken off your pay. The <a href="${x.L('/fhsa-calculator/')}">FHSA calculator</a> works it out for your own province and income.`,
    afterH: 'After the deadline',
    after: (x: X) => `When you file, the deduction goes on your tax return, or you can keep it for a later year. For the year you open your first FHSA, Schedule 15 (the FHSA form of the tax return) has to be filed with your return even if you put nothing in. For the RRSP, whose deadline for ${x.Y} is ${x.rrspDue}, see <a href="${x.L('/blog/rrsp-deadline/')}">the RRSP deadline</a> and <a href="${x.L('/blog/rrsp-tfsa-fhsa-limits/')}">the limits by year</a>. <a href="${x.L('/blog/rrsp-vs-fhsa/')}">RRSP vs FHSA</a> compares the two accounts, and the <a href="${x.L('/#plan')}">plan on the home page</a> estimates which account comes first from one sentence about you.`,
  },
};

export type Copy = typeof en;
