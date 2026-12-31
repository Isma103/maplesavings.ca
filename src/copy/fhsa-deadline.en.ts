// The FHSA deadline guide (src/pages/blog/fhsa-deadline.astro, and /fr/guides/date-limite-celiapp/ in
// French). Every figure and date comes in through `x`, worked out once in the page from the tax engine and
// written out in the page's language; links are `x.L(englishPath)`. Entries with links or emphasis are
// HTML, rendered with set:html. The dated sentences (chip, short answer, "open now") are listed in the
// page with the days each one holds for; their words are here.
import { FHSA_IS, RRSP_GLOSS, TFSA_GLOSS } from './accounts.en';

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
  callout: { title: 'Check your FHSA room', body: 'How much you can still put in, and what it saves.', label: 'Open the FHSA calculator' },
  chip: {
    due: (x: X) => `${x.Y} deposits due by ${x.dueDay}`,
    after: (x: X) => `Deposits made now count for ${x.next}`,
  },
  short: {
    label: 'The short answer.',
    before: (x: X) => `To count for ${x.Y}, a deposit has to be in the account by ${x.due}, with no extra days after that.`,
    after: (x: X) => `The ${x.Y} deadline has passed. Deposits made now count for ${x.next}. Room you didn’t use carries forward, up to ${x.carry}.`,
    later: (x: X) => `An FHSA deposit counts for the calendar year it’s made in, with no extra days after ${x.dueDay}.`,
  },
  openNow: {
    before: (x: X) => `If you open your first FHSA by ${x.due} and put nothing in, you still get ${x.annual} of room for ${x.Y}. It carries forward, so in ${x.next} you could put in up to ${x.twoYears}.`,
    after: (x: X) => `If you open your first FHSA during ${x.next} and put nothing in, you still get ${x.annual} of room for ${x.next}, and it carries forward to the year after.`,
    later: (x: X) => `A first FHSA opened during a year, even with nothing in it, gives you ${x.annual} of room for that year, which carries forward to the next.`,
  },
  faq: (x: X) => [
    { q: 'Is there a 60-day grace period for the FHSA?', a: `<p>No. An FHSA contribution counts for the calendar year it’s made in, so the last day is ${x.dueDay}. The 60-day period <a href="${x.L('/blog/rrsp-deadline/')}">applies to the RRSP</a>.</p>` },
    { q: 'Does opening an FHSA with no money in it give me room?', a: `<p>Yes. Your room starts the year you open your first FHSA, whether or not you deposit anything.</p>` },
    { q: 'What happens if I miss the FHSA deadline?', a: `<p>Nothing is lost for good. Room you didn’t use carries forward to the next year, but only up to ${x.carry}. Your ${x.lifetime} lifetime limit doesn’t shrink: it just takes longer to reach.</p>` },
    { q: 'Do I have to claim the FHSA deduction in the year I contribute?', a: '<p>No. You can claim it in any later year. That helps if your income is low now and will be higher later: the same deduction saves more tax at a higher rate.</p>' },
    { q: `Can I put more than ${x.annual} into my FHSA in one year?`, a: `<p>Only with carried-forward room: at most ${x.twoYears} in a year.</p><p>Putting in more than your room is taxed at ${x.penalty} a month on the highest excess in the month, until you withdraw it or new room on ${x.jan1} absorbs it.</p>` },
  ],
  body: {
    /** The account, in one line, before the short answer. */
    what: FHSA_IS,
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
    over: (x: X) => `What you can put in is called your room. Going over it costs ${x.penalty} of the excess a month.`,
    nextStep: { title: 'No FHSA yet?', button: 'Open an FHSA at Wealthsimple', text: 'Your room starts the year your first FHSA is opened, even with nothing in it.' },
    deadlineH: (x: X) => `The deadline is ${x.dueDay}, with no grace period`,
    calendar: (x: X): [string, string][] => [
      [`Made on ${x.dueDay}`, 'Counts for that year.'],
      [`Made on ${x.jan1}`, 'Counts for the next year.'],
      ['The RRSP is different', `In ${RRSP_GLOSS}, deposits made in the first 60 days of the new year can still go on last year’s return.`],
      ['What counts', 'When the money lands in your FHSA, not when you file your taxes.'],
      ['A bank transfer', 'Can take a few business days. Sent a week or so before the end of December, it usually has time to arrive.'],
    ],
    openH: 'Opening the account is what starts your room',
    /** The first row, then the dated one (openNow) under `openNowH`, then these. */
    starts: `The year you open your first FHSA. It doesn’t build up from age 18, as it does in ${TFSA_GLOSS}.`,
    startsH: 'When room starts',
    openNowH: 'Opened empty',
    who: (x: X): [string, string][] => [
      ['Who can open one', `You live in Canada and are at least 18 (19 in the provinces and territories where that is the age of majority) and 71 or younger on ${x.dueDay} of the year you open it.`],
      ['First-time home buyers only', 'You haven’t lived in a home you or your partner owned this year or in the previous four.'],
      ['How long it lasts', 'Up to 15 years from opening your first one; less if you turn 71 or buy a home first. A second one doesn’t restart it.'],
      ['From an RRSP', 'Money moved from an RRSP into your FHSA uses room too.'],
    ],
    savesH: 'What it saves you',
    /** Dated (plain text): until the deadline a deposit still lowers this year's tax; after it, a deposit
     *  counts for the next year, so the figures are given as what they are, at this year's rates (audit 2026-12-08, G4). */
    saves: {
      before: (x: X) => `In Ontario, an ${x.annual} deposit lowers ${x.Y} income tax by about ${x.save60} on a ${x.salary60} salary, and about ${x.save90} on ${x.salary90}.`,
      after: (x: X) => `In Ontario, an ${x.annual} deposit lowers your income tax by about ${x.save60} on a ${x.salary60} salary and ${x.save90} on ${x.salary90}, at ${x.Y} rates.`,
    },
    savesRest: 'An estimate of tax saved, not your refund: the refund also depends on how much tax was taken off your pay.',
    afterH: 'After the deadline',
    after: (x: X): [string, string][] => [
      ['When you file', 'Claim the deduction on your tax return, or keep it for a later year.'],
      ['Schedule 15', 'The FHSA form of the tax return. File it for the year you open your first FHSA, even if you put nothing in.'],
      ['The RRSP is later', `Its deadline for ${x.Y} is ${x.rrspDue}: <a href="${x.L('/blog/rrsp-deadline/')}">the RRSP deadline</a>.`],
    ],
    more: (x: X) => [
      { href: x.L('/blog/rrsp-vs-fhsa/'), label: 'RRSP vs FHSA' },
      { href: x.L('/blog/rrsp-tfsa-fhsa-limits/'), label: 'RRSP, TFSA and FHSA limits' },
      { href: x.L('/#plan'), label: 'Which account comes first' },
    ],
  },
};

export type Copy = typeof en;
