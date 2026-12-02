// Turns a Plan into the words and figures the page shows. Pure (no DOM), so the same function
// renders the example at build time and every change in the browser, and it is unit-tested
// (tests/plan-view.test.ts): every sum on screen has to add up to the dollar.
import { buildPlan, projectSavings, GROWTH_RATES, type Cadence, type Goal, type Plan, type PlanInput, type Projection } from './plan';
import { PROVINCE_NAMES } from './tax/engine';
import { CURRENT_YEAR, DEADLINES, PARAMS, PUBLISHED_2027 } from './tax/params';
import { tfsaRoom, TFSA_FIRST_YEAR } from './tfsa';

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
export interface Extra { title: string; text: string }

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
  growth: { title: string; text: string; caveat: string; horizons: number[]; horizon: number; projection: Projection };
  cta: { button: string; lead: string };
  detail: { href: string; label: string };
  announce: string;
}

export const money = (n: number) => `$${Math.round(n).toLocaleString('en-CA')}`;
const cents = (rate: number) => `${Math.round(rate * 100)}¢`;
const minus = (n: number) => (Math.round(n) === 0 ? money(0) : `−${money(n)}`);

export const HORIZONS: Record<Goal, { options: number[]; start: number }> = {
  home: { options: [3, 5, 10], start: 5 },
  retire: { options: [10, 20, 30], start: 20 },
  flex: { options: [5, 10, 20], start: 10 },
};

/** TFSA room for someone who has lived in Canada since 18 and never contributed. Null when the year is not usable. */
export function tfsaRoomFromBirthYear(birthYear: number): { room: number; since: number } | null {
  if (!Number.isFinite(birthYear) || birthYear < 1900 || birthYear > CURRENT_YEAR) return null;
  const r = tfsaRoom({ year: CURRENT_YEAR, birthYear, contributed: 0, withdrawnBefore: 0, withdrawnThisYear: 0 });
  return r.eligible ? { room: r.room, since: r.startYear } : { room: 0, since: r.startYear };
}

export function planView(input: ViewInput): PlanView {
  const plan = buildPlan(input);
  const Y = CURRENT_YEAR;
  const L = PARAMS[Y].limits;
  const now = input.now ?? new Date();
  const prov = PROVINCE_NAMES[input.province];
  const income = Math.max(0, Math.round(input.income));
  const monthly = input.cadence === 'month';
  const A = Math.max(0, Math.round(input.amount));
  const entered = Math.max(0, Math.round(input.entered));
  const each = monthly ? `${money(entered)} a month` : `${money(A)} a year`;
  const { lead, leadAmt, leadSave } = plan;
  const fhsaOpen = now.getTime() <= new Date(`${DEADLINES.fhsa.date}T23:59:59`).getTime();
  const rrspOpen = now.getTime() <= new Date(`${DEADLINES.rrsp.date}T23:59:59`).getTime();
  const lookback = Y - 4;

  const code = lead === 'fhsa' ? 'FHSA' : lead === 'rrsp' ? 'RRSP' : 'TFSA';
  const world: AccountWorld = lead === 'fhsa' ? 'sun' : lead === 'rrsp' ? 'pine' : 'lake';
  const full = { fhsa: 'First Home Savings Account', rrsp: 'Registered Retirement Savings Plan', tfsa: 'Tax-Free Savings Account' }[lead];
  const an = lead === 'tfsa' ? 'a' : 'an';
  const putIn = monthly ? `You put in (${money(entered)} a month)` : 'You put in';
  const extras: Extra[] = [];

  let title = `Start with ${an} ${code}`;
  let why = '';
  let bigLabel = '';
  let big = '';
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
      ? 'It’s the one account that lowers your tax when you put money in and lets you take it out tax-free for your first home.'
      : `At your income, money you put in takes about ${cents(plan.leadPerDollar)} per dollar off this year’s tax. You pay tax when you take it out in retirement, often at a lower rate.`;
    // "for 2026" is only said while a deposit can still count for 2026.
    bigLabel = monthly ? 'Income tax you’d no longer pay each year' : open ? `Income tax you’d no longer pay for ${Y}` : 'Income tax you’d no longer pay in a year';
    big = money(leadSave);
    bigNote = plan.noTax
      ? `You don’t pay income tax for ${Y}, so there is nothing to lower yet. Keep the deduction for a later year, when you do.`
      : monthly
        ? `Estimated at ${Y} tax rates for ${money(leadAmt)} a year${known ? '' : ', if you have that much RRSP room'}.`
        : open
          ? `Estimated, if it’s in ${lead === 'fhsa' ? 'your FHSA ' : ''}by ${deadline}${known ? '' : ' and you have the RRSP room'}.`
          : `Estimated at ${Y} tax rates. Deposits made now count on your ${Y + 1} return${known ? '' : ', if you have the RRSP room'}.`;
    sum = [
      // When room caps the deposit, the row is named for what goes in, so it can't contradict the sentence above it.
      { label: leadAmt < A ? `Into your ${code} this year` : putIn, value: money(leadAmt) },
      { label: 'Income tax you no longer pay', value: minus(leadSave), tone: 'mark' },
      { label: 'What it costs you after tax', value: money(leadAmt - leadSave), tone: 'total' },
    ];
    timing = leadAmt <= 0
      ? 'Add an amount to see what it takes off your tax.'
      : plan.noTax
        ? `At ${money(income)} a year in ${prov} you don’t pay income tax for ${Y}. You don’t have to claim an FHSA deduction in the year you put the money in, so it can wait for a year when it lowers your tax.`
        : leadSave <= 0
          ? 'An amount this small doesn’t change your tax by a full dollar.'
          : monthly
            ? `You still put in the full ${money(leadAmt)} over the year. The ${money(leadSave)} comes back when you file your return for that year, as a bigger refund or a smaller bill${ifRoom}.`
            : `You still put in the full ${money(leadAmt)}. The ${money(leadSave)} comes back when you file your tax return, as a bigger refund or a smaller bill${ifRoom}.`;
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
          ? `${roomSaid}. With no RRSP room, the rest can go in a TFSA: no tax break, but you can take it out any time.`
          : plan.rrspRoomKnown && tfsaLeft > 0
            ? `${roomSaid}. Your RRSP limit covers ${money(plan.rrspAmt)} of the rest, which would take about ${money(plan.rrspSave)} more off your tax.${alsoZero} The other ${money(tfsaLeft)} can go in a TFSA, which has no tax break but stays flexible.`
            : `${roomSaid}. The rest can go in an RRSP${plan.rrspRoomKnown ? '' : ' if you have the room'}, which would take about ${money(plan.rrspSave)} more off your tax, or in a TFSA, which has no tax break but stays flexible.${alsoZero}`,
      });
    }
    if (plan.restAmt > 0 && lead === 'rrsp') {
      extras.push({ title: `The other ${money(plan.restAmt)}`, text: `Your RRSP limit covers ${money(leadAmt)}. The rest can go in a TFSA: no tax break, but you can take it out any time.` });
    }
    if (plan.noTax && leadAmt > 0) {
      extras.push({ title: 'Want to keep the money flexible?', text: 'A TFSA has no deduction to save for later, but you can take money out any time, for anything. The FHSA is the better fit when a first home is the goal: it can stay open for 15 years, and if you don’t buy, it can move into an RRSP without using RRSP room.' });
    } else if (plan.leadUnused) {
      extras.push({ title: 'More deduction than you can use this year', text: `Your ${code} deduction brings your income tax to zero with some left over. You don’t lose it: you can claim the rest in a later year.` });
    }
  } else {
    // A TFSA: no deduction, so the figures are about what is never taxed.
    const rrspPer = plan.rrspAmt > 0 ? plan.rrspSave / plan.rrspAmt : 0;
    if (plan.fhsaBlocked) {
      why = `Because you’ve lived in a home that you or your partner owned since January 1, ${lookback}, the FHSA isn’t open to you right now. A TFSA works well for a down payment: what it earns isn’t taxed in Canada, and you can take it out any time.`;
    } else if (plan.fhsaFull) {
      why = `Your FHSA has no room left for ${Y}. Unless you’ve reached the ${money(L.fhsaLifetime)} lifetime limit, ${money(L.fhsaAnnual)} of new room arrives on January 1, ${Y + 1}. Until then a TFSA keeps the down payment growing.`;
      extras.push({ title: 'What about an RRSP?', text: 'The Home Buyers’ Plan lets you take up to $60,000 out of an RRSP for a first home and repay it over 15 years. It suits you if you have RRSP room and a higher income.' });
    } else if (plan.noTax) {
      why = `At ${money(income)} a year in ${prov} you don’t pay income tax for ${Y}, so an RRSP deduction has nothing to lower. A TFSA still shelters what your savings earn.`;
    } else if (plan.rrspFull) {
      why = `You have no RRSP room left for ${Y}. New room comes from what you earn this year (18%, up to the yearly maximum), so a TFSA is the place to start in the meantime.`;
    } else if (plan.kind === 'compare') {
      title = 'Start with a TFSA, and keep your RRSP room for later';
      why = `At your income an RRSP would take about ${cents(rrspPer)} per dollar off your tax. A TFSA keeps your savings flexible instead, and RRSP room you don’t use carries forward to a year when your income, and the saving, may be higher.`;
    } else {
      why = 'It’s the flexible one. Put money in, take it out any time for anything, and never pay Canadian tax on what it earned.';
    }
    bigLabel = 'Canadian tax on what your savings earn';
    big = '$0';
    bigNote = 'None while they grow and none when you take them out, as long as you stay within your room.';
    sum = [
      { label: putIn, value: money(A) },
      { label: 'Tax break today', value: '$0' },
      { label: 'Canadian tax on what it earns', value: '$0', tone: 'mark' },
      { label: 'Tax when you take it out', value: '$0' },
    ];
    timing = 'A TFSA doesn’t lower your tax today. Its advantage comes later: what your savings earn stays yours.';
    if (!plan.noTax && !plan.rrspFull && plan.rrspSave > 0) {
      extras.push({
        title: plan.kind === 'compare' ? 'What an RRSP would do instead' : 'Want a tax break today instead?',
        text: `${plan.rrspAmt < A ? `Putting ${money(plan.rrspAmt)} of it in an RRSP (your limit)` : `Putting the same ${money(plan.rrspAmt)} in an RRSP`} would take about ${money(plan.rrspSave)} off this year’s tax${plan.rrspRoomKnown ? '' : ', if you have the room'}. The trade: that money is meant for retirement and is taxed when it comes out.`,
      });
    }
    if (A > L.tfsa) {
      extras.push({ title: `More than ${money(L.tfsa)} a year?`, text: `A TFSA gets ${money(L.tfsa)} of new room for ${Y}. You can put in more only if you have unused room from earlier years, which has been building since ${TFSA_FIRST_YEAR} or the year you turned 18, whichever is later.` });
    }
  }

  // Room: one line about what the plan assumes, next to a field that removes the assumption.
  const room: PlanView['room'] = lead === 'fhsa'
    ? { kind: 'fhsa', text: input.fhsaRoom === undefined ? `This assumes a new FHSA, which has ${money(L.fhsaAnnual)} of room for ${Y}.` : `Using the ${money(Math.min(input.fhsaRoom, L.fhsaAnnual + L.fhsaCarryForwardMax))} of FHSA room you entered.` }
    : lead === 'rrsp'
      ? { kind: 'rrsp', text: plan.rrspRoomKnown ? `Using the RRSP limit you entered.` : `This assumes you have ${money(leadAmt)} of RRSP room. In a first job you may have none yet.` }
      : { kind: 'tfsa', text: `You can put in ${money(L.tfsa)} for ${Y}, plus any room you haven’t used since ${TFSA_FIRST_YEAR} or the year you turned 18, whichever is later.` };

  // Route: the same journey for everyone with this account, with the real dates.
  const quebec = input.province === 'QC' ? ' In Quebec you claim it on your provincial return as well.' : '';
  const arrives = leadSave > 0 ? `That’s when the ${money(leadSave)} shows up, as a bigger refund or a smaller bill.` : 'You can claim the deduction then, or keep it for a later year when it lowers your tax.';
  let route: Stop[];
  if (lead === 'fhsa') {
    route = [
      { kind: 'now', when: 'First', title: 'Open an FHSA', text: 'Free at any bank or investing app, in a few minutes online. You’ll need your Social Insurance Number and a photo ID. Your room starts the year you open it, even before you put money in.' },
      fhsaOpen
        ? { kind: 'date', when: `By ${shortDate(DEADLINES.fhsa.date)}`, title: monthly ? `Put in what you can for ${Y}` : `Put in ${money(leadAmt)}`, text: `Only what’s in by ${DEADLINES.fhsa.label} counts on your ${Y} return. The FHSA has no extra time in the new year${monthly ? '; later deposits count for the year after' : ''}.` }
        : { kind: 'date', when: 'This year', title: monthly ? `Put in ${money(entered)} a month` : `Put in ${money(leadAmt)}`, text: 'Deposits count for the calendar year they’re made in. The FHSA has no extra time in the new year.' },
      { kind: 'date', when: 'At tax time', title: 'Claim it when you file', text: `Line 20805 of your return; tax software asks for it. ${arrives}${quebec}` },
      { kind: 'dest', when: 'When you buy', title: 'Take it out tax-free', text: 'For a qualifying first home, the money and everything it earned come out with no tax and nothing to repay.' },
    ];
  } else if (lead === 'rrsp') {
    route = [
      { kind: 'now', when: 'First', title: 'Check your room, then open an RRSP', text: 'Your limit is on your latest Notice of Assessment and in CRA My Account. Opening the account is free and takes a few minutes online.' },
      rrspOpen
        ? { kind: 'date', when: `By ${shortDate(DEADLINES.rrsp.date)}`, title: monthly ? `Put in ${money(entered)} a month` : `Put in ${money(leadAmt)}`, text: `Deposits made up to ${DEADLINES.rrsp.label} can be claimed on your ${Y} return.` }
        : { kind: 'date', when: 'This year', title: monthly ? `Put in ${money(entered)} a month` : `Put in ${money(leadAmt)}`, text: 'Deposits in the first 60 days of a year can be claimed on the previous year’s return.' },
      { kind: 'date', when: rrspOpen ? `By ${shortDate(DEADLINES.filing.date)}` : 'At tax time', title: 'Claim it when you file', text: `Line 20800 of your return. ${arrives}${quebec}` },
      { kind: 'dest', when: 'In retirement', title: 'Take it out as income', text: 'Withdrawals are taxed as income then, often at a lower rate than the one you’re saving at today.' },
    ];
  } else {
    route = [
      { kind: 'now', when: 'First', title: 'Open a TFSA', text: 'Free at any bank or investing app, in a few minutes online. You’ll need your Social Insurance Number and a photo ID.' },
      { kind: 'date', when: 'Any time', title: monthly ? `Put in ${money(entered)} a month` : 'Add money when you can', text: `There’s no deadline. The limit is ${money(L.tfsa)} for ${Y} plus room you haven’t used, and ${money(PUBLISHED_2027.tfsa)} more arrives on January 1, ${Y + 1}.` },
      { kind: 'dest', when: 'When you need it', title: 'Take it out tax-free', text: 'No tax and no penalty. What you take out is added back to your room on January 1 of the next year.' },
    ];
  }
  const routeNote = 'Inside the account you can hold cash or investments. The tax rules are the same either way, and you can start with cash and decide later.';

  // Growth: what regular saving could become, as a range and never as a promise.
  const horizons = HORIZONS[input.goal];
  const horizon = input.horizon && horizons.options.includes(input.horizon) ? input.horizon : horizons.start;
  const projection = projectSavings(A, input.cadence, horizon);
  const pct = (r: number) => `${Math.round(r * 100)}%`;
  const overLifetime = lead === 'fhsa' && leadAmt * horizon > L.fhsaLifetime;
  const growth: PlanView['growth'] = {
    title: `If you keep it up for ${horizon} years`,
    text: A > 0
      ? `${each} for ${horizon} years is ${money(projection.deposits)} from you. If it earned ${pct(GROWTH_RATES.mid)} a year it would be about ${money(projection.mid)}. At ${pct(GROWTH_RATES.low)} it would be ${money(projection.low)}, and at ${pct(GROWTH_RATES.high)}, ${money(projection.high)}.`
      : 'Add an amount to see what it could become.',
    caveat: `These rates are examples, before fees and inflation, not a forecast. Investments can lose value, and returns are never guaranteed.${input.goal === 'home' ? ' Money needed within a few years is often kept somewhere steadier, like a savings account or a GIC, which earns less.' : ''}${overLifetime ? ` An FHSA holds at most ${money(L.fhsaLifetime)} of deposits in total, so later deposits would go in another account.` : ''}`,
    horizons: horizons.options,
    horizon,
    projection,
  };

  const hash = new URLSearchParams({ p: input.province, i: String(income), r: String(lead === 'rrsp' ? leadAmt : 0), f: String(plan.fhsaAmt), y: String(Y) });
  const detail = lead === 'tfsa'
    ? { href: `/investment-calculator/#${new URLSearchParams({ c: String(entered), f: input.cadence, y: String(horizon), r: String(GROWTH_RATES.mid * 100) })}`, label: 'Try other amounts and returns' }
    : { href: `${lead === 'fhsa' ? '/fhsa-calculator/' : '/rrsp-calculator/'}#${hash}`, label: 'See the full breakdown' };

  return {
    plan, world, code, full, title, planTitle: `Your ${code} plan, step by step`, why, bigLabel, big, bigNote, split,
    sumTitle: lead === 'tfsa' ? 'How a TFSA is taxed' : 'What it costs you', sum, timing, work, workNote, extras, room, route, routeNote, growth,
    cta: { button: `Open ${an} ${code} at Wealthsimple`, lead: `Every bank and most investing apps offer ${an} ${code}, and the tax rules are the same everywhere. We suggest Wealthsimple because you can open one online in a few minutes.` },
    detail,
    announce: lead === 'tfsa'
      ? `Your plan: ${title}. ${why}`
      : plan.noTax
        ? `Your plan: ${title}. You don’t pay income tax this year, so the deduction can wait for a later year.`
        : `Your plan: ${title}. Estimated income tax you would no longer pay: ${money(leadSave)}${lead === 'rrsp' && !plan.rrspRoomKnown ? ', if you have the RRSP room' : ''}.`,
  };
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
  return extras.map((e) => `<div class="extra"><h4>${e.title}</h4><p>${e.text}</p></div>`).join('');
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
