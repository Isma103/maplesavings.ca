// The RRSP tax refund guide (src/pages/blog/rrsp-tax-refund.astro, and /fr/guides/remboursement-impot-reer/
// in French). Every figure comes in through `x`, worked out once in the page by the tax engine and written
// out in the page's language; links are `x.L(englishPath)`. Entries with links or emphasis are HTML,
// rendered with set:html. Province names in the tables come from provinceName(); `cols` only keeps the
// short English labels the first table has always used.
import { RRSP_IS, TFSA_GLOSS, FHSA_GLOSS } from './accounts.en';

export interface RrspRefundArgs {
  /** link(lang, englishPath) */
  L: (to: string) => string;
  Y: number;
  next: number;
  /** The RRSP deadline, written out. */
  due: string;
  /** The example deposit, the salary of the second table, and its lowest and highest saving rounded to $10. */
  amount: string;
  at: string;
  low60: string;
  high60: string;
  /** Salaries used as examples. */
  s30: string;
  s60: string;
  s75: string;
  s90: string;
  /** Ontario at $90,000: the marginal rate and what the deposit saves. */
  on90rate: string;
  on90: string;
  /** Ontario at $60,000: the marginal rate, what the deposit saves and as a share of it, taxable income before and after. */
  on60rate: string;
  on60: string;
  on60pct: string;
  net60: string;
  net60after: string;
  /** The first federal bracket line, and the rates below and above it. */
  fedLine: string;
  fedLow: string;
  fedHigh: string;
  /** Too low to be taxed: the salary, the deposit and what it saves. */
  low: string;
  lowDeposit: string;
  onLow: string;
  /** Ontario at $30,000 and $75,000, and the Ontario Health Premium step. */
  on30: string;
  on75: string;
  ohpStep: string;
  /** The Quebec abatement. */
  abatement: string;
  /** The refund example: tax taken off, tax owed and refund without and with the deposit. */
  withheld: string;
  owed0: string;
  owed1: string;
  refund0: string;
  refund1: string;
  /** What the deposit saved (owed0 − owed1, also refund1 − refund0), to the nearest $10: the table on the same
   *  page rounds the saving once ($1,633 at $75,000 in Ontario), this sentence rounds each tax line first ($1,632). */
  diff: string;
  /** FAQ: $1,000, and what it saves at $60,000 in Ontario. */
  k1: string;
  on60k1: string;
  /** The larger deposit of the last column and of "drop a bracket" ($10,000). */
  k10: string;
  /** Ontario at $60,000 with the larger deposit (src/lib/tax/engine.ts, savingsBreakdown): taxable income after it,
   *  what it saves, twice the smaller deposit's saving, and the net income below which Ontario's LIFT credit begins;
   *  how much of a deposit reaches the federal bracket line (`toFed`) and Ontario's line (`toProv`, at `provLine`). */
  drop: { after: string; total: string; double: string; liftEnds: string; toFed: string; toProv: string; provLine: string };
}
type X = RrspRefundArgs;

export const en = {
  title: (x: X) => `RRSP Tax Refund ${x.Y}: How Much You Get Back`,
  description: (x: X) => `A ${x.amount} RRSP deposit cuts ${x.Y} tax by about ${x.low60} to ${x.high60} at ${x.at}, depending on your province. Check the table by income, then work out yours.`,
  h1: (x: X) => `How much tax you get back from an RRSP in ${x.Y}`,
  eyebrow: 'RRSP tax refund',
  callout: (x: X) => ({ title: 'Work out your own number', body: `Your income, your province, your ${x.Y} saving.`, label: 'Open the RRSP calculator' }),
  deadline: {
    before: (x: X) => `To count for ${x.Y}, a deposit has to be in your RRSP by ${x.due}.`,
    after: (x: X) => `The deadline for ${x.Y} has passed, so a deposit made now counts for ${x.next} or a later year.`,
    link: 'The RRSP deadline, explained',
  },
  faq: (x: X) => [
    { q: `How much tax will I get back if I put ${x.k1} in my RRSP?`, a: `<p>Roughly ${x.k1} times your marginal tax rate (the tax rate on your last dollars of income): in Ontario on a ${x.s60} salary, about ${x.on60k1} of tax saved for ${x.Y}.</p><p>Your refund also depends on how much tax was taken off your pay.</p>` },
    { q: 'Is it worth contributing to an RRSP on a low income?', a: `<p>It may save little or nothing now. You can deposit now and keep the deduction for a year when your income is higher. At a low income, ${TFSA_GLOSS} often comes first.</p>` },
    { q: 'Why is my RRSP refund smaller than I expected?', a: '<p>Part of the deposit may come off income taxed at a lower rate, below the line between two tax brackets.</p><p>If too little tax was taken off your pay, part of the saving also covers that first.</p>' },
    { q: 'Does an RRSP contribution put me in a lower tax bracket?', a: '<p>It can. The dollars the deposit takes off above a bracket line save the higher rate, and the ones below it save the lower rate. The rest of your income is taxed as before.</p>' },
    { q: 'Do I pay tax on my RRSP refund?', a: '<p>No. A tax refund is not income. The tax comes later, on money you take out of the RRSP.</p>' },
  ],
  /** The first table's column titles (the province codes stay as headers); missing ones are the province's name. */
  cols: { ON: 'Ontario', QC: 'Quebec', BC: 'BC', AB: 'Alberta' } as Partial<Record<'ON' | 'QC' | 'BC' | 'AB', string>>,
  body: {
    /** The account, in one line, before the short answer. */
    what: RRSP_IS,
    short: (x: X) => `<strong>The short answer.</strong> In ${x.Y}, ${x.amount} put into an RRSP saves about ${x.low60} to ${x.high60} of tax on a ${x.at} salary, depending on your province.`,
    byIncomeH: (x: X) => `Tax saved on a ${x.amount} RRSP deposit, by income`,
    byIncomeLabel: (x: X) => `Tax saved by a ${x.amount} RRSP deposit, by salary`,
    salary: 'Salary',
    codes: 'ON Ontario, QC Quebec, BC British Columbia, AB Alberta.',
    byIncomeNote: (x: X) => `Estimated tax saved, not your refund. One person, salary only, with enough room (the most you can put in and deduct). <a href="${x.L('/methodology/')}">How we calculate</a>`,
    everyH: (x: X) => `Every province at ${x.at}`,
    everyLabel: (x: X) => `Tax saved by a ${x.amount} RRSP deposit at ${x.at}, by province`,
    province: 'Province or territory',
    marginal: (rate: string) => `Marginal rate ${rate}`,
    savedOn: (x: X) => `Saved on ${x.amount}`,
    savedOn10: (x: X) => `Saved on ${x.k10}`,
    same: 'Same assumptions as the first table.',
    /** After `same`, for a province whose low-income tax reduction a column's net income falls under (engine.ts, LOW_INCOME_REDUCTION_LEFT_OUT). */
    lowLeftOut: (_code: string, name: string, below: string) => `${name}’s low-income tax reduction, which can apply below about ${below} of net income, is left out.`,
    ruleH: 'The quick rule: your deposit times your marginal rate',
    rule: (x: X): [string, string][] => [
      ['Marginal tax rate', `The tax rate on your next dollar of income: <a href="${x.L('/blog/marginal-tax-rate-explained/')}">explained</a>.`],
      ['What a deposit saves', 'About that rate on each dollar, because it comes off the top of your income. What comes off is called a deduction.'],
      [`Ontario, ${x.s90} salary`, `${x.amount} × ${x.on90rate} = about <strong>${x.on90}</strong> of tax saved.`],
    ],
    // In searchers' words ("how much tax back on 10000 rrsp", "how much rrsp to lower tax bracket"; wave-1 SEO review S1)
    dropH: (x: X) => `How much a ${x.k10} RRSP deposit saves, and when it drops you to a lower tax bracket`,
    drop: (x: X): [string, string][] => [
      ['Taxable income', `About ${x.net60}: what your tax is worked out on, once part of what you pay into the CPP is deducted.`],
      [`${x.drop.toFed} in`, `Brings it down to the federal bracket line at ${x.fedLine}.`],
      [`${x.drop.toProv} in`, `Brings it down to Ontario’s line at ${x.drop.provLine}.`],
      [`${x.k10} in`, `Brings it down to ${x.drop.after}, across both lines.`],
    ],
    dropIntro: (x: X) => `Ontario, ${x.s60} salary. Below a line, each dollar saves at the lower rate.`,
    dropLabel: (x: X) => `Tax saved by a ${x.k10} RRSP deposit on a ${x.s60} salary in Ontario, slice by slice`,
    dropSlice: 'Income removed',
    dropDollars: 'Amount',
    dropRate: 'Rate',
    dropSaved: 'Tax saved',
    dropRange: (from: string, to: string) => `${from} down to ${to}`,
    dropOther: (x: X) => `Ontario’s low-income credit (LIFT), which begins below ${x.drop.liftEnds} of net income`,
    dropTotal: 'Total tax saved',
    dropNote: 'Rate: federal plus Ontario. Lines are rounded to the dollar; the last one takes the rounding difference.',
    dropAfter: (x: X) => `So ${x.amount} saves ${x.on60}, and ${x.k10} saves ${x.drop.total} rather than ${x.drop.double}: the second ${x.amount} sits lower in your income, where each dollar is taxed less.`,
    nextStep: { title: 'No RRSP yet?', button: 'Open an RRSP at Wealthsimple', text: 'The account has to be open before a deposit can count.' },
    whyH: 'Why your number can be smaller or bigger',
    /** Why the number moves: [what, how], one a row. `low30` only while the engine says Ontario tax is nil at $30,000. */
    why: (x: X, low30: boolean): [string, string][] => [
      ['A bracket line', `Ontario, ${x.s60}: the rate is ${x.on60rate}, but ${x.amount} saves ${x.on60} (about ${x.on60pct}). Most of it falls below the federal line, where the rate is ${x.fedLow} instead of ${x.fedHigh}.`],
      ['Income too low to be taxed', `Ontario, ${x.low}: ${x.lowDeposit} saves ${x.onLow} this year. Tax credits already cancel the tax.`],
      ...(low30 ? [[`Ontario, ${x.s30}`, `${x.amount} saves ${x.on30}, mostly federal tax: Ontario’s low-income credits already cancel its income tax.`] as [string, string]] : []),
      ['A premium that steps with income', `Ontario, ${x.s75}: ${x.amount} saves about ${x.on75}, more than at ${x.s90}. Income also drops below a step of the Ontario Health Premium (a charge that rises with income), worth ${x.ohpStep}.`],
      ['Benefits based on income', 'Ones like the Canada child benefit aren’t counted here, so the real gain can be larger.'],
      ['Quebec', `Deducted on both returns: line 20800 (federal) and line 214 (Quebec). The federal part saves less, because federal tax there is ${x.abatement} lower (the Quebec abatement).`],
    ],
    refundH: 'Tax saved isn’t the same as your refund',
    refund: (x: X) => `Your refund is the tax taken off your pay, minus the tax you owe for the year. Example: Ontario, ${x.s75} salary, ${x.Y}.`,
    refundTable: { label: 'A refund without and with an RRSP deposit', line: 'Example', none: 'No deposit', with: (x: X) => `${x.amount} in an RRSP`, withheld: 'Tax taken off pay (T4 slip, box 22)', owed: 'Tax for the year', refund: 'Refund, about' },
    gap: (x: X): [string, string][] => [
      ['The difference', `About ${x.diff}: the tax the deposit saved.`],
      ['Too little tax taken off?', 'Part of the saving covers that gap instead of coming back to you.'],
      ['Saving every month?', 'Form T1213 asks the CRA (Canada Revenue Agency) to let your employer take less tax off each pay. The saving then comes with each pay cheque.'],
    ],
    gapLink: (x: X) => `<a href="${x.L('/tax-refund/')}">Estimate your whole refund</a>`,
    laterH: 'Low income this year? The deduction can wait',
    later: (x: X): [string, string][] => [
      ['Schedule 7', 'List the deposit on this form for the year you made it, or the year before if you made it in the first 60 days. Otherwise the CRA may refuse the deduction later.'],
      ['Your limit', `The most you can put in and deduct: <a href="${x.L('/blog/rrsp-tfsa-fhsa-limits/')}">RRSP limits</a>. Room you don’t use stays available for a later year.`],
      ['Another choice', `${TFSA_GLOSS[0].toUpperCase()}${TFSA_GLOSS.slice(1)}. It gives no deduction. <a href="${x.L('/tfsa-calculator/')}">TFSA room calculator</a>`],
      ['Which comes first?', `The <a href="${x.L('/#plan')}">plan on the home page</a> estimates it.`],
    ],
    outH: 'What happens when you take money out',
    out: (x: X): [string, string][] => [
      ['Tax', 'It is added to your income for that year and taxed at your rate then.'],
      ['Held back', 'Your provider keeps part of it for tax. The difference is settled when you file.'],
      ['Your room', 'Taking money out doesn’t give it back.'],
      ['When it saves the most', 'When your tax rate is lower when you take the money out, usually in retirement, than when you put it in.'],
      ['First home', `First-time buyers can also use ${FHSA_GLOSS}: <a href="${x.L('/blog/rrsp-vs-fhsa/')}">RRSP vs FHSA</a>.`],
    ],
  },
};

export type Copy = typeof en;
