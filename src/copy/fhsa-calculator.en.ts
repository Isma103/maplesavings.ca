// The FHSA calculator page (src/pages/fhsa-calculator.astro, and /fr/calculateur-celiapp/ in French): its
// title, the top of the page, the dated wording around the deadline, the three lines, the questions and
// the closing band. The calculator and the room card have their own copy (savings-calculator.*,
// room-calculator.*). No figure is typed here: limits, dates and the worked example arrive in `a`,
// written in the page's language, from src/lib/tax/params.ts and the tax engine.
import { CRA_LINKS } from './cra-links';
import { aOrAn, inProvince, type DepositAnswer } from './example-words.en';
import { FHSA_IS } from './accounts.en';

export interface FhsaPageArgs {
  /** link(lang, englishPath): the address of a page in the page's language. */
  L: (to: string) => string;
  /** The site's tax year and the year after it. */
  y: number;
  next: number;
  /** The FHSA deadline written out ("December 31, 2026"), the same day without its year, and January's name. */
  due: string;
  dueDay: string;
  january: string;
  /** FHSA room: a year's new room, the most that can be carried in, the most in one year, the lifetime limit. */
  annual: string;
  carry: string;
  max: string;
  lifetime: string;
  /** "$0": opening an FHSA with nothing in it. */
  zero: string;
  /** The most a Home Buyers' Plan withdrawal can be. */
  hbp: string;
  /** The worked example in the FAQ: the yearly room deposited at two salaries, and what it saves at each, in the
   *  province the page opens on (Ontario in English, $60,000 and $100,000; Quebec in French, 50 000 $ and 70 000 $). */
  incLow: string;
  sLow: string;
  incHigh: string;
  sHigh: string;
}
type A = FhsaPageArgs;

export const en = {
  title: (a: A) => `FHSA Calculator ${a.y}: Room & Tax Savings`,
  description: (a: A) => `Free FHSA calculator for ${a.y}: your contribution room with carry-forward, lifetime room left, and the tax your deduction saves. Deadline ${a.dueDay}.`,
  /** The calculator's name: breadcrumbs and structured data. */
  name: 'FHSA calculator',
  /** The headline, before the year. */
  h1: 'FHSA calculator',
  /** The account in the site's one plain sentence, then what the calculator does (a getter: see ./accounts.en.ts). */
  get lede() { return `${FHSA_IS} See your room and tax savings.`; },
  /** The chip above the headline: before the deadline, then until the next year ends. */
  chip: {
    before: (a: A) => `Contributions must be in by ${a.due}`,
    after: (a: A) => `Deposits made now count for ${a.next}`,
  },
  band: {
    // Information beside the referral button, not an instruction, and the first-time-buyer condition in the block itself (audit 2026-12-14)
    title: { before: (a: A) => `An FHSA opened by ${a.dueDay} has room for ${a.y}`, after: 'FHSA room starts the year the account is opened' },
    body: {
      before: (a: A) => `Even empty. For first-time home buyers: ${a.annual} of room for ${a.y}.`,
      next: (a: A) => `Even empty. For first-time home buyers: ${a.annual} of room for ${a.next}.`,
      later: (a: A) => `Even empty. For first-time home buyers: ${a.annual} of room that year.`,
    },
  },
  faqTitle: 'FHSA questions',
  /** Answers are HTML. */
  faq: (a: A) => [
    { q: `How much can I contribute to an FHSA in ${a.y}?`, a: `<ul><li>New room for ${a.y}: <strong>${a.annual}</strong></li><li>Unused room from earlier years: up to ${a.carry} more, so at most ${a.max}</li><li>Lifetime limit: ${a.lifetime}</li></ul><p>Room starts the year your first FHSA is opened, even with ${a.zero} in it.</p>` },
    { q: `What is the FHSA deadline for ${a.y}?`, a: `<p><strong>${a.due}.</strong> Unlike the RRSP, there is no 60-day grace period: a deposit made in ${a.january} ${a.next} counts for ${a.next}.</p>` },
    { q: `How much tax will an ${a.annual} FHSA contribution save at tax time?`, a: `<p>In Ontario, about ${a.sLow} at a ${a.incLow} salary and ${a.sHigh} at ${a.incHigh}. It depends on your marginal rate (the tax rate on your last dollars of income).</p><p>You get it when you file: a bigger refund or a smaller balance owing.</p>` },
    { q: 'Who can open an FHSA?', a: '<ul><li><strong>Resident</strong> of Canada.</li><li><strong>Age:</strong> at least 18 (19 in some provinces and territories) when you open it, and 71 or younger on December 31 of that year.</li><li><strong>First-time home buyer:</strong> this year and in the previous four calendar years, you haven’t lived in a home that you or your current spouse or common-law partner owned.</li></ul><p>Close it by December 31 of the earliest: the 15th anniversary year, the year you turn 71, or the year after your first qualifying withdrawal.</p>' },
    { q: 'What makes an FHSA withdrawal tax-free?', a: `<ul><li>You’re a first-time home buyer when you take the money out.</li><li>You have a written agreement to buy or build a home in Canada, yours or finished before October 1 of the year after the withdrawal.</li><li>You didn’t acquire that home more than 30 days before.</li><li>You stay a resident of Canada from your first qualifying withdrawal until you buy.</li><li>You live in it, or intend to, as your main residence within a year of buying or building it.</li><li>You give Form RC725 to your FHSA provider.</li></ul><p>Otherwise, what you take out may be taxed as income. <a href="${CRA_LINKS.en.fhsaWithdrawals}">The CRA’s conditions</a>.</p>` },
    { q: 'We’re buying a home together. Can we each have an FHSA?', a: `<p>Yes, if each of you is a first-time home buyer. Each FHSA has its own room (${a.annual} a year, ${a.lifetime} in total), and both can pay for the same home tax-free if each withdrawal qualifies.</p><p>Only you can contribute to yours and claim the deduction, but you can give your partner money for theirs.</p>` },
    { q: 'Can I use an FHSA and the RRSP Home Buyers’ Plan together?', a: `<p>Yes, for the same home.</p><ul><li><strong>FHSA:</strong> a qualifying withdrawal is tax-free, never repaid.</li><li><strong>Home Buyers’ Plan:</strong> up to ${a.hbp} from an RRSP, repaid over 15 years. The money has to be in the RRSP at least 90 days first, or you may lose its deduction.</li></ul>` },
    { q: 'FHSA or TFSA: which first?', a: `<p>If you may buy your first home, usually the FHSA: it gives a deduction now, and a qualifying withdrawal isn’t taxed.</p><p>If you don’t buy, the money can move to your RRSP without using RRSP room.</p><p>A TFSA gives no deduction, but money can come out for anything. <a href="${a.L('/tfsa-calculator/')}">Check your TFSA room</a>.</p>` },
    { q: 'FHSA or RRSP: which first?', a: `<p>For a first home, usually the FHSA.</p><p>Both come off your taxable income, but a qualifying FHSA withdrawal is never taxed or repaid, while a Home Buyers’ Plan withdrawal from an RRSP is repaid over 15 years. <a href="${a.L('/blog/rrsp-vs-fhsa/')}">RRSP vs FHSA: which to fill first</a>.</p>` },
    { q: 'Do I have to claim the deduction the year I contribute?', a: '<p>No. It can wait for a later year, and saves more if your tax rate is higher then.</p>' },
  ],
  /** Where to go next, beside the questions. */
  more: (a: A) => [
    { href: a.L('/blog/fhsa-deadline/'), label: 'The FHSA deadline, explained' },
    { href: a.L('/blog/rrsp-vs-fhsa/'), label: 'RRSP vs FHSA: which to fill first' },
    { href: a.L('/rrsp-calculator/'), label: 'RRSP calculator' },
    { href: a.L('/#plan'), label: 'Not sure which one? Build my plan' },
  ],
};

export type Copy = typeof en;
