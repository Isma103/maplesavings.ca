// The words of the FHSA and RRSP calculator: its fields (src/components/SavingsField.astro), its answer
// and next step (src/components/SavingsCalculator.astro), and everything its script writes into the page
// (src/scripts/savings-calculator.ts). The same component runs on the FHSA and RRSP calculators and on
// every province page, so each takes its language from the URL, never from the page that embeds it.
// The French twin is ./savings-calculator.fr.ts; TypeScript refuses it if it lacks anything this file has.
//
// No figure is typed here. Amounts, rates and dates arrive already written in the page's language
// (formatter(lang) in src/lib/i18n/format.ts); years and cents arrive as numbers. The script decides which
// sentence applies; this file only says it. Markup around a slot the script fills (a year, a province)
// is a [before, slot, after] triple, so each language puts the slot where its word order wants it.
import type { Province } from '../lib/tax/engine';
import { CRA_LINKS } from './cra-links';
import { aOrAn, inProvince } from './example-words.en';
import { RRSP } from './accounts.en';

/** What the script's sentences share: the tax year and its deadlines, written out. */
export interface CalcContext {
  /** The tax year the deadlines are for (2026), and the year after it. */
  y: number;
  next: number;
  /** "December 31, 2026", "March 1, 2027", "April 30, 2027". */
  fhsaDue: string;
  rrspDue: string;
  filingDue: string;
  /** The FHSA deadline without its year: "December 31". */
  fhsaDay: string;
}
type X = CalcContext;

/** What the example line beside the "Example" label names (TS-01): the income (as a number for "a" or "an", and
 *  written out), the deposits, the province and the tax year. */
export interface ExampleArgs { amount: number; income: string; fhsa: string; rrsp: string; code: Province; name: string; year: number }

/** The figures the FHSA field states: the yearly room, the most that can be carried in, and their sum. */
export interface FhsaFigures { annual: string; carry: string; max: string }

/** What the explainer on a province page says about the example deposit (renderCta, `sample`). */
const needs = (amt: string) => `${RRSP} You haven’t entered a contribution, so this uses ${amt} as an example. It needs ${amt} of RRSP room (your limit is on your Notice of Assessment, the summary the CRA sends after you file): a workplace pension, or low earnings last year, can leave you less.`;

export const en = {
  // ── src/components/SavingsField.astro ──
  fields: {
    income: { label: 'What you earn in a year', hint: 'before tax', placeholder: (n: string) => `For example ${n}`, slider: 'Income slider' },
    rrsp: { label: 'Into your RRSP', labelAlso: 'Also into an RRSP', hint: 'up to your limit', hintAlso: 'optional', slider: 'RRSP contribution slider' },
    room: { label: 'Your RRSP deduction limit', hint: 'if you know it', placeholder: 'On your Notice of Assessment' },
    fhsa: {
      toggle: 'I’m saving for a first home (FHSA)',
      toggleAlso: 'I’m also saving for a first home (FHSA)',
      label: 'Into your FHSA',
      hint: (f: FhsaFigures) => `up to ${f.annual} a year`,
      slider: 'FHSA contribution slider',
      note: (f: FhsaFigures) => `More than ${f.annual} only fits if your FHSA was open before this year and has unused room carried forward. A new FHSA has ${f.annual} of room.`,
      warn: (f: FhsaFigures) => `The most you can put in an FHSA in one year is ${f.max} (${f.annual} plus up to ${f.carry} carried forward). We’ve used ${f.max}.`,
    },
    province: { label: 'Province or territory', opensOn: (name: string) => `this page opens on ${name}` },
    year: 'Tax year',
    other: { label: 'Other taxable income', hint: 'interest, rent, side work' },
    /** `hintQc`: a Quebec employee's Quebec tax is on the RL-1 slip, not the T4 (audit D15). */
    withheld: { label: 'Tax already taken off your pay', hint: 'T4 box 22', hintQc: 'T4 box 22 plus RL-1 box E', placeholder: 'Optional' },
  },

  // ── src/components/SavingsCalculator.astro ──
  form: 'Your situation',
  lowerFold: 'An RRSP or FHSA can lower it',
  moreFold: 'More options',
  /** What the "More options" fold holds, by page: the FHSA calculator, a province page, the RRSP calculator. */
  moreHint: {
    fhsa: 'Tax year, an RRSP too, other income, your refund',
    tax: 'Province, tax year, other income, your refund',
    rrsp: 'Tax year, your RRSP limit, an FHSA, other income, your refund',
  },
  result: 'Your estimate',
  example: 'Example',
  /** The same label once the visitor has changed a figure (the answer's first line keeps its place, QA-W2-01). */
  yours: 'Your figures',
  /** Around the year: "Income tax you’d no longer pay for 2026". */
  saveLabel: ['Income tax you’d no longer pay for ', ''] as [string, string],
  sum: { fhsaIn: 'Into your FHSA', rrspIn: 'Into your RRSP', saved: 'Income tax you no longer pay', netCost: 'What it costs you after tax' },
  /** Around the year: "Your estimated income tax for 2026". */
  taxLabel: ['Your estimated income tax for ', ''] as [string, string],
  /** Before the province, the word shown until the script names it, after it. */
  taxSub: ['Federal and ', 'provincial', ' tax for the whole year, before any contribution. It isn’t a bill: if you’re employed, most of it has already come off your pay.'] as [string, string, string],
  pairs: { mNow: 'Tax on your next dollar', avgNow: 'Share of your income' },
  howWorked: 'How it’s worked out',
  detail: {
    fhsa: 'Saved by the FHSA',
    rrsp: 'Saved by the RRSP',
    fed: 'Federal part of the saving',
    prov: ['', 'Provincial', ' part of the saving'] as [string, string, string],
    taxAfter: 'Income tax after your contributions',
    avgRate: 'Share of your income that goes to income tax',
    marginal: 'Tax on your next dollar (marginal rate)',
    /** Read by screen readers between the two rates, in place of the arrow. */
    fallsTo: ' falls to ',
    refund: 'Estimated refund',
  },
  share: 'Copy a link to this scenario',
  /** The line under the answer: "An estimate from CRA and Revenu Québec <year> rates, checked <date>. ..." */
  fine: {
    before: 'An estimate from CRA and Revenu Québec ',
    after: (checked: string) => ` rates, checked ${checked}. Your numbers stay on this device. `,
    link: 'How we calculate',
  },
  cta: {
    title: 'What makes the deduction count',
    /** Says what "the account" is without the jargon "registered account" (audit F05). */
    body: 'The deduction is the amount subtracted from your income before tax is worked out. It counts only if the money is in the account itself (an FHSA or RRSP), not in a regular savings account.',
    button: 'Open a Wealthsimple account',
    sameSaving: 'Any bank or investing app that offers these accounts follows the same tax rules.',
    howReferral: 'How the referral works',
    /** Read by screen readers with the button (aria-describedby): the link opens in a new tab. */
    newTab: 'Opens in a new tab.',
  },
  ladder: {
    question: 'Why each dollar saves what it does',
    lede: 'Each bar is a tax bracket: a slice of income taxed at one rate. Your income fills them from the left, and a contribution removes dollars from the right, where they’re taxed the most.',
    label: 'Bracket chart',
    fed: 'Federal rate',
    prov: ['', 'Provincial', ' rate'] as [string, string, string],
    cut: 'Taken off by your contributions',
    empty: 'Income you don’t have',
  },
  peek: { label: 'Less tax', go: 'Next step' },

  // ── src/scripts/savings-calculator.ts (written in the browser) ──
  script: {
    filled: 'Filled in with what you entered earlier in this visit. It stays on this device.',
    /** Beside the "Example" label while the figures are the page's own example: what they are worked out for. */
    example: {
      fhsa: (e: ExampleArgs) => `${e.fhsa} into an FHSA on ${aOrAn(e.amount)} ${e.income} salary ${inProvince(e.code, e.name)}, ${e.year}.`,
      rrsp: (e: ExampleArgs) => `${e.rrsp} into an RRSP on ${aOrAn(e.amount)} ${e.income} salary ${inProvince(e.code, e.name)}, ${e.year}.`,
      tax: (e: ExampleArgs) => `${aOrAn(e.amount) === 'an' ? 'An' : 'A'} ${e.income} salary ${inProvince(e.code, e.name)}, ${e.year}.`,
    },
    /** The province in the slots marked provName: "Ontario part of the saving". */
    provOf: (_code: Province, name: string) => name,
    rrspNote: {
      /** More than one year of room: it needs room left from earlier years. */
      over: (amt: string, limit: string) => `This assumes you have ${amt} of RRSP room. One year adds ${limit} at most, so that much only fits with room you haven’t used from earlier years.`,
      within: (amt: string) => `Assumes ${amt} of RRSP room (the amount you’re allowed to put in and deduct). No earnings last year means no new room.`,
    },
    /** Over the limit the visitor gave: `deductible` is null when none of it can be deducted this year. */
    rrspWarn: (w: { deductible: string | null; later: string; year: number; buffer: string; penalty: string }) =>
      `${w.deductible ? `Only ${w.deductible} can be deducted for ${w.year}. You can deduct the other ${w.later}` : `None of this can be deducted for ${w.year}. You can deduct it`} in a later year once you have room, but more than ${w.buffer} over your limit is taxed at ${w.penalty} a month.`,
    peek: { saving: 'Less tax', tax: 'Income tax' },
    savingsLine: {
      empty: 'Enter your income to see your savings.',
      /** An income of 0 typed in. `zero`: "$0". */
      zero: (zero: string, year: number) => `At ${zero} of income you’d pay no income tax for ${year}, so a deposit has nothing to lower yet. An FHSA or RRSP deduction you don’t claim now can be claimed in a later year.`,
      none: (fhsaOn: boolean) => `Add an amount for your ${fhsaOn ? 'FHSA or RRSP' : 'RRSP'} to see what it takes off your tax.`,
      /** Some income, but no income tax to lower. */
      noTax: (year: number) => `At this income you’d pay no income tax for ${year}, so this deposit has nothing to lower this year. A deduction you don’t claim now can be claimed in a later year, when it saves more.`,
      /** An RRSP deposit with an RRSP limit of 0 given. */
      noRoom: (w: { amt: string; year: number; buffer: string; penalty: string }) => `With no RRSP room left, none of this ${w.amt} can be deducted for ${w.year}, and more than ${w.buffer} over your limit is taxed at ${w.penalty} a month.`,
      over: 'You’re putting in more than you earn, so part of the deduction has nothing to reduce. You can claim the unused part in a later year.',
      /** HTML. */
      back: (cents: number, ifRoom: boolean, contrib: string) => `About <b>${cents}¢</b> comes back for each dollar you put in${ifRoom ? ', if you have that much RRSP room (your limit is on your latest Notice of Assessment, which the CRA sends after you file)' : ''}. You still put in the full ${contrib}. When you file, the saving usually means a bigger refund or a smaller bill. It is an estimated tax saving, not a refund amount.`,
    },
    ladderQuestion: {
      nothing: 'Why a deduction saves nothing at this income',
      each: (cents: number) => `Why each dollar saves about ${cents}¢`,
      next: (cents: number) => `Why your next dollar is taxed about ${cents}¢`,
    },
    youLabel: (amt: string) => `${amt} from you`,
    /** An estimated tax saving, not a refund (audit CRO-05). */
    backLabel: (amt: string) => `${amt} less tax`,
    refund: 'Estimated refund',
    owing: 'Estimated balance owing',
    /** One sentence for screen readers, said once the visitor stops typing: the answer's own label and figure. */
    announce: {
      saving: (year: number, amt: string) => `Income tax you’d no longer pay for ${year}: ${amt}.`,
      tax: (year: number, amt: string) => `Your estimated income tax for ${year}: ${amt}.`,
    },
    /** Newfoundland and Labrador, Nova Scotia and New Brunswick at a low income (audit S2-T08). `of`: provOf(). */
    lowIncome: (of: string) => `At lower incomes, ${of}’s low-income tax reduction can cut provincial tax further, sometimes to zero. This estimate leaves it out.`,
    ladderNote: {
      /** `ontario`: the province is Ontario (LIFT credit, health premium). */
      above: (bracket: string, marginal: string, ontario: boolean) => `Your bracket rate is ${bracket}, but your marginal rate is ${marginal}: at your income a lower taxable income also ${ontario ? 'gets you more of Ontario’s low-income tax credit (LIFT) or lowers the Ontario health premium' : 'gets you more of a credit that shrinks as income rises, or lowers a surtax or premium'}, so each dollar saves more than the bracket alone.`,
      below: (bracket: string, marginal: string) => `Your bracket rate is ${bracket}, but credits linked to your income bring your marginal rate to ${marginal}.`,
      /** Quebec: the chart's Quebec thresholds are moved up by the deduction for workers (audit S2-T06). */
      quebec: 'Quebec’s deduction for workers lowers your Quebec taxable income, so your rate changes later than the published bracket.',
    },
    /** A fold's summary when something inside it was changed: the parts, joined by " · ". */
    recap: {
      year: (y: number) => `Tax year ${y}`,
      rrsp: (amt: string) => `RRSP ${amt}`,
      room: (amt: string) => `RRSP limit ${amt}`,
      fhsa: (amt: string) => `FHSA ${amt}`,
      other: (amt: string) => `Other income ${amt}`,
      withheld: (amt: string) => `Tax taken off ${amt}`,
    },
    marker: (amt: string) => `Your taxable income ${amt}`,
    chartLabel: (taxable: string, rate: string, cut: string) => `Bracket chart: taxable income ${taxable} reaches a combined rate of ${rate}; contributions remove the top ${cut}.`,
    insights: {
      band: {
        title: (room: string, cents: number) => `Your next ${room} of deductions still saves about ${cents}¢ per dollar`,
        body: (cents: number) => `After that you drop into a lower bracket and each extra dollar saves about ${cents}¢. Anything beyond can wait for a higher-income year: an RRSP or FHSA deduction you don’t use can be claimed in a later year.`,
      },
      fhsaFirst: { title: 'For a first home, the FHSA usually comes before the RRSP', body: 'Both are deductible, but a qualifying FHSA withdrawal for a first home is tax-free and never repaid. Home Buyers’ Plan withdrawals from an RRSP must be paid back over 15 years.' },
      firstHome: {
        title: 'Buying a first home? An FHSA (First Home Savings Account) gives the same deduction, and a qualifying withdrawal for the home is tax-free',
        body: (annual: string, lifetime: string) => `If, this year and in the previous four calendar years, you haven’t lived in a home owned by you or your current spouse or common-law partner, you can likely open an FHSA: ${annual} a year, ${lifetime} in total.`,
        act: 'See what an FHSA would save you',
      },
      later: {
        title: 'You could get more by claiming later',
        fhsa: (pct: number) => `With these figures, your next dollar of income would be taxed at less than ${pct}%. A deduction saves more when that rate is higher. An FHSA lets you put the money in now and claim the deduction in a later year, when your income is higher.`,
        rrsp: (pct: number) => `With these figures, your next dollar of income would be taxed at less than ${pct}%. A deduction saves more when that rate is higher. A contribution made now can be claimed in a year your income is higher. A TFSA is another option this year.`,
      },
      limit: {
        title: 'The RRSP saving depends on your deduction limit',
        /** HTML. */
        body: (share: string, limit: string, year: number) => `New room is ${share} of last year’s earned income (mostly pay from work), up to ${limit} for ${year}, plus unused room. Your exact limit is on your Notice of Assessment (the summary the CRA sends after you file) or in <a href="${CRA_LINKS.en.login}">CRA My Account</a>. Add it to the calculator to see what you can deduct this year.`,
      },
      stillRates: (x: X) => `The figures here are still ${x.y} rates: they show what a ${x.y} deposit saved, and roughly what the same deposit would save for ${x.next}.`,
      /** `left`: countdown() in the page's language ("29 days left"). */
      fhsaThis: {
        title: (x: X, left: string) => `FHSA: ${left} to count for ${x.y}`,
        body: (x: X) => `FHSA contributions count for ${x.y} only if they’re in by ${x.fhsaDue}; there’s no 60-day grace period. RRSP contributions count until ${x.rrspDue}.`,
      },
      fhsaNext: {
        title: (x: X) => `FHSA: deposits made now count for ${x.next}`,
        body: (x: X, still: string) => `The ${x.y} deadline was ${x.fhsaDue}, and the FHSA has no grace period. ${still}`,
      },
      rrspThis: {
        title: (x: X, left: string) => `RRSP: ${left} to count for ${x.y}`,
        body: (x: X) => `RRSP contributions made by ${x.rrspDue} can be deducted on your ${x.y} return, filed by ${x.filingDue}.`,
      },
      rrspNext: {
        title: (x: X) => `RRSP: deposits made now count for ${x.next}`,
        body: (x: X, still: string) => `The ${x.y} deadline was ${x.rrspDue}. ${still}`,
      },
    },
    cta: {
      /** Every label names Wealthsimple, at every width: it is one run of text that wraps as a centred block. */
      button: { any: 'Open a Wealthsimple account', tfsa: 'Open a TFSA at Wealthsimple', fhsa: 'Open an FHSA at Wealthsimple', rrsp: 'Open an RRSP at Wealthsimple' },
      /** Where the RRSP deduction is claimed; a Quebec resident claims it twice. `year` is left out when the return's year is open. */
      claim: (quebec: boolean, year?: number) => {
        const y = year ? `${year} ` : '';
        return quebec ? `The tax returns: line 20800 of your ${y}federal return and line 214 of your Québec return` : `The tax return: line 20800 of your ${y}return`;
      },
      claimFhsa: (year: number) => `The tax return: line 20805 of your ${year} return`,
      /** The FHSA deduction is worth little now: it can wait (CRA: undeducted FHSA contributions carry forward). */
      claimFhsaLow: (year: number) => `The tax return: line 20805 of your ${year} return, or a later year’s if your income will be higher`,
      /** The deduction takes the tax to zero with some left over. */
      claimFhsaPart: (year: number) => `The tax return: on line 20805 of your ${year} return, only what lowers your tax; the rest can wait for a later year`,
      /** No tax to lower: report the deposit now, claim it when it saves something. */
      claimFhsaLater: (year: number) => `The tax return: Schedule 15 of your ${year} return now, and line 20805 in a year the deduction lowers your tax`,
      /** Under the FHSA steps: who can open one (the FHSA calculator's own wording, audit CRO-09). */
      who: 'Who can open one: Canadian residents who are at least 18 (19 in some provinces) and no older than 71 at the end of the year they open it, and who haven’t lived, this year or in the past four calendar years, in a home owned by them or their current spouse or common-law partner.',
      /** An RRSP deposit with no RRSP room: the TFSA has its own (audit CRO-02). `limit`: the limit given, written out. */
      noRoom: {
        title: 'No RRSP room left? A TFSA has its own',
        body: (x: X, limit: string) => `Your RRSP deduction limit is ${limit}, so an RRSP deposit wouldn’t lower your ${x.y} tax. A TFSA (Tax-Free Savings Account) gives no deduction, but what it earns generally isn’t taxed in Canada, and its room is separate from your RRSP’s.`,
        wait: 'New RRSP room: your next Notice of Assessment shows it',
      },
      /** A past tax year is selected. `ahead`: which of this year's deadlines are still to come. */
      pastYear: {
        title: (latest: boolean, y: number) => `Planning ahead? Switch to ${y} to see ${latest ? 'the latest' : 'this year’s'} savings`,
        body: (x: X, year: number, ahead: 'both' | 'rrsp' | 'none') => `The ${year} contribution deadlines have passed.` + (ahead === 'both'
          ? ` The same accounts work for ${x.y}: FHSA by ${x.fhsaDue}, RRSP by ${x.rrspDue}.`
          : ahead === 'rrsp' ? ` For ${x.y}, an RRSP deposit still counts until ${x.rrspDue}.` : ''),
      },
      tfsa: {
        title: 'A TFSA keeps your RRSP room for a higher-income year',
        body: (pct: number) => `With these figures, your next dollar of income would be taxed at less than ${pct}%. A deduction saves more when that rate is higher. A TFSA (Tax-Free Savings Account) gives no deduction, so a deposit takes nothing off this year’s tax. What it earns generally isn’t taxed in Canada, and using one keeps your RRSP room for a higher-income year, when the deduction is worth more.`,
        // The steps are named for what happens, not as orders (owner's brief, 2026-12-14): the account, the deposit, the return
        open: 'The account: a TFSA (often a few minutes online)',
        /** Before the new year's room arrives, after it, and once that is no longer news. */
        before: (limit: string, y: number, more: string, from: string) => `The deposit: up to ${limit} for ${y} plus unused room (${more} more from ${from})`,
        arrived: (more: string, on: string) => `The deposit: up to your room (${more} of new room arrived on ${on})`,
        room: 'The deposit: up to your room',
        keep: 'Your RRSP room: kept for a later year',
      },
      fhsaOpen: { existing: 'The account: an FHSA, a new one or the one you have', fresh: 'The account: an FHSA (often a few minutes online)' },
      /** `by`: a date written out. `newRoom`: what a new FHSA has, when the amount is more than that. */
      fhsaPut: (amt: string, by: string, newRoom: string | null) => newRoom
        ? `The deposit: ${amt} by ${by}, if your FHSA has that much room (a new one has ${newRoom})`
        : `The deposit: ${amt} by ${by}`,
      /** When a deposit saves no tax yet: no amount is asked for. */
      fhsaPutSome: (by: string) => `The deposit: any amount by ${by}, or nothing yet`,
      fhsaNext: {
        title: (x: X) => `An FHSA deposit made now counts for ${x.next}`,
        body: (x: X, amt: string, save: string) => `The ${x.y} deadline was ${x.fhsaDue}. Opening the account still starts your room, and what you put in during ${x.next} comes off your ${x.next} income. At ${x.y} rates, ${amt} would save about ${save}.`,
        /** The same, at an income with no tax to lower. */
        bodyNoTax: (x: X) => `The ${x.y} deadline was ${x.fhsaDue}. Opening the account still starts your room for ${x.next}. At this income a deposit saves no tax at ${x.y} rates, and a deduction you don’t claim now can be claimed in a later year, when it saves more.`,
      },
      fhsaThis: {
        example: (x: X, amt: string, save: string) => `Example: ${amt} in an FHSA by ${x.fhsaDue} cuts ${x.y} tax by about ${save}`,
        contribute: (x: X, save: string) => `By ${x.fhsaDay}, this deposit would save about ${save} in tax`,
        open: (x: X, save: string) => `In an FHSA by ${x.fhsaDay}, this deposit would save about ${save} in tax`,
        /** At an income with no income tax: never "save about $0" (audit CRO-01). `annual`: a new FHSA's room. */
        noTax: (x: X) => `An FHSA opened by ${x.fhsaDay} starts your room`,
        noTaxBody: (x: X, annual: string) => `At this income a deposit saves no tax for ${x.y}. Opening your first FHSA by ${x.fhsaDue} still gives you ${annual} of room for ${x.y}, and a deduction you don’t claim now can be claimed in a later year, when it saves more.`,
        /** `left`: countdown() with a capital ("29 days left"). */
        withRrsp: (x: X, left: string, rrspSave: string) => `${left} to count for ${x.y}, with no 60-day grace period. That’s the FHSA part of your saving; the other ${rrspSave} comes from your RRSP, which you can fund until ${x.rrspDue}.`,
        alone: (x: X, left: string, example: boolean, amt: string) => `${left} to count for ${x.y}. ${example ? 'This' : 'Your'} ${amt} only reduces ${example ? '' : 'your '}${x.y} tax if it’s in the FHSA by ${x.fhsaDue}: there’s no 60-day grace period.`,
      },
      rrspOpen: 'The account: an RRSP (often a few minutes online)',
      rrspNext: {
        title: (x: X) => `An RRSP deposit made now counts for ${x.next}`,
        body: (x: X, amt: string, save: string) => `The ${x.y} deadline was ${x.rrspDue}. What you put in now is deducted on your ${x.next} return, or a later one if you choose. At ${x.y} rates, ${amt} would save about ${save}.`,
        put: (amt: string) => `The deposit: ${amt}, at any time`,
      },
      rrspThis: {
        example: (x: X, amt: string, save: string) => `Example: ${amt} in an RRSP by ${x.rrspDue} cuts ${x.y} tax by about ${save}`,
        title: (x: X, save: string) => `By ${x.rrspDue}, this deposit would save about ${save} in tax`,
        body: (x: X, left: string) => `${left} to count for ${x.y}. A contribution made in the first 60 days of ${x.next} still lowers your ${x.y} tax, and a transfer needs time to arrive.`,
        put: (x: X, amt: string) => `The deposit: ${amt} by ${x.rrspDue}`,
      },
      /** A province page before any contribution is typed: an example deposit at the visitor's income. */
      sample: {
        tryIt: 'Try your own amount',
        thisTitle: (amt: string, save: string) => `Example: ${amt} into an RRSP would take about ${save} off this tax`,
        thisBody: (x: X, amt: string) => `${needs(amt)} It’s tax you’d no longer owe for ${x.y}, not a refund amount.`,
        put: (x: X) => `The deposit: by ${x.rrspDue}`,
        nextTitle: (x: X, amt: string, save: string) => `Example: ${amt} into an RRSP would save about ${save} in tax, at ${x.y} rates`,
        nextBody: (x: X, amt: string) => `${needs(amt)} The ${x.y} deadline was ${x.rrspDue}: a deposit made now is deducted on your ${x.next} return or a later one.`,
        putLater: 'The deposit: at any time',
      },
    },
    shared: { copied: 'Link copied. Your numbers stay in the link, not on our server.', updated: 'Link updated in your address bar' },
  },
};

export type Copy = typeof en;
