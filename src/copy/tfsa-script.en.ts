// What the TFSA room calculator writes in its answer (the inline script of src/pages/tfsa-calculator.astro,
// in the page's language), and the answer's first state, written by the page at build time. A separate
// file from ./tfsa.en.ts so the browser loads these lines only, not the page's questions. Figures come
// in already written out (fmt$ / formatter(lang)); years as numbers.

export const en = {
  /** An option of "Living in Canada". */
  sinceYear: (year: number) => `Since ${year}`,
  /** The summary line of the closed "Used a TFSA before?" fold. */
  recapIn: (amount: string) => `${amount} in`,
  recapOut: (amount: string) => `${amount} out`,
  label: (year: number) => `Your TFSA room for ${year}`,
  overLabel: (year: number) => `You’re over your TFSA limit for ${year}`,
  /** The phone results bar's label: the room, or how far over it. */
  peek: { room: 'TFSA room', over: 'Over your TFSA limit' },
  /** Until the birth year is known, in place of a figure. */
  ask: 'Add your birth year',
  subAsk: (first: number, total: string, year: number) => `Room is what you can put in. It starts the year you turn 18. The limits since ${first} add up to ${total} for ${year}.`,
  subYoung: (start: number) => `Room starts the year you turn 18. Your first room arrives in ${start}.`,
  /** `excessTax`: the tax on an excess, a month ("1%"). */
  subOver: (excessTax: string) => `You put in more than your room. The extra is taxed at ${excessTax} a month until you take it out or new room absorbs it.`,
  subRoom: (start: number) => `Your room started in ${start}. What a TFSA earns generally isn’t taxed in Canada.`,
  /** The January 1 line; `back` is this year's withdrawals, written out, or '' when there are none. */
  january: (nextYear: number, back: string) => `On January 1, ${nextYear}${back ? `, with this year’s ${back} back` : ''}`,
  overBy: (amount: string) => `over by ${amount}`,
  /** `n`: how many years of limits (1 or more). */
  limitsAdded: (from: number, to: number, n: number) => `Limits from ${from} to ${to}, added up (${n} ${n === 1 ? 'year' : 'years'})`,
  addedBack: 'Taken out in earlier years, added back',
  putIn: 'Everything you’ve put in',
  overIn: (year: number) => `Over the limit in ${year}`,
  roomIn: (year: number) => `Room you can use in ${year}`,
  /** The next-step card's title, and its title for someone who may not be old enough to sign yet. */
  nextTitle: 'Opening a TFSA',
  nextTitleYoung: 'A TFSA can be opened once you can sign a contract',
  nextNote: 'You need to be 18, or 19 in some provinces and territories.',
  /** The link under the answer to the next-step card. */
  nextLink: 'How a TFSA is opened: often a few minutes online.',
  nextLinkYoung: 'A TFSA can be opened once you can sign a contract (at 18 or 19, by province).',
  warn: (amount: string) => `The ${amount} you took out this year isn’t room until January 1. Put back sooner, it uses other room, or goes over if you have none.`,
  /** What a screen reader hears once the visitor stops typing: the answer's label and figure, and `more` (a sentence, or ''). */
  say: (label: string, value: string, more: string) => `${label}: ${value}.${more ? ` ${more}` : ''}`,
};

export type Copy = typeof en;
