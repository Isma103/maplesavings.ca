// Yearly tax and payroll parameters other than brackets.
// Sources (2026 values checked 2026-12-01):
//  - Federal BPA reduction, Canada employment amount, Ontario surtax/health premium/reduction:
//    CRA T4032ON "Payroll Deductions Tables, January 2026, general information".
//  - CPP/CPP2/EI: canada.ca CPP, CPP2 and EI rate pages. QPP/QPIP: revenuquebec.ca rate tables.
//  - RRSP/TFSA dollar limits: canada.ca "MP, DB, RRSP, DPSP, ALDA, TFSA limits, YMPE and YAMPE".
//  - BC tax reduction 2026 ($690, 3.56% over $25,570): CRA T4032BC Jan 2026.
//  - Ontario LIFT credit: Ontario, "Low-income workers tax credit" (ontario.ca/page/low-income-workers-tax-credit,
//    read 2026-07-15) and CRA T4127 July 2026. (Not the 2026 Fall Statement, which changed no personal tax.)
//  - Quebec deduction for workers ($1,450 for 2026, $1,420 for 2025): Revenu Québec, line 201 ("6% of your eligible
//    work income"); eligible work income is employment income plus net income from a business you actively carry on
//    (CFFP Sherbrooke fiche "Déduction pour travailleurs", 2025 parameters; TaxTips.ca; read 2026-12-08, RQ's own
//    definition page returns 403 to automated reads).
//  - Nova Scotia 2024 basic personal amount: $8,481, plus up to $3,000 reduced by 6% of taxable income over $25,000
//    (gone at $75,000): CRA TD1NS 2024 line 1 and TD1NS-WS 2024 (read 2026-12-08). Flat from 2025 (BRACKETS).
//  - Manitoba BPA phase-out ($200k-$400k, from 2025) and Yukon BPA mirroring the federal phase-out: CRA T4127.
//  - PEI low-income tax reduction ($350 single, 5% over $21,500 / $22,650 / $23,000 for 2024-26): PE428 2024-25, PEI Income Tax Act s.32.
// 2024 and 2025 values are the published values for those years.

export type Year = 2024 | 2025 | 2026;
export const YEARS: readonly Year[] = [2024, 2025, 2026];
export const CURRENT_YEAR: Year = 2026;

export interface YearParams {
  federal: {
    bpaMax: number;
    bpaMin: number;
    /** BPA reduces linearly from bpaMax to bpaMin between these net incomes */
    bpaPhaseOut: readonly [number, number];
    canadaEmploymentAmount: number;
    quebecAbatement: number;
  };
  cpp: { exemption: number; ympe: number; yampe: number; rate: number; enhancedRate: number; cpp2Rate: number };
  qpp: { rate: number; enhancedRate: number };
  ei: { rate: number; quebecRate: number; maxInsurable: number };
  qpip: { rate: number; maxInsurable: number };
  ontario: {
    surtax: readonly [number, number]; // thresholds on basic Ontario tax (20% and 36% bands)
    reductionPersonal: number;
  };
  /** BC tax reduction: up to `max`, reduced by 3.56% of net income over `threshold` */
  bcReduction: { max: number; threshold: number; rate: number };
  /** Quebec deduction for workers: QUEBEC_WORKER_RATE of eligible work income (employment and net
   *  self-employment income) up to `max` (Quebec return only) */
  quebecWorkerDeductionMax: number;
  /** PEI low-income tax reduction for a single filer: `base` less `rate` of net income over `threshold` */
  peiLowIncome?: { base: number; threshold: number; rate: number };
  /** Nova Scotia's basic personal amount when it still phased out (2024): `base`, plus `rate` x (`threshold` -
   *  taxable income), at most `supplement` and never below 0. Absent: BRACKETS' flat amount applies. */
  nsBpa?: { base: number; supplement: number; threshold: number; rate: number };
  limits: { rrspDollar: number; tfsa: number; fhsaAnnual: number; fhsaLifetime: number; fhsaCarryForwardMax: number };
}

export const PARAMS: Record<Year, YearParams> = {
  2024: {
    federal: { bpaMax: 15705, bpaMin: 14156, bpaPhaseOut: [173205, 246752], canadaEmploymentAmount: 1433, quebecAbatement: 0.165 },
    cpp: { exemption: 3500, ympe: 68500, yampe: 73200, rate: 0.0595, enhancedRate: 0.01, cpp2Rate: 0.04 },
    qpp: { rate: 0.064, enhancedRate: 0.01 },
    ei: { rate: 0.0166, quebecRate: 0.0132, maxInsurable: 63200 },
    qpip: { rate: 0.00494, maxInsurable: 94000 },
    ontario: { surtax: [5554, 7108], reductionPersonal: 286 },
    bcReduction: { max: 521, threshold: 24338, rate: 0.0356 },
    quebecWorkerDeductionMax: 1380,
    peiLowIncome: { base: 350, threshold: 21500, rate: 0.05 },
    nsBpa: { base: 8481, supplement: 3000, threshold: 75000, rate: 0.06 },
    limits: { rrspDollar: 31560, tfsa: 7000, fhsaAnnual: 8000, fhsaLifetime: 40000, fhsaCarryForwardMax: 8000 },
  },
  2025: {
    federal: { bpaMax: 16129, bpaMin: 14538, bpaPhaseOut: [177882, 253414], canadaEmploymentAmount: 1471, quebecAbatement: 0.165 },
    cpp: { exemption: 3500, ympe: 71300, yampe: 81200, rate: 0.0595, enhancedRate: 0.01, cpp2Rate: 0.04 },
    qpp: { rate: 0.064, enhancedRate: 0.01 },
    ei: { rate: 0.0164, quebecRate: 0.0131, maxInsurable: 65700 },
    qpip: { rate: 0.00494, maxInsurable: 98000 },
    ontario: { surtax: [5710, 7307], reductionPersonal: 294 },
    bcReduction: { max: 562, threshold: 25020, rate: 0.0356 },
    quebecWorkerDeductionMax: 1420,
    peiLowIncome: { base: 350, threshold: 22650, rate: 0.05 },
    limits: { rrspDollar: 32490, tfsa: 7000, fhsaAnnual: 8000, fhsaLifetime: 40000, fhsaCarryForwardMax: 8000 },
  },
  2026: {
    federal: { bpaMax: 16452, bpaMin: 14829, bpaPhaseOut: [181440, 258482], canadaEmploymentAmount: 1501, quebecAbatement: 0.165 },
    cpp: { exemption: 3500, ympe: 74600, yampe: 85000, rate: 0.0595, enhancedRate: 0.01, cpp2Rate: 0.04 },
    qpp: { rate: 0.063, enhancedRate: 0.01 },
    ei: { rate: 0.0163, quebecRate: 0.013, maxInsurable: 68900 },
    qpip: { rate: 0.0043, maxInsurable: 103000 },
    ontario: { surtax: [5818, 7446], reductionPersonal: 300 },
    bcReduction: { max: 690, threshold: 25570, rate: 0.0356 },
    quebecWorkerDeductionMax: 1450,
    peiLowIncome: { base: 350, threshold: 23000, rate: 0.05 },
    limits: { rrspDollar: 33810, tfsa: 7000, fhsaAnnual: 8000, fhsaLifetime: 40000, fhsaCarryForwardMax: 8000 },
  },
};

/** Quebec deduction for workers: this share of eligible work income, up to PARAMS[year].quebecWorkerDeductionMax
 *  (Revenu Québec, line 201: "equal to 6% of your eligible work income"). */
export const QUEBEC_WORKER_RATE = 0.06;

/** Quebec's contribution to the Health Services Fund (TP-1 line 446): 1% of income other than employment income
 *  above a threshold, at most this much. The refund estimator does not model it; the refund page and /methodology/
 *  say so and name this cap. Finances Québec, "Parameters of the Personal Income Tax System for 2026", table 3
 *  (read 2026-12-09, docs/TAX-SOURCES.md). */
export const QC_HEALTH_FUND_MAX = 1000;

/** The combined bracket rate from which the plan puts an RRSP first, and under which the calculators suggest a
 *  TFSA or a later claim. A site rule, not a tax figure; it lives here, beside the figures every calculator
 *  imports, so the browser calculators can share it without loading the planner (src/lib/plan.ts re-exports it). */
export const RRSP_FIRST_RATE = 0.25;

/** The deadlines of the 2026 tax year: the deposits that count on its return, and the return itself. */
const TAX_YEAR_2026_DATES = {
  /** The tax year these deadlines belong to. Every date below must belong to it (tests/engine-session2). */
  taxYear: 2026,
  fhsa: { date: '2026-12-31', label: 'December 31, 2026' },
  rrsp: { date: '2027-03-01', label: 'March 1, 2027' },
  /** Everyone's return, and everyone's balance owing (the self-employed included). Income Tax Act s. 150(1)(d)(i);
   *  payment: the CRA, "2027 Tax deadlines for Canadian businesses and self-employed individuals" (page 2026-10-16,
   *  read 2026-12-09: "Payment deadline for balances owing: April 30, 2027"). */
  filing: { date: '2027-04-30', label: 'April 30, 2027' },
  /** The return of someone who, or whose spouse or common-law partner, carried on a business in the tax year
   *  (unless it was mainly tax-shelter investments). Income Tax Act s. 150(1)(d)(ii); the CRA's 2027 deadlines page
   *  above ("Income tax and benefit return filing deadline: June 15, 2027"). The balance is still due `filing`. */
  selfEmployed: { date: '2027-06-15', label: 'June 15, 2027' },
} as const;

/** The deposit season: the tax year whose RRSP and FHSA deposits the pages talk about. It moves only when the CRA
 *  publishes the next year's RRSP deadline, not with CURRENT_YEAR: from January 1 to the RRSP deadline (day 60) the
 *  RRSP pages still speak about this year (audit 2026-12-08, F1). When it moves (about March 2), add the next year's
 *  dates beside TAX_YEAR_2026_DATES and point DEADLINES at them; FILING stays. */
export const DEADLINES = TAX_YEAR_2026_DATES;

/** The filing season: the tax year whose returns are being filed, for the filing-deadline guide and the refund
 *  estimator. It moves only after that year's self-employed deadline has passed (June 16), so those pages keep
 *  speaking about the return being filed while DEADLINES has moved on to the next year's deposits (wave-2 SEO review,
 *  SEO-W2-05). Until then it is the same object as DEADLINES (tests/filing-deadline.test.ts). */
export const FILING = TAX_YEAR_2026_DATES;

/** Quarterly instalments, for anyone the CRA asks to pay them: due on these days (month-day) of each year, moved
 *  to the next business day when one falls on a weekend or holiday. Required when net tax owing is more than
 *  `threshold` ($1,800 for a Quebec resident) this year and in either of the two years before. CRA, "Payment due
 *  dates – Required tax instalments for individuals" and "Who has to pay" (pages 2026-01-20); for 2027 the CRA's
 *  2027 deadlines page lists "March 15, June 15, September 15, and December 15, 2027" (read 2026-12-09). */
export const INSTALMENTS = { days: ['03-15', '06-15', '09-15', '12-15'], threshold: 3000, quebecThreshold: 1800 } as const;

/** Late-filing penalty on an individual's return: `rate` of the balance owing plus `perMonth` of it for each
 *  complete month late, up to `months`; `repeat` when a penalty was charged in any of the three years before and the
 *  CRA had sent a demand to file. Income Tax Act s. 162(1) and (2) (current to 2026-11-12); CRA, "Interest and
 *  penalties on late taxes" (page 2026-01-20), both read 2026-12-09. Interest is extra (PRESCRIBED_RATE). */
export const LATE_FILING = { rate: 0.05, perMonth: 0.01, months: 12, repeat: { rate: 0.1, perMonth: 0.02, months: 20 } } as const;

/** The CRA's interest rate on overdue taxes for the latest quarter it has published: compounded daily from the day
 *  after the due date, and it can change every three months. CRA, "Interest rates for the first calendar quarter"
 *  (2027-q1.html, page 2026-11-27, read 2026-12-09). The rate for a 2026 balance owing from May 1, 2027 (the second
 *  quarter) was not published on `checked`, so pages quote this one as the latest published that day, never as the
 *  rate that will apply. Move `checked` (and the rate) when the CRA's next quarter is read. */
export const PRESCRIBED_RATE = { overdue: 0.07, from: '2027-01-01', to: '2027-03-31', checked: '2026-12-09' } as const;

/** The CRA's page "Due dates and payment dates – Personal income tax" (important-dates-individuals.html): the tax
 *  year whose dates it shows, and the day we last read it. On 2026-12-09 it still showed 2025 returns (page dated
 *  2026-09-17), so the filing-deadline guide says its 2026 dates rest on the Income Tax Act's rule. Move both when
 *  the CRA updates the page. */
export const DUE_DATES_PAGE = { showsYear: 2025, checked: '2026-12-09' } as const;

/** How long a refund takes, as the CRA and Revenu Québec state it (read 2026-12-09; TAX-SOURCES, wave 3). CRA, "Tax
 *  refunds" (page 2026-10-22): "Processing times apply only if we receive your return on or before the filing due
 *  date. Electronic filing … Within 2 weeks … Non-resident or international filers … Within 16 weeks"; paper returns
 *  point to its processing-times page, with no figure on this one. Revenu Québec, "Income Tax Refunds": "within 14 days
 *  if you file your tax return online, within 28 days if you file your tax return by mail … we start processing
 *  returns at the beginning of March … If you file your return after March 31, wait four weeks before contacting us." */
export const REFUND_TIMES = {
  cra: { onlineWeeks: 2, nonResidentWeeks: 16, page: '2026-10-22' },
  rq: { onlineDays: 14, mailDays: 28, lateWaitWeeks: 4 },
  checked: '2026-12-09',
} as const;

/** NETFILE (IMPÔTNET in French), the CRA's service that takes returns from certified software. `opens` is the day it
 *  opens for FILING.taxYear's returns, or null while the CRA has not announced it; `checked` is the day its page
 *  was last read; `opened` is the day it opened for the year before's returns. CRA, "Tax software for filing personal
 *  taxes" (page 2026-02-23, read 2026-12-09: open from Monday, February 23, 2026 to January 29, 2027 for 2018 to 2025
 *  returns, nothing yet for 2026). Set `opens` when the CRA announces it, and move `checked`. */
export const NETFILE: { opens: string | null; checked: string; opened: string } = { opens: null, checked: '2026-12-09', opened: '2026-02-23' };

/** The day the rates every calculator uses were last checked against the CRA and Revenu Québec (TAX-SOURCES.md).
 *  Shown under each tax result. Move it whenever the rates are checked again, e.g. in the January tax-year update. */
export const RATES_CHECKED = 'December 8, 2026';
/** The same day as YYYY-MM-DD, for pages that write it in French ("8 décembre 2026"). Move both together:
 *  tests/i18n.test.ts fails when they disagree. */
export const RATES_CHECKED_ON = '2026-12-08';

/** 2027 values CRA has published so far (checked 2026-12-01, canada.ca "MP, DB, RRSP, DPSP, ALDA, TFSA limits, YMPE").
 *  Not a full tax year: never used in 2026 calculations. Add 2027 to BRACKETS/PARAMS once provinces publish. */
export const PUBLISHED_2027 = { tfsa: 7500, rrspDollar: 35390, ympe: 76700, yampe: 87400 } as const;

/** RRSP dollar limits the CRA has published for years after the calculators' tax years (canada.ca "MP, DB, RRSP,
 *  DPSP, ALDA, TFSA limits, YMPE and the YAMPE", read 2026-12-09: 2027 $35,390; 2028 $36,390, which is "1/9 the
 *  money purchase limit" row's RRSP column). Add the next one when the CRA publishes it, each November. */
export const RRSP_DOLLAR_AHEAD: Readonly<Record<number, number>> = { 2027: PUBLISHED_2027.rrspDollar, 2028: 36390 };

/** The RRSP dollar limit of `year`: PARAMS once it is one of the site's tax years, else the CRA's published figure.
 *  Throws when the CRA has not published it, so no page states one year's limit under another year's label (the
 *  RRSP calculator's FAQ and the plan count "next year" from CURRENT_YEAR; tax review W3, T-2). */
export function rrspDollarLimit(year: number): number {
  const v = (PARAMS as Partial<Record<number, (typeof PARAMS)[Year]>>)[year]?.limits.rrspDollar ?? RRSP_DOLLAR_AHEAD[year];
  if (v === undefined) throw new Error(`params: the CRA has not published an RRSP dollar limit for ${year} (RRSP_DOLLAR_AHEAD)`);
  return v;
}

/** Saskatchewan's basic personal amount rises by `amount` more than indexation in each of the `from` to `to`
 *  taxation years (The Saskatchewan Affordability Act: "$500 annual increases to the Basic Personal Tax Credit
 *  Amount … for each of the 2025, 2026, 2027 and 2028 taxation years", saskatchewan.ca "Personal Income Tax", read
 *  2026-12-09). BRACKETS holds the result: 2026 is 19,491 indexed by 2% (19,881) plus 500 = 20,381;
 *  tests/province-rrsp.test.ts checks the sum. Shown on /saskatchewan/. */
export const SK_BPA_STEP = { amount: 500, from: 2025, to: 2028 } as const;

/** Ontario Low-income Individuals and Families Tax (LIFT) credit, single filer */
export const ONTARIO_LIFT = { rate: 0.0505, max: 875, threshold: 32500, reduction: 0.05 } as const;
