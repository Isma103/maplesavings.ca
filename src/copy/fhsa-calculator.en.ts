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
  get lede() { return `${FHSA_IS} This calculator estimates your room (how much you can put in) and what a contribution takes off your tax this year.`; },
  /** After the lede: the page's example, worked out by the calculator below it (TS-01). A saving, never a refund. */
  answer: (e: DepositAnswer) => `Example: on ${aOrAn(e.amount)} ${e.income} salary ${inProvince(e.code, e.name)}, ${e.deposit} put into an FHSA for ${e.year} saves about ${e.saved} in income tax.`,
  /** The chip above the headline: before the deadline, then until the next year ends. */
  chip: {
    before: (a: A) => `Contributions must be in by ${a.due}`,
    after: (a: A) => `Deposits made now count for ${a.next}`,
  },
  band: {
    // Information beside the referral button, not an instruction, and the first-time-buyer condition in the block itself (audit 2026-12-14)
    title: { before: (a: A) => `An FHSA opened by ${a.dueDay} has room for ${a.y}`, after: 'FHSA room starts the year the account is opened' },
    body: {
      before: (a: A) => `An FHSA is for first-time home buyers. If you qualify, your room starts the year the account is opened, even with nothing in it: ${a.annual} of room for ${a.y}. Room you don’t use carries forward to the next year, up to ${a.carry}.`,
      next: (a: A) => `An FHSA is for first-time home buyers. If you qualify, your room starts the year the account is opened, even with nothing in it. An account opened in ${a.next} has ${a.annual} of room for ${a.next}. Room you don’t use carries forward to the next year, up to ${a.carry}.`,
      later: (a: A) => `An FHSA is for first-time home buyers. If you qualify, your room starts the year the account is opened, even with nothing in it: ${a.annual} of room for that year. Room you don’t use carries forward to the next year, up to ${a.carry}.`,
    },
  },
  basicsTitle: 'The FHSA in three lines',
  basics: (a: A): [string, string][] => [
    ['Who can open one', 'Canadian residents who are at least 18 (19 in some provinces) and no older than 71 at the end of the year they open it, and who haven’t lived, this year or in the past four calendar years, in a home owned by them or their current spouse or common-law partner.'],
    ['What you get now', `What you put in lowers the income you pay tax on, as with an RRSP (a retirement savings account). Up to ${a.annual} a year, ${a.lifetime} in total.`],
    // The plain sentence here; the CRA's six conditions for a qualifying withdrawal are in the question "What makes an
    // FHSA withdrawal tax-free?" below (audit F02: the line still says the withdrawal has to qualify, and says where the list is)
    ['What you get later', 'For your first home, the money and everything it earned come out tax-free, with nothing to repay, if the withdrawal qualifies. The questions below list the CRA’s conditions.'],
  ],
  faqTitle: 'FHSA questions',
  /** Answers are HTML. */
  faq: (a: A) => [
    { q: `How much can I contribute to an FHSA in ${a.y}?`, a: `<p>${a.annual} for ${a.y}, plus up to ${a.carry} of unused room carried forward from earlier years, so at most ${a.max}. The lifetime limit is ${a.lifetime}. Room only starts the year your first FHSA is opened, even with ${a.zero} in it.</p>` },
    { q: `What is the FHSA deadline for ${a.y}?`, a: `<p><strong>${a.due}.</strong> Unlike the RRSP, there is no 60-day grace period: a contribution made in ${a.january} ${a.next} counts toward ${a.next}, not ${a.y}.</p>` },
    { q: `How much tax will an ${a.annual} FHSA contribution save at tax time?`, a: `<p>It depends on your marginal rate (the tax rate on your last dollars of income). In Ontario, ${a.annual} saves about ${a.sLow} at a ${a.incLow} salary and ${a.sHigh} at ${a.incHigh}. The calculator above works it out for your province and income, including when the deduction crosses a bracket. That saving lowers the tax you owe for the year: it shows up as a bigger refund or a smaller balance owing, depending on how much tax was already taken off your pay.</p>` },
    { q: 'Who can open an FHSA?', a: '<p>A Canadian resident who is at least 18 (19 in some provinces and territories) when the account is opened and 71 or younger on December 31 of that year, and who is a first-time home buyer: at no time this year or in the previous four calendar years did you live in a home that you or your current spouse or common-law partner owned. (A partner’s home you never lived in doesn’t count.) You can keep contributing for up to 15 years, until the end of the year you turn 71, or until you buy.</p>' },
    { q: 'What makes an FHSA withdrawal tax-free?', a: `<p>The CRA calls it a qualifying withdrawal, and it has to meet all of these conditions: you’re a first-time home buyer when you take the money out; you have a written agreement to buy or build a home in Canada that you’ll own, or that will be finished, before October 1 of the year after the withdrawal; you didn’t acquire that home more than 30 days before the withdrawal; you stay a resident of Canada from your first qualifying withdrawal until you buy; you live in the home, or intend to, as your main residence within a year of buying or building it; and you fill out Form RC725 and give it to your FHSA provider. If a condition isn’t met, what you take out may be taxed as income. <a href="${CRA_LINKS.en.fhsaWithdrawals}">The CRA’s conditions</a>.</p>` },
    { q: 'We’re buying a home together. Can we each have an FHSA?', a: `<p>Yes, if each of you qualifies as a first-time home buyer. Each of you opens your own FHSA, with its own room (${a.annual} a year, ${a.lifetime} in total), and you can both make tax-free withdrawals for the same home, as long as each of you meets the conditions for a qualifying withdrawal. Only you can contribute to your FHSA and claim its deduction, but you can give your partner the money to put into theirs. Run the calculator once for each of you, with your own income.</p>` },
    { q: 'Can I use an FHSA and the RRSP Home Buyers’ Plan together?', a: `<p>Yes, for the same home. FHSA withdrawals for a qualifying home are tax-free and never repaid. HBP withdrawals from an RRSP (up to ${a.hbp}) must be repaid over 15 years. Money you put into your RRSP has to stay there at least 90 days before an HBP withdrawal, or you may lose its deduction.</p>` },
    { q: 'FHSA or TFSA: which first?', a: `<p>If you may buy your first home, the FHSA usually comes first. In both accounts, what the money earns is generally not taxed, but only the FHSA gives a deduction now, and a qualifying withdrawal for the home isn’t taxed either. If you end up not buying, you can move the money to your RRSP without using RRSP room, or take it out as taxable income. A TFSA gives no deduction, but you can take money out for anything, tax-free, and get that room back the next year. <a href="${a.L('/tfsa-calculator/')}">Check your TFSA room</a>.</p>` },
    { q: 'FHSA or RRSP: which first?', a: `<p>For a first home, the FHSA usually comes first. Both come off your taxable income the same way, but money taken out of an FHSA for a qualifying home is never taxed or repaid, while a Home Buyers’ Plan withdrawal from an RRSP has to be repaid over 15 years. If a home isn’t in your plans, the RRSP is the account for retirement. <a href="${a.L('/blog/rrsp-vs-fhsa/')}">RRSP vs FHSA: which to fill first</a>.</p>` },
    { q: 'Do I have to claim the deduction the year I contribute?', a: '<p>No. An FHSA deduction can wait: you can claim it in a later year, which saves more if your income, and your tax rate, are higher then.</p>' },
  ],
  /** Where to go next, beside the questions. */
  more: (a: A) => [
    { href: a.L('/blog/fhsa-deadline/'), label: 'The FHSA deadline, explained' },
    { href: a.L('/blog/rrsp-vs-fhsa/'), label: 'RRSP vs FHSA: which to fill first' },
    { href: a.L('/rrsp-calculator/'), label: 'RRSP calculator' },
    { href: a.L('/tfsa-calculator/'), label: 'Check your TFSA room' },
    { href: a.L('/#plan'), label: 'Not sure the FHSA comes first? Build my plan' },
  ],
};

export type Copy = typeof en;
