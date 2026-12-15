// The RRSP tax refund guide (src/pages/blog/rrsp-tax-refund.astro, and /fr/guides/remboursement-impot-reer/
// in French). Every figure comes in through `x`, worked out once in the page by the tax engine and written
// out in the page's language; links are `x.L(englishPath)`. Entries with links or emphasis are HTML,
// rendered with set:html. Province names in the tables come from provinceName(); `cols` only keeps the
// short English labels the first table has always used.
import { RRSP, TFSA_GLOSS, FHSA_GLOSS } from './accounts.en';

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
  callout: (x: X) => ({ title: 'Work out your own number', body: `Enter your income and province. The RRSP calculator shows what a deposit takes off your ${x.Y} tax and what it really costs you.`, label: 'Open the RRSP calculator' }),
  deadline: {
    before: (x: X) => `To count for ${x.Y}, a deposit has to be in your RRSP by ${x.due}.`,
    after: (x: X) => `The deadline for ${x.Y} has passed, so a deposit made now counts for ${x.next} or a later year.`,
    link: 'The RRSP deadline, explained',
  },
  faq: (x: X) => [
    { q: `How much tax will I get back if I put ${x.k1} in my RRSP?`, a: `<p>Roughly ${x.k1} times your marginal tax rate (the tax rate on your last dollars of income). In Ontario on a ${x.s60} salary, about ${x.on60k1} of tax saved for ${x.Y}. Your refund also depends on how much tax was taken off your pay.</p>` },
    { q: 'Is it worth contributing to an RRSP on a low income?', a: `<p>It may save little or nothing now: on a ${x.low} salary in Ontario, a ${x.lowDeposit} deposit saves ${x.onLow} of ${x.Y} tax. You can deposit now and keep the deduction for a year when your income is higher. At a low income, ${TFSA_GLOSS} often comes first.</p>` },
    { q: 'Why is my RRSP refund smaller than I expected?', a: '<p>Part of the deposit may come off income taxed at a lower rate, below the line between two tax brackets. Your refund also depends on how much tax was taken off your pay: if too little was, part of the saving covers that first.</p>' },
    { q: 'Does an RRSP contribution put me in a lower tax bracket?', a: '<p>It lowers your taxable income, which can move you below a bracket line. That doesn’t lower the rate on the rest of your income. The dollars the deposit takes off above the line save the higher rate, the ones below it save the lower rate, and everything else is taxed as before.</p>' },
    { q: 'Do I pay tax on my RRSP refund?', a: '<p>No. A tax refund is not income. The tax comes later, on money you take out of the RRSP.</p>' },
  ],
  /** The first table's column titles (the province codes stay as headers); missing ones are the province's name. */
  cols: { ON: 'Ontario', QC: 'Quebec', BC: 'BC', AB: 'Alberta' } as Partial<Record<'ON' | 'QC' | 'BC' | 'AB', string>>,
  body: {
    /** Before the short answer: the account in the site's one plain sentence (./accounts.en.ts), and the words deduction and room. */
    get what() { return `${RRSP} The amount that comes off your income is called a deduction, and it can’t be more than your RRSP deduction limit, often called your room.`; },
    short: (x: X) => `<strong>The short answer.</strong> An RRSP deposit saves you roughly the deposit times your marginal tax rate (the tax rate on your last dollars of income). In ${x.Y}, ${x.amount} saves about ${x.low60} to ${x.high60} of tax on a ${x.at} salary, depending on your province. Your refund also depends on how much tax was taken off your pay.`,
    ruleH: 'The quick rule: your deposit times your marginal rate',
    rule: (x: X) => `Your <a href="${x.L('/blog/marginal-tax-rate-explained/')}">marginal tax rate</a> is the tax rate on your next dollar of income. An RRSP deposit comes off the top of your income, so each dollar you put in saves about that rate. In Ontario, the marginal rate on a ${x.s90} salary is ${x.on90rate}, so a ${x.amount} deposit saves about <strong>${x.on90}</strong>. That saving usually comes back as part of your RRSP tax refund when you file.`,
    byIncomeH: (x: X) => `Tax saved on a ${x.amount} RRSP deposit, by income`,
    byIncome: (x: X) => `Estimated income tax saved for ${x.Y} in Ontario (ON), Quebec (QC), British Columbia (BC) and Alberta (AB), for one person with a salary and no other income, worked out the same way as in our calculators. It assumes you have the RRSP room.`,
    byIncomeLabel: (x: X) => `Tax saved by a ${x.amount} RRSP deposit, by salary`,
    salary: 'Salary',
    byIncomeNote: (x: X) => `Tax saved, not your refund. Employment income only, single filer, ${x.Y} federal and provincial rules (<a href="${x.L('/methodology/')}">how we calculate</a>).`,
    everyH: (x: X) => `Every province at ${x.at}`,
    every: 'At the same salary, what you save depends on where you live:',
    everyLabel: (x: X) => `Tax saved by a ${x.amount} RRSP deposit at ${x.at}, by province`,
    province: 'Province or territory',
    marginal: 'Marginal rate',
    savedOn: (x: X) => `Saved on ${x.amount}`,
    savedOn10: (x: X) => `Saved on ${x.k10}`,
    same: 'Same assumptions as the table above.',
    /** After `same`, for a province whose low-income tax reduction a column's net income falls under (engine.ts, LOW_INCOME_REDUCTION_LEFT_OUT). */
    lowLeftOut: (_code: string, name: string, below: string) => `${name}’s low-income tax reduction, which can apply below about ${below} of net income, is left out.`,
    // In searchers' words ("how much tax back on 10000 rrsp", "how much rrsp to lower tax bracket"; wave-1 SEO review S1)
    dropH: (x: X) => `How much a ${x.k10} RRSP deposit saves, and when it drops you to a lower tax bracket`,
    drop: (x: X) => `A deposit comes off the top of your taxable income, the dollars taxed at your highest rate. Once it reaches a bracket line, each dollar below the line saves at the lower rate. On a ${x.s60} salary in Ontario, taxable income is about ${x.net60} (part of what you pay into the CPP is deducted first). The first ${x.drop.toFed} of a deposit brings it down to the federal bracket line at ${x.fedLine}, and ${x.drop.toProv} in total reaches Ontario’s line at ${x.drop.provLine}. A ${x.k10} deposit brings it down to ${x.drop.after}, across both lines:`,
    dropLabel: (x: X) => `Tax saved by a ${x.k10} RRSP deposit on a ${x.s60} salary in Ontario, slice by slice`,
    dropSlice: 'Taxable income removed',
    dropDollars: 'Amount',
    dropRate: 'Combined rate',
    dropSaved: 'Tax saved',
    dropRange: (from: string, to: string) => `${from} down to ${to}`,
    dropOther: (x: X) => `Ontario’s low-income credit (LIFT), which begins below ${x.drop.liftEnds} of net income`,
    dropTotal: 'Total tax saved',
    dropAfter: (x: X) => `So ${x.amount} saves ${x.on60}, and ${x.k10} saves ${x.drop.total} rather than ${x.drop.double}: the second ${x.amount} sits lower in your income, where each dollar is taxed less. The <a href="${x.L('/rrsp-calculator/')}">RRSP calculator</a> works this out slice by slice for your own salary.`,
    dropNote: 'Combined rate: federal plus Ontario bracket rates. Each line is rounded to the dollar, and the last line takes the rounding difference so the lines add up to the total.',
    nextStep: { title: 'No RRSP yet?', button: 'Open an RRSP at Wealthsimple', text: 'The account has to be open before a deposit can count. In a self-directed RRSP (one where you choose the investments yourself), the money can stay as cash until you invest it: the deduction is the same either way.' },
    whyH: 'Why your number can be smaller or bigger',
    bracket: (x: X) => `<strong>A bracket line.</strong> Income is taxed in layers called brackets, each at its own rate, and a deposit can reach from one bracket down into the next. In Ontario, the marginal rate at ${x.s60} is ${x.on60rate}, but a ${x.amount} deposit saves ${x.on60}, about ${x.on60pct}. Part of what you pay into the Canada Pension Plan (CPP) is deducted from your income, so your taxable income (the income your tax is worked out on) starts at about ${x.net60}. The deposit brings it down to ${x.net60after}, and most of those dollars sit below the federal line at ${x.fedLine}, where the federal rate is ${x.fedLow} instead of ${x.fedHigh}.`,
    low: (x: X) => `<strong>Income too low to be taxed.</strong> On a ${x.low} salary in Ontario, a ${x.lowDeposit} deposit saves ${x.onLow} this year, because tax credits already cancel the tax on that income. You can still deposit and keep the deduction for later (see below).`,
    /** Added to the paragraph above only while the engine says Ontario tax is nil at $30,000. */
    low30: (x: X) => ` Something similar happens at ${x.s30} in Ontario: the province’s low-income credits already cancel its income tax, so a ${x.amount} deposit saves ${x.on30}, mostly federal tax.`,
    premium: (x: X) => `<strong>Credits and premiums that change with income.</strong> In Ontario, a ${x.amount} deposit saves about ${x.on75} on a ${x.s75} salary, more than the ${x.on90} it saves on ${x.s90}. At ${x.s75} the deposit also brings your income below a step in the Ontario Health Premium (a charge on Ontario tax returns that rises in steps with income), which takes another ${x.ohpStep} off. Benefits based on your income, like the Canada child benefit, aren’t counted here, so the real gain can be larger still.`,
    quebec: (x: X) => `<strong>Quebec has its own return.</strong> If you live in Quebec, the deposit is deducted on both returns: line 20800 of your federal return and line 214 of your Quebec return. Federal tax in Quebec is ${x.abatement} lower (the Quebec abatement), so the federal part of the saving is smaller and the Quebec part larger.`,
    refundH: 'Tax saved isn’t the same as your refund',
    refund: (x: X) => `Your refund is the tax already taken off your pay, minus the tax you owe for the year. Take an Ontario salary of ${x.s75} with ${x.withheld} of tax taken off (box 22 of the T4, the slip your employer gives you). The tax owed for ${x.Y} is about ${x.owed0}, so the refund is about <strong>${x.refund0}</strong>. With ${x.amount} put into an RRSP and deducted, the tax owed drops to about ${x.owed1}, so the refund grows to about <strong>${x.refund1}</strong>. The difference, about ${x.diff}, is the tax the deposit saved.`,
    gap: (x: X) => `If too little tax was taken off your pay during the year, part of the saving covers that gap instead of coming back to you. Saving every month? Form T1213 asks the CRA (Canada Revenue Agency) to let your employer take less tax off each pay, so the saving comes with each pay cheque instead of as a refund. <a href="${x.L('/tax-refund/')}">Estimate your whole refund</a> with your own slips.`,
    laterH: 'Low income this year? The deduction can wait',
    later: (x: X) => `You don’t have to deduct a deposit in the year you make it. If your income is low now and will be higher later, you can deposit now and claim the deduction in a later year, when each dollar saves more. The deposit still has to be listed on Schedule 7 (the RRSP form of the tax return) for the year you made it, or for the year before if you made it in the first 60 days of the year. Otherwise, the CRA may refuse the deduction later. How much you can put in and deduct is <a href="${x.L('/blog/rrsp-tfsa-fhsa-limits/')}">your RRSP limit</a>.`,
    tfsa: (x: X) => `Another possibility is ${TFSA_GLOSS}. This account gives no deduction, and RRSP room you don’t use stays available for a later year. The <a href="${x.L('/tfsa-calculator/')}">TFSA room calculator</a> adds up how much you can put in one, and the <a href="${x.L('/#plan')}">plan on the home page</a> estimates which account comes first.`,
    outH: 'What happens when you take money out',
    out: (x: X) => `The RRSP delays the tax until you take the money out. A withdrawal is added to your income for that year and taxed at your rate then. Your provider holds back part of it for tax when you withdraw, and the difference is settled when you file: you may owe more or get some back. Taking money out doesn’t give you the room back. An RRSP saves the most tax when your tax rate is lower when you take the money out, usually in retirement, than when you put it in. First-time home buyers can also use ${FHSA_GLOSS}: <a href="${x.L('/blog/rrsp-vs-fhsa/')}">RRSP vs FHSA</a> compares the two accounts.`,
    ownH: 'Your own number, bracket by bracket',
    own: (x: X) => `The <a href="${x.L('/rrsp-calculator/')}">RRSP calculator</a> works out the saving for your income and province, bracket by bracket, and what the deposit really costs you.`,
    examples: (x: X) => `Figures: MapleSavings tax engine with ${x.Y} CRA and Revenu Québec rates (federal and provincial brackets, credits and premiums), employment income only, single filer.`,
  },
};

export type Copy = typeof en;
