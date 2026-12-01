// Fuller T1-style estimate for the refund estimator, built on the core engine.
// Federal credit amounts (2026 from CRA TD1-26; medical threshold $2,890) and eligible-dividend
// tax credit rates (gross-up 38%; federal 15.0198%; provincial rates for 2022-2026 per TaxTips.ca).
// Provincial age, pension, disability and medical credits are approximated with the federal
// amounts at each province's lowest rate; tuition is federal only. See /methodology/.
import { BRACKETS } from './brackets';
import { calculateTax, payroll, type Province, type TaxResult } from './engine';
import { PARAMS, type Year } from './params';

export const CREDIT_AMOUNTS: Record<Year, { age: number; ageThreshold: number; pensionMax: number; disability: number; medicalThreshold: number }> = {
  2024: { age: 8790, ageThreshold: 44325, pensionMax: 2000, disability: 9872, medicalThreshold: 2759 },
  2025: { age: 9028, ageThreshold: 45522, pensionMax: 2000, disability: 10138, medicalThreshold: 2834 },
  2026: { age: 9208, ageThreshold: 46432, pensionMax: 2000, disability: 10341, medicalThreshold: 2890 },
};

const DTC_PROV: Record<Province, number> = {
  AB: 0.0812, BC: 0.12, MB: 0.08, NB: 0.14, NL: 0.063, NS: 0.0885, NT: 0.115, NU: 0.0551,
  ON: 0.1, PE: 0.105, QC: 0.117, SK: 0.11, YT: 0.1202,
};
const DTC_FED = 0.150198;
const GROSS_UP = 1.38;

export interface RefundInput {
  year: Year;
  province: Province;
  employment: number;
  selfEmployment: number;
  pension: number; // eligible for the pension income amount
  governmentBenefits: number; // CPP/QPP, OAS, EI benefits
  rrspWithdrawals: number;
  interestOther: number; // interest, foreign income, other
  rental: number;
  eligibleDividends: number; // actual amount received
  capitalGains: number; // full gain
  rrsp: number;
  fhsa: number;
  otherDeductions: number; // union dues, child care, moving
  age65: boolean;
  disability: boolean;
  tuition: number;
  medical: number;
  donations: number;
  withheld: number; // income tax deducted (box 22 and similar)
}

export interface RefundResult {
  tax: TaxResult;
  incomeTax: number;
  federalTax: number;
  provincialTax: number;
  selfEmployedCpp: number;
  dividendCredit: number;
  otherCredits: number;
  refund: number; // positive = refund, negative = balance owing
}

export function estimateRefund(i: RefundInput): RefundResult {
  const p = PARAMS[i.year];
  const c = CREDIT_AMOUNTS[i.year];
  const qc = i.province === 'QC';

  // Self-employed CPP/QPP: both halves on earnings above what employment already covered
  const emp = Math.max(0, i.employment), se = Math.max(0, i.selfEmployment);
  const rate = qc ? p.qpp.rate : p.cpp.rate, enh = qc ? p.qpp.enhancedRate : p.cpp.enhancedRate;
  const pensionable = (x: number) => Math.max(0, Math.min(x, p.cpp.ympe) - p.cpp.exemption);
  const sePens = pensionable(emp + se) - pensionable(emp);
  const seCpp2Base = Math.max(0, Math.min(emp + se, p.cpp.yampe) - Math.max(emp, p.cpp.ympe));
  const seBaseHalf = sePens * (rate - enh); // employee-equivalent half: a credit
  const seDeduction = sePens * (rate - enh) + sePens * enh * 2 + seCpp2Base * p.cpp.cpp2Rate * 2; // employer half + enhanced + CPP2
  const selfEmployedCpp = sePens * rate * 2 + seCpp2Base * p.cpp.cpp2Rate * 2;

  const grossedUp = Math.max(0, i.eligibleDividends) * GROSS_UP;
  const other = i.pension + i.governmentBenefits + i.rrspWithdrawals + i.interestOther + i.rental + se + grossedUp;
  const deductions = i.rrsp + i.fhsa + i.otherDeductions + seDeduction;

  // Net income needed for income-tested credits: run once without them
  const base = { year: i.year, province: i.province, employmentIncome: emp, otherIncome: other, capitalGains: i.capitalGains, deductions };
  const net = calculateTax(base).netIncome;

  const ageAmt = i.age65 ? Math.max(0, c.age - 0.15 * Math.max(0, net - c.ageThreshold)) : 0;
  const medAmt = Math.max(0, i.medical - Math.min(0.03 * net, c.medicalThreshold));
  const shared = ageAmt + Math.min(i.pension, c.pensionMax) + (i.disability ? c.disability : 0) + medAmt + seBaseHalf;
  const tax = calculateTax({ ...base, extraFederalCreditAmounts: shared + Math.max(0, i.tuition), extraProvincialCreditAmounts: shared });

  // Donations: first $200 at the lowest rate, the rest at 29% federally (33% on income in the top
  // bracket) and at the province's top rate (an approximation; some provinces use other rates)
  const fedB = BRACKETS[i.year].federal.brackets, provB = BRACKETS[i.year][i.province].brackets;
  const d = Math.max(0, i.donations);
  const topFed = tax.taxableIncome > fedB[fedB.length - 1][0] ? 0.33 : 0.29;
  let fedDon = Math.min(d, 200) * fedB[0][1] + Math.max(0, d - 200) * topFed;
  let provDon = Math.min(d, 200) * provB[0][1] + Math.max(0, d - 200) * provB[provB.length - 1][1];

  // Dividend tax credits (non-refundable)
  let fedDtc = grossedUp * DTC_FED, provDtc = grossedUp * DTC_PROV[i.province];
  if (qc) { fedDon *= 1 - p.federal.quebecAbatement; fedDtc *= 1 - p.federal.quebecAbatement; }
  const fedNet = Math.max(0, tax.federal.net - fedDon - fedDtc);
  const provNet = Math.max(0, tax.provincial.net - provDon - provDtc);
  const incomeTax = fedNet + provNet;
  const totalOwed = incomeTax + selfEmployedCpp;
  return {
    tax, incomeTax, federalTax: fedNet, provincialTax: provNet, selfEmployedCpp,
    dividendCredit: fedDtc + provDtc,
    otherCredits: fedDon + provDon,
    refund: i.withheld - totalOwed,
  };
}

/** Payroll on employment, re-exported for the UI breakdown */
export { payroll };
