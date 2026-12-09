// The take-home pay calculator's answer (src/pages/take-home-pay.astro, and /fr/salaire-net/), worked out by one
// function: at build time for the example the page's HTML shows, and in the browser on every change. The two
// can't differ, so the figures a crawler reads are the ones a visitor sees before typing (TS-01, 2026-12-09).
import { calculateTax, marginalRate, type Province } from './tax/engine';
import type { Year } from './tax/params';

export interface TakeHome {
  /** The salary, and the RRSP deposit that comes off it (never more than the salary). */
  salary: number;
  put: number;
  /** Each line rounded once to the dollar, so the pay stub always adds up: net = salary − the lines − put. */
  fed: number;
  prov: number;
  /** CPP or QPP, with the second contribution (CPP2 or QPP2). */
  cpp: number;
  ei: number;
  /** Quebec only; 0 elsewhere. */
  qpip: number;
  net: number;
  /** Take-home pay over the year's pay periods (rounded when written). */
  monthly: number;
  biweekly: number;
  semimonthly: number;
  weekly: number;
  /** Income tax (federal + provincial) and payroll contributions, from the rounded lines. */
  tax: number;
  payroll: number;
  /** The share of the salary deducted (0 when there is no salary), and the marginal rate on the next dollar. */
  avg: number;
  marg: number;
  /** Quebec's plans (QPP, QPIP), and a second pension contribution (pay above the first ceiling). */
  quebec: boolean;
  second: boolean;
  /** Net income, for the note on the low-income reductions the engine leaves out. */
  netIncome: number;
  /** The coloured bar's four parts, as shares of the salary in percent (all 0 when there is no salary). */
  bar: { net: number; fed: number; prov: number; pay: number };
}

export function takeHome(year: Year, province: Province, salary: number, rrsp = 0): TakeHome {
  const put = Math.min(Math.max(0, rrsp), salary);
  const input = { year, province, employmentIncome: salary, deductions: put };
  const r = calculateTax(input);
  const pay = r.payroll;
  const fed = Math.round(r.federal.net), prov = Math.round(r.provincial.net);
  const cpp = Math.round(pay.cppBase + pay.cppEnhanced + pay.cpp2), ei = Math.round(pay.ei), qpip = Math.round(pay.qpip);
  const net = Math.max(0, Math.round(salary) - fed - prov - cpp - ei - qpip - Math.round(put));
  const tot = salary || 1;
  const share = (v: number) => (Math.max(0, v) / tot) * 100;
  return {
    salary, put, fed, prov, cpp, ei, qpip, net,
    monthly: net / 12, biweekly: net / 26, semimonthly: net / 24, weekly: net / 52,
    tax: fed + prov, payroll: cpp + ei + qpip,
    avg: salary ? (fed + prov + cpp + ei + qpip) / salary : 0,
    marg: marginalRate({ ...input, otherIncome: 0 }),
    quebec: province === 'QC', second: Math.round(pay.cpp2) > 0,
    netIncome: r.netIncome,
    bar: { net: share(net + put), fed: share(fed), prov: share(prov), pay: share(cpp + ei + qpip) },
  };
}

/** The take-home page's tables (search wave 2, item 11): common salaries, in the four provinces most visitors
 *  live in, in the order each language lists them. tests/take-home-tables.test.ts pins every figure to takeHome(). */
export const COMMON_SALARIES = [40000, 50000, 60000, 70000, 80000, 90000, 100000, 120000, 150000] as const;
export const TABLE_PROVINCES = { en: ['ON', 'QC', 'BC', 'AB'], fr: ['QC', 'ON', 'BC', 'AB'] } as const satisfies Record<'en' | 'fr', readonly Province[]>;

/** Take-home pay for each common salary in each of `provinces`: the year's figure and every two weeks. */
export function salaryTable(year: Year, provinces: readonly Province[]) {
  return COMMON_SALARIES.map((salary) => ({
    salary,
    cells: provinces.map((province) => {
      const v = takeHome(year, province, salary);
      return { province, net: v.net, biweekly: v.biweekly };
    }),
  }));
}

/** Each common salary in one province, line by line: every line rounded once, so net = salary − the lines. */
export function breakdownTable(year: Year, province: Province) {
  return COMMON_SALARIES.map((salary) => takeHome(year, province, salary));
}
