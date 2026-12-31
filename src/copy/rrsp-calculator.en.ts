// The RRSP calculator page (src/pages/rrsp-calculator.astro, and /fr/calculateur-reer/ in French): its
// title, the top of the page, the dated wording around the deadline, the questions and the closing band.
// The calculator and the room card have their own copy (savings-calculator.*, room-calculator.*). No figure
// is typed here: limits, dates and years arrive in `a`, written in the page's language.
import { CRA_LINKS } from './cra-links';
import { aOrAn, inProvince, type DepositAnswer } from './example-words.en';
import { RRSP_IS, TFSA_GLOSS } from './accounts.en';

export interface RrspPageArgs {
  /** link(lang, englishPath): the address of a page in the page's language. */
  L: (to: string) => string;
  /** The site's tax year, the year before (whose income makes the room) and the year after. */
  y: number;
  prev: number;
  next: number;
  /** The RRSP deadline written out ("March 1, 2027"), and the first day of the tax year ("January 1, 2026"). */
  due: string;
  yearStart: string;
  /** The share of earned income that becomes room ("18%"), and the year's dollar limit. */
  share: string;
  max: string;
  /** The next year's dollar limit, already published, and its year. */
  nextMaxYear: number;
  nextMax: string;
  /** How far over the limit a contribution can go without a penalty, and the penalty beyond it. */
  buffer: string;
  penalty: string;
  /** The question on a bigger deposit: two deposits on a salary in Ontario and the tax each saves (deductionSavings). */
  big: { k5: string; k10: string; salary: string; on5: string; on10: string };
  /** The Quebec abatement of basic federal tax ("16.5%"), from params.ts. */
  abatement: string;
}
type A = RrspPageArgs;

export const en = {
  // One query per page (PLAN-CRITIQUE section 4): the words Search Console shows for this calculator, "rrsp contribution
  // calculator" and "rrsp calculator canada". No "refund": the page works out tax saved (the refund guide owns that query).
  title: (a: A) => `RRSP Contribution Calculator Canada ${a.y}`,
  description: (a: A) => `Free RRSP contribution calculator for ${a.y}: the tax a contribution saves in your province, its real cost and your deduction limit. Deadline ${a.due}.`,
  /** The calculator's name: breadcrumbs and structured data. */
  name: 'RRSP calculator',
  /** The headline, before the year. */
  h1: 'RRSP calculator',
  /** The account in the site's one plain sentence, then what the calculator does (a getter: see ./accounts.en.ts). */
  get lede() { return `${RRSP_IS} See the tax a deposit could save you.`; },
  /** The chip above the headline: until the deadline, then until next year's deadline. */
  chip: {
    before: (a: A) => `Deposits count for ${a.y} until ${a.due}`,
    after: (a: A) => `Deposits made now count for ${a.next}`,
  },
  band: {
    title: { before: (a: A) => `The RRSP deadline for ${a.y} is ${a.due}`, after: 'An RRSP can be opened at any time of year' },
    body: {
      /** The calculator can point to a TFSA instead (audit CRO-06): the band, built once for every answer, states the
       *  deadline and tells no one which account to open (audit 2026-12-14: information beside the referral button, not an instruction). */
      before: 'The deposit has to reach the account by then. A TFSA has no deadline.',
      next: (a: A) => `What goes in now counts for ${a.next}. Cash or investments both count.`,
      later: 'Until the end of the year you turn 71. Cash or investments both count.',
    },
  },
  faqTitle: 'RRSP questions',
  /** Answers are HTML. */
  faq: (a: A) => [
    { q: `What is the RRSP contribution limit for ${a.y}?`, a: `<p>${a.share} of your ${a.prev} earned income (mostly pay from work), up to <strong>${a.max}</strong>, minus any workplace pension adjustment (box 52 of your T4), plus unused room from earlier years.</p><p>Your exact limit is on your latest Notice of Assessment or in <a href="${CRA_LINKS.en.login}">CRA My Account</a>. The ${a.nextMaxYear} limit is ${a.nextMax}.</p>` },
    { q: `When is the RRSP deadline for the ${a.y} tax year?`, a: `<p><strong>${a.due}.</strong> Contributions made from ${a.yearStart} to that day, and not already deducted for ${a.prev}, can be deducted for ${a.y}, up to your limit. <a href="${a.L('/blog/rrsp-deadline/')}">The deadline, explained</a>.</p>` },
    { q: 'How much will my RRSP contribution get back?', a: `<p>Roughly the contribution times your marginal rate (the tax rate on your last dollars of income); a large one can reach a lower bracket and save less per dollar.</p><p>It’s a refund only if enough tax was already taken off your pay. <a href="${a.L('/blog/rrsp-tax-refund/')}">The ${a.y} table by income and province</a>.</p>` },
    { q: 'What happens if I over-contribute to my RRSP?', a: `<ul><li><strong>Up to ${a.buffer} over</strong> (if you were 18 or older at any time last year): no penalty, but no deduction until new room covers it.</li><li><strong>More than that:</strong> the excess is taxed at ${a.penalty} a month until you withdraw it or new room absorbs it.</li></ul>` },
    // In searchers' words, "how much tax back on 10000 rrsp" (wave-1 SEO review S2); the refund guide owns the answer
    { q: `How much tax does a ${a.big.k10} RRSP contribution save?`, a: `<p>On a ${a.big.salary} salary in Ontario, about ${a.big.on10}: an estimated tax saving, not a refund amount. The first ${a.big.k5} saves ${a.big.on5}; the second saves less, because it comes off income taxed at a lower rate. <a href="${a.L('/blog/rrsp-tax-refund/')}#drop">See it worked out</a>.</p>` },
    { q: 'Does this RRSP calculator work in Quebec?', a: `<p>Yes. It works out both savings: federal tax after the ${a.abatement} Quebec abatement (a reduction for Quebec residents), and Quebec tax at Quebec’s rates. You claim the deduction on both returns: line 20800 federal, line 214 Quebec.</p>` },
    { q: 'Should I use an RRSP or a TFSA?', a: `<ul><li><strong>Your tax rate is higher now than it will be in retirement:</strong> an RRSP usually saves more tax.</li><li><strong>Your rate is low now:</strong> ${TFSA_GLOSS} often comes first. RRSP room you don’t use waits for higher-income years.</li></ul>` },
  ],
  /** Where to go next, beside the questions. */
  more: (a: A) => [
    { href: a.L('/blog/rrsp-deadline/'), label: 'The RRSP deadline, explained' },
    { href: a.L('/blog/rrsp-tax-refund/'), label: 'How much tax an RRSP gets you back' },
    { href: a.L('/blog/rrsp-tfsa-fhsa-limits/'), label: 'RRSP, TFSA and FHSA limits and deadlines' },
    { href: a.L('/fhsa-calculator/'), label: 'Saving for a first home? FHSA calculator' },
  ],
};

export type Copy = typeof en;
