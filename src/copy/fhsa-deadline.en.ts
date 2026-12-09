// The FHSA deadline guide (src/pages/blog/fhsa-deadline.astro, and /fr/guides/date-limite-celiapp/ in
// French). Every figure and date comes in through `x`, worked out once in the page from the tax engine and
// written out in the page's language; links are `x.L(englishPath)`. Entries with links or emphasis are
// HTML, rendered with set:html. The dated sentences (chip, short answer, "open now") are listed in the
// page with the days each one holds for; their words are here.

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
  /** When the sources were checked ("December 2026"). */
  checked: string;
}
type X = FhsaDeadlineArgs;

export const en = {
  title: (x: X) => `FHSA Deadline ${x.Y}: What Counts by ${x.dueShort}`,
  description: (x: X) => `The FHSA deadline for ${x.Y} is ${x.dueDay}, with no grace period. What counts, how opening early gives you room, and what happens if you miss it.`,
  h1: (x: X) => `FHSA deadline: what counts by ${x.dueDay}`,
  eyebrow: 'FHSA deadline',
  callout: { title: 'Check your FHSA room', body: 'Enter the year you opened your FHSA and what you’ve put in. You’ll see how much you can still deposit and what it saves in tax.', label: 'Open the FHSA calculator' },
  chip: {
    due: (x: X) => `${x.Y} deposits due by ${x.dueDay}`,
    after: (x: X) => `Deposits made now count for ${x.next}`,
  },
  short: {
    label: 'The short answer.',
    before: (x: X) => `To count for ${x.Y}, an FHSA deposit has to be in the account by ${x.due}. There is no grace period after that. Opening the account before then also gives you ${x.Y}’s ${x.annual} of room, even if you put nothing in.`,
    after: (x: X) => `The ${x.Y} deadline has passed, so deposits made now count for ${x.next} and go on your ${x.next} return or a later one. Room you didn’t use carries forward, up to ${x.carry}, and your ${x.lifetime} lifetime limit doesn’t shrink.`,
    later: (x: X) => `An FHSA deposit counts for the calendar year it’s made in, with no grace period after ${x.dueDay}. Room you don’t use carries forward, up to ${x.carry}.`,
  },
  openNow: {
    before: (x: X) => `If you open your first FHSA by ${x.due} and put nothing in, you still get ${x.annual} of room for ${x.Y}. It carries forward, so in ${x.next} you could put in up to ${x.twoYears}.`,
    after: (x: X) => `If you open your first FHSA during ${x.next} and put nothing in, you still get ${x.annual} of room for ${x.next}, and it carries forward to the year after.`,
    later: (x: X) => `Open your first FHSA in a year, even with nothing in it, and you get ${x.annual} of room for that year, which carries forward to the next.`,
  },
  faq: (x: X) => [
    { q: 'Is there a 60-day grace period for the FHSA?', a: `<p>No. An FHSA contribution counts for the calendar year it’s made in, so the last day is ${x.dueDay}. The 60-day period at the start of the year <a href="${x.L('/blog/rrsp-deadline/')}">applies to the RRSP</a>, not the FHSA.</p>` },
    { q: 'Does opening an FHSA with no money in it give me room?', a: `<p>Yes. Your room starts the year you open your first FHSA, whether or not you deposit anything. Unused room carries forward, up to ${x.carry}, so opening early lets you put in up to ${x.twoYears} the following year.</p>` },
    { q: 'What happens if I miss the FHSA deadline?', a: `<p>Nothing is lost for good. Room you didn’t use carries forward to the next year, up to ${x.carry}. Anything beyond that doesn’t carry forward, but the ${x.lifetime} lifetime limit stays the same; it just takes longer to reach.</p>` },
    { q: 'Do I have to claim the FHSA deduction in the year I contribute?', a: '<p>No. You can carry the deduction forward and claim it in any later year. That helps if your income is low now and will be higher later, because the same deduction saves more tax at a higher rate.</p>' },
    { q: `Can I put more than ${x.annual} into my FHSA in one year?`, a: `<p>Only with carried-forward room: at most ${x.twoYears} in a year (${x.annual} for the year plus up to ${x.carry} carried forward). Putting in more than your room is taxed at ${x.penalty} a month on the highest excess in the month, until you withdraw it or new room on ${x.jan1} absorbs it (which leaves you with less room that year).</p>` },
  ],
  body: {
    deadlineH: (x: X) => `The deadline is ${x.dueDay}, with no grace period`,
    calendar: (x: X) => `The First Home Savings Account (FHSA) follows the calendar year. A deposit made on ${x.dueDay} counts for that year; one made on ${x.jan1} counts for the next. This is the main difference from the RRSP, where deposits made in the first 60 days of the new year can still go on last year’s return.`,
    lands: 'What matters is when the money lands in your FHSA, not when you file your taxes. Bank transfers can take a few business days to arrive, so send the money a week or so before the end of December rather than on the last day.',
    openH: 'Opening the account is what starts your room',
    open: (x: X) => `Your FHSA room (how much you’re allowed to put in) doesn’t build up from age 18 like a TFSA’s. It starts the year you open your first FHSA. That makes opening the account the most useful thing to do before ${x.dueDay}, even if you don’t have money to put in yet.`,
    who: (x: X) => `You can open one if you live in Canada, are at least 18 (19 in the provinces and territories where that is the age of majority) and 71 or younger on ${x.dueDay} of the year you open it, and haven’t lived in a home you or your partner owned this year or in the previous four. Opening also starts a 15-year limit on how long the account can stay open.`,
    nextStep: { title: 'No FHSA yet?', button: 'Open an FHSA at Wealthsimple', text: 'Your room starts the year you open the account, so opening comes first, even before you have money to put in. An FHSA is only for first-time home buyers.' },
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
    miss: (x: X) => `Room you didn’t use carries forward to the next year, but only up to ${x.carry}. Skip two years in a row and only ${x.carry} of the ${x.twoYears} you didn’t use carries over. Your ${x.lifetime} lifetime limit doesn’t shrink, though: it just takes longer to fill.`,
    laterH: 'You don’t have to use the deduction this year',
    later: 'A deposit lowers your taxable income, which is why it saves tax. But you choose when to claim it. If you’re a student or your income is low this year, you can deposit now and keep the deduction for a year when you earn more, because the same deduction saves more at a higher tax rate.',
    savesH: 'What it saves you',
    saves: (x: X) => `In Ontario, an ${x.annual} deposit lowers ${x.Y} income tax by about <strong>${x.save60}</strong> on a ${x.salary60} salary, and about <strong>${x.save90}</strong> on ${x.salary90}. That is an estimate of tax saved, not your refund: the refund also depends on how much tax was taken off your pay. The <a href="${x.L('/fhsa-calculator/')}">FHSA calculator</a> works it out for your own province and income.`,
    afterH: 'After the deadline',
    after: (x: X) => `When you file, claim the deduction on your tax return, or carry it forward to a later year. For the year you open your first FHSA, file Schedule 15 with your return even if you put nothing in. For the RRSP, which has a later deadline, see <a href="${x.L('/blog/rrsp-deadline/')}">the RRSP deadline</a> (${x.rrspDue}) and <a href="${x.L('/blog/rrsp-tfsa-fhsa-limits/')}">this year’s limits</a>. Not sure the FHSA is the right account for you? <a href="${x.L('/blog/rrsp-vs-fhsa/')}">RRSP vs FHSA</a> compares the two, and the <a href="${x.L('/#plan')}">plan on the home page</a> picks one from a single sentence about you.`,
    sources: (x: X) => `Sources: Canada Revenue Agency, “First Home Savings Account (FHSA)” and “Contributing to your FHSA”, checked ${x.checked}. This page is general information, not tax advice.`,
  },
};

export type Copy = typeof en;
