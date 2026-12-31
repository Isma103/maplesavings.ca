// The TFSA room calculator (src/pages/tfsa-calculator.astro, and /fr/calculateur-celi/ in French).
// Entries that hold figures are functions of `x`: the years, and the limits and the rate already
// written out by formatter(lang), so no limit, year or rate is typed here. Entries with links or
// emphasis are HTML, rendered with set:html. What the page's script writes in the answer as the
// visitor types (and the answer's first state, written at build time) is in ./tfsa-script.en.ts.

import { RRSP_GLOSS, TFSA_IS } from './accounts.en';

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
  /** What a TFSA is, then what the page works out. The room itself is in the chip, the panel and the table. */
  get lede() { return `${TFSA_IS} See how much you can put in.`; },
  form: {
    label: 'Your TFSA so far',
    born: 'The year you were born',
    bornPlaceholder: 'For example 1998',
    since: 'Living in Canada',
    sinceBefore: 'Since before 18',
    used: 'Used a TFSA before?',
    usedEmpty: 'What you put in and took out',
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
    fine: (x: X) => `Estimate only. The official room is in ${myAccount(x)}, which can lag early in the year. Your numbers stay on this device.`,
  },
  nextStep: {
    button: 'Open a TFSA at Wealthsimple',
    body: 'A TFSA is opened at a bank or an investing app, often online in a few minutes. It can hold cash.',
  },
  /** Room by year of birth, from the CRA's yearly limits (src/lib/tfsa-birth.ts). */
  byBirth: {
    h: 'Your TFSA room by year of birth',
    lede: 'Never put money in, and in Canada since the year you turned 18? This is your room, even where accounts open at 19.',
    /** The table's name for screen readers. */
    table: 'TFSA room by year of birth',
    born: 'Born in',
    roomFor: (year: number) => `Room for ${year}`,
    /** The last row: everyone born that year or earlier has every limit since 2009. */
    orEarlier: (born: number) => `${born} or earlier`,
    /** HTML: links the CRA's pages. */
    note: (x: X) => `Sources: the CRA’s <a href="${x.src.limits}" rel="noopener noreferrer" target="_blank">TFSA dollar limits</a> and <a href="${x.src.opening}" rel="noopener noreferrer" target="_blank">Opening a TFSA</a>.`,
  },
  limits: {
    h: 'The TFSA limit, year by year',
    lede: 'New room every year from the year you turn 18, for the years you live in Canada. Unused room never expires.',
    /** The table's name for screen readers. */
    table: 'TFSA limit by year',
    year: 'Year',
    added: 'New room that year',
  },
  faqTitle: 'TFSA questions',
  faq: (x: X) => [
    { q: `What is the TFSA limit for ${x.year}?`, a: `<p><strong>${x.limit}</strong> of new room for everyone 18 or older who lives in Canada. For ${x.next}: ${x.nextLimit}.</p>` },
    { q: 'How much TFSA room do I have if I’ve never put money in?', a: `<p>Add up the limits for the years you lived in Canada, from the year you turned 18 (${x.first} at the earliest). Already 18 in ${x.first} and always in Canada: <strong>${x.total}</strong> for ${x.year}. <a href="#by-birth">Room by year of birth</a>.</p>` },
    { q: `How much TFSA room do I have if I was born in ${x.ex.born}?`, a: `<p><strong>${x.ex.room}</strong> for ${x.year}${x.ex.nextRoom ? `, and ${x.ex.nextRoom} from January 1, ${x.next}` : ''}, if you have lived in Canada since you turned 18 in ${x.ex.born + 18} and never put money in. <a href="#by-birth">Other years of birth</a>.</p>` },
    { q: 'What happens to my room when I take money out?', a: '<p>It comes back on <strong>January 1 of the next year</strong>. Put the money back sooner, without other room, and you are over your limit.</p>' },
    { q: 'What if I put in too much?', a: `<ul><li><strong>The tax:</strong> ${x.excessTax} a month on the month’s highest excess, until you take it out or new room on January 1 absorbs it. The month you take it out still counts.</li><li><strong>The form:</strong> a TFSA Return (RC243) by June 30 of the next year, even if the money is already out.</li><li><strong>An honest mistake, fixed quickly:</strong> you can ask the CRA in a letter to waive or cancel the tax.</li><li><strong>Common causes:</strong> putting back money taken out the same year, or moving a TFSA yourself instead of asking for a direct transfer.</li></ul>` },
    { q: 'Do I have to invest inside a TFSA?', a: '<p>No. It can hold cash, GICs (guaranteed investment certificates), funds or stocks. What it earns generally isn’t taxed in Canada, as long as you stay within your room; dividends from US shares can still lose a US withholding tax.</p>' },
    { q: 'TFSA or RRSP: which first?', a: `<ul><li><strong>${RRSP_GLOSS.replace(/^an/, 'An')}:</strong> lowers your tax today, at about your marginal rate (the tax rate on your next dollar of income). Taxed when you take money out.</li><li><strong>A TFSA:</strong> no tax break today, no tax when you take money out.</li><li><strong>The TFSA usually comes first</strong> if that rate is under about ${x.tfsaFirstBelow}, or if you may need the money before retirement.</li></ul><p><a href="${x.L('/#plan')}">See it for your income</a>.</p>` },
  ],
  more: (x: X) => [
    { href: x.L('/blog/rrsp-tfsa-fhsa-limits/'), label: 'RRSP, TFSA and FHSA limits by year' },
    { href: x.L('/investment-calculator/'), label: 'See how a TFSA could grow' },
    { href: x.L('/#plan'), label: 'TFSA, RRSP or FHSA first? Build my plan' },
  ],
};

export type Copy = typeof en;
