// The words of the home page plan (src/lib/plan-view.ts, rendered by src/components/Planner.astro at
// build time and by src/scripts/planner.ts in the browser), and of the plan's browser script. The French
// twin is ./plan-view.fr.ts; TypeScript refuses it if it lacks anything this file has.
//
// No figure is typed here: amounts, rates and dates arrive already written in the page's language
// (planView formats them with formatter(lang)), and every branch is decided in plan-view.ts. Where a
// sentence changes with a condition, the condition comes in as a flag, so each language can build the
// whole sentence its own way. tests/plan-view.test.ts pins this English, word for word.
import { PROVINCE_NAMES, type Province } from '../lib/tax/engine';
import { RRSP_IS, FHSA, FHSA_IS, TFSA_IS } from './accounts.en';

export type Acct = 'fhsa' | 'rrsp' | 'tfsa';

const NAME: Record<Acct, string> = { fhsa: 'FHSA', rrsp: 'RRSP', tfsa: 'TFSA' };
const an = (acct: Acct) => (acct === 'tfsa' ? 'a' : 'an');
const prov = (p: Province) => PROVINCE_NAMES[p];

/** What a sentence about the first-home account's lifetime limit is measured over: a year number, or the whole picture. */
export type FhsaWhen = { byYear: number } | { over: number; most: boolean };
const fhsaWhen = (w: FhsaWhen) => ('byYear' in w ? `by year ${w.byYear}` : `over ${w.over} years${w.most ? ', the most an FHSA takes in a lifetime' : ''}`);

export const en = {
  /** The account's short name on the page (the view's `code` stays the English id in both languages). */
  name: NAME,
  full: { fhsa: 'First Home Savings Account', rrsp: 'Registered Retirement Savings Plan', tfsa: 'Tax-Free Savings Account' } as Record<Acct, string>,
  /** The pill above the answer in the hero card. The French one gives the short name only, so the card fits a phone's first screen; the full names are in the accounts section below. */
  tag: (name: string, full: string) => `${name} · ${full}`,
  /** The amount as the visitor gave it: "$200 a month" or "$2,400 a year". */
  each: (amount: string, monthly: boolean) => (monthly ? `${amount} a month` : `${amount} a year`),
  /** What the plan does, not advice: "This plan starts with…" (audit 2026-12-14). */
  startWith: (acct: Acct) => `This plan starts with ${an(acct)} ${NAME[acct]}`,
  /** The first row of the sum; `monthly` is the monthly amount, written, when the visitor gave one. */
  putIn: (monthly?: string) => (monthly ? `You put in (${monthly} a month)` : 'You put in'),
  /** Said after any suggestion to put more than a year's new room in a TFSA (leading space). */
  tfsaRoomToo: (newRoom: string, year: number) => ` A TFSA only takes what you have room for: ${newRoom} is new for ${year}, plus room you haven’t used.`,

  // A deduction: the FHSA or the RRSP. The line under the plan's title says what the account is, in the site's one
  // sentence for it (./accounts.en.ts): the reader may never have heard of it.
  why: {
    is: { fhsa: FHSA_IS, rrsp: RRSP_IS, tfsa: TFSA_IS } as Record<Acct, string>,
    fhsaNoTax: 'The deduction can wait for a year when it lowers your tax.',
    rrsp: (cents: string) => `At your income, each dollar you put in takes about ${cents} off your tax.`,
  },
  bigLabel: {
    monthly: 'Income tax you’d no longer pay each year',
    forYear: (year: number) => `Income tax you’d no longer pay for ${year}`,
    inAYear: 'Income tax you’d no longer pay in a year',
    keep: 'A deduction you can keep for a later year',
  },
  bigNote: {
    askAmount: 'Type an amount you could put aside to see what it takes off your tax.',
    noTax: (a: { year: number; fileYear: number; acct: Acct }) => `You pay no income tax for ${a.year}. File your ${a.fileYear} return with ${a.acct === 'fhsa' ? 'Schedule 15' : 'Schedule 7'} anyway, and claim it in a later year.`,
    monthly: (a: { year: number; amount: string; known: boolean }) => `Estimate for ${a.amount} a year, at ${a.year} tax rates${a.known ? '' : ', if you have that much RRSP room'}.`,
    open: (a: { acct: Acct; deadline: string; known: boolean }) => `Estimate, if it’s in ${a.acct === 'fhsa' ? 'your FHSA ' : ''}by ${a.deadline}${a.known ? '' : ' and you have the RRSP room'}.`,
    late: (a: { year: number; nextYear: number; known: boolean }) => `Estimate at ${a.year} tax rates. Deposits made now count for ${a.nextYear}${a.known ? '' : ', if you have the RRSP room'}.`,
  },
  sum: {
    into: (acct: Acct) => `Into your ${NAME[acct]} this year`,
    noLonger: 'Income tax you no longer pay',
    cost: 'What it costs you after tax',
  },
  timing: {
    askAmount: 'Add an amount to see what it takes off your tax.',
    noTax: (a: { income: string; p: Province; year: number }) => `At ${a.income} in ${prov(a.p)} you pay no income tax for ${a.year}. An FHSA deduction can wait for a year when it lowers your tax.`,
    tooSmall: 'An amount this small doesn’t change your tax by a full dollar.',
    monthly: (known: boolean) => `You put in the full amount. The saving comes back when you file: a bigger refund or a smaller bill${known ? '' : ', if you have the room'}.`,
    yearly: (known: boolean) => `You put in the full amount. The saving comes back when you file: a bigger refund or a smaller bill${known ? '' : ', if you have the room'}.`,
  },
  split: {
    you: (amount: string) => `${amount} from you`,
    back: (amount: string) => `${amount} less tax`,
  },
  work: {
    without: (acct: Acct) => `Without the ${NAME[acct]}`,
    income: 'Your income',
    taxBoth: (p: Province) => `Income tax, federal and ${prov(p)}`,
    with: (amount: string, acct: Acct) => `With ${amount} in the ${NAME[acct]}`,
    less: (amount: string) => `Your income, less the ${amount}`,
    tax: 'Income tax',
    diff: 'The difference',
    note: (a: { save: string; fed: string; provSave: string; p: Province; cents: string }) => `${a.fed} less federal tax and ${a.provSave} less ${prov(a.p)} tax: about ${a.cents} per dollar you put in. Assumes your income comes from a job and you file on your own.`,
  },
  /** What happens to the part of the amount the first account can't take. */
  other: {
    title: (amount: string) => `The other ${amount}`,
    roomNew: (annual: string) => `A new FHSA has ${annual} of room a year`,
    roomYours: (amount: string) => `Your FHSA has room for ${amount}`,
    /** Leading space. */
    alsoZero: ' The RRSP would bring your income tax to zero, with some deduction left for a later year.',
    fhsaNoRrsp: (roomSaid: string, tail: string) => `${roomSaid}. With no RRSP room, the rest can go in a TFSA: no tax break, but you can take it out any time.${tail}`,
    fhsaRrspNothing: (roomSaid: string, tail: string) => `${roomSaid}. The rest can go in a TFSA: no tax break, but you can take it out any time.${tail}`,
    fhsaSplit: (a: { roomSaid: string; rrsp: string; rrspSave: string; alsoZero: string; tfsa: string; tail: string }) => `${a.roomSaid}. Your RRSP limit covers ${a.rrsp} of the rest, for about ${a.rrspSave} less tax.${a.alsoZero} The other ${a.tfsa} can go in a TFSA: no tax break, but you can take it out any time.${a.tail}`,
    fhsaEither: (a: { roomSaid: string; known: boolean; rrspSave: string; alsoZero: string; tail: string }) => `${a.roomSaid}. The rest can go in an RRSP${a.known ? '' : ' if you have the room'}, for about ${a.rrspSave} less tax, or in a TFSA, which has no tax break but stays flexible.${a.alsoZero}${a.tail}`,
    rrsp: (limit: string, tail: string) => `Your RRSP limit covers ${limit}. The rest can go in a TFSA: no tax break, but you can take it out any time.${tail}`,
  },
  flexible: {
    title: 'Want to keep the money flexible?',
    text: 'A TFSA gives no deduction, but you can take money out any time, for anything. An FHSA can stay open for up to 15 years. If you don’t buy, it can move into an RRSP without using RRSP room.',
  },
  unused: {
    title: 'More deduction than you can use this year',
    text: (acct: Acct) => `Your ${NAME[acct]} deduction brings your income tax to zero. You don’t lose what is left over: you can claim it in a later year.`,
  },

  // A TFSA: no deduction
  tfsaWhy: {
    /** `since`: January 1 of the look-back year, written out. */
    blocked: (since: string) => `An FHSA (for first-time home buyers) isn’t open to you right now: you’ve lived in a home that you or your partner owned since ${since}.`,
    fhsaFull: (a: { year: number; lifetime: string; annual: string; nextJan1: string }) => `Your FHSA (for a first home) has no room left for ${a.year}. ${a.annual} more arrives on ${a.nextJan1}, unless you’ve reached the ${a.lifetime} lifetime limit.`,
    noTax: (a: { income: string; p: Province; year: number }) => `At ${a.income} in ${prov(a.p)} you pay no income tax for ${a.year}, so an RRSP (a retirement account) has nothing to lower.`,
    rrspFull: (a: { year: number; rate: string }) => `You have no RRSP (retirement account) room left for ${a.year}. New room is ${a.rate} of what you earn this year, up to the yearly maximum.`,
    compare: (cents: string) => `At your income, an RRSP (a retirement account) would save about ${cents} per dollar. Its unused room waits for a year when the saving may be higher.`,
  },
  hbp: {
    title: 'What about an RRSP?',
    text: (max: string) => `The Home Buyers’ Plan lets you take up to ${max} out of an RRSP for a first home and repay it over 15 years. The money has to be in the RRSP at least 90 days first, or it may not be deductible.`,
  },
  compareTitle: 'This plan starts with a TFSA and keeps your RRSP room for later',
  under18Title: 'This plan starts with a TFSA when you turn 18',
  tfsaBig: {
    label: { under18: 'Your TFSA room starts in', held: 'Into your TFSA this year', monthly: 'Into your TFSA each year', plain: 'Into your TFSA' },
    note: {
      under18: 'The year you turn 18. Until then, a regular savings account can hold what you save.',
      plain: 'No tax break today. What it earns is generally not taxed in Canada, as long as you stay within your room.',
    },
  },
  tfsaSum: { held: 'Into your TFSA this year', breakToday: 'Tax break today', onEarnings: 'Canadian tax on what it earns', onWithdrawal: 'Tax when you take it out', none: 'None' },
  tfsaTiming: 'A TFSA doesn’t lower your tax today. Its advantage comes later, as your savings grow.',
  rrspInstead: {
    title: { compare: 'What an RRSP would do instead', flex: 'Could an RRSP lower my tax?', other: 'Want a tax break today instead?' },
    /** `how`: up to the RRSP limit, all of an amount the TFSA can only take part of, or the same amount. */
    text: (a: { how: 'limit' | 'all' | 'same'; amount: string; save: string; known: boolean }) => `${a.how === 'limit' ? `Putting ${a.amount} of it in an RRSP (your limit)` : a.how === 'all' ? `Putting all ${a.amount} in an RRSP instead` : `Putting the same ${a.amount} in an RRSP`} would take about ${a.save} off this year’s tax${a.known ? '' : ', if you have the room'}. That money is for retirement, and is taxed when it comes out.`,
  },
  turning18: {
    title19: (p: Province) => `In ${prov(p)}, a TFSA opens at 19`,
    title18: 'You can open it from your 18th birthday',
    text19: (a: { year: number; p: Province; newRoom: string }) => `Your ${a.newRoom} of room starts in ${a.year}, but in ${prov(a.p)} a TFSA opens at 19. The room waits for you. Until then, a regular savings account can hold what you save.`,
    text18: (year: number) => `Your room starts in ${year}. Until your birthday, a regular savings account can hold what you save.`,
  },
  notYet: {
    title: 'Not 18 yet',
    text: (since: number) => `Your TFSA room starts in ${since}, the year you turn 18. In some provinces you can only open one at 19; the room waits. Until then, a regular savings account can hold what you save.`,
  },
  tfsaRest: {
    /** `then`: no published limit for next year yet, more left over than next year's room, or all of it fits then. */
    known: (a: { since: number; room: string; year: number; then: 'unknown' | 'part' | 'all'; next: string; jan1: string; overTax: string }) => `You have about ${a.room} of room for ${a.year}, if you’ve lived in Canada since ${a.since} and never put money in a TFSA. ${a.then === 'unknown'
      ? `More can go in on ${a.jan1}, when new room arrives.`
      : a.then === 'part'
      ? `Up to ${a.next} of the rest can go in on ${a.jan1}. What is left needs another account.`
      : `The rest can go in on ${a.jan1}, when ${a.next} of new room arrives.`} Going over your room is taxed at ${a.overTax} a month.`,
    unknown: (a: { newRoom: string; year: number; first: number; overTax: string }) => `A TFSA gets ${a.newRoom} of new room for ${a.year}. More fits only if you have unused room from earlier years: add your birth year under “Your room”. Going over is taxed at ${a.overTax} a month.`,
  },

  // Room: what the plan assumes
  room: {
    fhsaNew: (annual: string, year: number) => `Assumes a new FHSA: ${annual} of room for ${year}.`,
    fhsaMax: (max: string) => `Using ${max}, the most an FHSA can have in a year.`,
    fhsaYours: (amount: string) => `Using the ${amount} of FHSA room you entered.`,
    rrspKnown: 'Using the RRSP limit you entered.',
    rrspBig: (amount: string, yearMax: string) => `Assumes you have ${amount} of RRSP room. One year adds ${yearMax} at most, so that takes unused room from earlier years.`,
    rrspAssume: (amount: string) => `Assumes you have ${amount} of RRSP room. In a first job you may have none yet.`,
    tfsaUnder18: (since: number) => `Your TFSA room starts in ${since}, the year you turn 18.`,
    tfsa: (a: { newRoom: string; year: number; first: number }) => `${a.newRoom} for ${a.year}, plus unused room since ${a.first} or the year you turned 18, whichever is later.`,
  },

  // Route: the steps, with the real dates
  route: {
    /** Leading space. */
    quebec: ' In Quebec, on your provincial return too.',
    arrives: { saving: 'That’s when the saving shows up.', keep: 'The deduction can also wait for a later year.' },
    first: 'First',
    thisYear: 'This year',
    atTaxTime: 'At tax time',
    /** `date`: a short date with its year ("Dec 31, 2026"). */
    by: (date: string) => `By ${date}`,
    // The steps are named for what happens, not as orders: the plan describes, the reader decides (owner's brief, 2026-12-14)
    putIn: (amount: string) => `Your ${amount} goes in`,
    putMonthly: (amount: string) => `Your ${amount} a month goes in`,
    report: 'The deposit on your tax return',
    claim: 'The deduction on your tax return',
    out: 'The money comes out tax-free',
    fhsa: {
      open: 'The account: an FHSA',
      openText: 'Usually free and online, in a few minutes, with your Social Insurance Number and a photo ID.',
      openMore: { summary: 'Who can open one', text: 'Canadian residents buying their first home, at least 18 (19 in some provinces) and no older than 71 at the end of the year they open it. Your room starts that year, even with nothing in the account.' },
      putUpTo: (amount: string, year: number) => `Up to ${amount} goes in for ${year}`,
      putWhatYouCan: (year: number) => `Your deposits for ${year}`,
      onlyBy: (a: { deadline: string; year: number; monthly: boolean }) => `Only what’s in by ${a.deadline} counts for ${a.year}${a.monthly ? '; later deposits count for the year after' : ''}.`,
      calendar: 'Deposits count for the calendar year they’re made in.',
      reportText: (quebec: string) => `Reported on Schedule 15, even with no income, and claimed on line 20805 in a year it lowers your tax.${quebec}`,
      claimText: (arrives: string, quebec: string) => `The amount comes off your income before tax, on line 20805. ${arrives}${quebec}`,
      whenBuy: 'When you buy',
      // The plain sentence, then the CRA's conditions in a closed fold (F02: the step still names every one of them)
      outText: 'For a first home that qualifies: no tax, and nothing to repay.',
      outMore: {
        summary: 'What makes a withdrawal qualify',
        text: '<ul><li>You’re still a first-time buyer.</li><li>You have a written agreement to buy or build a home in Canada, yours or finished before October 1 of the year after you take the money out.</li><li>You haven’t owned that home for more than 30 days.</li><li>You stay a Canadian resident until you buy.</li><li>You plan to live in it within a year of buying or building it.</li><li>You give your FHSA provider Form RC725.</li></ul>',
      },
    },
    rrsp: {
      open: 'The account: an RRSP, once you know your room',
      openText: 'Your limit is on your latest Notice of Assessment, the summary the CRA sends after you file. An RRSP is usually free to open, online in a few minutes.',
      canClaim: (deadline: string, year: number) => `What’s in by ${deadline} can be claimed on your ${year} return.`,
      sixty: 'Deposits in the first 60 days of a year can count for the year before.',
      reportText: (quebec: string) => `Reported on Schedule 7, even with no income, and claimed on line 20800 in a year it lowers your tax.${quebec}`,
      claimText: (arrives: string, quebec: string) => `The amount comes off your income before tax, on line 20800. ${arrives}${quebec}`,
      inRetirement: 'In retirement',
      out: 'The money comes out as income',
      outText: 'Taxed then, often at a lower rate than today.',
    },
    tfsa: {
      inYear: (year: number) => `In ${year}`,
      open: 'The account: a TFSA',
      under18Text: 'From 18 (19 in some provinces). Usually free to open, with your Social Insurance Number and a photo ID.',
      once19: 'Once you’re 19',
      once18: 'Once you’re 18',
      turningText: (a: { at19: boolean; p: Province }) => `${a.at19 ? `From 19 in ${prov(a.p)}; the room from 18 waits for you.` : 'From your 18th birthday.'} Usually free to open, with your Social Insurance Number and a photo ID.`,
      openText: 'For Canadian residents 18 or older (19 in some provinces). Usually free and online, in a few minutes, with your Social Insurance Number and a photo ID.',
      from: (year: number) => `From ${year}`,
      addOnce: 'Money goes in once you have room',
      addOnceText: 'Room starts on January 1 of the year you turn 18, and more arrives every year. No deadline.',
      anyTime: 'Any time',
      putUpTo: (amount: string) => `Up to ${amount} goes in this year`,
      addWhen: 'Money goes in when you can',
      /** `next`: next year's new room, written, when the CRA has published it. */
      limitText: (a: { newRoom: string; year: number; next?: string; jan1: string }) => `Limit: ${a.newRoom} for ${a.year}, plus unused room. ${a.next === undefined ? 'New room' : `${a.next} more`} arrives on ${a.jan1}. No deadline.`,
      whenNeed: 'When you need it',
      outText: 'No tax and no penalty. You get that room back the next January 1.',
    },
  },
  /** The side question for a saver whose goal isn't a home. `since`: January 1 of the look-back year, written out; `href`: the FHSA calculator. */
  fhsaMaybe: {
    title: 'Might you buy your first home one day?',
    text: (a: { annual: string; lifetime: string; carry: string; open: boolean; deadline: string; year: number; openYear: number; since: string; href: string }) => `${FHSA} Room is ${a.annual} a year, ${a.lifetime} in all, and starts the year the account is opened, even empty: ${a.open ? `opened by ${a.deadline}, it has ${a.year}’s room` : `opened in ${a.openYear}, it has ${a.openYear}’s room`}. Up to ${a.carry} of unused room moves to the next year.</p><p>If you never buy, the money can move into your RRSP without using RRSP room, within 15 years of opening and by the end of the year you turn 71.</p><p>Who can open one: Canadian residents, 18 or older (19 in some provinces) and 71 or younger on December 31 of that year, who haven’t lived in a home they or their partner owned since ${a.since}. <a href="${a.href}">See your FHSA room and saving</a>`,
  },
  routeNote: 'The account can hold cash or investments: you can start with cash and decide later.',

  // Growth: what regular saving could become, as a range and never as a promise
  growth: {
    title: (years: number) => `If you keep it up for ${years} years`,
    /** `note`: what the figures assume, with a leading space, or ''. */
    caveat: (a: { home: boolean; note: string }) => `Example rates, before fees and inflation, not a forecast. Investments can lose value, and returns are never guaranteed.${a.home ? ' Money needed within a few years is often kept somewhere steadier, like a savings account.' : ''}${a.note}`,
    add: 'Add an amount to see what it could become.',
    /** "$200 a month for 5 years is $12,000 from you." */
    plain: (a: { each: string; years: number; total: string; most: boolean }) => `${a.each} for ${a.years} years is ${a.total} from you${a.most ? ', the most an FHSA takes in a lifetime' : ''}.`,
    fhsa: {
      prior: (life: string) => `An FHSA takes ${life} in a lifetime, counting anything you’ve already put in.`,
      priorSooner: (life: string) => `An FHSA takes ${life} in a lifetime, counting anything you’ve already put in, so you may reach the limit sooner.`,
      when: fhsaWhen,
      /**
       * The lead sentence when the FHSA's room shapes the picture. `pattern`: 'counting' when no two years
       * match; 'each' when every year takes the whole amount; 'takes' when every year takes the same part of
       * it (`c` a year); 'puts' when the first year differs (`first`, then `c` a year).
       */
      lead: (a: { pattern: 'counting' | 'each' | 'takes' | 'puts'; each: string; c: string; first: string; entered: boolean; sum: string; when: FhsaWhen }): string => {
        const when = fhsaWhen(a.when);
        if (a.pattern === 'counting') return `Counting only what an FHSA has room for each year, ${a.sum} comes from you ${when}.`;
        const pattern = a.pattern === 'each' ? a.each
          : a.pattern === 'takes' ? `Of your ${a.each}, an FHSA takes ${a.c} a year`
          : `This picture puts ${a.first} in your FHSA this year${a.entered ? ' (the room you entered)' : ''} and ${a.c} a year after that`;
        return `${pattern}${a.pattern === 'each' ? ' is ' : ': '}${a.sum} from you ${when}.`;
      },
      /** Trailing space: the next sentence follows. */
      yearly: (annual: string, carry: string) => `An FHSA has ${annual} of new room a year, plus up to ${carry} left unused the year before. `,
      /** `named`: the sentence before is the yearly rule, so the limit is named instead of "That". */
      stops: (a: { life: string; named: boolean; grows: boolean }) => `${a.named ? `${a.life} is` : 'That is'} the FHSA’s lifetime limit, so the deposits stop there${a.grows ? ' and the money keeps growing' : ''}.`,
      /** Leading space. */
      sooner: ' Anything you’ve already put in counts toward the limit too, so you may reach it sooner.',
      /** Leading space. */
      after: (year: number) => ` What you save after year ${year} would go in another account.`,
    },
    leans: (since: number) => `This counts the room you’d have if you’ve lived in Canada since ${since} and never put money in a TFSA.`,
    rule: {
      rrsp: (rate: string, room: string) => `New RRSP room each year is ${rate} of what you earned the year before, up to a yearly maximum: about ${room} at your income.`,
      under18: (since: number) => `TFSA room starts the year you turn 18, which for you is ${since}.`,
      known: (a: { since: number; room: string; year: number; next?: string; jan1: string }) => `If you’ve lived in Canada since ${a.since} and never put money in a TFSA, you have about ${a.room} of room for ${a.year}, and ${a.next === undefined ? 'new room' : `${a.next} more`} arrives on ${a.jan1}.`,
      unknown: (a: { newRoom: string; year: number; next?: string; nextYear: number }) => `A TFSA gets ${a.newRoom} of new room for ${a.year}${a.next === undefined ? '' : ` and ${a.next} for ${a.nextYear}`}. Earlier room you haven’t used fits too, but the plan can’t count it without the year you were born.`,
    },
    note: {
      /** Leading space. */
      rrsp: (nextYear: number, max: string) => ` It assumes your pay stays the same, with no workplace pension, and counts every later year at the ${nextYear} maximum of ${max}.`,
      /** Leading space. */
      tfsa: (lastYear: number, limit: string) => ` Years after ${lastYear} are counted at the ${lastYear} limit of ${limit}.`,
    },
    nothing: (years: number) => `Nothing goes in during these ${years} years.`,
    /** `first` goes in this year, then `c` every year; `mark`: the RRSP room is only assumed, or the first year is the limit. */
    thenEven: (a: { first: string; mark: 'room' | 'limit' | ''; c: string; total: string; years: number }) => `This picture puts in ${a.first} this year${a.mark === 'room' ? ', if you have the room,' : a.mark === 'limit' ? ' (your limit)' : ''} and ${a.c} a year after that: ${a.total} from you over ${a.years} years.`,
    fitsFirst: (a: { each: string; full: number; total: string; years: number }) => `Your ${a.each} fits for the first ${a.full === 1 ? 'year' : `${a.full} years`}, then only what your room allows: ${a.total} from you over ${a.years} years.`,
    under18: (a: { since: number; total: string; years: number }) => `This picture puts in nothing until ${a.since}, then what fits each year: ${a.total} from you over ${a.years} years.`,
    counting: (total: string, years: number) => `Counting only what fits each year, ${total} comes from you over ${years} years.`,
  },
  detail: { tfsaRoom: 'Work out your TFSA room', tryOther: 'Try other amounts and returns', full: 'See the full breakdown' },
  planTitle: (acct: Acct) => `Your ${NAME[acct]} plan, step by step`,
  sumTitle: { tfsa: 'How a TFSA is taxed', other: 'What it costs you' },
  cta: {
    button: (acct: Acct) => `Open ${an(acct)} ${NAME[acct]} at Wealthsimple`,
    under18: { title: 'Nothing to open yet', lead: (since: number) => `You can open a TFSA at 18 (19 in some provinces). Your room starts in ${since}.` },
    open: { title: 'Opening the account', lead: 'You choose the account on Wealthsimple’s sign-up page.' },
  },
  /** What a screen reader hears once the plan has changed. */
  announce: {
    tfsa: (title: string, why: string) => `${title}. ${why}`,
    noTax: (title: string) => `${title}. You don’t pay income tax this year, so the deduction can wait for a later year.`,
    saving: (a: { title: string; save: string; ifRoom: boolean }) => `${a.title}. Estimated income tax you would no longer pay: ${a.save}${a.ifRoom ? ', if you have the RRSP room' : ''}.`,
  },

  /** Words the planner's browser script writes (src/scripts/planner.ts); Planner.astro prints the same ones at build time. */
  script: {
    tfsaNote: (a: { since: number; room: string; year: number }) => `If you’ve lived in Canada since ${a.since} and never put money in a TFSA, you have about ${a.room} of room for ${a.year}. CRA My Account shows your exact figure.`,
    tfsaStarts: (since: number) => `TFSA room starts the year you turn 18, which for you is ${since}.`,
    years: (n: number) => `${n} years`,
    range: (low: string, high: string) => `${low} to ${high}`,
    peek: (acct: Acct, saving: boolean) => (saving ? `${NAME[acct]} first, less tax` : `${NAME[acct]} first`),
    /** HTML: a room figure moved the plan to another account. */
    switched: (acct: Acct) => `That changes your plan: it now starts with ${an(acct)} ${NAME[acct]}. <a href="#plan">See the new plan</a>`,
    copied: 'Link copied. The numbers are in the link, not on a server.',
    inBar: 'The link is now in your address bar',
    copy: 'Copy a link to this plan',
    change: 'Change',
  },
};

export type PlanCopy = typeof en;
