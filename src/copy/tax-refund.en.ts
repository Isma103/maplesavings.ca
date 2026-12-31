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
  /** What the estimator works out, in one sentence (plain-language pass, 2026-12-14). */
  lede: 'See if your tax return means money back or tax to pay.',
  /** After the lede: the estimator's example, whose panel is far down a phone (TS-01). */
  answer: (e: RefundExample) => `${e.name} example: ${e.pay} salary, ${e.withheld} taken off, about ${e.amount} ${{ refund: 'back', owing: 'to pay', tax: 'of tax' }[e.kind]} for ${e.year}.`,
  form: {
    label: 'Your tax situation',
    province: 'Province or territory',
    year: 'Tax year',
    employment: 'What you earned from your job',
    /** Above the first money field: the slip its box number is on. */
    t4: 'T4: your employer’s tax slip (+ RL-1 in Quebec)',
    employmentHint: 'before tax: T4 box 14',
    employmentPh: (x: X) => `For example ${x.examplePay}`,
    withheld: 'Income tax already taken off during the year',
    withheldHint: 'T4 box 22, other slips; in Quebec, add RL-1 box E',
    withheldPh: (x: X) => `For example ${x.exampleWithheld}`,
    noT4: 'Slips come by the end of February. None yet? Use your last pay stub.',
    // Named after what people recognise on their slips; the hint says what is inside while the fold is closed
    groups: {
      income: { title: 'Other income', hint: 'side work, pension, benefits, investments' },
      deductions: { title: 'RRSP, FHSA and other deductions', hint: 'deposits, union dues, child care, moving' },
      credits: { title: 'Tuition, medical and donations', hint: 'and 65 or older, disability' },
    },
    fields: {
      selfEmployment: { label: 'Self-employment income', hint: 'after business expenses' },
      pension: { label: 'Pension income', hint: 'workplace pension, annuity, RRIF (retirement income fund)' },
      governmentBenefits: { label: 'CPP or QPP, OAS and EI benefits', hint: 'Canada or Quebec Pension Plan, Old Age Security, Employment Insurance' },
      rrspWithdrawals: { label: 'Money taken out of an RRSP', hint: '' },
      interestOther: { label: 'Interest and other income', hint: '' },
      rental: { label: 'Rental income', hint: 'after expenses' },
      eligibleDividends: { label: 'Eligible Canadian dividends', hint: 'actual amount, T5 box 24' },
      capitalGains: { label: 'Capital gains', hint: 'the full profit on a sale; half is taxed' },
      rrsp: { label: 'RRSP contributions', hint: 'up to the deduction limit on your latest Notice of Assessment from the CRA' },
      fhsa: { label: 'FHSA contributions', hint: 'your own deposits, not transfers from an RRSP' },
      otherDeductions: { label: 'Union dues, child care and moving expenses', hint: '' },
      tuition: { label: 'Tuition fees', hint: 'form T2202, from your school by the end of February' },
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
    withheld: 'Already taken off',
    result: 'Refund',
    how: 'How it’s worked out',
    total: 'Total income',
    net: 'Income after deductions, including part of your CPP or QPP',
    fed: 'Federal income tax',
    /** The provincial row: words before the province's name, the name shown until the script runs, words after it. */
    prov: { before: '', name: 'Provincial', after: ' income tax' },
    se: 'CPP or QPP on self-employment income',
    avg: 'Share of your income that goes to income tax',
    marg: 'Tax on your next dollar (marginal rate)',
    fine: (x: X) => `Estimates only. Results may differ from your official CRA assessment. No spouse or dependants. Rates checked ${x.ratesChecked}.`,
    fineLink: 'What’s included',
  },
  /** The card under the answer, beside the referral button: what the two accounts are and what a deposit does, as
   *  information, never an instruction to open one. The first text of the page that says what each account is for. */
  next: {
    title: 'An RRSP or FHSA deposit can lower the tax you owe',
    button: 'Open a Wealthsimple account',
    more: 'See what a deposit could save you',
    body: 'An RRSP is for retirement; an FHSA is for a first home. Up to your limit, deposits by the deadline can lower that year’s tax.',
  },
  faqTitle: 'Refund questions',
  faq: (x: X) => [
    { q: 'How is my tax refund calculated?', a: '<p>The income tax already taken off your pay or pension (T4 box 22 and similar boxes), minus the tax you owe for the year.</p><ul><li><strong>More was taken off:</strong> you get the difference back.</li><li><strong>Less was taken off:</strong> you owe the difference. That is a balance owing (tax you still have to pay).</li></ul><p>Self-employed people also owe CPP or QPP contributions on what they earn. In Quebec, the estimate adds your two returns together.</p>' },
    // Each sentence about timing is the CRA's or Revenu Québec's own (REFUND_TIMES in params.ts, with the quotes)
    { q: `When will I get my ${x.year} tax refund?`, a: `<ul><li><strong>Filed electronically:</strong> the CRA says it processes the return within ${x.times.craOnlineWeeks} weeks, if it gets it by the due date (${x.times.craNonResidentWeeks} weeks for non-residents and international filers).</li><li><strong>On paper:</strong> longer; the CRA lists the current time on its processing-times page.</li><li><strong>How it comes:</strong> by direct deposit if it is set up before you file, otherwise by cheque.</li><li><strong>Due dates:</strong> ${x.due}, or ${x.dueSelfEmployed} if you or your spouse are self-employed. Any balance owing is still due ${x.dueDay}.</li></ul><p><a href="${x.L('/blog/tax-filing-deadline/')}">Every filing date, and what filing late costs</a>.</p>` },
    { q: 'When will I get my Quebec tax refund?', a: `<ul><li><strong>Filed online:</strong> Revenu Québec aims to pay within ${x.times.rqOnlineDays} days.</li><li><strong>Sent by mail:</strong> within ${x.times.rqMailDays} days.</li><li><strong>Filed early:</strong> processing starts at the beginning of March. It asks you to wait until the beginning of April before contacting it.</li><li><strong>Filed after March 31:</strong> it asks you to wait ${x.times.rqLateWaitWeeks} weeks.</li></ul><p>Your federal refund comes separately, from the CRA.</p>` },
    { q: 'Why is my tax refund taking longer?', a: '<p>The CRA says a refund can take longer when:</p><ul><li>your return is selected for a more detailed review;</li><li>you file several returns at once, a bankruptcy return or a return for a person who has died;</li><li>the CRA has asked for more information or documents.</li></ul><p>Past the processing time, check its status in My Account, the CRA’s online service.</p>' },
    { q: 'Why is my refund smaller than my RRSP saving?', a: `<p>The RRSP lowers the tax you owe. If too little tax was taken off your pay during the year, part of the RRSP saving first covers that gap. <a href="${x.L('/blog/rrsp-tax-refund/')}">How much an RRSP deposit saves, by income</a>.</p>` },
    { q: 'What does this estimator leave out?', a: '<ul><li>Credits for a spouse and for dependants.</li><li>The Canada Groceries and Essentials Benefit (formerly the GST/HST credit), the Canada workers benefit and other benefits.</li><li>The repayment of Old Age Security or EI benefits at higher incomes.</li><li>Most credits offered only by a province, and foreign tax credits.</li><li>Non-eligible dividends and the alternative minimum tax.</li><li>In Quebec, QPIP premiums on self-employment income and the Health Services Fund contribution (up to ' + x.healthFundMax + ') on income other than employment income.</li><li>The low-income tax reductions of Newfoundland and Labrador, Nova Scotia and New Brunswick.</li></ul><p>Provincial age, pension, disability and medical credits use the federal amounts, so they are approximate.</p>' },
  ],
  /** Where to go next, beside the questions. Keys are English paths. */
  more: [
    { href: '/rrsp-calculator/', label: 'RRSP calculator' },
    { href: '/blog/rrsp-tax-refund/', label: 'How much tax an RRSP gets you back' },
    { href: '/fhsa-calculator/', label: 'FHSA calculator' },
    { href: '/blog/tax-filing-deadline/', label: 'The tax filing deadline' },
  ],
};

export type Copy = typeof en;

/** What the page's script writes. Amounts and dates arrive formatted in the page's language. */
export const enScript = {
  filled: 'Income and province filled in from earlier in this visit. Add the tax already taken off your pay to see your refund.',
  /** Beside the "Example" label while the figures are the page's own example, then beside "Your figures": what they
   *  are worked out for. `withheld` is '' while the visitor hasn't given the tax taken off. */
  example: (e: Omit<RefundExample, 'amount' | 'kind'>) => `${aOrAn(e.payAmount) === 'an' ? 'An' : 'A'} ${e.pay} salary ${inProvince(e.code, e.name)}${e.withheld ? `, ${e.withheld} of tax taken off` : ''}, ${e.year}.`,
  /** Under the RRSP field: a deduction above one year's dollar limit. */
  rrsp: (amount: string, max: string) => `Assumes your deduction limit covers ${amount}. One year adds ${max} at most; the rest has to be unused room from earlier years.`,
  /** Under the FHSA field: more than anyone can have put into FHSAs by the end of the year, so the figure was cut. */
  fhsaCut: (firstYear: number, most: string, year: number) => `We’ve used ${most}, the most that can be deducted for ${year}: FHSAs began in ${firstYear}, so no one can have put in more by the end of ${year}.`,
  /** Under the FHSA field: more than one year's room. `most`: a year's room plus the most that can be left over from earlier years. */
  fhsaCarry: (annual: string, most: string) => `More than ${annual} needs unused FHSA room from an earlier year (${most} in one year at most), or earlier deposits you haven’t claimed yet.`,
  /** A closed fold's summary: how many of its lines are filled in. */
  added: (n: number) => `${n} added`,
  /** The headline: no tax taken off typed yet, a balance owing, a refund. */
  label: { tax: (year: number) => `Income tax for ${year}`, owing: 'Estimated balance owing', refund: 'Estimated refund' },
  /** The phone results bar's label. */
  peek: { tax: (year: number) => `Tax for ${year}`, owing: 'Balance owing', refund: 'Estimated refund' },
  /** The sentence under the headline says what the figure is; `day` is when a balance is due. */
  sub: {
    /** `quebec`: a Quebec employee's Quebec tax is on the RL-1 slip, so the line names both slips there (audit 2026-12-14). */
    tax: (quebec: boolean) => `The tax for the whole year. Add the tax already taken off your pay (${quebec ? 'T4 box 22 plus RL-1 box E' : 'T4 box 22'}) to see whether you get a refund.`,
    owing: (day: string) => `Less tax was taken off during the year than you owe. This is the difference, due by ${day}.`,
    refund: 'More tax was taken off during the year than you owe. This is the difference, which comes back to you.',
  },
  result: { owing: 'Balance owing', refund: 'Refund' },
  /** The year's income tax, and the contributions a self-employed person owes with it: named when there are any. */
  owed: (contributions: boolean, quebec: boolean) => (contributions ? `Your tax and ${quebec ? 'QPP' : 'CPP'} for the year` : 'Your tax for the year'),
  /** The provincial row's name: `name` is the province's English name. */
  provName: (_code: Province, name: string) => name,
  /** Said once by screen readers, a moment after the last change: the headline label, then the amount. */
  announce: (label: string, amount: string) => `${label}: ${amount}.`,
  /** Under the answer in Newfoundland and Labrador, Nova Scotia and New Brunswick at a low income (src/lib/low-income-note.ts). */
  lowIncome: (_code: Province, name: string) => `Left out: ${name}’s low-income tax reduction. If your income is low, your provincial tax can be lower, sometimes zero.`,
};

export type ScriptCopy = typeof enScript;
