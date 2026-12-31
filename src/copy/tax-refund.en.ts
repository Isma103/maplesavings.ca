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
  lede: 'This calculator estimates whether you will get money back or still owe tax when you file your tax return.',
  /** After the lede: the estimator's example, worked out by it (TS-01). */
  answer: (e: RefundExample) => `Example: on ${aOrAn(e.payAmount)} ${e.pay} salary ${inProvince(e.code, e.name)} with ${e.withheld} of income tax taken off the pay in ${e.year}, ${e.kind === 'owing' ? `the estimated balance owing is about ${e.amount}` : e.kind === 'refund' ? `the estimated refund is about ${e.amount}` : `the year’s income tax is about ${e.amount}`}.`,
  form: {
    label: 'Your tax situation',
    province: 'Province or territory',
    year: 'Tax year',
    employment: 'What you earned from your job',
    employmentHint: 'before tax: T4 box 14',
    employmentPh: (x: X) => `For example ${x.examplePay}`,
    withheld: 'Income tax already taken off during the year',
    withheldHint: 'T4 box 22, other slips; in Quebec, add RL-1 box E',
    withheldPh: (x: X) => `For example ${x.exampleWithheld}`,
    noT4: 'A T4 is the tax slip your employer gives you by the end of February. In Quebec, you also get an RL-1. No T4 yet? Your last pay stub of the year shows your pay before tax and the income tax taken off since January. These are usually close to T4 boxes 14 and 22. In Quebec, add the federal and Quebec income tax lines.',
    // Named after what people recognise on their slips; the hint says what is inside while the fold is closed
    groups: {
      income: { title: 'Other income', hint: 'side work, pension, benefits, investments' },
      deductions: { title: 'RRSP, FHSA and other deductions', hint: 'money put into these two accounts, union dues, child care, moving' },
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
      rrsp: { label: 'RRSP contributions', hint: 'money you put in, up to the deduction limit on your Notice of Assessment (the summary the CRA sends after you file)' },
      fhsa: { label: 'FHSA contributions', hint: 'money you put in yourself, not transfers from an RRSP' },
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
    /** Income tax, plus CPP or QPP on self-employment income: "what you owe", not "tax" alone. */
    owed: 'What you owe for the year',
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
    fine: (x: X) => `An estimate for one person: no spouse or dependants are taken into account. It uses the rates of the CRA (Canada Revenue Agency) and Revenu Québec, checked ${x.ratesChecked}. Your CRA assessment may differ. Your numbers stay on this device.`,
    fineLink: 'What’s included, and what isn’t',
  },
  /** The card under the answer, beside the referral button: what the two accounts are and what a deposit does, as
   *  information, never an instruction to open one. `body` is one short paragraph per entry; the accounts' sentences
   *  are the site's own (./accounts.en.ts), said here because this is the first text of the page that explains them. */
  next: {
    title: 'An RRSP or FHSA deposit can lower the tax you owe',
    button: 'Open a Wealthsimple account',
    more: 'See what a deposit would save you',
    // A function on purpose: the page's script imports `enScript` from this file, and a value read from another
    // module at the top level (RRSP as a plain property) would keep the whole page copy in the script.
    body: () => [
      'An RRSP is a retirement savings account; the money is taxed when you take it out. An FHSA is a savings account for a first home, and only first-time home buyers can open one.',
      'If your income is high enough to pay income tax and you have room (the most you can put in and deduct), a deposit made by that year’s deadline lowers your tax for that year. That means a bigger refund or a smaller balance owing (tax you still have to pay).',
    ],
  },
  faqTitle: 'Refund questions',
  faq: (x: X) => [
    { q: 'How is my tax refund calculated?', a: '<p>Your refund is the income tax already taken off your pay or pension (box 22 of your T4 and similar boxes), minus the tax you owe for the year. If more was taken off than you owe, you get the difference back. If less was taken off, you owe the difference: that is a balance owing. Self-employed people also owe CPP or QPP contributions on what they earn.</p>' },
    // Each sentence about timing is the CRA's or Revenu Québec's own (REFUND_TIMES in params.ts, with the quotes)
    { q: `When will I get my ${x.year} tax refund?`, a: `<p>The CRA says it processes a return filed electronically within ${x.times.craOnlineWeeks} weeks, when it gets the return by the due date (within ${x.times.craNonResidentWeeks} weeks for non-residents and international filers). A paper return takes longer: the CRA lists the current time on its processing-times page. The refund goes into your bank account if direct deposit is set up before you file, and comes by cheque if it isn’t. The ${x.year} return is due ${x.due}, or ${x.dueSelfEmployed} if you or your spouse are self-employed. Any balance owing is still due ${x.dueDay}. <a href="${x.L('/blog/tax-filing-deadline/')}">Every filing date, and what filing late costs</a>.</p>` },
    { q: 'When will I get my Quebec tax refund?', a: `<p>Revenu Québec aims to pay a refund within ${x.times.rqOnlineDays} days of a return filed online and within ${x.times.rqMailDays} days of one sent by mail. It starts processing returns at the beginning of March. So it asks you to wait until the beginning of April before contacting it, even about a return filed in January, and ${x.times.rqLateWaitWeeks} weeks for a return filed after March 31. Your federal refund comes separately, from the CRA.</p>` },
    { q: 'Why is my tax refund taking longer?', a: '<p>The CRA says a refund can take longer when:</p><ul><li>your return is selected for a more detailed review;</li><li>you file several returns at once, a bankruptcy return or a return for a person who has died;</li><li>the CRA has asked you or your representative for more information or documents.</li></ul><p>If it hasn’t come within the processing time, you can check its status in My Account, the CRA’s online service.</p>' },
    { q: 'Why is my refund smaller than my RRSP saving?', a: `<p>The RRSP lowers the tax you owe. Your refund also depends on how much tax your employer took off your pay. If too little was taken off during the year, part of the RRSP saving first covers that gap. <a href="${x.L('/blog/rrsp-tax-refund/')}">How much an RRSP deposit saves, by income</a>.</p>` },
    { q: 'What does this estimator leave out?', a: '<p>It leaves out:</p><ul><li>credits for a spouse and for dependants;</li><li>the GST/HST credit, the Canada workers benefit (which adds to a refund for workers with a low income) and other benefits;</li><li>the repayment of Old Age Security or EI benefits at higher incomes;</li><li>most credits offered only by a province, and foreign tax credits;</li><li>non-eligible dividends and the alternative minimum tax;</li><li>in Quebec, QPIP premiums on self-employment income and the Health Services Fund contribution on income other than employment income (up to ' + x.healthFundMax + ');</li><li>the low-income tax reductions of Newfoundland and Labrador, Nova Scotia and New Brunswick.</li></ul><p>Provincial age, pension, disability and medical credits are estimated using the federal amounts. So the result is a close estimate: your tax return gives the exact figures.</p>' },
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
  /** The closing band, beside the referral button: what a deposit does on a return, stated, with its condition. */
  cta: {
    title: 'What an RRSP or FHSA deposit does on a tax return',
    body: 'If you have the room, the deposit is subtracted from your income before tax is worked out. You then owe less tax for the year, which shows up as a bigger refund or a smaller balance owing.',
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
  /** Under the FHSA field: more than one year's room. `most`: a year's room plus the most that can be left over from earlier years. */
  fhsaCarry: (annual: string, most: string) => `More than ${annual} only fits with FHSA room you didn’t use in an earlier year (${most} in one year at most), or with deposits from earlier years that you haven’t claimed yet.`,
  /** A closed fold's summary: how many of its lines are filled in. */
  added: (n: number) => `${n} added`,
  /** The headline: no tax taken off typed yet, a balance owing, a refund. */
  label: { tax: (year: number) => `Income tax for ${year}`, owing: 'Estimated balance owing', refund: 'Estimated refund' },
  /** The phone results bar's label. */
  peek: { tax: (year: number) => `Tax for ${year}`, owing: 'Balance owing', refund: 'Estimated refund' },
  /** The sentence under the headline says what the figure is; `day` is when a balance is due. */
  sub: {
    /** `quebec`: a Quebec employee's Quebec tax is on the RL-1 slip, so the line names both slips there (audit 2026-12-14). */
    tax: (quebec: boolean) => `This is the tax for the whole year. Add the tax already taken off your pay (${quebec ? 'box 22 of your T4 plus box E of your RL-1' : 'box 22 of your T4'}) to see whether you get a refund.`,
    owing: (day: string) => `Less tax was taken off during the year than you owe. This is the difference, due by ${day}.`,
    refund: 'More tax was taken off during the year than you owe. This is the difference, which comes back to you.',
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
