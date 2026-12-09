// The TFSA room calculator (src/pages/tfsa-calculator.astro, and /fr/calculateur-celi/ in French).
// Entries that hold figures are functions of `x`: the years, and the limits and the rate already
// written out by formatter(lang), so no limit, year or rate is typed here. Entries with links or
// emphasis are HTML, rendered with set:html. What the page's script writes in the answer as the
// visitor types (and the answer's first state, written at build time) is in ./tfsa-script.en.ts.

export interface TfsaArgs {
  /** link(lang, englishPath): the address of a page in the page's language. */
  L: (to: string) => string;
  /** The year the page is built for (CURRENT_YEAR) and the year after it. */
  year: number;
  next: number;
  /** The first year of TFSA room (2009). */
  first: number;
  /** This year's limit and next year's, written out. */
  limit: string;
  nextLimit: string;
  /** Every limit from the first year to this one, added up, written out. */
  total: string;
  /** The tax on an excess, a month, written out ("1%"). */
  excessTax: string;
}
type X = TfsaArgs;

export const en = {
  /** `nextPublished`: next year's limit is published, so the page answers for it from January 1. */
  title: (x: X, nextPublished: boolean) => `TFSA Contribution Room Calculator ${x.year}${nextPublished ? ` & ${x.next}` : ''}`,
  description: (x: X, nextPublished: boolean) => nextPublished
    ? `How much TFSA room do you have? Add up your room since you turned 18, with what past withdrawals give back. Answers for ${x.year}, and for ${x.next} from January 1.`
    : `How much TFSA room do you have? Add up your room for ${x.year} since you turned 18, with what past withdrawals give back. Your numbers stay on your device.`,
  /** The calculator's name in the breadcrumb and the structured data. */
  name: 'TFSA room calculator',
  /** The dated chip above the headline: until December 31, then from January 1 of the next year. */
  chip: {
    now: (x: X) => `${x.year} room: ${x.limit}. On January 1: ${x.nextLimit} more`,
    next: (x: X) => `${x.nextLimit} of new room arrived on January 1, ${x.next}`,
  },
  /** The headline; the year follows it in its own element. */
  h1: 'TFSA room calculator',
  lede: 'See how much you can put in a Tax-Free Savings Account (TFSA) this year.',
  form: {
    label: 'Your TFSA so far',
    born: 'The year you were born',
    bornPlaceholder: 'For example 1998',
    since: 'Living in Canada',
    sinceBefore: 'Since before 18',
    used: 'Used a TFSA before?',
    usedEmpty: 'What you’ve put in and taken out',
    put: 'Everything you’ve ever put in',
    putHint: 'with money put back',
    outBefore: 'Taken out in earlier years',
    /** `{year}` marks where the year goes: the page puts it in its own element, which the script changes from January 1. */
    outBeforeHint: 'before {year}',
    outNow: 'Taken out so far in {year}',
    outNowHint: 'back on January 1',
  },
  out: {
    label: 'Your TFSA room',
    fine: 'An estimate from what you enter here. The CRA’s record is the one that counts: CRA My Account shows the room it has on file, as of January 1. Early in the year it may not yet include last year’s deposits and withdrawals, which your bank or other provider reports by the end of February. Your numbers stay on this device.',
  },
  nextStep: {
    button: 'Open a TFSA at Wealthsimple',
    body: 'Room does nothing until money is in the account. A TFSA takes a few minutes to open online. You can start with cash and decide about investing later.',
  },
  limits: {
    h: 'The TFSA limit, year by year',
    lede: 'Each year adds new room, and room you don’t use never expires. It starts the year you turn 18, for the years you live in Canada.',
    table: 'Scrollable table',
    year: 'Year',
    added: 'New room that year',
    total: (first: number) => `Total since ${first}`,
  },
  faqTitle: 'TFSA questions',
  faq: (x: X) => [
    { q: `What is the TFSA limit for ${x.year}?`, a: `<p><strong>${x.limit}</strong>. That is the new room everyone 18 or older who lives in Canada gets for ${x.year}. The limit for ${x.next} is ${x.nextLimit}.</p>` },
    { q: 'How much TFSA room do I have if I’ve never put money in?', a: `<p>Add up the limit for every year since you turned 18, starting no earlier than ${x.first}, for the years you lived in Canada. Someone who was 18 or older in ${x.first} and has always lived in Canada has <strong>${x.total}</strong> of room for ${x.year}.</p>` },
    { q: 'What happens to my room when I take money out?', a: '<p>You get it back, but not right away. What you withdraw is added back to your room on <strong>January 1 of the next year</strong>. If you put the money back sooner without other room available, you will be over your limit.</p>' },
    { q: 'What if I put in too much?', a: `<p>The excess is taxed at <strong>${x.excessTax} a month</strong>, on the highest excess in each month, for as long as it stays in. Taking it out in the same month doesn’t avoid the tax: that month still counts. So take the extra out as soon as you notice, or wait for new room on January 1 to absorb it.</p><p>You also have to file a TFSA Return (Form RC243) by June 30 of the next year, even if you already took the money out. If it was an honest mistake and you fixed it quickly, you can ask the CRA in a letter to waive or cancel the tax.</p><p>It most often happens in two ways: putting back money you took out earlier in the same year, and moving a TFSA yourself instead of asking for a direct transfer between institutions. CRA My Account shows the room the CRA has on file, but early in the year it can be out of date: institutions report the past year’s deposits and withdrawals only at the end of February.</p>` },
    { q: 'Do I have to invest inside a TFSA?', a: '<p>No. Despite the name, a TFSA can hold cash, GICs, funds or stocks. You can open one, keep cash in it and decide later. Interest, dividends and gains inside it aren’t taxed in Canada, as long as you stay within your room. (Dividends from US shares can still lose a US withholding tax.)</p>' },
    { q: 'TFSA or RRSP: which first?', a: `<p>An RRSP lowers your tax today and is taxed when you take money out; a TFSA gives no tax break today and is never taxed on the way out. If your income is low or you may need the money before retirement, a TFSA usually comes first. <a href="${x.L('/#plan')}">Your plan</a> works it out from your numbers.</p>` },
  ],
  more: (x: X) => [
    { href: x.L('/blog/rrsp-tfsa-fhsa-limits/'), label: 'This year’s and next year’s limits' },
    { href: x.L('/investment-calculator/'), label: 'See how a TFSA could grow' },
    { href: x.L('/#plan'), label: 'TFSA, RRSP or FHSA first? Make a plan' },
  ],
  cta: {
    title: 'Put your room to work',
    body: 'A TFSA takes a few minutes to open online. You can start with cash and decide about investing later, and what it earns isn’t taxed in Canada.',
  },
};

export type Copy = typeof en;
