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
  get lede() { return `${RRSP_IS} This calculator estimates what a contribution takes off your tax this year, not the tax due when you take the money out.`; },
  /** After the lede: the page's example, worked out by the calculator below it (TS-01). A saving, never a refund. */
  answer: (e: DepositAnswer) => `Example: on ${aOrAn(e.amount)} ${e.income} salary ${inProvince(e.code, e.name)}, ${aOrAn(e.depositAmount)} ${e.deposit} RRSP contribution deducted for ${e.year} saves about ${e.saved} in income tax.`,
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
      before: (a: A) => `An RRSP contribution counts for ${a.y} when it reaches the account by ${a.due}, so a transfer needs time to arrive. A TFSA has no deadline. Either account can hold cash or investments, and an RRSP deduction counts either way.`,
      next: (a: A) => `An RRSP can be opened until the end of the year you turn 71. What you put in now is deducted on your ${a.next} return, or a later one if you choose. You can hold cash or invest inside it, and the deduction counts either way.`,
      later: 'An RRSP can be opened until the end of the year you turn 71. You can hold cash or invest inside it, and the deduction counts either way.',
    },
  },
  faqTitle: 'RRSP questions',
  /** Answers are HTML. */
  faq: (a: A) => [
    { q: `What is the RRSP contribution limit for ${a.y}?`, a: `<p>${a.share} of your ${a.prev} earned income (mostly pay from work), up to <strong>${a.max}</strong>, minus any pension adjustment (what a workplace pension plan added for you that year, in box 52 of your T4), plus unused room from earlier years. The exact figure is on your latest Notice of Assessment (the summary the CRA sends after you file) or in <a href="${CRA_LINKS.en.login}">CRA My Account</a>. The ${a.nextMaxYear} dollar limit is ${a.nextMax}.</p>` },
    { q: `When is the RRSP deadline for the ${a.y} tax year?`, a: `<p><strong>${a.due}.</strong> Contributions made from ${a.yearStart} to ${a.due} that you haven’t deducted on your ${a.prev} return can be deducted on your ${a.y} return, up to your deduction limit. What counts by then, and what if you miss it: <a href="${a.L('/blog/rrsp-deadline/')}">the RRSP deadline, explained</a>.</p>` },
    { q: 'How much will my RRSP contribution get back?', a: `<p>Your tax saving is roughly the contribution times your marginal rate (the tax rate on your last dollars of income). A large contribution can reach into a lower bracket, where each dollar saves less. The calculator above works that out. Whether the saving reaches you as a refund depends on how much tax was already taken off your pay. <a href="${a.L('/blog/rrsp-tax-refund/')}">See the ${a.y} table by income and province</a>.</p>` },
    { q: 'What happens if I over-contribute to my RRSP?', a: `<p>If you were 18 or older at any time last year, you can go up to ${a.buffer} over your limit without penalty, but that part can’t be deducted until new room covers it. Beyond that, the excess is taxed at ${a.penalty} a month until you withdraw it or new room absorbs it.</p>` },
    // In searchers' words, "how much tax back on 10000 rrsp" (wave-1 SEO review S2); the refund guide owns the answer
    { q: `How much tax does a ${a.big.k10} RRSP contribution save?`, a: `<p>On a ${a.big.salary} salary in Ontario, about ${a.big.on10}: an estimated tax saving, not a refund amount. That is less than twice the ${a.big.on5} that ${a.big.k5} saves, because the second ${a.big.k5} comes off income taxed at a lower rate. <a href="${a.L('/blog/rrsp-tax-refund/')}#drop">See it worked out slice by slice</a>.</p>` },
    { q: 'Does this RRSP calculator work in Quebec?', a: `<p>Yes. In Quebec you file two returns, a federal one and a Quebec one (TP-1), and an RRSP deduction lowers the tax on both. The calculator works out each saving separately: the federal one after the ${a.abatement} Quebec abatement (a reduction of federal tax for Quebec residents), and the Quebec one at Quebec’s rates. You claim the deduction on line 20800 of your federal return and line 214 of your Quebec return.</p>` },
    { q: 'Should I use an RRSP or a TFSA?', a: `<p>It depends on your tax rate now and later. If your rate today is higher than the one you expect in retirement, an RRSP usually saves more tax: you deduct at a high rate and take the money out at a lower one. If your rate is low now, ${TFSA_GLOSS} often comes first, and RRSP room you don’t use stays available for higher-income years.</p>` },
  ],
  /** Where to go next, beside the questions. */
  more: (a: A) => [
    { href: a.L('/blog/rrsp-deadline/'), label: 'The RRSP deadline, explained' },
    { href: a.L('/blog/rrsp-tax-refund/'), label: 'How much tax an RRSP gets you back' },
    { href: a.L('/blog/rrsp-tfsa-fhsa-limits/'), label: 'RRSP, TFSA and FHSA limits and deadlines' },
    { href: a.L('/fhsa-calculator/'), label: 'Saving for a first home? FHSA calculator' },
    { href: a.L('/blog/rrsp-vs-fhsa/'), label: 'RRSP or FHSA: which to fill first' },
    { href: a.L('/blog/how-to-reduce-taxes-canada/'), label: 'Other ways to pay less tax' },
    { href: a.L('/tax-refund/'), label: 'Estimate your whole tax refund' },
  ],
};

export type Copy = typeof en;
