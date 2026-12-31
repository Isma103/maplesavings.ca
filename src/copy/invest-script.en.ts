// What the investment growth calculator writes as the visitor changes the plan (the inline script of
// src/pages/investment-calculator.astro, in the page's language), the answer's first state written by the
// page at build time. A separate file from ./invest.en.ts so the browser loads these lines only. Figures
// come in already written out. The length of time the answer spells out is ./invest-duration.en.ts.
import type { Mode } from '../lib/invest';

export const en = {
  /** The question being answered, as the closed "Work backwards from a goal" fold names it. */
  modeNames: { endamount: 'What it could grow to', contributeamount: 'How much to put in', investlength: 'How long it takes', returnrate: 'The return you’d need', startingamount: 'What to start with' } as Record<Mode, string>,
  workingOut: (name: string) => `Working out: ${name.toLowerCase()}`,
  /** Beside "Your figures" once the visitor has changed the plan: the example line's words (./invest.en.ts,
   *  exampleLine) with their figures, already written out. */
  yours: (e: { start: string; add: string; perMonth: boolean; rate: string; years: number }) => `${e.start} to start, ${e.add} ${e.perMonth ? 'a month' : 'a year'}, ${e.rate} a year for ${e.years} ${e.years === 1 ? 'year' : 'years'}.`,
  /** What the closed "More options" fold says was changed. `option`: the text of the chosen compounding option. */
  addedEveryYear: 'Added every year',
  compounding: (option: string) => `Compounding ${option.toLowerCase()}`,
  addedAtStart: 'Added at the start',
  /** After "What you add". */
  each: { month: 'each month', year: 'each year' },
  notReachableLabel: 'Not reachable with these numbers',
  outOfReach: 'Out of reach',
  tryLabel: 'Try',
  /** "a higher rate": the visitor's own assumption, never advice to look for a higher return. */
  tryValue: 'more years, a bigger amount or a higher rate',
  balanceAfter: (years: number) => `Balance after ${years} ${years === 1 ? 'year' : 'years'}`,
  putInLabel: (monthly: boolean) => `What to put in, ${monthly ? 'a month' : 'a year'}`,
  startLabel: 'What to start with',
  returnLabel: 'Yearly return you’d need',
  noneNeeded: 'None needed',
  timeLabel: 'Time to reach your goal',
  alreadyThere: 'Already there',
  /** The phone results bar's label, by question: short, beside its button. */
  peek: {
    after: (years: number) => `After ${years} ${years === 1 ? 'year' : 'years'}`,
    putIn: (monthly: boolean): string => (monthly ? 'To add each month' : 'To add each year'),
    start: 'To start with', rate: 'Return needed', time: 'Time needed', none: 'These numbers',
  },
  /** The last line of the sum, by question. */
  total: { balance: 'Balance', noGrowth: 'What you’d have with no growth', today: 'What you have today', reached: 'Your goal, reached' },
  /** The lines of the sum, and the chart's legend. */
  started: 'What you started with',
  added: 'What you added',
  growth: 'Growth',
  /** A chart bar's tooltip. */
  bar: (year: number, balance: string) => `Year ${year}: ${balance}`,
  /** What a screen reader says the sliders are set to (aria-valuetext): "6% a year", "25 years". */
  rateValue: (pct: string) => `${pct} a year`,
  yearsValue: (n: number) => `${n} ${n === 1 ? 'year' : 'years'}`,
  /** What a screen reader hears once the visitor stops changing things: the answer's label and figure, and `more` (a sentence, or ''). */
  say: (label: string, value: string, more: string) => `${label}: ${value}.${more ? ` ${more}` : ''}`,
};

export type Copy = typeof en;
