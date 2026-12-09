import type { Province } from './tax/engine';

/** Province-specific rules the calculator models, written for the 2026 tax year. Facts only. */
export const PROVINCE_NOTES: Record<Province, { intro: string; notes: string[] }> = {
  AB: {
    intro: 'Alberta has the highest basic personal amount of any province ($22,769 for 2026) and an 8% bracket on the first $61,200 of income, added in 2025.',
    notes: ['The 8% bracket applies to taxable income up to $61,200; the next bracket is 10%.', 'Alberta credits, including the basic personal amount, are calculated at 8%, the lowest rate.'],
  },
  BC: {
    intro: 'British Columbia’s lowest rate rose from 5.06% to 5.60% for 2026, and its top rate of 20.5% starts above $265,545.',
    notes: ['The BC tax reduction (up to $690 for 2026) lowers tax for modest incomes. It shrinks by 3.56% of net income over $25,570, so in that range each RRSP dollar saves an extra 3.56¢.', 'BC has seven brackets, the most of any province after Newfoundland and Labrador.'],
  },
  MB: {
    intro: 'Manitoba’s brackets stay at $47,000 and $100,000 for 2026: Manitoba stopped indexing them, and its basic personal amount, from 2025.',
    notes: ['From 2025, Manitoba’s basic personal amount ($15,780) shrinks for net income between $200,000 and $400,000, which raises the marginal rate in that range.'],
  },
  NB: {
    intro: 'New Brunswick taxes income in four brackets from 9.4% to 19.5% for 2026, with a basic personal amount of $13,664.',
    notes: ['Credits are calculated at 9.4%, New Brunswick’s lowest rate.'],
  },
  NL: {
    intro: 'Newfoundland and Labrador has eight brackets, from 8.7% up to 21.8% on income above $1,141,275.',
    notes: ['The basic personal amount is $13,094 for 2026.'],
  },
  NS: {
    intro: 'Nova Scotia began indexing its brackets and basic personal amount in 2025. For 2026 the first bracket ends at $30,995 and the top rate of 21% starts above $157,124.',
    notes: ['Nova Scotia’s second bracket rate of 14.95% starts at a lower income than most provinces, so middle incomes reach a high marginal rate earlier.'],
  },
  NT: {
    intro: 'The Northwest Territories has four brackets from 5.9% to 14.05% for 2026 and a basic personal amount of $18,198.',
    notes: ['Credits are calculated at 5.9%, the lowest territorial rate.'],
  },
  NU: {
    intro: 'Nunavut has the lowest territorial rates in Canada for 2026: 4% to 11.5%, with a basic personal amount of $19,659.',
    notes: ['Because Nunavut’s rates are low, most of an RRSP or FHSA saving in Nunavut comes from the federal side.'],
  },
  ON: {
    intro: 'Ontario’s rates look low on paper, from 5.05% to 13.16%, but the Ontario surtax, the Ontario Health Premium and the LIFT credit change what each extra dollar costs you.',
    notes: [
      'The surtax adds 20% of basic Ontario tax over $5,818 and 36% over $7,446 for 2026, which turns the 13.16% top rate into 20.53%.',
      'The Ontario Health Premium rises in steps up to $900, based on taxable income. A deduction that moves you down a step saves part of the premium too.',
      'The LIFT credit (up to $875) shrinks by 5% of net income over $32,500, so between about $32,500 and $50,000 each RRSP dollar saves an extra 5¢.',
    ],
  },
  PE: {
    intro: 'Prince Edward Island taxes income in six brackets from 9.5% to 20% for 2026, with a basic personal amount of $15,000.',
    notes: ['PEI’s 19% bracket starts at $142,520 and its 20% top bracket above $200,000.'],
  },
  QC: {
    intro: 'Quebec residents file a separate provincial return with Revenu Québec. For 2026 the Quebec rates run from 14% to 25.75%, and federal tax is cut by the 16.5% Quebec abatement.',
    notes: [
      'Quebec employees pay QPP (6.30% for 2026) instead of CPP, a lower EI rate (1.30%) and QPIP premiums (0.430%).',
      'The deduction for workers (6% of employment income, up to $1,450 for 2026) lowers Quebec taxable income only.',
      'RRSP and FHSA deductions reduce both your federal and your Quebec taxable income.',
    ],
  },
  SK: {
    intro: 'Saskatchewan has three brackets for 2026: 10.5%, 12.5% and 14.5%, with a basic personal amount of $20,381.',
    notes: ['Saskatchewan’s top rate of 14.5% starts above $155,805.'],
  },
  YT: {
    intro: 'Yukon’s brackets follow the federal thresholds, and its basic personal amount ($16,452 for 2026) phases out at high incomes exactly like the federal one.',
    notes: ['Yukon also gives a Canada employment amount credit at 6.4%.', 'Income between $181,440 and $500,000 is taxed at 12.8% in Yukon, and income above $500,000 at 15%.'],
  },
};
