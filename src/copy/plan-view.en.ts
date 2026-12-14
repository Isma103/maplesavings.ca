// The words of the home page plan (src/lib/plan-view.ts, rendered by src/components/Planner.astro at
// build time and by src/scripts/planner.ts in the browser), and of the plan's browser script. The French
// twin is ./plan-view.fr.ts; TypeScript refuses it if it lacks anything this file has.
//
// No figure is typed here: amounts, rates and dates arrive already written in the page's language
// (planView formats them with formatter(lang)), and every branch is decided in plan-view.ts. Where a
// sentence changes with a condition, the condition comes in as a flag, so each language can build the
// whole sentence its own way. tests/plan-view.test.ts pins this English, word for word.
import { PROVINCE_NAMES, type Province } from '../lib/tax/engine';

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

  // A deduction: the FHSA or the RRSP
  why: {
    fhsaNoTax: 'It’s the one account whose deposits can lower your tax, now or in a later year, and that lets you take the money out tax-free for your first home.',
    fhsa: 'It’s the one account that lowers your tax when you put money in and lets you take it out tax-free for your first home.',
    rrsp: (cents: string) => `At your income, money you put in takes about ${cents} per dollar off your tax. You pay tax when you take it out in retirement, often at a lower rate.`,
  },
  bigLabel: {
    monthly: 'Income tax you’d no longer pay each year',
    forYear: (year: number) => `Income tax you’d no longer pay for ${year}`,
    inAYear: 'Income tax you’d no longer pay in a year',
    keep: 'A deduction you can keep for a later year',
  },
  bigNote: {
    askAmount: 'Type an amount you could put aside to see what it takes off your tax.',
    noTax: (a: { year: number; fileYear: number; acct: Acct }) => `You don’t pay income tax for ${a.year}, so there’s nothing to lower yet. File your ${a.fileYear} return anyway, with ${a.acct === 'fhsa' ? 'Schedule 15' : 'Schedule 7'}, and claim it in a later year.`,
    monthly: (a: { year: number; amount: string; known: boolean }) => `Estimated at ${a.year} tax rates for ${a.amount} a year${a.known ? '' : ', if you have that much RRSP room'}.`,
    open: (a: { acct: Acct; deadline: string; known: boolean }) => `Estimated, if it’s in ${a.acct === 'fhsa' ? 'your FHSA ' : ''}by ${a.deadline}${a.known ? '' : ' and you have the RRSP room'}.`,
    late: (a: { year: number; nextYear: number; known: boolean }) => `Estimated at ${a.year} tax rates. Deposits made now count on your ${a.nextYear} return${a.known ? '' : ', if you have the RRSP room'}.`,
  },
  sum: {
    into: (acct: Acct) => `Into your ${NAME[acct]} this year`,
    noLonger: 'Income tax you no longer pay',
    cost: 'What it costs you after tax',
  },
  timing: {
    askAmount: 'Add an amount to see what it takes off your tax.',
    noTax: (a: { income: string; p: Province; year: number }) => `At ${a.income} a year in ${prov(a.p)} you don’t pay income tax for ${a.year}. You don’t have to claim an FHSA deduction in the year you put the money in, so it can wait for a year when it lowers your tax.`,
    tooSmall: 'An amount this small doesn’t change your tax by a full dollar.',
    monthly: (known: boolean) => `You still put in the full amount over the year. The saving comes back when you file your return for that year, as a bigger refund or a smaller bill${known ? '' : ', if you have the room'}.`,
    yearly: (known: boolean) => `You still put in the full amount. The saving comes back when you file your tax return, as a bigger refund or a smaller bill${known ? '' : ', if you have the room'}.`,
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
    note: (a: { save: string; fed: string; provSave: string; p: Province; cents: string }) => `Of the ${a.save}, ${a.fed} is federal tax and ${a.provSave} is ${prov(a.p)} tax. That is about ${a.cents} back for each dollar you put in. It assumes your income comes from a job and that you file on your own.`,
  },
  /** What happens to the part of the amount the first account can't take. */
  other: {
    title: (amount: string) => `The other ${amount}`,
    roomNew: (annual: string) => `A new FHSA has ${annual} of room a year`,
    roomYours: (amount: string) => `Your FHSA has room for ${amount}`,
    /** Leading space. */
    alsoZero: ' That would bring your income tax to zero with some deduction left over, which you could claim in a later year.',
    fhsaNoRrsp: (roomSaid: string, tail: string) => `${roomSaid}. With no RRSP room, the rest can go in a TFSA: no tax break, but you can take it out any time.${tail}`,
    fhsaRrspNothing: (roomSaid: string, tail: string) => `${roomSaid}. The rest can go in a TFSA, which has no tax break but stays flexible.${tail}`,
    fhsaSplit: (a: { roomSaid: string; rrsp: string; rrspSave: string; alsoZero: string; tfsa: string; tail: string }) => `${a.roomSaid}. Your RRSP limit covers ${a.rrsp} of the rest, which would take about ${a.rrspSave} more off your tax.${a.alsoZero} The other ${a.tfsa} can go in a TFSA, which has no tax break but stays flexible.${a.tail}`,
    fhsaEither: (a: { roomSaid: string; known: boolean; rrspSave: string; alsoZero: string; tail: string }) => `${a.roomSaid}. The rest can go in an RRSP${a.known ? '' : ' if you have the room'}, which would take about ${a.rrspSave} more off your tax, or in a TFSA, which has no tax break but stays flexible.${a.alsoZero}${a.tail}`,
    rrsp: (limit: string, tail: string) => `Your RRSP limit covers ${limit}. The rest can go in a TFSA: no tax break, but you can take it out any time.${tail}`,
  },
  flexible: {
    title: 'Want to keep the money flexible?',
    text: 'A TFSA has no deduction to save for later, but you can take money out any time, for anything. The FHSA is the better fit when a first home is the goal: it can stay open for up to 15 years, and if you don’t buy, it can move into an RRSP without using RRSP room.',
  },
  unused: {
    title: 'More deduction than you can use this year',
    text: (acct: Acct) => `Your ${NAME[acct]} deduction brings your income tax to zero with some left over. You don’t lose it: you can claim the rest in a later year.`,
  },

  // A TFSA: no deduction
  tfsaWhy: {
    /** `since`: January 1 of the look-back year, written out. */
    blocked: (since: string) => `Because you’ve lived in a home that you or your partner owned since ${since}, the FHSA isn’t open to you right now. A TFSA works well for a down payment: what it earns generally isn’t taxed in Canada, and you can take it out any time.`,
    fhsaFull: (a: { year: number; lifetime: string; annual: string; nextJan1: string }) => `Your FHSA has no room left for ${a.year}. Unless you’ve reached the ${a.lifetime} lifetime limit, ${a.annual} of new room arrives on ${a.nextJan1}. Until then a TFSA keeps the down payment growing.`,
    noTax: (a: { income: string; p: Province; year: number }) => `At ${a.income} a year in ${prov(a.p)} you don’t pay income tax for ${a.year}, so an RRSP deduction has nothing to lower. A TFSA still shelters what your savings earn.`,
    rrspFull: (a: { year: number; rate: string }) => `You have no RRSP room left for ${a.year}. New room comes from what you earn this year (${a.rate}, up to the yearly maximum), so a TFSA is the place to start in the meantime.`,
    compare: (cents: string) => `At your income an RRSP would take about ${cents} per dollar off your tax. A TFSA keeps your savings flexible instead, and RRSP room you don’t use carries forward to a year when your income, and the saving, may be higher.`,
    flex: 'It’s the flexible one. Put money in, take it out any time for anything, and what it earns generally isn’t taxed in Canada.',
  },
  hbp: {
    title: 'What about an RRSP?',
    text: (max: string) => `The Home Buyers’ Plan lets you take up to ${max} out of an RRSP for a first home and repay it over 15 years. It works with money already in your RRSP: what you put in has to stay there at least 90 days before you take it out under the plan, or it may not be deductible. An RRSP deposit saves the most at a higher income.`,
  },
  compareTitle: 'This plan starts with a TFSA and keeps your RRSP room for later',
  under18Title: 'This plan starts with a TFSA when you turn 18',
  tfsaBig: {
    label: { under18: 'Your TFSA room starts in', held: 'Into your TFSA this year', monthly: 'Into your TFSA each year', plain: 'Into your TFSA' },
    note: {
      under18: 'The year you turn 18. Until then a regular savings account can hold what you save.',
      plain: 'No tax break today. What it earns generally isn’t taxed in Canada, while it grows or when you take it out, as long as you stay within your room.',
    },
  },
  tfsaSum: { held: 'Into your TFSA this year', breakToday: 'Tax break today', onEarnings: 'Canadian tax on what it earns', onWithdrawal: 'Tax when you take it out', none: 'None' },
  tfsaTiming: 'A TFSA doesn’t lower your tax today. Its advantage comes later: what your savings earn stays yours.',
  rrspInstead: {
    title: { compare: 'What an RRSP would do instead', flex: 'Could an RRSP lower my tax?', other: 'Want a tax break today instead?' },
    /** `how`: up to the RRSP limit, all of an amount the TFSA can only take part of, or the same amount. */
    text: (a: { how: 'limit' | 'all' | 'same'; amount: string; save: string; known: boolean }) => `${a.how === 'limit' ? `Putting ${a.amount} of it in an RRSP (your limit)` : a.how === 'all' ? `Putting all ${a.amount} in an RRSP instead` : `Putting the same ${a.amount} in an RRSP`} would take about ${a.save} off this year’s tax${a.known ? '' : ', if you have the room'}. The trade: that money is meant for retirement and is taxed when it comes out.`,
  },
  turning18: {
    title19: (p: Province) => `In ${prov(p)}, a TFSA opens at 19`,
    title18: 'You can open it from your 18th birthday',
    text19: (a: { year: number; p: Province; newRoom: string }) => `Your room starts in ${a.year}, the year you turn 18, but in ${prov(a.p)} you can only open a TFSA once you’re 19. The ${a.newRoom} isn’t lost: it waits and is added to the next year’s room. Until then a regular savings account can hold what you save.`,
    text18: (year: number) => `Your room starts in ${year}, the year you turn 18, and you can open a TFSA from your 18th birthday. Until then a regular savings account can hold what you save.`,
  },
  notYet: {
    title: 'Not 18 yet',
    text: (since: number) => `TFSA room starts the year you turn 18, which for you is ${since}. Until then a regular savings account can hold what you save. In some provinces you can only open a TFSA at 19; the room from 18 waits for you.`,
  },
  tfsaRest: {
    /** `then`: no published limit for next year yet, more left over than next year's room, or all of it fits then. */
    known: (a: { since: number; room: string; year: number; then: 'unknown' | 'part' | 'all'; next: string; jan1: string; overTax: string }) => `If you’ve lived in Canada since ${a.since} and never put money in a TFSA, you have about ${a.room} of room for ${a.year}. ${a.then === 'unknown'
      ? `More can go in when new room arrives on ${a.jan1}; the rest can go in another account now.`
      : a.then === 'part'
      ? `Up to ${a.next} of the rest can go in on ${a.jan1}, when new room arrives. What is left needs another account.`
      : `The rest can go in on ${a.jan1}, when ${a.next} of new room arrives, or in another account now.`} Going over your room is taxed at ${a.overTax} a month.`,
    unknown: (a: { newRoom: string; year: number; first: number; overTax: string }) => `A TFSA gets ${a.newRoom} of new room for ${a.year}. More fits only if you have room you haven’t used from earlier years, which has been building since ${a.first} or the year you turned 18, whichever is later. Add the year you were born under “Check your room” and the plan will count it. Going over your room is taxed at ${a.overTax} a month.`,
  },

  // Room: what the plan assumes
  room: {
    fhsaNew: (annual: string, year: number) => `This assumes a new FHSA, which has ${annual} of room for ${year}.`,
    fhsaMax: (max: string) => `Using ${max}, the most an FHSA can have in a year.`,
    fhsaYours: (amount: string) => `Using the ${amount} of FHSA room you entered.`,
    rrspKnown: 'Using the RRSP limit you entered.',
    rrspBig: (amount: string, yearMax: string) => `This assumes you have ${amount} of RRSP room. One year adds ${yearMax} at most, so that much only fits if you have room you haven’t used from earlier years.`,
    rrspAssume: (amount: string) => `This assumes you have ${amount} of RRSP room. In a first job you may have none yet.`,
    tfsaUnder18: (since: number) => `Your TFSA room starts in ${since}, the year you turn 18.`,
    tfsa: (a: { newRoom: string; year: number; first: number }) => `You can put in ${a.newRoom} for ${a.year}, plus any room you haven’t used since ${a.first} or the year you turned 18, whichever is later.`,
  },

  // Route: the steps, with the real dates
  route: {
    /** Leading space. */
    quebec: ' In Quebec you claim it on your provincial return as well.',
    arrives: { saving: 'That’s when the saving shows up.', keep: 'You can claim the deduction then, or keep it for a later year when it lowers your tax.' },
    first: 'First',
    thisYear: 'This year',
    atTaxTime: 'At tax time',
    /** `date`: a short date with its year ("Dec 31, 2026"). */
    by: (date: string) => `By ${date}`,
    putIn: (amount: string) => `Put in ${amount}`,
    putMonthly: (amount: string) => `Put in ${amount} a month`,
    report: 'Report it when you file',
    claim: 'Claim it when you file',
    out: 'Take it out tax-free',
    fhsa: {
      open: 'Open an FHSA',
      openText: 'Usually free to open at a bank or investing app, and often done online in a few minutes. You’ll need your Social Insurance Number and a photo ID. Your room (what you’re allowed to put in) starts the year you open it, even before you put money in.',
      putUpTo: (amount: string, year: number) => `Put in up to ${amount} for ${year}`,
      putWhatYouCan: (year: number) => `Put in what you can for ${year}`,
      onlyBy: (a: { deadline: string; year: number; monthly: boolean }) => `Only what’s in by ${a.deadline} counts on your ${a.year} return. The FHSA has no extra time in the new year${a.monthly ? '; later deposits count for the year after' : ''}.`,
      calendar: 'Deposits count for the calendar year they’re made in. The FHSA has no extra time in the new year.',
      reportText: (quebec: string) => `Report it on Schedule 15 when you file, even with no income. Claim it on line 20805 in a year it lowers your tax.${quebec}`,
      claimText: (arrives: string, quebec: string) => `Line 20805 of your return; tax software asks for it. ${arrives}${quebec}`,
      whenBuy: 'When you buy',
      outText: 'For your first home, the money and everything it earned come out tax-free, with nothing to repay, if the withdrawal qualifies: you’re still a first-time buyer, you have a written agreement to buy or build a home in Canada that you’ll own or finish before October 1 of the year after you take the money out, you haven’t owned that home for more than 30 days, you stay a Canadian resident until you buy, and you plan to live in it within a year. You ask your FHSA provider with Form RC725.',
    },
    rrsp: {
      open: 'Check your room, then open an RRSP',
      openText: 'Your limit is on your latest Notice of Assessment and in CRA My Account. Opening one is usually free and can often be done online in a few minutes.',
      canClaim: (deadline: string, year: number) => `Deposits made up to ${deadline} can be claimed on your ${year} return.`,
      sixty: 'Deposits in the first 60 days of a year can be claimed on the previous year’s return.',
      reportText: (quebec: string) => `Report it on Schedule 7 when you file, even with no income. Claim it on line 20800 in a year it lowers your tax.${quebec}`,
      claimText: (arrives: string, quebec: string) => `Line 20800 of your return. ${arrives}${quebec}`,
      inRetirement: 'In retirement',
      out: 'Take it out as income',
      outText: 'Withdrawals are taxed as income then, often at a lower rate than the one you’re saving at today.',
    },
    tfsa: {
      inYear: (year: number) => `In ${year}`,
      open: 'Open a TFSA',
      under18Text: 'You can open one once you’re 18 (19 in some provinces). It’s usually free to open at a bank or investing app, and you’ll need your Social Insurance Number and a photo ID.',
      once19: 'Once you’re 19',
      once18: 'Once you’re 18',
      turningText: (a: { at19: boolean; p: Province }) => `${a.at19 ? `In ${prov(a.p)} you can open one at 19; the room from 18 waits for you.` : 'You can open one from your 18th birthday.'} It’s usually free to open at a bank or investing app, and you’ll need your Social Insurance Number and a photo ID.`,
      openText: 'Usually free to open at a bank or investing app, and often done online in a few minutes. You’ll need your Social Insurance Number and a photo ID.',
      from: (year: number) => `From ${year}`,
      addOnce: 'Add money once you have room',
      addOnceText: 'Room arrives on January 1 of the year you turn 18, and every year after adds its own limit. There’s no deadline.',
      anyTime: 'Any time',
      putUpTo: (amount: string) => `Put in up to ${amount} this year`,
      addWhen: 'Add money when you can',
      /** `next`: next year's new room, written, when the CRA has published it. */
      limitText: (a: { newRoom: string; year: number; next?: string; jan1: string }) => `There’s no deadline. The limit is ${a.newRoom} for ${a.year} plus room you haven’t used, and ${a.next === undefined ? 'new room' : `${a.next} more`} arrives on ${a.jan1}.`,
      whenNeed: 'When you need it',
      outText: 'No tax and no penalty. What you take out is added back to your room on January 1 of the next year.',
    },
  },
  /** The side question for a saver whose goal isn't a home. `since`: January 1 of the look-back year, written out; `href`: the FHSA calculator. */
  fhsaMaybe: {
    title: 'Might you buy your first home one day?',
    text: (a: { annual: string; lifetime: string; carry: string; open: boolean; deadline: string; year: number; openYear: number; since: string; href: string }) => `An FHSA (First Home Savings Account) gives the same kind of deduction as an RRSP, and you can take the money out tax-free to buy your first home. Its room, ${a.annual} a year and ${a.lifetime} in all, only starts the year you open one, even with nothing in it, and up to ${a.carry} of unused room carries forward. ${a.open ? `Open one by ${a.deadline} and ${a.year}’s room is yours.` : `Open one in ${a.openYear} and ${a.openYear}’s room is yours.`} If you never buy, you can move the money into your RRSP without using RRSP room, as long as you do it within 15 years of opening the account and by the end of the year you turn 71. It’s for Canadian residents buying their first home who are 18 or older when they open it (19 in some provinces) and 71 or younger on December 31 of that year: you can’t have lived in a home you or your partner owned since ${a.since}. <a href="${a.href}">See your FHSA room and saving</a>`,
  },
  routeNote: 'Inside the account you can hold cash or investments. The tax rules are the same either way, and you can start with cash and decide later.',

  // Growth: what regular saving could become, as a range and never as a promise
  growth: {
    title: (years: number) => `If you keep it up for ${years} years`,
    /** `note`: what the figures assume, with a leading space, or ''. */
    caveat: (a: { home: boolean; note: string }) => `These rates are examples, before fees and inflation, not a forecast. Investments can lose value, and returns are never guaranteed.${a.home ? ' Money needed within a few years is often kept somewhere steadier, like a savings account or a GIC, which earns less.' : ''}${a.note}`,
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
    under18: { title: 'Nothing to open yet', lead: (since: number) => `You can open a TFSA once you’re 18 (19 in some provinces), and your room starts in ${since}. Until then a regular savings account can hold what you save.` },
    open: { title: 'Open the account', lead: 'The button below goes to Wealthsimple. Any bank or investing app that offers these accounts follows the same tax rules.' },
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
