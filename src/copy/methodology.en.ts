// How we calculate (src/pages/methodology.astro, and /fr/methodologie/ in French). Every figure comes from
// the page through `x`, already written in the page's language: the tax year's parameters
// (src/lib/tax/params.ts), the rates the engine applies (src/lib/tax/engine.ts, refund.ts) and the test
// scenarios. Sources are named the way the CRA and Revenu Québec name them in each language, and each one
// links its publisher's page in the page's language (SRC below; the French copy has the French addresses).
// Entries with emphasis or links are HTML (the page renders them with set:html).
import { RRSP_GLOSS, FHSA_GLOSS } from './accounts.en';

export interface MethodologyArgs {
  /** The tax year the page describes, and the first year the brackets cover. */
  year: number;
  firstYear: number;
  /** The day the rates were last checked, written out. */
  ratesChecked: string;
  /** Payroll: CPP/QPP from the basic exemption to the YMPE, CPP2 to the YAMPE, EI and QPIP to their maximums. */
  cppFrom: string;
  cppTo: string;
  cppRate: string;
  qppRate: string;
  cpp2Rate: string;
  cpp2To: string;
  eiRate: string;
  eiMax: string;
  eiQuebecRate: string;
  qpipRate: string;
  qpipMax: string;
  /** Federal basic personal amount, its phase-out, the Canada employment amount and the Quebec abatement. */
  bpaMax: string;
  bpaMin: string;
  bpaFrom: string;
  bpaTo: string;
  employmentAmount: string;
  abatement: string;
  /** The income step marginal rates are measured on. */
  step: string;
  /** Ontario surtax rates and thresholds. */
  surtaxLow: string;
  surtaxLowOver: string;
  surtaxHigh: string;
  surtaxHighOver: string;
  /** Quebec's deduction for workers: its rate (of employment and net self-employment income) and maximum. */
  workerRate: string;
  workerMax: string;
  /** Nova Scotia's basic personal amount for nsYear: the base, a supplement that shrinks by nsRate of taxable income
   *  from nsFrom and is gone at nsTo (PARAMS[2024].nsBpa, TD1NS 2024). */
  nsYear: number;
  nsBase: string;
  nsSupplement: string;
  nsRate: string;
  nsFrom: string;
  nsTo: string;
  bcMax: string;
  mbFrom: string;
  mbTo: string;
  /** Manitoba's two bracket thresholds (BRACKETS, from The Income Tax Act (Manitoba), s. 4.1(2)) and the first tax year they apply to. */
  mbLow: string;
  mbHigh: string;
  mbSince: number;
  /** PEI low-income tax reduction. */
  peiAge: number;
  peiBase: string;
  peiSenior: string;
  seniorAge: number;
  peiRate: string;
  peiOver: string;
  /** Refund estimator: Quebec tuition credit, Alberta's donation rate on the first band, the band, the gifts cap. */
  qcTuition: string;
  abDonation: string;
  donationBand: string;
  giftsCap: string;
  /** The most Quebec's Health Services Fund contribution can be (QC_HEALTH_FUND_MAX), which the estimator leaves out. */
  qcHealthFundMax: string;
  /** The day residence is decided on (December 31), written out. */
  yearEnd: string;
  /** Test scenarios. */
  testLow: string;
  testHigh: string;
  onTop: string;
  /** Province and territory names, in the page's language. */
  ON: string;
  QC: string;
  BC: string;
  MB: string;
  YT: string;
  PE: string;
  NS: string;
  NL: string;
  NB: string;
  /** The contact address. */
  email: string;
}
type X = MethodologyArgs;

/** The official page behind each source, in English (checked 2026-12-08; docs/TAX-SOURCES.md). */
const SRC = {
  rates: 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/tax-rates-brackets/all-years.html',
  rqRates: 'https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/',
  mbAct: 'https://web2.gov.mb.ca/laws/statutes/ccsm/_pdf.php?cap=i10',
  td1: 'https://www.canada.ca/en/revenue-agency/services/forms-publications/td1-personal-tax-credits-returns.html',
  t4032: 'https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4032-payroll-deductions-tables.html',
  cpp: 'https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/payroll-deductions-contributions/canada-pension-plan-cpp/cpp-contribution-rates-maximums-exemptions.html',
  ei: 'https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/payroll-deductions-contributions/employment-insurance-ei/ei-premium-rates-maximums.html',
  qpp: 'https://www.revenuquebec.ca/en/citizens/income-tax-return/paying-a-balance-due-or-receiving-a-refund/paying-contributions-and-premiums/employee-contributions-and-premiums/employee-contribution-to-the-quebec-pension-plan/',
  qpip: 'https://www.revenuquebec.ca/en/citizens/income-tax-return/paying-a-balance-due-or-receiving-a-refund/paying-contributions-and-premiums/employee-contributions-and-premiums/employee-premium-under-the-quebec-parental-insurance-plan/',
  t4032on: 'https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4032-payroll-deductions-tables/t4032on-jan.html',
  lift: 'https://www.ontario.ca/page/low-income-workers-tax-credit',
  t4032bc: 'https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4032-payroll-deductions-tables/t4032bc-jan.html',
  td1ns2024: 'https://www.canada.ca/content/dam/cra-arc/formspubs/pbg/td1ns/td1ns-24e.pdf',
  workers: 'https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/how-to-complete-your-income-tax-return/line-by-line-help/201-to-260-net-income/line-201/',
  limits: 'https://www.canada.ca/en/revenue-agency/services/tax/registered-plans-administrators/pspa/mp-rrsp-dpsp-tfsa-limits-ympe.html',
};
const a = (href: string, text: string) => `<a href="${href}">${text}</a>`;

export const en = {
  title: (_x: X) => 'How We Calculate: Tax Methodology and Sources',
  description: (x: X) => `How MapleSavings calculates Canadian income tax for ${x.year}: sources, the order of the calculation, what is included and what isn't, and how we test it.`,
  h1: 'How we calculate',
  eyebrow: 'Methodology',
  intro: (x: X) => `One tax engine, the code that works out the tax, runs every calculator. Its figures were last checked against official sources on ${x.ratesChecked}.`,
  sources: {
    h: 'Sources',
    items: (x: X) => [
      `<strong>Brackets and rates, ${x.firstYear} to ${x.year}:</strong> the CRA’s ${a(SRC.rates, '“Tax rates and income brackets”')} and, for Quebec, Revenu Québec’s ${a(SRC.rqRates, 'income tax rates')}. <strong>${x.MB}</strong>: ${a(SRC.mbAct, 'The Income Tax Act (Manitoba)')}, s. 4.1(2), sets its thresholds at ${x.mbLow} and ${x.mbHigh} for ${x.mbSince} and later years, without indexing (the yearly adjustment for inflation). We use those; the CRA’s 2026 page shows indexed amounts instead.`,
      `<strong>Basic personal amounts and federal credit amounts:</strong> the CRA’s ${a(SRC.td1, `TD1 forms for ${x.year}`)} and its ${a(SRC.t4032, 'payroll deductions tables (T4032)')}.`,
      `<strong>CPP, CPP2 and EI:</strong> the CRA’s pages on ${a(SRC.cpp, 'CPP contribution rates')} and ${a(SRC.ei, 'EI premium rates')}. <strong>QPP and QPIP:</strong> Revenu Québec’s pages on the ${a(SRC.qpp, 'employee QPP contribution')} and the ${a(SRC.qpip, 'employee QPIP premium')}.`,
      `<strong>Ontario surtax, health premium and tax reduction:</strong> the CRA’s ${a(SRC.t4032on, `T4032ON, January ${x.year}`)}. <strong>Ontario LIFT credit:</strong> Ontario’s page on the ${a(SRC.lift, 'low-income workers tax credit')}.`,
      `<strong>BC tax reduction:</strong> the CRA’s ${a(SRC.t4032bc, `T4032BC, January ${x.year}`)}. <strong>Quebec deduction for workers:</strong> Revenu Québec, ${a(SRC.workers, 'line 201 of the Quebec return')}. <strong>${x.NS}’s ${x.nsYear} basic personal amount:</strong> the CRA’s ${a(SRC.td1ns2024, `TD1NS for ${x.nsYear}`)}.`,
      `<strong>RRSP (Registered Retirement Savings Plan) and TFSA (Tax-Free Savings Account) limits:</strong> the CRA’s ${a(SRC.limits, '“MP, DB, RRSP, DPSP, ALDA, TFSA limits, YMPE and the YAMPE”')}.`,
    ],
  },
  steps: {
    h: 'How a calculation runs',
    items: (x: X) => [
      `<strong>Payroll.</strong> What comes off pay besides income tax. Canada Pension Plan (CPP): ${x.cppRate} of employment income from ${x.cppFrom} to ${x.cppTo}. Quebec Pension Plan (QPP), in Quebec instead: ${x.qppRate}. A second contribution, CPP2: ${x.cpp2Rate} up to ${x.cpp2To}. Employment Insurance (EI): ${x.eiRate} up to ${x.eiMax} (${x.eiQuebecRate} in Quebec). Quebec Parental Insurance Plan (QPIP), in Quebec: ${x.qpipRate} up to ${x.qpipMax}.`,
      `<strong>Net income.</strong> Total income minus deductions (amounts subtracted before tax is worked out). They include money put into ${RRSP_GLOSS} or ${FHSA_GLOSS}, the enhanced part of CPP/QPP, and CPP2. Half of a capital gain (the profit on a sale) counts as income.`,
      `<strong>Federal tax.</strong> The federal brackets (ranges of income, each with its own rate) applied to taxable income, minus non-refundable credits at the lowest rate. Those credits can bring the tax to zero but no lower. The basic personal amount: ${x.bpaMax}, reduced to ${x.bpaMin} between ${x.bpaFrom} and ${x.bpaTo}. The Canada employment amount: ${x.employmentAmount}. The base part of CPP/QPP, EI and QPIP. Quebec residents then get the ${x.abatement} Quebec abatement, a reduction of federal tax.`,
      '<strong>Provincial or territorial tax.</strong> Its own brackets, minus the basic personal amount and CPP and EI credits at the lowest rate, plus the rules below.',
      `<strong>Savings and marginal rates.</strong> The tax a contribution saves is the tax before it minus the tax after it. Bracket changes, surtaxes (taxes on tax) and credits that shrink as income rises all count. The marginal rate (the rate on your last dollars of income) is measured the same way, on the next ${x.step} of income.`,
    ],
  },
  provinces: {
    h: 'Province-specific rules included',
    items: (x: X) => [
      `<strong>${x.ON}:</strong> surtax (${x.surtaxLow} over ${x.surtaxLowOver} and ${x.surtaxHigh} over ${x.surtaxHighOver} of basic Ontario tax), Ontario Health Premium, Ontario tax reduction, LIFT credit, the Low-income Individuals and Families Tax credit (for a person with no spouse or partner).`,
      `<strong>${x.QC}:</strong> ${x.abatement} federal abatement, QPP and QPIP, deduction for workers (${x.workerRate} of employment and net self-employment income, up to ${x.workerMax}), no provincial credits for QPP, EI or QPIP.`,
      `<strong>${x.BC}:</strong> BC tax reduction (up to ${x.bcMax}).`,
      `<strong>${x.MB}:</strong> a basic personal amount that shrinks as income rises from ${x.mbFrom} to ${x.mbTo}.`,
      `<strong>${x.NS}:</strong> for ${x.nsYear}, a basic personal amount of ${x.nsBase} plus up to ${x.nsSupplement} more, which shrinks by ${x.nsRate} of taxable income over ${x.nsFrom} and is gone at ${x.nsTo}.`,
      `<strong>${x.YT}:</strong> a basic personal amount that shrinks at high incomes as the federal one does, and the Canada employment amount.`,
      `<strong>${x.PE}:</strong> low-income tax reduction for a person with no spouse or partner, aged ${x.peiAge} or older (${x.peiBase}, plus ${x.peiSenior} at ${x.seniorAge} or older, less ${x.peiRate} of net income over ${x.peiOver}).`,
      '<strong>Order of credits:</strong> as on the provincial 428 forms, non-refundable credits (including donations), then the Ontario surtax, then the dividend tax credit, then low-income reductions, then the Ontario Health Premium, which no credit can reduce.',
    ],
  },
  omitted: {
    h: 'What the estimates leave out',
    items: (x: X) => [
      'Family credits (spousal, dependant, caregiver); the Canada Groceries and Essentials Benefit (formerly the GST/HST credit), Canada Child Benefit, Canada workers benefit and other benefits; the repayment of Old Age Security or EI benefits at higher incomes.',
      `Low-income reductions in provinces other than Ontario, BC and PEI (in ${x.NL}, ${x.NS} and ${x.NB}, the calculators say so when your income is low enough for one to apply), and most provincial-only credits.`,
      'Your RRSP deduction limit (the most you can deduct, often called your room). It comes from last year’s earned income, so this year’s salary can’t give it. Enter the limit from your Notice of Assessment (the summary the CRA sends after you file) to cap the deduction. Otherwise, RRSP savings assume you have enough room.',
      `In the refund estimator: provincial age, pension, disability and medical credits are estimated with the federal amounts. Tuition is the federal credit plus Quebec’s ${x.qcTuition} credit; other provinces’ credits and amounts carried forward are left out. Donations use each government’s own rates, including Alberta’s ${x.abDonation} on the first ${x.donationBand}, and higher federal, BC and Quebec rates on income in the top bracket. Quebec’s band uses federal taxable income, an approximation. Gifts are capped at ${x.giftsCap} of net income. Also left out: non-eligible dividends, foreign tax credits and the alternative minimum tax. In Quebec, so are QPIP premiums on self-employment income and the Health Services Fund contribution on income other than employment income (up to ${x.qcHealthFundMax}).`,
      `Everything assumes one person with no spouse or partner, resident in one province on ${x.yearEnd}.`,
    ],
    after: 'For most employees this changes the result by little. Your Notice of Assessment is the final word.',
  },
  tests: {
    h: 'How we test it',
    p: (x: X) => `Every change must pass automated tests built from examples worked out by hand. Payroll maximums match those the CRA and Revenu Québec publish. Full tax is checked at ${x.testLow} and ${x.testHigh} in Ontario and ${x.testHigh} in Quebec. So are deductions that cross brackets, top marginal rates in Ontario (${x.onTop}), Quebec and Alberta, and each province rule above. A separate review checked the engine against CRA’s payroll formulas.`,
    contact: (x: X) => `Spotted something wrong? Email <a href="mailto:${x.email}">${x.email}</a> and we’ll check it against the source.`,
  },
};

export type Copy = typeof en;
