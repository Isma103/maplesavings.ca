// The limits guide (src/pages/blog/rrsp-tfsa-fhsa-limits.astro, and /fr/guides/plafonds-reer-celi-celiapp/
// in French). Every figure and date comes in through `x`, worked out once in the page from the tax
// parameters and written out in the page's language; links are `x.L(englishPath)`. Entries with links are
// HTML, rendered with set:html.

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
  /** When the sources were checked ("December 2026"). */
  checked: string;
}
type X = LimitsArgs;

export const en = {
  title: (x: X) => `RRSP, TFSA & FHSA Limits for ${x.Y} and ${x.N}`,
  description: (x: X) => `RRSP limit: ${x.rrsp} for ${x.Y}, ${x.rrspNext} for ${x.N}. TFSA: ${x.tfsa} for ${x.Y}, ${x.tfsaNext} for ${x.N}. Plus the FHSA limits and the ${x.Y} deadlines.`,
  h1: (x: X) => `RRSP, TFSA and FHSA limits for ${x.Y} and ${x.N}`,
  eyebrow: 'Limits and deadlines',
  callout: { title: 'Which account first?', body: 'Limits tell you the most you can put in. The plan on the home page tells you where your money does the most, from one sentence about you.', label: 'Make my plan' },
  rrspNow: {
    before: (x: X) => `Deposits made from ${x.jan1Y} to ${x.rrspDue} that you haven’t already deducted on your ${x.prev} return can go on your ${x.Y} return, up to your deduction limit. Bank transfers take a few business days, so don’t leave it to the last day.`,
    after: (x: X) => `The deadline for the ${x.Y} tax year has passed. Deposits made now go on a later return, and any room you didn’t use carries forward with no time limit.`,
  },
  fhsaNow: {
    before: (x: X) => `An FHSA deposit counts for ${x.Y} only if it’s in the account by ${x.fhsaDue}. There is no grace period.`,
    after: (x: X) => `The ${x.Y} FHSA deadline has passed: deposits made now count for the year they’re made in.`,
  },
  faq: (x: X) => [
    { q: `What is the RRSP limit for ${x.Y}?`, a: `<p>${x.rrsp}. That’s the most new RRSP room anyone gets for ${x.Y}. Your own new room is ${x.rate} of your ${x.prev} earned income, up to that figure, minus any pension adjustment from a workplace plan. Room you didn’t use before is added on top. For ${x.N} the limit is ${x.rrspNext}.</p>` },
    { q: `What is the RRSP limit for ${x.N}?`, a: `<p>${x.rrspNext}. That’s the most new RRSP room anyone can get for ${x.N}. Your own new room is ${x.rate} of your ${x.Y} earned income, up to that figure, minus any pension adjustment from a workplace plan. Room you didn’t use before is added on top.</p>` },
    { q: `What is the TFSA limit for ${x.N}?`, a: `<p>${x.tfsaNext}, up from ${x.tfsa} in ${x.Y}. It’s added to your room on ${x.jan1N}, on top of any room you haven’t used.</p>` },
    { q: `What is the RRSP deadline for the ${x.Y} tax year?`, a: `<p>${x.rrspDue}. Contributions made from ${x.jan1Y} to that day that you haven’t already deducted on your ${x.prev} return can go on your ${x.Y} return, up to your deduction limit.</p>` },
    { q: `How much TFSA room do I have in ${x.N} if I’ve never contributed?`, a: `<p>If you were 18 or older in ${x.firstYear} and have lived in Canada since then, ${x.tfsaTotalNext}. If you turned 18 later, your room starts that year: the <a href="${x.L('/tfsa-calculator/')}">TFSA room calculator</a> adds it up from your birth year.</p>` },
    { q: `Does the FHSA limit change in ${x.N}?`, a: `<p>No. The FHSA limit is ${x.annual} a year and ${x.lifetime} in total. It isn’t indexed, unlike the RRSP and TFSA limits.</p>` },
  ],
  body: {
    intro: (x: X) => `Each of the three registered accounts has a yearly limit, set by the federal government. For ${x.Y} the RRSP limit is ${x.rrsp} and the TFSA limit ${x.tfsa}; for ${x.N} they are ${x.rrspNext} and ${x.tfsaNext}. The RRSP limit rises with average wages and the TFSA limit with inflation (in ${x.step} steps); the FHSA’s never changes. Here are the figures the Canada Revenue Agency has published, with what each one means for you.`,
    table: {
      label: 'Limits by year',
      account: 'Account',
      rrsp: 'RRSP (most new room anyone gets)',
      tfsa: 'TFSA (new room each year)',
      fhsa: (x: X) => `FHSA (each year; ${x.lifetime} in total)`,
    },
    deadlines: (x: X) => `Deadlines for the ${x.Y} tax year: FHSA deposits by ${x.fhsaDue}, RRSP deposits by ${x.rrspDue}. A TFSA has no deadline.`,
    rrspH: (x: X) => `RRSP: your new room is probably less than ${x.rrspNext}`,
    rrsp: (x: X) => `The RRSP figure is a ceiling on the new room each year. Your new room is ${x.rate} of your earned income from the year before (mostly pay from work), so you only get the full ${x.rrspNext} of new room with about ${x.fullRoomIncome} of earned income in ${x.Y}. On a ${x.salary} salary, the year’s new room is ${x.salaryRoom}. Room you didn’t use in earlier years carries forward with no time limit, and a workplace pension plan lowers it (the “pension adjustment”).`,
    exact: (x: X) => `Your exact limit is on the Notice of Assessment the CRA sends after you file, and in CRA My Account. The <a href="${x.L('/rrsp-calculator/')}">RRSP calculator</a> shows what a deposit saves you in tax.`,
    rrspDeadlineH: (x: X) => `RRSP deadline for the ${x.Y} tax year: ${x.rrspDue}`,
    sixty: (x: X) => `Unlike the FHSA, the RRSP gives you the first 60 days of the new year. That’s why the date moves: it’s the 60th day of ${x.N}. What counts and what happens if you miss it: <a href="${x.L('/blog/rrsp-deadline/')}">the RRSP deadline, explained</a>.`,
    tfsaH: (x: X) => `TFSA: ${x.tfsaNext} of new room on ${x.jan1N}`,
    tfsa: (x: X) => `TFSA room builds every year from the year you turn 18, whether or not you open an account. Someone who was 18 or older in ${x.firstYear}, has lived in Canada since and has never put money in a TFSA has ${x.tfsaTotalNow} of room in ${x.Y}, and ${x.tfsaTotalNext} in ${x.N}.`,
    withdraw: (x: X) => `Money you take out comes back as room on ${x.jan1} of the next year, not right away. Putting it back the same year can count as an over-contribution, which costs ${x.penalty} a month. The <a href="${x.L('/tfsa-calculator/')}">TFSA room calculator</a> works out your room from your birth year, deposits and withdrawals.`,
    fhsaH: (x: X) => `FHSA: ${x.annual} a year, ${x.lifetime} in total`,
    fhsa: (x: X) => `FHSA room starts the year you open your first account, not at 18, and up to ${x.carry} of unused room carries forward. See <a href="${x.L('/blog/fhsa-deadline/')}">the FHSA deadline, explained</a> and the <a href="${x.L('/fhsa-calculator/')}">FHSA calculator</a>.`,
    whichH: 'Which limit matters to you?',
    which: 'Most people starting out are nowhere near any of these limits, so the better question is which account to use first. Saving for a first home: usually the FHSA. Saving for retirement on a good income: the RRSP. Saving for anything else, or on a lower income: the TFSA.',
    nextStep: { title: 'Open the account that fits', button: 'Open a Wealthsimple account', more: 'See what a deposit would save you', text: 'Whichever account fits, it has to be open before money can go in, and FHSA room only starts the year you open your first one. An FHSA is only for first-time home buyers.' },
    sources: (x: X) => `Sources: Canada Revenue Agency, “MP, DB, RRSP, DPSP, ALDA, TFSA limits, YMPE and the YAMPE”, “The TFSA dollar limit” and “First Home Savings Account (FHSA)”, checked ${x.checked}. This page is general information, not tax advice.`,
  },
};

export type Copy = typeof en;
