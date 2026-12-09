// Turns a Plan into the words and figures the page shows. Pure (no DOM), so the same function
// renders the example at build time and every change in the browser, and it is unit-tested
// (tests/plan-view.test.ts): every sum on screen has to add up to the dollar.
import { buildPlan, projectSavings, roomRule, rrspNewRoom, GROWTH_RATES, LAST_ROOM_YEAR, type Cadence, type Goal, type Plan, type PlanInput, type Projection } from './plan';
import { PROVINCE_NAMES } from './tax/engine';
import { CURRENT_YEAR, DEADLINES, PARAMS, PUBLISHED_2027 } from './tax/params';
import { TFSA_FIRST_YEAR, TFSA_LIMITS } from './tfsa';

export { tfsaRoomFromBirthYear } from './plan';

export type AccountWorld = 'sun' | 'pine' | 'lake';

export interface ViewInput extends PlanInput {
  cadence: Cadence;
  /** The figure as typed: per month or per year, depending on cadence. `amount` is always per year. */
  entered: number;
  /** Years to project in the growth picture. */
  horizon?: number;
  /** Today, for deadlines that have already passed. */
  now?: Date;
}

export interface Row { label: string; value: string; tone?: 'mark' | 'total' | 'head' }
export interface Stop { when: string; title: string; text: string; kind: 'now' | 'date' | 'dest' }
/** `fold`: a side question, shown closed (a details element) so it doesn't compete with the plan. */
export interface Extra { title: string; text: string; fold?: boolean }

export interface PlanView {
  plan: Plan;
  world: AccountWorld;
  code: 'FHSA' | 'RRSP' | 'TFSA';
  full: string;
  title: string;
  /** Heading of the plan section under the hero. */
  planTitle: string;
  why: string;
  bigLabel: string;
  big: string;
  /** The headline as a number for the page to count to, or null when it is a year rather than money. */
  bigValue: number | null;
  bigNote: string;
  /** Share of the contribution that is the saver's own cost, and the share that comes back as lower tax (0 to 100). */
  split: { you: number; back: number; youLabel: string; backLabel: string } | null;
  /** Heading of the worked sum. */
  sumTitle: string;
  sum: Row[];
  timing: string;
  /** The before-and-after arithmetic behind the saving; empty when the account has no deduction. */
  work: Row[];
  workNote: string;
  extras: Extra[];
  room: { kind: 'fhsa' | 'rrsp' | 'tfsa'; text: string };
  route: Stop[];
  routeNote: string;
  /** `lead` says what goes in; `why` (may be empty) gives the rule when a limit shaped it; `text` is both, for tests and readers of the whole. */
  growth: { title: string; lead: string; why: string; text: string; caveat: string; horizons: number[]; horizon: number; projection: Projection };
  /** `open` is false when there is no account this saver can open yet: the button and its referral terms are then not shown. */
  cta: { open: boolean; title: string; button: string; lead: string };
  detail: { href: string; label: string };
  announce: string;
}

export const money = (n: number) => `$${Math.round(n).toLocaleString('en-CA')}`;
const cents = (rate: number) => `${Math.round(rate * 100)}¢`;
const minus = (n: number) => (Math.round(n) === 0 ? money(0) : `−${money(n)}`);

/** Where the age to sign a contract, and so to open a TFSA, is 19 (CRA, "Before you contribute to a TFSA"). TFSA room still starts at 18. */
const AGE_19: readonly string[] = ['BC', 'NB', 'NL', 'NS', 'NT', 'NU', 'YT'];

export const HORIZONS: Record<Goal, { options: number[]; start: number }> = {
  home: { options: [3, 5, 10], start: 5 },
  retire: { options: [10, 20, 30], start: 20 },
  flex: { options: [5, 10, 20], start: 10 },
};

export function planView(input: ViewInput): PlanView {
  const now = input.now ?? new Date();
  const plan = buildPlan({ ...input, now });
  const Y = CURRENT_YEAR;
  const L = PARAMS[Y].limits;
  // Room is counted for the calendar year the visitor is in (plan.ts, roomYear); tax stays on Y's rates.
  const R = plan.roomYear;
  const tfsaNew = plan.tfsaNew;
  /** Next January's TFSA limit, once the CRA has published it. */
  const tfsaNext: number | undefined = TFSA_LIMITS[R + 1];
  const prov = PROVINCE_NAMES[input.province];
  const income = Math.max(0, Math.round(input.income));
  const monthly = input.cadence === 'month';
  const A = Math.max(0, Math.round(input.amount));
  const entered = Math.max(0, Math.round(input.entered));
  const each = monthly ? `${money(entered)} a month` : `${money(A)} a year`;
  const { lead, leadAmt, leadSave } = plan;
  const fhsaOpen = now.getTime() <= new Date(`${DEADLINES.fhsa.date}T23:59:59`).getTime();
  const rrspOpen = now.getTime() <= new Date(`${DEADLINES.rrsp.date}T23:59:59`).getTime();
  const lookback = R - 4;

  const code = lead === 'fhsa' ? 'FHSA' : lead === 'rrsp' ? 'RRSP' : 'TFSA';
  const world: AccountWorld = lead === 'fhsa' ? 'sun' : lead === 'rrsp' ? 'pine' : 'lake';
  const full = { fhsa: 'First Home Savings Account', rrsp: 'Registered Retirement Savings Plan', tfsa: 'Tax-Free Savings Account' }[lead];
  const an = lead === 'tfsa' ? 'a' : 'an';
  const putIn = monthly ? `You put in (${money(entered)} a month)` : 'You put in';
  /** Room holds part of the amount back this year, so nothing below may tell the saver to put all of it in. */
  const held = leadAmt < A;
  const under18 = lead === 'tfsa' && plan.tfsaSince !== null && plan.tfsaSince > R;
  /** Room starts this year, the year the saver turns 18: the account can only be opened from the 18th birthday, or the 19th where
   *  that is the age to sign a contract (CRA, "Before you contribute to a TFSA"; the room from 18 waits). */
  const turning18 = lead === 'tfsa' && plan.tfsaSince === R && input.birthYear !== undefined && R - input.birthYear === 18;
  const at19 = AGE_19.includes(input.province);
  /** Said after any suggestion to put more than a year's new room in a TFSA (tax review 2026-12-02, finding 6). */
  const tfsaRoomToo = (amount: number) => (amount > tfsaNew ? ` A TFSA only takes what you have room for: ${money(tfsaNew)} is new for ${R}, plus room you haven’t used.` : '');
  const extras: Extra[] = [];

  let title = `Start with ${an} ${code}`;
  let why = '';
  let bigLabel = '';
  let big = '';
  let bigValue: number | null = 0;
  let bigNote = '';
  let sum: Row[] = [];
  let timing = '';
  let work: Row[] = [];
  let workNote = '';
  let split: PlanView['split'] = null;

  if (lead !== 'tfsa') {
    // A deduction: the saving, the sum behind it and the before-and-after work.
    const taxBefore = Math.round(plan.taxBefore);
    const taxAfter = taxBefore - leadSave; // derived, so the work shown always adds up to the dollar
    const provSave = leadSave - plan.leadFedSave;
    const known = lead === 'fhsa' || plan.rrspRoomKnown;
    const open = lead === 'fhsa' ? fhsaOpen : rrspOpen;
    const deadline = lead === 'fhsa' ? DEADLINES.fhsa.label : DEADLINES.rrsp.label;
    const ifRoom = known ? '' : ', if you have the room';
    why = lead === 'fhsa'
      ? plan.noTax
        ? 'It’s the one account whose deposits can lower your tax, now or in a later year, and that lets you take the money out tax-free for your first home.'
        : 'It’s the one account that lowers your tax when you put money in and lets you take it out tax-free for your first home.'
      : `At your income, money you put in takes about ${cents(plan.leadPerDollar)} per dollar off your tax. You pay tax when you take it out in retirement, often at a lower rate.`;
    // "for 2026" is only said while a deposit can still count for 2026.
    bigLabel = monthly ? 'Income tax you’d no longer pay each year' : open ? `Income tax you’d no longer pay for ${Y}` : 'Income tax you’d no longer pay in a year';
    if (plan.noTax && leadAmt > 0) bigLabel = 'A deduction you can keep for a later year';
    bigValue = plan.noTax && leadAmt > 0 ? leadAmt : leadSave;
    big = money(bigValue);
    bigNote = leadAmt <= 0
      ? 'Type an amount you could put aside to see what it takes off your tax.'
      : plan.noTax
      ? `You don’t pay income tax for ${Y}, so there’s nothing to lower yet. File your ${open ? Y : Y + 1} return anyway, with ${lead === 'fhsa' ? 'Schedule 15' : 'Schedule 7'}, and claim it in a later year.`
      : monthly
        ? `Estimated at ${Y} tax rates for ${money(leadAmt)} a year${known ? '' : ', if you have that much RRSP room'}.`
        : open
          ? `Estimated, if it’s in ${lead === 'fhsa' ? 'your FHSA ' : ''}by ${deadline}${known ? '' : ' and you have the RRSP room'}.`
          : `Estimated at ${Y} tax rates. Deposits made now count on your ${Y + 1} return${known ? '' : ', if you have the RRSP room'}.`;
    sum = [
      // When room caps the deposit, the row is named for what goes in, so it can't contradict the sentence above it.
      { label: leadAmt < A ? `Into your ${code} this year` : putIn, value: money(leadAmt) },
      { label: 'Income tax you no longer pay', value: minus(leadSave), tone: leadSave > 0 ? 'mark' : undefined },
      { label: 'What it costs you after tax', value: money(leadAmt - leadSave), tone: 'total' },
    ];
    timing = leadAmt <= 0
      ? 'Add an amount to see what it takes off your tax.'
      : plan.noTax
        ? `At ${money(income)} a year in ${prov} you don’t pay income tax for ${Y}. You don’t have to claim an FHSA deduction in the year you put the money in, so it can wait for a year when it lowers your tax.`
        : leadSave <= 0
          ? 'An amount this small doesn’t change your tax by a full dollar.'
          : monthly
            ? `You still put in the full amount over the year. The saving comes back when you file your return for that year, as a bigger refund or a smaller bill${ifRoom}.`
            : `You still put in the full amount. The saving comes back when you file your tax return, as a bigger refund or a smaller bill${ifRoom}.`;
    if (leadAmt > 0 && leadSave > 0) {
      const back = Math.max(0, Math.min(100, (leadSave / leadAmt) * 100));
      split = { you: 100 - back, back, youLabel: `${money(leadAmt - leadSave)} from you`, backLabel: `${money(leadSave)} back at tax time` };
      work = [
        { label: `Without the ${code}`, value: '', tone: 'head' },
        { label: 'Your income', value: money(income) },
        { label: `Income tax, federal and ${prov}`, value: money(taxBefore) },
        { label: `With ${money(leadAmt)} in the ${code}`, value: '', tone: 'head' },
        { label: `Your income, less the ${money(leadAmt)}`, value: money(Math.max(0, income - leadAmt)) },
        { label: 'Income tax', value: money(taxAfter) },
        { label: 'The difference', value: money(leadSave), tone: 'total' },
      ];
      workNote = `Of the ${money(leadSave)}, ${money(plan.leadFedSave)} is federal tax and ${money(provSave)} is ${prov} tax. That is about ${cents(plan.leadPerDollar)} back for each dollar you put in. It assumes your income comes from a job and that you file on your own.`;
    }

    if (plan.restAmt > 0 && lead === 'fhsa') {
      const roomSaid = input.fhsaRoom === undefined ? `A new FHSA has ${money(L.fhsaAnnual)} of room a year` : `Your FHSA has room for ${money(leadAmt)}`;
      const alsoZero = plan.restUnused ? ' That would bring your income tax to zero with some deduction left over, which you could claim in a later year.' : '';
      const tfsaLeft = plan.restAmt - plan.rrspAmt;
      extras.push({
        title: `The other ${money(plan.restAmt)}`,
        text: plan.rrspAmt <= 0
          ? `${roomSaid}. With no RRSP room, the rest can go in a TFSA: no tax break, but you can take it out any time.${tfsaRoomToo(plan.restAmt)}`
          : plan.rrspSave <= 0
            ? `${roomSaid}. The rest can go in a TFSA, which has no tax break but stays flexible.${tfsaRoomToo(plan.restAmt)}`
          : plan.rrspRoomKnown && tfsaLeft > 0
            ? `${roomSaid}. Your RRSP limit covers ${money(plan.rrspAmt)} of the rest, which would take about ${money(plan.rrspSave)} more off your tax.${alsoZero} The other ${money(tfsaLeft)} can go in a TFSA, which has no tax break but stays flexible.${tfsaRoomToo(tfsaLeft)}`
            : `${roomSaid}. The rest can go in an RRSP${plan.rrspRoomKnown ? '' : ' if you have the room'}, which would take about ${money(plan.rrspSave)} more off your tax, or in a TFSA, which has no tax break but stays flexible.${alsoZero}${tfsaRoomToo(plan.restAmt)}`,
      });
    }
    if (plan.restAmt > 0 && lead === 'rrsp') {
      extras.push({ title: `The other ${money(plan.restAmt)}`, text: `Your RRSP limit covers ${money(leadAmt)}. The rest can go in a TFSA: no tax break, but you can take it out any time.${tfsaRoomToo(plan.restAmt)}` });
    }
    if (plan.noTax && leadAmt > 0) {
      extras.push({ title: 'Want to keep the money flexible?', text: 'A TFSA has no deduction to save for later, but you can take money out any time, for anything. The FHSA is the better fit when a first home is the goal: it can stay open for up to 15 years, and if you don’t buy, it can move into an RRSP without using RRSP room.' });
    } else if (plan.leadUnused) {
      extras.push({ title: 'More deduction than you can use this year', text: `Your ${code} deduction brings your income tax to zero with some left over. You don’t lose it: you can claim the rest in a later year.` });
    }
  } else {
    // A TFSA: no deduction, so the figures are about what is never taxed.
    const rrspPer = plan.rrspAmt > 0 ? plan.rrspSave / plan.rrspAmt : 0;
    if (plan.fhsaBlocked) {
      why = `Because you’ve lived in a home that you or your partner owned since January 1, ${lookback}, the FHSA isn’t open to you right now. A TFSA works well for a down payment: what it earns isn’t taxed in Canada, and you can take it out any time.`;
    } else if (plan.fhsaFull) {
      why = `Your FHSA has no room left for ${R}. Unless you’ve reached the ${money(L.fhsaLifetime)} lifetime limit, ${money(L.fhsaAnnual)} of new room arrives on January 1, ${R + 1}. Until then a TFSA keeps the down payment growing.`;
      extras.push({ title: 'What about an RRSP?', text: 'The Home Buyers’ Plan lets you take up to $60,000 out of an RRSP for a first home and repay it over 15 years. It suits you if you have RRSP room and a higher income.' });
    } else if (plan.noTax) {
      why = `At ${money(income)} a year in ${prov} you don’t pay income tax for ${Y}, so an RRSP deduction has nothing to lower. A TFSA still shelters what your savings earn.`;
    } else if (plan.rrspFull) {
      why = `You have no RRSP room left for ${rrspOpen ? Y : Y + 1}. New room comes from what you earn this year (18%, up to the yearly maximum), so a TFSA is the place to start in the meantime.`;
    } else if (plan.kind === 'compare') {
      title = 'Start with a TFSA, and keep your RRSP room for later';
      why = `At your income an RRSP would take about ${cents(rrspPer)} per dollar off your tax. A TFSA keeps your savings flexible instead, and RRSP room you don’t use carries forward to a year when your income, and the saving, may be higher.`;
    } else {
      why = 'It’s the flexible one. Put money in, take it out any time for anything, and never pay Canadian tax on what it earned.';
    }
    bigLabel = under18 ? 'Your TFSA room starts in' : held ? 'Into your TFSA this year' : monthly ? 'Into your TFSA each year' : 'Into your TFSA';
    bigValue = under18 ? null : leadAmt;
    big = under18 ? String(plan.tfsaSince) : money(leadAmt);
    bigNote = under18
      ? 'The year you turn 18. Until then a regular savings account can hold what you save.'
      : 'No tax break today. What it earns isn’t taxed in Canada, while it grows or when you take it out, as long as you stay within your room.';
    sum = [
      { label: held ? 'Into your TFSA this year' : putIn, value: money(leadAmt) },
      { label: 'Tax break today', value: 'None' },
      { label: 'Canadian tax on what it earns', value: 'None', tone: 'mark' },
      { label: 'Tax when you take it out', value: 'None' },
    ];
    if (under18) title = 'Start with a TFSA when you turn 18';
    timing = 'A TFSA doesn’t lower your tax today. Its advantage comes later: what your savings earn stays yours.';
    if (!plan.noTax && !plan.rrspFull && plan.rrspSave > 0) {
      extras.push({
        fold: plan.kind !== 'compare' && input.goal === 'flex',
        title: plan.kind === 'compare' ? 'What an RRSP would do instead' : input.goal === 'flex' ? 'Could an RRSP lower my tax?' : 'Want a tax break today instead?',
        text: `${plan.rrspAmt < A ? `Putting ${money(plan.rrspAmt)} of it in an RRSP (your limit)` : held ? `Putting all ${money(plan.rrspAmt)} in an RRSP instead` : `Putting the same ${money(plan.rrspAmt)} in an RRSP`} would take about ${money(plan.rrspSave)} off this year’s tax${plan.rrspRoomKnown ? '' : ', if you have the room'}. The trade: that money is meant for retirement and is taxed when it comes out.`,
      });
    }
    if (turning18) {
      extras.unshift({
        title: at19 ? `In ${prov}, a TFSA opens at 19` : 'You can open it from your 18th birthday',
        text: at19
          ? `Your room starts in ${R}, the year you turn 18, but in ${prov} you can only open a TFSA once you’re 19. The ${money(tfsaNew)} isn’t lost: it waits and is added to the next year’s room. Until then a regular savings account can hold what you save.`
          : `Your room starts in ${R}, the year you turn 18, and you can open a TFSA from your 18th birthday. Until then a regular savings account can hold what you save.`,
      });
    }
    // More than the TFSA can be seen to take: the rest is named, never silently counted as going in.
    if (held) {
      extras.unshift(under18
        ? { title: 'Not 18 yet', text: `TFSA room starts the year you turn 18, which for you is ${plan.tfsaSince}. Until then a regular savings account can hold what you save. In some provinces you can only open a TFSA at 19; the room from 18 waits for you.` }
        : {
          title: `The other ${money(plan.restAmt)}`,
          text: plan.tfsaRoomKnown
            ? `If you’ve lived in Canada since ${plan.tfsaSince} and never put money in a TFSA, you have about ${money(plan.tfsaRoom)} of room for ${R}. ${tfsaNext === undefined
              ? `More can go in when new room arrives on January 1, ${R + 1}; the rest can go in another account now.`
              : plan.restAmt > tfsaNext
              ? `Up to ${money(tfsaNext)} of the rest can go in on January 1, ${R + 1}, when new room arrives. What is left needs another account.`
              : `The rest can go in on January 1, ${R + 1}, when ${money(tfsaNext)} of new room arrives, or in another account now.`} Going over your room is taxed at 1% a month.`
            : `A TFSA gets ${money(tfsaNew)} of new room for ${R}. More fits only if you have room you haven’t used from earlier years, which has been building since ${TFSA_FIRST_YEAR} or the year you turned 18, whichever is later. Add the year you were born under “Check your room first” and the plan will count it. Going over your room is taxed at 1% a month.`,
        });
    }
  }

  // Room: one line about what the plan assumes, next to a field that removes the assumption.
  const room: PlanView['room'] = lead === 'fhsa'
    ? { kind: 'fhsa', text: input.fhsaRoom === undefined ? `This assumes a new FHSA, which has ${money(L.fhsaAnnual)} of room for ${R}.` : input.fhsaRoom > L.fhsaAnnual + L.fhsaCarryForwardMax
      ? `Using ${money(L.fhsaAnnual + L.fhsaCarryForwardMax)}, the most an FHSA can have in a year.`
      : `Using the ${money(input.fhsaRoom)} of FHSA room you entered.` }
    : lead === 'rrsp'
      ? { kind: 'rrsp', text: plan.rrspRoomKnown ? `Using the RRSP limit you entered.` : leadAmt > L.rrspDollar
        ? `This assumes you have ${money(leadAmt)} of RRSP room. One year adds ${money(L.rrspDollar)} at most, so that much only fits if you have room you haven’t used from earlier years.`
        : `This assumes you have ${money(leadAmt)} of RRSP room. In a first job you may have none yet.` }
      : { kind: 'tfsa', text: under18
        ? `Your TFSA room starts in ${plan.tfsaSince}, the year you turn 18.`
        : `You can put in ${money(tfsaNew)} for ${R}, plus any room you haven’t used since ${TFSA_FIRST_YEAR} or the year you turned 18, whichever is later.` };

  // Route: the same journey for everyone with this account, with the real dates.
  const quebec = input.province === 'QC' ? ' In Quebec you claim it on your provincial return as well.' : '';
  const arrives = leadSave > 0 ? 'That’s when the saving shows up.' : 'You can claim the deduction then, or keep it for a later year when it lowers your tax.';
  // No income tax this year: the deduction is kept for later, but only if it is reported now
  const keepIt = plan.noTax && leadAmt > 0;
  let route: Stop[];
  if (lead === 'fhsa') {
    route = [
      { kind: 'now', when: 'First', title: 'Open an FHSA', text: 'Free at any bank or investing app, in a few minutes online. You’ll need your Social Insurance Number and a photo ID. Your room starts the year you open it, even before you put money in.' },
      fhsaOpen
        ? { kind: 'date', when: `By ${shortDate(DEADLINES.fhsa.date)}`, title: !monthly ? `Put in ${money(leadAmt)}` : held ? `Put in up to ${money(leadAmt)} for ${Y}` : `Put in what you can for ${Y}`, text: `Only what’s in by ${DEADLINES.fhsa.label} counts on your ${Y} return. The FHSA has no extra time in the new year${monthly ? '; later deposits count for the year after' : ''}.` }
        : { kind: 'date', when: 'This year', title: monthly && !held ? `Put in ${money(entered)} a month` : `Put in ${money(leadAmt)}`, text: 'Deposits count for the calendar year they’re made in. The FHSA has no extra time in the new year.' },
      keepIt
        ? { kind: 'date', when: 'At tax time', title: 'Report it when you file', text: `Report it on Schedule 15 when you file, even with no income. Claim it on line 20805 in a year it lowers your tax.${quebec}` }
        : { kind: 'date', when: 'At tax time', title: 'Claim it when you file', text: `Line 20805 of your return; tax software asks for it. ${arrives}${quebec}` },
      { kind: 'dest', when: 'When you buy', title: 'Take it out tax-free', text: 'For a qualifying first home, the money and everything it earned come out with no tax and nothing to repay.' },
    ];
  } else if (lead === 'rrsp') {
    route = [
      { kind: 'now', when: 'First', title: 'Check your room, then open an RRSP', text: 'Your limit is on your latest Notice of Assessment and in CRA My Account. Opening the account is free and takes a few minutes online.' },
      rrspOpen
        ? { kind: 'date', when: `By ${shortDate(DEADLINES.rrsp.date)}`, title: monthly && !held ? `Put in ${money(entered)} a month` : `Put in ${money(leadAmt)}`, text: `Deposits made up to ${DEADLINES.rrsp.label} can be claimed on your ${Y} return.` }
        : { kind: 'date', when: 'This year', title: monthly && !held ? `Put in ${money(entered)} a month` : `Put in ${money(leadAmt)}`, text: 'Deposits in the first 60 days of a year can be claimed on the previous year’s return.' },
      keepIt
        ? { kind: 'date', when: rrspOpen ? `By ${shortDate(DEADLINES.filing.date)}` : 'At tax time', title: 'Report it when you file', text: `Report it on Schedule 7 when you file, even with no income. Claim it on line 20800 in a year it lowers your tax.${quebec}` }
        : { kind: 'date', when: rrspOpen ? `By ${shortDate(DEADLINES.filing.date)}` : 'At tax time', title: 'Claim it when you file', text: `Line 20800 of your return. ${arrives}${quebec}` },
      { kind: 'dest', when: 'In retirement', title: 'Take it out as income', text: 'Withdrawals are taxed as income then, often at a lower rate than the one you’re saving at today.' },
    ];
  } else {
    route = [
      under18
        ? { kind: 'now', when: `In ${plan.tfsaSince}`, title: 'Open a TFSA', text: 'You can open one once you’re 18 (19 in some provinces). It’s free at any bank or investing app, and you’ll need your Social Insurance Number and a photo ID.' }
        : turning18
          ? { kind: 'now', when: at19 ? 'Once you’re 19' : 'Once you’re 18', title: 'Open a TFSA', text: `${at19 ? `In ${prov} you can open one at 19; the room from 18 waits for you.` : 'You can open one from your 18th birthday.'} It’s free at any bank or investing app, and you’ll need your Social Insurance Number and a photo ID.` }
          : { kind: 'now', when: 'First', title: 'Open a TFSA', text: 'Free at any bank or investing app, in a few minutes online. You’ll need your Social Insurance Number and a photo ID.' },
      under18
        ? { kind: 'date', when: `From ${plan.tfsaSince}`, title: 'Add money once you have room', text: 'Room arrives on January 1 of the year you turn 18, and every year after adds its own limit. There’s no deadline.' }
        : { kind: 'date', when: 'Any time', title: held ? `Put in up to ${money(leadAmt)} this year` : monthly ? `Put in ${money(entered)} a month` : 'Add money when you can', text: `There’s no deadline. The limit is ${money(tfsaNew)} for ${R} plus room you haven’t used, and ${tfsaNext === undefined ? 'new room' : `${money(tfsaNext)} more`} arrives on January 1, ${R + 1}.` },
      { kind: 'dest', when: 'When you need it', title: 'Take it out tax-free', text: 'No tax and no penalty. What you take out is added back to your room on January 1 of the next year.' },
    ];
  }
  // Someone saving for retirement or for anything else is never asked about a home, and FHSA room only
  // starts the year the first FHSA is opened: a closed side question, for anyone a known birth year doesn't
  // rule out. Last after the other extras, so it never displaces them. Tax review 2026-12-08: CRA "Opening
  // your FHSAs", "Contributing to your FHSA", "Withdrawals and transfers", "Closing your FHSA".
  const openYear = fhsaOpen ? Y : Y + 1;
  const ageThen = input.birthYear === undefined ? null : openYear - input.birthYear;
  if (input.goal !== 'home' && !under18 && (ageThen === null || (ageThen >= 18 && ageThen <= 71))) {
    extras.push({
      fold: true,
      title: 'Might you buy your first home one day?',
      text: `An FHSA (First Home Savings Account) gives the same kind of deduction as an RRSP, and you can take the money out tax-free to buy your first home. Its room, ${money(L.fhsaAnnual)} a year and ${money(L.fhsaLifetime)} in all, only starts the year you open one, even with nothing in it, and up to ${money(L.fhsaCarryForwardMax)} of unused room carries forward. ${fhsaOpen ? `Open one by ${DEADLINES.fhsa.label} and ${Y}’s room is yours.` : `Open one in ${openYear} and ${openYear}’s room is yours.`} If you never buy, you can move the money into your RRSP without using RRSP room, as long as you do it within 15 years of opening the account and by the end of the year you turn 71. It’s for Canadian residents buying their first home who are 18 or older when they open it (19 in some provinces) and 71 or younger on December 31 of that year: you can’t have lived in a home you or your partner owned since January 1, ${openYear - 4}. <a href="/fhsa-calculator/">See your FHSA room and saving</a>`,
    });
  }
  const routeNote = 'Inside the account you can hold cash or investments. The tax rules are the same either way, and you can start with cash and decide later.';

  // Growth: what regular saving could become, as a range and never as a promise.
  const horizons = HORIZONS[input.goal];
  const horizon = input.horizon && horizons.options.includes(input.horizon) ? input.horizon : horizons.start;
  // Only deposits the account has room for are counted (src/lib/plan.ts, roomRule), and when that
  // changes the figures the sentence above the chart says how, not a footnote.
  const projection = projectSavings(A, input.cadence, horizon, roomRule(input, plan));
  const said = growthWords({ plan, projection, each, amount: A, years: horizon, hadFhsa: lead === 'fhsa' && input.fhsaRoom !== undefined, income });
  const growth: PlanView['growth'] = {
    title: `If you keep it up for ${horizon} years`,
    lead: said.lead,
    why: said.why,
    text: said.why ? `${said.lead} ${said.why}` : said.lead,
    caveat: `These rates are examples, before fees and inflation, not a forecast. Investments can lose value, and returns are never guaranteed.${input.goal === 'home' ? ' Money needed within a few years is often kept somewhere steadier, like a savings account or a GIC, which earns less.' : ''}${said.note}`,
    horizons: horizons.options,
    horizon,
    projection,
  };

  const hash = new URLSearchParams({ p: input.province, i: String(income), r: String(lead === 'rrsp' ? leadAmt : 0), f: String(plan.fhsaAmt), y: String(Y) });
  // The growth calculator knows nothing about room, so it can only reproduce a picture no limit touched.
  const detail = lead === 'tfsa'
    ? projection.capped
      ? { href: '/tfsa-calculator/', label: 'Work out your exact TFSA room' }
      : { href: `/investment-calculator/#${new URLSearchParams({ c: String(entered), f: input.cadence, y: String(horizon), r: String(GROWTH_RATES.mid * 100) })}`, label: 'Try other amounts and returns' }
    : { href: `${lead === 'fhsa' ? '/fhsa-calculator/' : '/rrsp-calculator/'}#${hash}`, label: 'See the full breakdown' };

  return {
    plan, world, code, full, title, planTitle: `Your ${code} plan, step by step`, why, bigLabel, big, bigValue, bigNote, split,
    sumTitle: lead === 'tfsa' ? 'How a TFSA is taxed' : 'What it costs you', sum, timing, work, workNote, extras, room, route, routeNote, growth,
    cta: under18
      ? { open: false, title: 'Nothing to open yet', button: `Open ${an} ${code} at Wealthsimple`, lead: `You can open a TFSA once you’re 18 (19 in some provinces), and your room starts in ${plan.tfsaSince}. Until then a regular savings account can hold what you save.` }
      : { open: true, title: 'Open the account', button: `Open ${an} ${code} at Wealthsimple`, lead: `We suggest Wealthsimple. For tax, any bank or app works the same.` },
    detail,
    announce: lead === 'tfsa'
      ? `Your plan: ${title}. ${why}`
      : plan.noTax
        ? `Your plan: ${title}. You don’t pay income tax this year, so the deduction can wait for a later year.`
        : `Your plan: ${title}. Estimated income tax you would no longer pay: ${money(leadSave)}${lead === 'rrsp' && !plan.rrspRoomKnown ? ', if you have the RRSP room' : ''}.`,
  };
}

/**
 * The words above the growth chart: a lead sentence that says what goes in, a second paragraph
 * with the rule whenever a limit shaped the figures, and anything assumed (for the fine print).
 * Every figure comes from the projection, whose deposits already stop where the account's room
 * does, so the words can never promise more than the chart draws. What it could grow to is not
 * repeated here: the legend under the chart carries those three figures.
 */
function growthWords(a: { plan: Plan; projection: Projection; each: string; amount: number; years: number; hadFhsa: boolean; income: number }): { lead: string; why: string; note: string } {
  const { plan, projection: p, each, amount: A, years: n } = a;
  const Y = CURRENT_YEAR;
  const L = PARAMS[Y].limits;
  const R = plan.roomYear;
  const tfsaNext: number | undefined = TFSA_LIMITS[R + 1];
  const d = p.byYear;
  const total = Math.round(p.deposits);
  if (A <= 0) return { lead: 'Add an amount to see what it could become.', why: '', note: '' };

  if (plan.lead === 'fhsa') {
    const life = money(L.fhsaLifetime);
    // An existing FHSA: deposits made before today are unknown here and count toward the lifetime limit.
    const prior = a.hadFhsa ? `An FHSA takes ${life} in a lifetime, counting anything you’ve already put in.` : '';
    let cum = 0;
    let fullAt = 0; // the year the lifetime limit is reached, counted from 1
    d.forEach((x, i) => { cum += x; if (!fullAt && cum >= L.fhsaLifetime) fullAt = i + 1; });
    if (!p.capped) {
      return fullAt
        ? a.hadFhsa
          ? { lead: `${each} for ${n} years is ${money(total)} from you.`, why: `${prior.slice(0, -1)}, so you may reach the limit sooner.`, note: '' }
          : { lead: `${each} for ${n} years is ${money(total)} from you, the most an FHSA takes in a lifetime.`, why: '', note: '' }
        : { lead: `${each} for ${n} years is ${money(total)} from you.`, why: prior, note: '' };
    }
    // The years before the lifetime limit ends them (its last, smaller deposit aside)
    const last = fullAt || n;
    const steady = d.slice(0, fullAt && last > 1 && d[last - 1] < d[last - 2] ? last - 1 : last);
    const c = steady[steady.length - 1];
    const even = steady.every((x) => x === c);
    const thenEven = steady.length > 1 && steady.slice(1).every((x) => x === c);
    const lifetimeBites = fullAt > 0 && (fullAt < n || d[fullAt - 1] < c);
    // What goes in each year, and the yearly rule when the pattern is not a simple one
    const pattern = even
      ? c < A ? `Of your ${each}, an FHSA takes ${money(c)} a year` : each
      : `This picture puts ${money(steady[0])} in your FHSA this year${a.hadFhsa && steady[0] < A ? ' (the room you entered)' : ''} and ${money(c)} a year after that`;
    const yearly = even || (thenEven && c >= A) ? '' : `An FHSA has ${money(L.fhsaAnnual)} of new room a year, plus up to ${money(L.fhsaCarryForwardMax)} left unused the year before. `;
    // "$8,000 a year is $40,000 from you", "Of your …, an FHSA takes $8,000 a year: $24,000 from you",
    // or, when no two years match, the total on its own
    const lead = (sum: string, when: string) => !even && !thenEven
      ? `Counting only what an FHSA has room for each year, ${sum} comes from you ${when}.`
      : `${pattern}${pattern === each ? ' is ' : ': '}${sum} from you ${when}.`;
    if (lifetimeBites) {
      // After the yearly rule, "That" would point at the room, not the total: name the limit instead
      const stops = `${yearly ? `${life} is` : 'That is'} the FHSA’s lifetime limit, so the deposits stop there${fullAt < n ? ' and the money keeps growing' : ''}.`;
      const sooner = a.hadFhsa ? ' Anything you’ve already put in counts toward the limit too, so you may reach it sooner.' : '';
      const after = fullAt < n ? ` What you save after year ${fullAt} would go in another account.` : '';
      return { lead: lead(life, `by year ${fullAt}`), why: `${yearly}${stops}${sooner}${after}`, note: '' };
    }
    const most = fullAt && !a.hadFhsa ? ', the most an FHSA takes in a lifetime' : '';
    const tail = fullAt && a.hadFhsa ? `${prior.slice(0, -1)}, so you may reach the limit sooner.` : prior;
    return { lead: lead(money(total), `over ${n} years${most}`), why: `${yearly}${tail}`.trim(), note: '' };
  }

  if (!p.capped) {
    // More than a year of new TFSA room only fits because room since 18 is counted: say what that assumes.
    const leans = plan.lead === 'tfsa' && plan.tfsaRoomKnown && A > plan.tfsaNew
      ? `This counts the room you’d have if you’ve lived in Canada since ${plan.tfsaSince} and never put money in a TFSA.`
      : '';
    return { lead: `${each} for ${n} years is ${money(total)} from you.`, why: leans, note: '' };
  }

  // An RRSP or a TFSA with less room than the plan asks for: what is counted, then the rule behind it.
  const under18 = plan.lead === 'tfsa' && plan.tfsaSince !== null && plan.tfsaSince > R;
  const rule = plan.lead === 'rrsp'
    ? `New RRSP room each year is 18% of what you earned the year before, up to a yearly maximum: about ${money(rrspNewRoom(a.income))} at your income.`
    : under18
      ? `TFSA room starts the year you turn 18, which for you is ${plan.tfsaSince}.`
      : plan.tfsaRoomKnown
        ? `If you’ve lived in Canada since ${plan.tfsaSince} and never put money in a TFSA, you have about ${money(plan.tfsaRoom)} of room for ${R}, and ${tfsaNext === undefined ? 'new room' : `${money(tfsaNext)} more`} arrives on January 1, ${R + 1}.`
        : `A TFSA gets ${money(plan.tfsaNew)} of new room for ${R}${tfsaNext === undefined ? '' : ` and ${money(tfsaNext)} for ${R + 1}`}. Earlier room you haven’t used fits too, but the plan can’t count it without the year you were born.`;
  const note = plan.lead === 'rrsp'
    ? ` It assumes your pay stays the same, with no workplace pension, and counts every later year at the ${Y + 1} maximum of ${money(PUBLISHED_2027.rrspDollar)}.`
    : ` Years after ${LAST_ROOM_YEAR} are counted at the ${LAST_ROOM_YEAR} limit of ${money(TFSA_LIMITS[LAST_ROOM_YEAR])}.`;
  if (total <= 0) return { lead: `Nothing goes in during these ${n} years.`, why: rule, note: '' };

  const c = d[d.length - 1];
  const thenEven = n > 1 && d.slice(1).every((x) => x === c) && d[0] !== c;
  const full = d.findIndex((x) => x < A); // years that take the whole amount before the room runs short
  let lead: string;
  if (thenEven) {
    const first = plan.lead === 'rrsp' && !plan.rrspRoomKnown ? ', if you have the room,' : plan.lead === 'rrsp' && d[0] < A ? ' (your limit)' : '';
    lead = `This picture puts in ${money(d[0])} this year${first} and ${money(c)} a year after that: ${money(total)} from you over ${n} years.`;
  } else if (full >= 1) {
    lead = `Your ${each} fits for the first ${full === 1 ? 'year' : `${full} years`}, then only what your room allows: ${money(total)} from you over ${n} years.`;
  } else if (under18) {
    lead = `This picture puts in nothing until ${plan.tfsaSince}, then what fits each year: ${money(total)} from you over ${n} years.`;
  } else {
    lead = `Counting only what fits each year, ${money(total)} comes from you over ${n} years.`;
  }
  return { lead, why: rule, note };
}

function shortDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1];
  return `${month} ${d}, ${y}`;
}

/** Row list as HTML (a <dl class="sum">), shared by the build-time page and the browser. Values are our own strings. */
export function rowsHtml(rows: Row[]): string {
  return rows.map((r) => r.tone === 'head'
    ? `<div class="sum-row is-head"><dt>${r.label}</dt><dd></dd></div>`
    : `<div class="sum-row${r.tone ? ` is-${r.tone}` : ''}"><dt>${r.label}</dt><dd>${r.value}</dd></div>`).join('');
}

export function routeHtml(stops: Stop[]): string {
  return stops.map((s) => `<li class="stop stop-${s.kind}"><span class="stop-when">${s.when}</span><div><h4>${s.title}</h4><p>${s.text}</p></div></li>`).join('');
}

export function extrasHtml(extras: Extra[]): string {
  return extras.map((e) => e.fold
    ? `<details class="extra extra-fold"><summary>${e.title}</summary><p>${e.text}</p></details>`
    : `<div class="extra"><h4>${e.title}</h4><p>${e.text}</p></div>`).join('');
}

/**
 * The growth picture as SVG paths in a 0..100 by 0..100 box (stretched by CSS): the range between the
 * low and high example rates, the middle line, and the line of what was put in.
 */
export function growthPaths(p: Projection): { band: string; mid: string; deposits: string; top: number } {
  const top = Math.max(p.high, 1);
  const n = p.points.length - 1;
  const x = (i: number) => +((i / Math.max(n, 1)) * 100).toFixed(2);
  const y = (v: number) => +(100 - (v / top) * 100).toFixed(2);
  const line = (key: 'low' | 'mid' | 'high' | 'deposits') => p.points.map((pt, i) => `${i ? 'L' : 'M'}${x(i)} ${y(pt[key])}`).join(' ');
  const band = `${line('high')} ${[...p.points].reverse().map((pt, i) => `L${x(n - i)} ${y(pt.low)}`).join(' ')} Z`;
  return { band, mid: line('mid'), deposits: line('deposits'), top };
}
