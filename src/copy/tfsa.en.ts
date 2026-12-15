// The TFSA room calculator (src/pages/tfsa-calculator.astro, and /fr/calculateur-celi/ in French).
// Entries that hold figures are functions of `x`: the years, and the limits and the rate already
// written out by formatter(lang), so no limit, year or rate is typed here. Entries with links or
// emphasis are HTML, rendered with set:html. What the page's script writes in the answer as the
// visitor types (and the answer's first state, written at build time) is in ./tfsa-script.en.ts.

import { TFSA_IS } from './accounts.en';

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
  /** Every limit from the first year to this one, added up, written out; and to next year, once its limit is
   *  published ('' until then). */
  total: string;
  nextTotal: string;
  /** The year of birth of the oldest row of the table: everyone born then or earlier turned 18 by the first year. */
  oldestBorn: number;
  /** The FAQ's example year of birth, and the room it gives for this year and next year ('' until published). */
  ex: { born: number; room: string; nextRoom: string };
  /** The tax on an excess, a month, written out ("1%"). */
  excessTax: string;
  /** The combined bracket rate under which the plan puts a TFSA before an RRSP (src/lib/plan.ts), written out ("25%"). */
  tfsaFirstBelow: string;
  /** Official pages, in the page's language: the CRA account sign-in, the CRA's table of TFSA dollar
   *  limits, and "Opening a TFSA" (room from 18, an account at 19 in some provinces). */
  src: { account: string; limits: string; opening: string };
}
type X = TfsaArgs;
/** The CRA's account, linked where the copy names it. */
const myAccount = (x: X) => `<a href="${x.src.account}" rel="noopener noreferrer" target="_blank">CRA My Account</a>`;

export const en = {
  /** `nextPublished`: next year's limit is published, so the page answers for it from January 1. */
  title: (x: X, nextPublished: boolean) => `TFSA Contribution Room Calculator ${x.year}${nextPublished ? ` & ${x.next}` : ''}`,
  // "by year of birth" in the headline, this line and one question (PLAN-CRITIQUE W1-A1); the title keeps "Contribution
  // Room Calculator", the words people type first. The total holds only for someone in Canada every year since the TFSA
  // began, so the snippet says so (wave-1 review: a newcomer must not read it as their room).
  description: (x: X, nextPublished: boolean) => nextPublished
    ? `TFSA contribution room by year of birth: ${x.total} for ${x.year} if born in ${x.oldestBorn} or earlier, in Canada since ${x.first} and never contributed; ${x.nextTotal} for ${x.next}.`
    : `TFSA contribution room by year of birth: ${x.total} for ${x.year} if born in ${x.oldestBorn} or earlier, in Canada since ${x.first} and never contributed. Past withdrawals counted.`,
  /** The calculator's name in the breadcrumb and the structured data. */
  name: 'TFSA room calculator',
  /** The dated chip above the headline: until December 31, then from January 1 of the next year. */
  chip: {
    now: (x: X) => `New room: ${x.limit} in ${x.year}, ${x.nextLimit} on January 1`,
    next: (x: X) => `${x.nextLimit} of new room arrived on January 1, ${x.next}`,
  },
  /** The headline; the year follows it in its own element. */
  h1: 'TFSA room calculator',
  /** After the year, which sits in its own element. */
  h1After: ', by year of birth',
  /** The answer in the first lines: the room of everyone 18 or older since the first year. */
  lede: (x: X) => `${TFSA_IS} This calculator shows how much you can put in this year: your “room”. Born in ${x.oldestBorn} or earlier, in Canada since ${x.first} and never put money in? Your room is ${x.total} for ${x.year}${x.nextTotal ? `, and ${x.nextTotal} from January 1, ${x.next}` : ''}.`,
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
    /** HTML: it links the CRA's account. */
    fine: (x: X) => `An estimate from what you enter here. The CRA’s record is the one that counts: ${myAccount(x)} shows the room it has on file, as of January 1. Early in the year it may not yet include last year’s deposits and withdrawals, which your bank or other provider reports by the end of February. Your numbers stay on this device.`,
  },
  nextStep: {
    button: 'Open a TFSA at Wealthsimple',
    body: 'A TFSA is opened at a bank or an investing app, often online in a few minutes. It can hold cash, and investing can be decided later.',
  },
  /** Room by year of birth, from the CRA's yearly limits (src/lib/tfsa-birth.ts). */
  byBirth: {
    h: 'Your TFSA room by year of birth',
    lede: 'If you have never put money in a TFSA and have lived in Canada since the year you turned 18, this is your room. Room starts the year you turn 18, even where you can only open an account at 19.',
    /** The table's name for screen readers. */
    table: 'TFSA room by year of birth',
    born: 'Born in',
    roomFor: (year: number) => `Room for ${year}`,
    /** The last row: everyone born that year or earlier has every limit since 2009. */
    orEarlier: (born: number) => `${born} or earlier`,
    /** HTML: links the CRA's pages. */
    note: (x: X) => `Already put money in or taken some out? The calculator above counts it. Sources: the CRA’s <a href="${x.src.limits}" rel="noopener noreferrer" target="_blank">TFSA dollar limits</a> and <a href="${x.src.opening}" rel="noopener noreferrer" target="_blank">Opening a TFSA</a>.`,
  },
  limits: {
    h: 'The TFSA limit, year by year',
    lede: 'Each year adds new room, and room you don’t use never expires. It starts the year you turn 18, for the years you live in Canada.',
    /** The table's name for screen readers. */
    table: 'TFSA limit by year',
    year: 'Year',
    added: 'New room that year',
  },
  faqTitle: 'TFSA questions',
  faq: (x: X) => [
    { q: `What is the TFSA limit for ${x.year}?`, a: `<p><strong>${x.limit}</strong>. That is the new room everyone 18 or older who lives in Canada gets for ${x.year}. The limit for ${x.next} is ${x.nextLimit}.</p>` },
    { q: 'How much TFSA room do I have if I’ve never put money in?', a: `<p>Add up the limit for every year since you turned 18, starting no earlier than ${x.first}, for the years you lived in Canada. Someone who was 18 or older in ${x.first} and has always lived in Canada has <strong>${x.total}</strong> of room for ${x.year}. <a href="#by-birth">The table by year of birth</a> gives everyone else’s.</p>` },
    { q: `How much TFSA room do I have if I was born in ${x.ex.born}?`, a: `<p>If you were born in ${x.ex.born}, have lived in Canada since you turned 18 in ${x.ex.born + 18} and have never put money in a TFSA, your room is <strong>${x.ex.room}</strong> for ${x.year}${x.ex.nextRoom ? `, and ${x.ex.nextRoom} from January 1, ${x.next}` : ''}. <a href="#by-birth">The table by year of birth</a> gives every other year, and the calculator above counts what you’ve put in and taken out.</p>` },
    { q: 'What happens to my room when I take money out?', a: '<p>You get it back, but not right away. What you withdraw is added back to your room on <strong>January 1 of the next year</strong>. If you put the money back sooner without other room available, you will be over your limit.</p>' },
    { q: 'What if I put in too much?', a: `<p>The excess is taxed at <strong>${x.excessTax} a month</strong>, on the highest excess in each month, for as long as it stays in. Taking it out in the same month doesn’t avoid the tax: that month still counts. The tax stops once the extra is taken out, or once new room on January 1 absorbs it.</p><p>You also have to file a TFSA Return (Form RC243) by June 30 of the next year, even if you already took the money out. If it was an honest mistake and you fixed it quickly, you can ask the CRA in a letter to waive or cancel the tax.</p><p>It most often happens in two ways: putting back money you took out earlier in the same year, and moving a TFSA yourself instead of asking for a direct transfer between institutions. ${myAccount(x)} shows the room the CRA has on file, but early in the year it can be out of date: institutions report the past year’s deposits and withdrawals only at the end of February.</p>` },
    { q: 'Do I have to invest inside a TFSA?', a: '<p>No. Despite the name, a TFSA can hold cash, GICs, funds or stocks. You can open one, keep cash in it and decide later. Interest, dividends and gains inside it generally aren’t taxed in Canada, as long as you stay within your room. (Dividends from US shares can still lose a US withholding tax.)</p>' },
    { q: 'TFSA or RRSP: which first?', a: `<p>An RRSP lowers your tax today and is taxed when you take money out; a TFSA gives no tax break today and isn’t taxed when you take money out. An RRSP deposit saves tax at about your marginal rate (the tax rate on your next dollar of income), so it is worth more as your income grows. If that rate is under about ${x.tfsaFirstBelow}, or you may need the money before retirement, a TFSA usually comes first. <a href="${x.L('/#plan')}">Your plan</a> works it out from your income and your province.</p>` },
  ],
  more: (x: X) => [
    { href: x.L('/blog/rrsp-tfsa-fhsa-limits/'), label: 'RRSP, TFSA and FHSA limits by year' },
    { href: x.L('/investment-calculator/'), label: 'See how a TFSA could grow' },
    { href: x.L('/#plan'), label: 'TFSA, RRSP or FHSA first? Build my plan' },
  ],
  cta: {
    title: 'Where a TFSA is opened',
    body: 'A TFSA is opened at a bank or an investing app, often online in a few minutes. It can start with cash. What it earns is generally not taxed in Canada, as long as what you put in fits your room.',
  },
};

export type Copy = typeof en;
