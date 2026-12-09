// How we calculate (src/pages/methodology.astro, and /fr/methodologie/ in French). Every figure comes from
// the page through `x`, already written in the page's language: the tax year's parameters
// (src/lib/tax/params.ts), the rates the engine applies (src/lib/tax/engine.ts, refund.ts) and the test
// scenarios. Sources are named the way the CRA and Revenu Québec name them in each language.
// Entries with emphasis are HTML (the page renders them with set:html).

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
  workerMax: string;
  bcMax: string;
  mbFrom: string;
  mbTo: string;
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
}
type X = MethodologyArgs;

export const en = {
  title: (_x: X) => 'How We Calculate: Tax Methodology and Sources',
  description: (x: X) => `How MapleSavings calculates Canadian income tax for ${x.year}: sources, the order of the calculation, what is included and what isn't, and how we test it.`,
  h1: 'How we calculate',
  eyebrow: 'Methodology',
  intro: (x: X) => `Every MapleSavings calculator uses one shared tax engine. This page lists its sources, the steps it follows, what it models, what it leaves out and how we test it. Figures were last checked against official sources on ${x.ratesChecked}.`,
  sources: {
    h: 'Sources',
    items: (x: X) => [
      `<strong>Brackets and rates, ${x.firstYear} to ${x.year}:</strong> CRA “Canadian income tax rates for individuals” and, for Quebec, Revenu Québec.`,
      `<strong>Basic personal amounts and federal credit amounts:</strong> CRA TD1 forms for ${x.year} and the CRA payroll deductions tables (T4032).`,
      '<strong>CPP, CPP2 and EI:</strong> CRA contribution rate pages. <strong>QPP and QPIP:</strong> Revenu Québec rate tables.',
      `<strong>Ontario surtax, health premium and tax reduction:</strong> CRA T4032ON, January ${x.year}. <strong>Ontario LIFT credit:</strong> Ontario’s ${x.year} Fall Statement.`,
      `<strong>BC tax reduction:</strong> CRA T4032BC, January ${x.year}. <strong>Quebec deduction for workers:</strong> Revenu Québec.`,
      '<strong>RRSP and TFSA limits:</strong> CRA “MP, DB, RRSP, DPSP, ALDA, TFSA limits, YMPE and YAMPE”.',
    ],
  },
  steps: {
    h: 'How a calculation runs',
    items: (x: X) => [
      `<strong>Payroll.</strong> CPP or QPP on employment income from ${x.cppFrom} to ${x.cppTo} (${x.cppRate}, or ${x.qppRate} QPP in Quebec), CPP2 at ${x.cpp2Rate} up to ${x.cpp2To}, EI at ${x.eiRate} up to ${x.eiMax} (${x.eiQuebecRate} in Quebec) and QPIP at ${x.qpipRate} up to ${x.qpipMax} in Quebec.`,
      '<strong>Net income.</strong> Total income minus RRSP, FHSA and other deductions, minus the enhanced part of CPP/QPP and CPP2, which are deductions. Half of a capital gain is included.',
      `<strong>Federal tax.</strong> Brackets on taxable income, minus non-refundable credits at the lowest rate: the basic personal amount (${x.bpaMax}, reduced to ${x.bpaMin} between ${x.bpaFrom} and ${x.bpaTo}), the Canada employment amount (${x.employmentAmount}), and the base part of CPP/QPP, EI and QPIP. Quebec residents then get the ${x.abatement} abatement.`,
      '<strong>Provincial or territorial tax.</strong> Brackets, minus the basic personal amount and CPP and EI credits at the lowest rate, plus each province’s rules below.',
      `<strong>Savings and marginal rates.</strong> A contribution’s saving is the tax before it minus the tax after it, so bracket changes, surtaxes and phase-outs are counted. Marginal rates are measured the same way on the next ${x.step} of income.`,
    ],
  },
  provinces: {
    h: 'Province-specific rules included',
    items: (x: X) => [
      `<strong>${x.ON}:</strong> surtax (${x.surtaxLow} over ${x.surtaxLowOver} and ${x.surtaxHigh} over ${x.surtaxHighOver} of basic Ontario tax), Ontario Health Premium, Ontario tax reduction, LIFT credit (single filer).`,
      `<strong>${x.QC}:</strong> ${x.abatement} federal abatement, QPP and QPIP, deduction for workers (up to ${x.workerMax}), no provincial credits for QPP, EI or QPIP.`,
      `<strong>${x.BC}:</strong> BC tax reduction (up to ${x.bcMax}). <strong>${x.MB}:</strong> basic personal amount phase-out from ${x.mbFrom} to ${x.mbTo}. <strong>${x.YT}:</strong> basic personal amount phase-out matching the federal one, and the Canada employment amount. <strong>${x.PE}:</strong> low-income tax reduction for a single filer aged ${x.peiAge} or older (${x.peiBase}, plus ${x.peiSenior} at ${x.seniorAge} or older, less ${x.peiRate} of net income over ${x.peiOver}).`,
      '<strong>Order of credits:</strong> we follow the provincial 428 forms: non-refundable credits (including donations), then the Ontario surtax, then the dividend tax credit, then low-income reductions, then the Ontario Health Premium, which no credit can reduce.',
    ],
  },
  omitted: {
    h: 'What the estimates leave out',
    items: (x: X) => [
      'Spousal, dependant, caregiver and other family credits; the GST/HST credit, Canada Child Benefit, Canada workers benefit and other benefits; the repayment of Old Age Security or EI benefits at higher incomes.',
      'Low-income reductions in provinces other than Ontario, BC and PEI, and most provincial-only credits.',
      'Your RRSP deduction limit. New room comes from last year’s earned income, so we can’t work it out from this year’s salary. Enter the limit from your Notice of Assessment to cap the deduction; otherwise RRSP savings assume you have enough room.',
      `In the refund estimator: provincial age, pension, disability and medical credits are approximated with the federal amounts; tuition credits are federal plus Quebec’s ${x.qcTuition} credit (other provinces’ tuition credits and carry-forwards are not modelled); donation credits use each jurisdiction’s own rates, including Alberta’s ${x.abDonation} on the first ${x.donationBand} and the higher federal, BC and Quebec rates on income in the top bracket (Quebec’s band uses federal taxable income, an approximation), with gifts capped at ${x.giftsCap} of net income; non-eligible dividends, foreign tax credits, the alternative minimum tax and QPIP premiums on self-employment income in Quebec are not modelled.`,
      `Everything assumes one person filing alone, resident in one province on ${x.yearEnd}.`,
    ],
    after: 'For most employees these omissions change the result by little, but your Notice of Assessment is the final word.',
  },
  tests: {
    h: 'How we test it',
    p: (x: X) => `The engine has automated tests built from hand-calculated scenarios: payroll maximums against CRA and Revenu Québec published maximums, full tax at ${x.testLow} and ${x.testHigh} in Ontario and ${x.testHigh} in Quebec, deductions that cross brackets, top marginal rates in Ontario (${x.onTop}), Quebec and Alberta, and each province-specific rule above. A separate review checked the engine against CRA’s payroll formulas. Every change has to pass these tests before it ships.`,
    contact: 'Spotted something wrong? Email us and we’ll check it against the source.',
  },
};

export type Copy = typeof en;
