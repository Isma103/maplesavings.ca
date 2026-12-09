// The words of "How much room do I have?" (src/components/RoomCalculator.astro), on the FHSA and RRSP
// calculators: the card at build time, and what its script writes in the browser. The French twin is
// ./room-calculator.fr.ts. No figure is typed here: amounts and rates arrive written in the page's
// language, years as numbers.
import { CRA_LINKS } from './cra-links';

/** What the FHSA card's script says about the room it found (src/lib/fhsa.ts, fhsaRoom). */
export interface FhsaRoomWords {
  /** The yearly room and the lifetime limit, written out. */
  annual: string;
  lifetime: string;
  year: number;
  /** Room carried forward from last year, or null when there is none. */
  carry: string | null;
  /** Why the room is below the yearly room plus the carry-forward: the lifetime limit, or an earlier
   *  over-contribution still in the account (src/lib/fhsa.ts, fhsaYear().limitedBy). */
  cause: 'lifetime' | 'excess' | null;
  /** What was already put in during `year`, or null when nothing was. */
  put: string | null;
  /** The lifetime limit left, after `put`. */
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
    lede: (annual: string, carry: string) => `Room (how much you’re allowed to put in) starts the year you open your first FHSA: ${annual} a year, and unused room carries forward, but only up to ${carry}.`,
    form: 'Your FHSA so far',
    opened: 'Year you opened your first FHSA',
    notYet: (y: number) => `${y} (or not opened yet)`,
    yearsHint: 'For each year, add up what you contributed plus anything you transferred in from an RRSP.',
    putIn: (y: number) => `Put in during ${y}`,
    /** The year the card answers for: what is in already counts against its room. */
    putInSoFar: (y: number) => `Put in so far in ${y}`,
    /** HTML. */
    shortcut: `Shortcut: <a href="${CRA_LINKS.en.login}">CRA My Account</a>, the CRA’s online account, shows your exact FHSA room (the CRA calls it “participation room”).`,
    out: (y: number) => `Your ${y} FHSA room`,
    /** Once something was put in during the year. */
    outLeft: (y: number) => `Room left for ${y}`,
    reached: (lifetime: string) => `You have reached the ${lifetime} lifetime limit.`,
    detail: (w: FhsaRoomWords) => `${w.annual} for ${w.year}${w.carry ? ` + ${w.carry} carried forward` : ''}${w.cause === 'lifetime' ? ' (capped by your lifetime limit)' : w.cause === 'excess' ? ' (lowered by an earlier over-contribution)' : ''}${w.put ? `, minus the ${w.put} you’ve put in so far` : ''}. ${w.left} of your ${w.lifetime} lifetime limit is left.`,
    /** Added after the detail when this year's deposits are over this year's room. Starts with a space. */
    over: (year: number, amount: string, penalty: string) => ` That’s ${amount} more than your ${year} room. An over-contribution is taxed at ${penalty} a month until it’s fixed, so check CRA My Account.`,
    /** Added after the detail when a year's deposits went over that year's room. Starts with a space. */
    excess: (year: number, amount: string, penalty: string) => ` Your ${year} deposits were ${amount} over that year’s room. We assume it’s still in the account, which lowers this year’s room; if you withdrew it, your room is higher. An over-contribution is taxed at ${penalty} a month until it’s fixed, so check CRA My Account.`,
  },
  rrsp: {
    h: 'What is your RRSP deduction limit?',
    lede: 'It’s the most you can deduct from your income for RRSP deposits this year. It comes from what you earned last year, so this year’s salary can’t tell you. Your Notice of Assessment (the summary the CRA sends after you file) has the exact figure; this is the estimate.',
    form: 'Last year’s income',
    earned: (y: number) => `What you earned in ${y}`,
    earnedHint: 'salary, self-employment, rental',
    earnedPlaceholder: (n: string) => `For example ${n}`,
    /** Not the deduction limit itself, which already counts last year's earnings (audit S2-T10). */
    unused: (y: number) => `Unused room at the end of ${y}`,
    unusedHint: (y: number) => `a line on your ${y} Notice of Assessment`,
    unusedNote: (next: number) => `Already have your ${next} RRSP deduction limit from that notice? That figure is your answer.`,
    pa: (y: number) => `${y} pension adjustment`,
    paHint: 'box 52 of your T4, if you have a workplace pension',
    out: (y: number) => `Your estimated ${y} RRSP limit`,
    empty: 'Add last year’s income',
    use: 'Use this limit in the calculator',
    emptyDetail: (share: string, max: string) => `New room is ${share} of what you earned last year, up to ${max}, plus room you haven’t used.`,
    detail: (w: RrspRoomWords) => `${w.fresh} of new room (${w.share} of ${w.earned}, up to ${w.max}${w.pa ? ', minus your pension adjustment' : ''}) plus ${w.unused} carried forward. Your Notice of Assessment has the exact figure.`,
  },
  /** The one sentence screen readers hear once the visitor stops typing: the card's label and its figure. */
  live: (label: string, amount: string) => `${label}: ${amount}.`,
};

export type Copy = typeof en;
