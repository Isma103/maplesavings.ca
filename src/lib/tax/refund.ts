// Fuller T1-style estimate for the refund estimator, built on the core engine.
// Federal credit amounts (2026 from CRA TD1-26; medical threshold $2,890) and eligible-dividend
// tax credit rates (gross-up 38%; federal 15.0198%; provincial rates for 2022-2026 per TaxTips.ca).
// Provincial age, pension, disability and medical credits are approximated with the federal
// amounts at each province's lowest rate. Tuition: federal, plus Quebec's 8% credit; other provinces'
// tuition credits are not modelled. Donation rates: CRA 428 forms 2024-2025, BC/PEI/AB 2026 budgets
// (checked 2026-12-01); Quebec 20/24/25.75% still to confirm against Revenu Québec line 395.
// Credits are applied inside calculateTax in the order of the 428 forms. See /methodology/.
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

/** Donation credit on gifts over $200 (the first $200 uses the lowest bracket rate unless overridden). */
const DONATION_OVER_200: Record<Province, number> = {
  AB: 0.21, BC: 0.168, MB: 0.174, NB: 0.1795, NL: 0.218, NS: 0.21, NT: 0.1405, NU: 0.115,
  ON: 0.1116, PE: 0.2, QC: 0.24, SK: 0.145, YT: 0.128,
};
const DONATION_FIRST_200: Partial<Record<Province, number>> = { AB: 0.6, QC: 0.2 };
const PEI_DONATION_OVER_200: Record<Year, number> = { 2024: 0.1875, 2025: 0.19, 2026: 0.2 };
/** Higher rate on the part of gifts over $200 that matches taxable income in the top bracket */
const DONATION_TOP: Partial<Record<Province, number>> = { BC: 0.205, QC: 0.2575 };

/** Credit (as tax) for gifts `d`; `top` applies to min(gifts over $200, taxable income above `topFrom`). */
function donationCredit(d: number, first: number, over: number, top: number | null, topFrom: number, taxable: number) {
  const g = Math.max(0, d);
  const excess = Math.max(0, g - 200);
  const topPart = top === null ? 0 : Math.min(excess, Math.max(0, taxable - topFrom));
  return Math.min(g, 200) * first + topPart * (top ?? 0) + (excess - topPart) * over;
}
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
  const seBaseHalf = sePens * (rate - enh); // employee-equivalent half: a federal credit (and a provincial one outside Quebec)
  const seDeduction = sePens * (rate - enh) + sePens * enh * 2 + seCpp2Base * p.cpp.cpp2Rate * 2; // employer half + enhanced + CPP2
  const selfEmployedCpp = sePens * rate * 2 + seCpp2Base * p.cpp.cpp2Rate * 2;

  const grossedUp = Math.max(0, i.eligibleDividends) * GROSS_UP;
  const other = i.pension + i.governmentBenefits + i.rrspWithdrawals + i.interestOther + i.rental + se + grossedUp;
  const deductions = i.rrsp + i.fhsa + i.otherDeductions + seDeduction;

  // Net income needed for income-tested credits: run once without them.
  // Quebec's deduction for workers counts net self-employment income too (Revenu Québec line 201; S2-T01).
  const base = { year: i.year, province: i.province, employmentIncome: emp, otherIncome: other, capitalGains: i.capitalGains, deductions, quebecWorkIncome: emp + se };
  const net = calculateTax(base).netIncome;

  const ageAmt = i.age65 ? Math.max(0, c.age - 0.15 * Math.max(0, net - c.ageThreshold)) : 0;
  const medAmt = Math.max(0, i.medical - Math.min(0.03 * net, c.medicalThreshold));
  const shared = ageAmt + Math.min(i.pension, c.pensionMax) + (i.disability ? c.disability : 0) + medAmt;
  // The base QPP on self-employment is a federal credit only: Quebec gives no credit for it, as for an employee's
  // QPP, EI and QPIP (CFFP Sherbrooke, "Cotisations RRQ, RQAP et AE"; /methodology/). Audit 2026-12-08, S2-T01.
  const fedShared = shared + seBaseHalf;
  const provShared = qc ? shared : shared + seBaseHalf;
  const first = calculateTax(base);

  // Donations (federal: 14% / 29%, 33% on the part matching income in the top bracket)
  const fedB = BRACKETS[i.year].federal.brackets, provB = BRACKETS[i.year][i.province].brackets;
  const taxable = first.taxableIncome;
  const gifts = Math.min(Math.max(0, i.donations), 0.75 * net); // Schedule 9: up to 75% of net income
  const fedDon = donationCredit(gifts, fedB[0][1], 0.29, 0.33, fedB[fedB.length - 1][0], taxable);
  const provTop = DONATION_TOP[i.province];
  const provDon = donationCredit(
    gifts,
    DONATION_FIRST_200[i.province] ?? provB[0][1],
    i.province === 'PE' ? PEI_DONATION_OVER_200[i.year] : DONATION_OVER_200[i.province],
    provTop ?? null,
    provB[provB.length - 1][0],
    taxable,
  );
  // Quebec tuition: a separate 8% non-refundable credit (unused amounts carry forward; not modelled)
  const qcTuition = qc && i.tuition > 100 ? 0.08 * i.tuition : 0;

  const tax = calculateTax({
    ...base,
    age65: i.age65,
    extraFederalCreditAmounts: fedShared + Math.max(0, i.tuition),
    extraProvincialCreditAmounts: provShared,
    federalCreditTax: fedDon,
    provincialCreditTax: provDon + qcTuition,
    federalDividendCredit: grossedUp * DTC_FED,
    provincialDividendCredit: grossedUp * DTC_PROV[i.province],
  });
  const fedNet = tax.federal.net;
  const provNet = tax.provincial.net;
  const incomeTax = fedNet + provNet;
  const totalOwed = incomeTax + selfEmployedCpp;
  return {
    tax, incomeTax, federalTax: fedNet, provincialTax: provNet, selfEmployedCpp,
    dividendCredit: tax.federal.dividendCredit + tax.provincial.dividendCredit,
    otherCredits: fedDon * (qc ? 1 - p.federal.quebecAbatement : 1) + provDon + qcTuition,
    refund: i.withheld - totalOwed,
  };
}

/** Payroll on employment, re-exported for the UI breakdown */
export { payroll };
