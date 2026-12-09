// What the investment growth calculator writes as the visitor changes the plan (the inline script of
// src/pages/investment-calculator.astro, in the page's language), the answer's first state written by the
// page at build time. A separate file from ./invest.en.ts so the browser loads these lines only. Figures
// come in already written out. The length of time the answer spells out is ./invest-duration.en.ts.
import type { Mode } from '../lib/invest';

export const en = {
  /** The question being answered, as the closed "Work backwards from a goal" fold names it. */
  modeNames: { endamount: 'What it grows to', contributeamount: 'How much to put in', investlength: 'How long it takes', returnrate: 'The return you’d need', startingamount: 'What to start with' } as Record<Mode, string>,
  workingOut: (name: string) => `Working out: ${name.toLowerCase()}`,
  /** What the closed "More options" fold says was changed. `option`: the text of the chosen compounding option. */
  addedEveryYear: 'Added every year',
  compounding: (option: string) => `Compounding ${option.toLowerCase()}`,
  addedAtStart: 'Added at the start',
  /** After "What you add". */
  each: { month: 'each month', year: 'each year' },
  notReachableLabel: 'Not reachable with these numbers',
  outOfReach: 'Out of reach',
  tryLabel: 'Try',
  tryValue: 'more years, a bigger amount or a higher return',
  balanceAfter: (years: number) => `Balance after ${years} years`,
  putInLabel: (monthly: boolean) => `What to put in, ${monthly ? 'a month' : 'a year'}`,
  startLabel: 'What to start with',
  returnLabel: 'Yearly return you’d need',
  noneNeeded: 'None needed',
  timeLabel: 'Time to reach your goal',
  alreadyThere: 'Already there',
  /** The last line of the sum, by question. */
  total: { balance: 'Balance', noGrowth: 'What you’d have with no growth', today: 'What you have today', reached: 'Your goal, reached' },
  /** The lines of the sum, and the chart's legend. */
  started: 'What you started with',
  added: 'What you added',
  growth: 'Growth',
  /** A chart bar's tooltip. */
  bar: (year: number, balance: string) => `Year ${year}: ${balance}`,
};

export type Copy = typeof en;
