// The words of the planner's markup (src/components/Planner.astro): the sentence in the hero card, and the
// labels, notes and links of the plan section under it. The plan's own sentences (what to open, the sum,
// the route, the growth picture) are in ./plan-view.en.ts. French twin: ./planner.fr.ts.
// Figures come in as arguments, already written in the page's language.
import { PROVINCE_NAMES, type Province } from '../lib/tax/engine';

export const en = {
  card: {
    label: 'Your savings plan, from one sentence',
    form: 'About you, in one sentence',
    /** The sentence, in order: I earn [income] a year in [province] and can put aside [amount] [a month] for [goal]. */
    earn: 'I earn',
    incomeLabel: 'Your income for the year, before tax',
    yearIn: 'a year in',
    provinceLabel: 'Province or territory',
    /** A province as the sentence names it. */
    province: (p: Province) => PROVINCE_NAMES[p],
    putAside: 'and can put aside',
    amountLabel: 'How much you can put aside',
    cadenceLabel: 'How often',
    cadence: { month: 'a month', year: 'a year' },
    for: 'for',
    goalLabel: 'What you are saving for',
    goals: { home: 'a first home', retire: 'retirement', flex: 'anything else' },
    /** Widths of the words before the script measures them, so nothing moves when it does. */
    widths: { income: '3.35em', province: '4.3em', amount: '1.75em', cadence: '4.6em', goal: '6.2em', owned: '4.9em' },
    /** Since January 1, [year], I [have not] lived in a home that I or my partner owned. */
    since: 'Since January 1,',
    sinceAfter: ', I',
    ownedLabel: 'Whether you have lived in a home that you or your spouse or partner owned since January 1,',
    owned: { no: 'have not', yes: 'have' },
    ownedAfter: 'lived in a home that I or my partner owned.',
    /** The qualifiers of the first-home line (tests/plan.test.ts checks them). */
    fine: 'Co-owned counts; renting or a parent’s home doesn’t. Any main home, even abroad. Partner: current spouse or common-law.',
    hint: 'Example: change any underlined word.',
    hintYours: 'Kept on this device until you close this tab.',
    reset: 'Start over',
    stamp: 'Example',
    more: 'See the full plan',
  },
  plan: {
    nextSteps: 'How this plan works',
    chooseThere: 'The link opens Wealthsimple’s sign-up page, and you choose the account there.',
    /** Read by screen readers with the button (aria-describedby): it opens a new tab. */
    newTab: 'Opens Wealthsimple’s sign-up page in a new tab.',
    howReferral: 'How the referral works',
    conditions: 'The conditions, in full',
    /** `date`: the day the terms were checked, in words. A link to the terms follows. */
    checked: (date: string) => `Checked against Wealthsimple’s published terms on ${date}. They can change:`,
    readTerms: 'read Wealthsimple’s terms',
    wsQuestions: 'Questions about Wealthsimple',
    print: 'Print or save it',
    estimate: 'An estimate to help you decide, not advice or a promise. Your Notice of Assessment has the final numbers.',
    tryAnother: 'Try another amount',
    howLower: 'How does this lower my tax?',
    howLowerText: 'What you put in comes off your income before tax is worked out, so you’re taxed as if you earned less. With your numbers:',
    method: 'How we calculate, and our sources',
    checkRoom: 'Your room (the most you can put in)',
    optional: 'optional',
    /** Already have an FHSA? Room left for [year], after what you’ve put in this year */
    fhsaBefore: 'Already have an FHSA? Room left for',
    fhsaAfter: ', after what you’ve put in this year',
    fhsaPlaceholder: 'From CRA My Account',
    fhsaNote: 'You also need to be a resident of Canada, at least 18 (19 in some provinces), and no older than 71 at the end of the year you open it.',
    fhsaLink: 'Work out your room from past deposits',
    rrspLabel: 'Your RRSP deduction limit',
    rrspPlaceholder: 'On your Notice of Assessment',
    rrspNote: (rate: string) => `New room is ${rate} of last year’s earned income (mostly pay from work), up to a yearly maximum, less any workplace pension adjustment, plus room you haven’t used.`,
    rrspLink: 'Estimate it',
    bornLabel: 'The year you were born',
    bornPlaceholder: 'For example 1998',
    tfsaNote: 'To open a TFSA you need to live in Canada, have a Social Insurance Number and be 18 or older (19 in some provinces, where the room from 18 waits for you). Already put money in, or taken some out?',
    tfsaLink: 'Work out your room',
    yearsAhead: 'Years to look ahead',
    chart: 'Chart: what you put in, and the range it could grow to',
    legend: {
      put: 'What you put in',
      mid: (rate: string) => `If it earned ${rate} a year`,
      band: (low: string, high: string) => `At ${low} to ${high}`,
    },
  },
};

export type Copy = typeof en;
