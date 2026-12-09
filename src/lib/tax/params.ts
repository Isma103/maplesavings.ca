// Yearly tax and payroll parameters other than brackets.
// Sources (2026 values checked 2026-12-01):
//  - Federal BPA reduction, Canada employment amount, Ontario surtax/health premium/reduction:
//    CRA T4032ON "Payroll Deductions Tables, January 2026, general information".
//  - CPP/CPP2/EI: canada.ca CPP, CPP2 and EI rate pages. QPP/QPIP: revenuquebec.ca rate tables.
//  - RRSP/TFSA dollar limits: canada.ca "MP, DB, RRSP, DPSP, ALDA, TFSA limits, YMPE and YAMPE".
//  - BC tax reduction 2026 ($690, 3.56% over $25,570): CRA T4032BC Jan 2026. Ontario LIFT: budget.ontario.ca 2026 Fall Statement.
//  - Quebec deduction for workers max ($1,450 for 2026, $1,420 for 2025): Revenu Québec.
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
  /** Quebec deduction for workers: 6% of employment income up to `max` (Quebec return only) */
  quebecWorkerDeductionMax: number;
  /** PEI low-income tax reduction for a single filer: `base` less `rate` of net income over `threshold` */
  peiLowIncome?: { base: number; threshold: number; rate: number };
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

/** Contribution deadlines that matter for the 2026 tax year */
export const DEADLINES = {
  fhsa: { date: '2026-12-31', label: 'December 31, 2026' },
  rrsp: { date: '2027-03-01', label: 'March 1, 2027' },
  filing: { date: '2027-04-30', label: 'April 30, 2027' },
} as const;

/** The day the rates every calculator uses were last checked against the CRA and Revenu Québec (TAX-SOURCES.md).
 *  Shown under each tax result. Move it whenever the rates are checked again, e.g. in the January tax-year update. */
export const RATES_CHECKED = 'December 8, 2026';
/** The same day as YYYY-MM-DD, for pages that write it in French ("8 décembre 2026"). Move both together:
 *  tests/i18n.test.ts fails when they disagree. */
export const RATES_CHECKED_ON = '2026-12-08';

/** 2027 values CRA has published so far (checked 2026-12-01, canada.ca "MP, DB, RRSP, DPSP, ALDA, TFSA limits, YMPE").
 *  Not a full tax year: never used in 2026 calculations. Add 2027 to BRACKETS/PARAMS once provinces publish. */
export const PUBLISHED_2027 = { tfsa: 7500, rrspDollar: 35390, ympe: 76700, yampe: 87400 } as const;

/** Ontario Low-income Individuals and Families Tax (LIFT) credit, single filer */
export const ONTARIO_LIFT = { rate: 0.0505, max: 875, threshold: 32500, reduction: 0.05 } as const;
