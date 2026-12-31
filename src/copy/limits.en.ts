// The limits guide (src/pages/blog/rrsp-tfsa-fhsa-limits.astro, and /fr/guides/plafonds-reer-celi-celiapp/
// in French). Every figure and date comes in through `x`, worked out once in the page from the tax
// parameters and written out in the page's language; links are `x.L(englishPath)`. Entries with links are
// HTML, rendered with set:html.
import { RRSP_IS, TFSA, FHSA } from './accounts.en';

export interface LimitsArgs {
  /** link(lang, englishPath) */
  L: (to: string) => string;
  /** This tax year, the one before and the next. */
  Y: number;
  prev: number;
  N: number;
  /** RRSP dollar limit this year and next; TFSA limit this year and next. */
  rrsp: string;
  rrspNext: string;
  tfsa: string;
  tfsaNext: string;
  /** FHSA: each year, lifetime, the most carried forward. */
  annual: string;
  lifetime: string;
  carry: string;
  /** The first year of TFSA room, and the room of someone 18 or older that year, this year and next. */
  firstYear: number;
  tfsaTotalNow: string;
  tfsaTotalNext: string;
  /** Earned income that gives next year's full RRSP room; an example salary and the room it gives. */
  fullRoomIncome: string;
  salary: string;
  salaryRoom: string;
  /** The share of earned income that becomes RRSP room (18%), the TFSA indexing step ($500) and the monthly tax on an excess (1%). */
  rate: string;
  step: string;
  penalty: string;
  /** Deadlines, written out; January 1 as a day and month, and January 1 of this year and of next year, written out. */
  fhsaDue: string;
  rrspDue: string;
  jan1: string;
  jan1Y: string;
  jan1N: string;
  /** The CRA's sign-in page for My Account, in the page's language. */
  cra: string;
  /** Taxable income where the combined rate first reaches about 25% in Ontario, Alberta, BC and the territories:
   *  the federal second bracket's start, to the nearest $500 ($58,500 for 2026). */
  rrspFrom: string;
  /** The combined bracket rate from which the plan puts an RRSP first (src/lib/plan.ts, RRSP_FIRST_RATE). */
  rrspRate: string;
}
type X = LimitsArgs;

export const en = {
  title: (x: X) => `RRSP, TFSA & FHSA Limits for ${x.Y} and ${x.N}`,
  description: (x: X) => `RRSP limit: ${x.rrsp} for ${x.Y}, ${x.rrspNext} for ${x.N}. TFSA: ${x.tfsa} for ${x.Y}, ${x.tfsaNext} for ${x.N}. Plus the FHSA limits and the ${x.Y} deadlines.`,
  h1: (x: X) => `RRSP, TFSA and FHSA limits for ${x.Y} and ${x.N}`,
  eyebrow: 'Limits and deadlines',
  callout: { title: 'Which account first?', body: 'Answer a few questions, get a plan.', label: 'Build my plan' },
  fhsaNow: {
    before: (x: X) => `An FHSA deposit counts for ${x.Y} only if it’s in the account by ${x.fhsaDue}. There is no grace period.`,
    after: (x: X) => `The ${x.Y} FHSA deadline has passed: deposits made now count for the year they’re made in.`,
  },
  faq: (x: X) => [
    { q: `What is the RRSP limit for ${x.Y}?`, a: `<p>${x.rrsp}: the most new RRSP room (the amount you can put in and deduct) anyone gets for ${x.Y}.</p><p>Yours is ${x.rate} of your ${x.prev} earned income (mostly pay from work), up to that figure, minus any pension adjustment (from a workplace pension plan).</p>` },
    { q: `What is the RRSP limit for ${x.N}?`, a: `<p>${x.rrspNext}: the most new RRSP room (the amount you can put in and deduct) anyone can get for ${x.N}.</p><p>Yours is ${x.rate} of your ${x.Y} earned income (mostly pay from work), up to that figure, minus any pension adjustment (from a workplace pension plan).</p>` },
    { q: `What is the TFSA limit for ${x.N}?`, a: `<p>${x.tfsaNext}, up from ${x.tfsa} in ${x.Y}. It’s added to your room on ${x.jan1N}, on top of any room you haven’t used.</p>` },
    { q: `What is the RRSP deadline for the ${x.Y} tax year?`, a: `<p>${x.rrspDue}. Unlike the FHSA, the RRSP gives you the first 60 days of the new year. <a href="${x.L('/blog/rrsp-deadline/')}">The RRSP deadline, explained</a></p>` },
    { q: `How much TFSA room do I have in ${x.N} if I’ve never contributed?`, a: `<p>If you were 18 or older in ${x.firstYear} and have lived in Canada since then: ${x.tfsaTotalNext} (${x.tfsaTotalNow} in ${x.Y}).</p><p>If you turned 18 later, your room starts that year: the <a href="${x.L('/tfsa-calculator/')}">TFSA room calculator</a> adds it up from your birth year.</p>` },
    { q: `Does the FHSA limit change in ${x.N}?`, a: `<p>No. The FHSA limit is ${x.annual} a year and ${x.lifetime} in total. It isn’t indexed (it doesn’t rise with wages or prices), unlike the RRSP and TFSA limits.</p>` },
  ],
  body: {
    short: (x: X) => `<p><strong>The short answer.</strong> RRSP (retirement): up to ${x.rrsp} for ${x.Y}, ${x.rrspNext} for ${x.N}.</p><p>TFSA (any goal): ${x.tfsa}, then ${x.tfsaNext}. FHSA (first home): ${x.annual} both years.</p>`,
    room: 'Your room tells you how much you can put in. These are the most a year adds to it.',
    table: {
      label: 'Limits by year',
      account: 'Account',
      rrsp: 'RRSP (most new room anyone gets)',
      tfsa: 'TFSA (new room each year)',
      fhsa: (x: X) => `FHSA (each year; ${x.lifetime} in total)`,
    },
    deadlines: (x: X) => `Last day for ${x.Y} deposits: FHSA ${x.fhsaDue}, RRSP ${x.rrspDue}. A TFSA has no deadline.`,
    nextStep: { title: 'An account has to be open before money can go in', button: 'Open a Wealthsimple account', more: 'See what a deposit would save you', text: 'That holds for all three. An FHSA is only for first-time home buyers.' },
    rrspH: (x: X) => `RRSP: your new room is probably less than ${x.rrspNext}`,
    rrspIs: RRSP_IS,
    rrsp: (x: X): [string, string][] => [
      ['Your new room', `${x.rate} of your earned income from the year before (mostly pay from work). A ${x.salary} salary gives ${x.salaryRoom}.`],
      [`The full ${x.rrspNext}`, `Takes about ${x.fullRoomIncome} of earned income in ${x.Y}.`],
      ['Subtracted', 'Any pension adjustment (what a workplace pension plan added for you that year).'],
      ['Unused room', 'Carries forward from earlier years with no time limit.'],
      ['Where to see yours', `On your latest Notice of Assessment (the summary the CRA, the Canada Revenue Agency, sends after you file) and in <a href="${x.cra}">CRA My Account</a>, as your RRSP deduction limit.`],
      ['Each year', 'The limit rises with average wages.'],
    ],
    rrspLink: (x: X) => `<a href="${x.L('/rrsp-calculator/')}">RRSP calculator</a>`,
    tfsaH: (x: X) => `TFSA: ${x.tfsaNext} of new room on ${x.jan1N}`,
    tfsaIs: TFSA,
    tfsa: (x: X): [string, string][] => [
      ['When room builds', 'Each year you live in Canada, from the year you turn 18, whether or not you open an account.'],
      ['Money you take out', `Comes back as room on ${x.jan1} of the next year, not right away. Putting it back the same year can go over your room, which costs ${x.penalty} a month.`],
      ['Each year', `The limit rises with inflation, in ${x.step} steps.`],
    ],
    tfsaLink: (x: X) => `<a href="${x.L('/tfsa-calculator/')}">TFSA room calculator</a>`,
    fhsaH: (x: X) => `FHSA: ${x.annual} a year, ${x.lifetime} in total`,
    fhsa: (x: X): [string, string][] => [
      ['When room starts', 'The year you open your first account, not at 18.'],
      ['Unused room', `Up to ${x.carry} carries forward.`],
    ],
    fhsaDueH: 'Deadline',
    fhsaLink: (x: X) => `<a href="${x.L('/fhsa-calculator/')}">FHSA calculator</a>`,
    fhsaIs: FHSA,
    whichH: 'Which limit matters to you?',
    /** Where the RRSP starts to pay: tests/guides-session2.test.ts checks the provinces named against the engine. */
    which: (x: X): [string, string][] => [
      ['A first home', 'Usually the FHSA, for people who qualify as first-time home buyers.'],
      ['Retirement', `Usually the RRSP, once each extra dollar you earn is taxed at about ${x.rrspRate} or more.`],
      ['Where that starts', `In Ontario, Alberta, British Columbia and the territories that starts around ${x.rrspFrom} of taxable income (the income your tax is worked out on). In the other provinces it starts lower.`],
      ['Anything else, or a lower income', 'Usually the TFSA.'],
    ],
    more: (x: X) => [
      { href: x.L('/blog/rrsp-deadline/'), label: 'The RRSP deadline' },
      { href: x.L('/blog/fhsa-deadline/'), label: 'The FHSA deadline' },
      { href: x.L('/blog/rrsp-vs-fhsa/'), label: 'RRSP vs FHSA' },
    ],
  },
};

export type Copy = typeof en;
