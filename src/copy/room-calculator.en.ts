// The words of "How much room do I have?" (src/components/RoomCalculator.astro), on the FHSA and RRSP
// calculators: the card at build time, and what its script writes in the browser. The French twin is
// ./room-calculator.fr.ts. No figure is typed here: amounts and rates arrive written in the page's
// language, years as numbers.

/** What the FHSA card's script says about the room it found (src/lib/fhsa.ts, fhsaRoom). */
export interface FhsaRoomWords {
  /** The yearly room and the lifetime limit, written out. */
  annual: string;
  lifetime: string;
  year: number;
  /** Room carried forward from last year, or null when there is none. */
  carry: string | null;
  /** The lifetime limit holds the room below the yearly room plus the carry-forward. */
  capped: boolean;
  /** The lifetime limit left. */
  left: string;
}

/** What the RRSP card's script says about the limit it estimated. */
export interface RrspRoomWords {
  fresh: string;
  /** The share of last year's earned income that becomes room ("18%"), and the year's dollar limit. */
  share: string;
  max: string;
  earned: string;
  /** A pension adjustment was entered. */
  pa: boolean;
  unused: string;
}

export const en = {
  fhsa: {
    h: 'How much room does your FHSA have?',
    lede: (annual: string, carry: string) => `Room starts the year you open your first FHSA: ${annual} a year, and unused room carries forward, but only up to ${carry}.`,
    form: 'Your FHSA so far',
    opened: 'Year you opened your first FHSA',
    notYet: (y: number) => `${y} (or not opened yet)`,
    yearsHint: 'For each year, add up what you contributed plus anything you transferred in from an RRSP.',
    putIn: (y: number) => `Put in during ${y}`,
    shortcut: 'Shortcut: CRA My Account shows your exact FHSA participation room.',
    /** Around the year: "Your 2026 FHSA room". */
    out: ['Your ', ' FHSA room'] as [string, string],
    reached: (lifetime: string) => `You have reached the ${lifetime} lifetime limit.`,
    detail: (w: FhsaRoomWords) => `${w.annual} for ${w.year}${w.carry ? ` + ${w.carry} carried forward` : ''}${w.capped ? ' (capped by your lifetime limit)' : ''}. ${w.left} of your ${w.lifetime} lifetime limit is left.`,
    /** Added after the detail when a year's deposits went over that year's room. Starts with a space. */
    excess: (year: number, amount: string, penalty: string) => ` Your ${year} deposits were ${amount} over that year’s room. We assume it’s still in the account, which lowers this year’s room; if you withdrew it, your room is higher. An over-contribution is taxed at ${penalty} a month until it’s fixed, so check CRA My Account.`,
  },
  rrsp: {
    h: 'What is your RRSP deduction limit?',
    lede: 'It comes from what you earned last year, so this year’s salary can’t tell you. Your Notice of Assessment has the exact figure; this is the estimate.',
    form: 'Last year’s income',
    earned: (y: number) => `What you earned in ${y}`,
    earnedHint: 'salary, self-employment, rental',
    earnedPlaceholder: (n: string) => `For example ${n}`,
    unused: 'Unused room carried forward',
    unusedHint: (y: number) => `on your ${y} Notice of Assessment`,
    pa: (y: number) => `${y} pension adjustment`,
    paHint: 'box 52 of your T4, if you have a workplace pension',
    out: (y: number) => `Your estimated ${y} RRSP limit`,
    empty: 'Add last year’s income',
    use: 'Use this limit in the calculator',
    emptyDetail: (share: string, max: string) => `New room is ${share} of what you earned last year, up to ${max}, plus room you haven’t used.`,
    detail: (w: RrspRoomWords) => `${w.fresh} of new room (${w.share} of ${w.earned}, up to ${w.max}${w.pa ? ', minus your pension adjustment' : ''}) plus ${w.unused} carried forward. Your Notice of Assessment has the exact figure.`,
  },
};

export type Copy = typeof en;
