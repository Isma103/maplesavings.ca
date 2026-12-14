// The tax refund estimator (src/pages/tax-refund.astro, and /fr/remboursement-impot/ in French).
// `en` is what the page prints at build time; `enScript` is what its script writes once someone types,
// kept apart so the browser loads only the script's words. No figure is typed here: dates, limits and
// the example's amounts come from the page and its script, formatted in the page's language.
import type { Province } from '../lib/tax/engine';
import { aOrAn, inProvince } from './example-words.en';

/** The estimator's example (TS-01): the salary (as a number for "a" or "an", and written out), the tax taken off it,
 *  the answer (a refund, a balance owing, or the year's tax), the province and the tax year. */
export interface RefundExample { payAmount: number; pay: string; withheld: string; amount: string; kind: 'tax' | 'owing' | 'refund'; code: Province; name: string; year: number }

export interface RefundArgs {
  /** link(lang, englishPath): the address of a page in the page's language. */
  L: (to: string) => string;
  /** The tax year the estimator opens on (2026). */
  year: number;
  /** The day the rates were last checked, written out. */
  ratesChecked: string;
  /** When that year's return is due, written out: everyone, and the self-employed. */
  due: string;
  dueSelfEmployed: string;
  /** The day any balance owing is due (the month and day of `due`). */
  dueDay: string;
  /** The example's pay and tax taken off, in the digits of a money field ("75,000"). */
  examplePay: string;
  exampleWithheld: string;
  /** The most Quebec's Health Services Fund contribution can be (QC_HEALTH_FUND_MAX), which the estimator leaves out. */
  healthFundMax: string;
  /** How long a refund takes, as the CRA and Revenu Québec state it (REFUND_TIMES): numbers, worded here. */
  times: { craOnlineWeeks: number; craNonResidentWeeks: number; rqOnlineDays: number; rqMailDays: number; rqLateWaitWeeks: number };
}
type X = RefundArgs;

/** The money fields, by the id their input carries: label, and the hint after it. */
export type FieldId = 'selfEmployment' | 'pension' | 'governmentBenefits' | 'rrspWithdrawals' | 'interestOther' | 'rental' | 'eligibleDividends' | 'capitalGains'
  | 'rrsp' | 'fhsa' | 'otherDeductions' | 'tuition' | 'medical' | 'donations';

export const en = {
  title: (year: number) => `Tax Refund Calculator Canada ${year}`,
  description: (year: number) => `Estimate your ${year} tax refund or balance owing in any province: job, self-employment, pension and investment income, plus RRSP, FHSA and common credits.`,
  /** The estimator's name: breadcrumbs and structured data. */
  name: 'Tax refund estimator',
  h1: 'Tax refund estimator',
  lede: 'See whether you’ll get money back or owe a balance, before you file.',
  /** After the lede: the estimator's example, worked out by it (TS-01). */
  answer: (e: RefundExample) => `Example: on ${aOrAn(e.payAmount)} ${e.pay} salary ${inProvince(e.code, e.name)} with ${e.withheld} of income tax taken off the pay in ${e.year}, ${e.kind === 'owing' ? `the estimated balance owing is about ${e.amount}` : e.kind === 'refund' ? `the estimated refund is about ${e.amount}` : `the year’s income tax is about ${e.amount}`}.`,
  form: {
    label: 'Your tax situation',
    province: 'Province or territory',
    year: 'Tax year',
    employment: 'What you earned from your job',
    employmentHint: 'T4 box 14',
    employmentPh: (x: X) => `For example ${x.examplePay}`,
    withheld: 'Tax already taken off',
    withheldHint: 'T4 box 22, other slips; in Quebec, add RL-1 box E',
    withheldPh: (x: X) => `For example ${x.exampleWithheld}`,
    noT4: 'Your T4 (and, in Quebec, your RL-1) is the tax slip your employer gives you by the end of February. No T4 yet? Your last pay stub of the year shows year-to-date gross pay and income tax deducted, which are usually close to T4 boxes 14 and 22. In Quebec, add the federal and Quebec income tax lines. Use your slips when they arrive.',
    // Named after what people recognise on their slips; the hint says what is inside while the fold is closed
    groups: {
      income: { title: 'Other income', hint: 'side work, pension, benefits, investments' },
      deductions: { title: 'RRSP, FHSA and other deductions', hint: '' },
      credits: { title: 'Tuition, medical and donations', hint: 'and 65 or older, disability' },
    },
    fields: {
      selfEmployment: { label: 'Self-employment income (net)', hint: 'after business expenses' },
      pension: { label: 'Pension income', hint: 'workplace pension, RRIF, annuity' },
      governmentBenefits: { label: 'CPP/QPP, OAS and EI benefits', hint: '' },
      rrspWithdrawals: { label: 'RRSP withdrawals', hint: '' },
      interestOther: { label: 'Interest and other income', hint: '' },
      rental: { label: 'Net rental income', hint: '' },
      eligibleDividends: { label: 'Eligible Canadian dividends', hint: 'actual amount, T5 box 24' },
      capitalGains: { label: 'Capital gains', hint: 'the full gain; half is taxed' },
      rrsp: { label: 'RRSP contributions', hint: 'up to your deduction limit' },
      fhsa: { label: 'FHSA contributions', hint: 'deposits you made, not transfers from an RRSP' },
      otherDeductions: { label: 'Union dues, child care and moving expenses', hint: '' },
      tuition: { label: 'Tuition fees', hint: 'T2202, the tuition slip your school gives you by the end of February' },
      medical: { label: 'Medical expenses', hint: 'for you and your family' },
      donations: { label: 'Charitable donations', hint: '' },
    } satisfies Record<FieldId, { label: string; hint: string }>,
    age65: '65 or older by December 31',
    disability: 'Approved for the disability tax credit',
  },
  out: {
    label: 'Your estimate',
    example: 'Example',
    /** The same label once the visitor has changed a figure (the answer's first line keeps its place, QA-W2-01). */
    yours: 'Your figures',
    /** The headline label shown before the script runs (the example has the tax taken off, so a refund). */
    slipLabel: 'Estimated refund',
    owed: 'Owed for the year',
    withheld: 'Already taken off',
    result: 'Refund',
    how: 'How it’s worked out',
    total: 'Total income',
    net: 'Income after deductions, including part of your CPP or QPP',
    fed: 'Federal income tax',
    /** The provincial row: words before the province's name, the name shown until the script runs, words after it. */
    prov: { before: '', name: 'Provincial', after: ' income tax' },
    se: 'CPP/QPP on self-employment',
    avg: 'Share of your income that goes to income tax',
    marg: 'Tax on your next dollar (marginal rate)',
    fine: (x: X) => `An estimate for one person, with no spouse or dependants taken into account, from CRA and Revenu Québec rates checked ${x.ratesChecked}. Your CRA assessment may differ. Your numbers stay on this device.`,
    fineLink: 'What’s included, and what isn’t',
  },
  next: {
    title: 'A deposit can lower your tax',
    button: 'Open a Wealthsimple account',
    more: 'See what a deposit would save you',
    body: 'RRSP and FHSA deposits are deductions: they can lower the tax you owe, which raises a refund or shrinks a balance, if you owe tax, have the room and deposit before that year’s deadline. An FHSA is only for first-time home buyers. The account has to be open before you can put money in.',
  },
  faqTitle: 'Refund questions',
  faq: (x: X) => [
    { q: 'How is my tax refund calculated?', a: '<p>Your refund is the income tax already deducted from your pay or pension (box 22 of your T4 and similar boxes) minus the tax you actually owe for the year. If more was withheld than you owe, you get the difference back; if less, you have a balance owing. Self-employed people owe CPP or QPP on their earnings as well.</p>' },
    // Each sentence about timing is the CRA's or Revenu Québec's own (REFUND_TIMES in params.ts, with the quotes)
    { q: `When will I get my ${x.year} tax refund?`, a: `<p>The CRA says it processes a return filed electronically within ${x.times.craOnlineWeeks} weeks, when it gets the return by the due date (within ${x.times.craNonResidentWeeks} weeks for non-residents and international filers). A paper return takes longer; the CRA lists the current time on its processing-times page. The refund goes into your bank account if direct deposit is set up before you file, and comes by cheque if it isn’t. The ${x.year} return is due ${x.due}, or ${x.dueSelfEmployed} if you or your spouse are self-employed (any balance owing is still due ${x.dueDay}). <a href="${x.L('/blog/tax-filing-deadline/')}">Every filing date, and what filing late costs</a>.</p>` },
    { q: 'When will I get my Quebec tax refund?', a: `<p>Revenu Québec aims to pay a refund within ${x.times.rqOnlineDays} days of a return filed online and within ${x.times.rqMailDays} days of one sent by mail. It starts processing returns at the beginning of March, so it asks you to wait until the beginning of April before contacting it, even about a return filed in January, and ${x.times.rqLateWaitWeeks} weeks for a return filed after March 31. Your federal refund comes separately, from the CRA.</p>` },
    { q: 'Why is my tax refund taking longer?', a: '<p>The CRA says a refund can take longer when your return is selected for a more detailed review, when you file several returns at once, a bankruptcy return or a return for a person who has died, or when it has asked you or your representative for more information or documents. If it hasn’t come within the processing time, you can check its status in My Account.</p>' },
    { q: 'Why is my refund smaller than my RRSP saving?', a: `<p>The RRSP lowers the tax you owe. Your refund also depends on how much your employer withheld. If too little was withheld during the year, part of the RRSP saving goes toward covering that shortfall. <a href="${x.L('/blog/rrsp-tax-refund/')}">How much an RRSP deposit saves, by income</a>.</p>` },
    { q: 'What does this estimator leave out?', a: '<p>Spousal and dependant credits, the GST/HST credit, the Canada workers benefit (which adds to a refund for workers with a low income) and other benefits, the repayment of Old Age Security or EI benefits at higher incomes, most provincial-only credits, foreign tax credits, non-eligible dividends, the alternative minimum tax and, in Quebec, QPIP premiums on self-employment income and the Health Services Fund contribution on income other than employment income (up to ' + x.healthFundMax + '). It also leaves out the low-income tax reductions of Newfoundland and Labrador, Nova Scotia and New Brunswick. Provincial age, pension, disability and medical credits are estimated using the federal amounts. Use it as a close estimate, then confirm with your return.</p>' },
  ],
  /** Where to go next, beside the questions. Keys are English paths. */
  more: [
    { href: '/rrsp-calculator/', label: 'RRSP calculator' },
    { href: '/blog/rrsp-tax-refund/', label: 'How much tax an RRSP gets you back' },
    { href: '/fhsa-calculator/', label: 'FHSA calculator' },
    { href: '/blog/how-to-reduce-taxes-canada/', label: 'How to reduce your income tax' },
    { href: '/blog/rrsp-tfsa-fhsa-limits/', label: 'RRSP, TFSA and FHSA limits and deadlines' },
    { href: '/blog/tax-filing-deadline/', label: 'The tax filing deadline' },
  ],
  cta: {
    title: 'Lower the tax on your next return',
    body: 'RRSP and FHSA deposits are deductions: if you have the room, they lower the tax you owe for the year, which shows up as a bigger refund or a smaller balance owing. Opening the account comes first.',
  },
};

export type Copy = typeof en;

/** What the page's script writes. Amounts and dates arrive formatted in the page's language. */
export const enScript = {
  filled: 'Your income and province are filled in from earlier in this visit. Add the tax already taken off your pay to see your refund.',
  /** Beside the "Example" label while the figures are the page's own example, then beside "Your figures": what they
   *  are worked out for. `withheld` is '' while the visitor hasn't given the tax taken off. */
  example: (e: Omit<RefundExample, 'amount' | 'kind'>) => `${aOrAn(e.payAmount) === 'an' ? 'An' : 'A'} ${e.pay} salary ${inProvince(e.code, e.name)}${e.withheld ? `, ${e.withheld} of tax taken off` : ''}, ${e.year}.`,
  /** Under the RRSP field: a deduction above one year's dollar limit. */
  rrsp: (amount: string, max: string) => `This assumes your deduction limit covers ${amount}. One year adds ${max} at most, so that much only fits with room you haven’t used from earlier years.`,
  /** Under the FHSA field: more than anyone can have put into FHSAs by the end of the year, so the figure was cut. */
  fhsaCut: (firstYear: number, most: string, year: number) => `FHSAs began in ${firstYear}, so no one can have put more than ${most} into one by the end of ${year}. That is the most that can be deducted for ${year}, so we’ve used ${most}.`,
  /** Under the FHSA field: more than one year's room. */
  fhsaCarry: (annual: string, most: string) => `More than ${annual} needs unused FHSA room carried forward from an earlier year (up to ${most} in one year), or deposits from earlier years that you haven’t claimed yet.`,
  /** A closed fold's summary: how many of its lines are filled in. */
  added: (n: number) => `${n} added`,
  /** The headline: no tax taken off typed yet, a balance owing, a refund. */
  label: { tax: (year: number) => `Income tax for ${year}`, owing: 'Estimated balance owing', refund: 'Estimated refund' },
  /** The phone results bar's label. */
  peek: { tax: (year: number) => `Tax for ${year}`, owing: 'Balance owing', refund: 'Estimated refund' },
  /** The sentence under the headline; `day` is when a balance is due. */
  sub: {
    /** `quebec`: a Quebec employee's Quebec tax is on the RL-1 slip, so the line names both slips there (audit 2026-12-14). */
    tax: (quebec: boolean) => `This is the tax for the whole year. Add the tax already taken off your pay (${quebec ? 'box 22 of your T4 plus box E of your RL-1' : 'box 22 of your T4'}) to see whether you get a refund.`,
    owing: (day: string) => `More tax is owed than was taken off during the year. The balance is due by ${day}.`,
    refund: 'More tax was taken off during the year than you owe, so the difference comes back.',
  },
  result: { owing: 'Balance owing', refund: 'Refund' },
  /** The provincial row's name: `name` is the province's English name. */
  provName: (_code: Province, name: string) => name,
  /** Said once by screen readers, a moment after the last change: the headline label, then the amount. */
  announce: (label: string, amount: string) => `${label}: ${amount}.`,
  /** Under the answer in Newfoundland and Labrador, Nova Scotia and New Brunswick at a low income (src/lib/low-income-note.ts). */
  lowIncome: (_code: Province, name: string) => `If your income is low, ${name}’s low-income tax reduction can lower your provincial tax further, sometimes to zero. This estimate leaves it out.`,
};

export type ScriptCopy = typeof enScript;
