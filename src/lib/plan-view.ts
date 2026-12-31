// Turns a Plan into the words and figures the page shows. Pure (no DOM), so the same function
// renders the example at build time and every change in the browser, and it is unit-tested
// (tests/plan-view.test.ts): every sum on screen has to add up to the dollar.
// The words are in src/copy/plan-view.en.ts and .fr.ts; this file decides which ones apply and
// writes the figures in the page's language (formatter(lang)). English is the default.
import { buildPlan, projectSavings, roomRule, rrspNewRoom, GROWTH_RATES, LAST_ROOM_YEAR, RRSP_FIRST_RATE, type Cadence, type Goal, type Plan, type PlanInput, type Projection } from './plan';
import { CURRENT_YEAR, DEADLINES, PARAMS, rrspDollarLimit } from './tax/params';
import { combinedBrackets } from './tax/engine';
import { TFSA_FIRST_YEAR, TFSA_LIMITS } from './tfsa';
import { link, type Lang } from './i18n';
import { formatter } from './i18n/format';
import { en as copyEn, type PlanCopy } from '../copy/plan-view.en';
import { fr as copyFr } from '../copy/plan-view.fr';
import type { FactArgs, FactsCopy } from '../copy/account-facts.en';

export { tfsaRoomFromBirthYear, GROWTH_RATES } from './plan';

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
/** `more`: the step's conditions in full, in a closed fold under its plain sentence (the answer first, the details after). */
export interface Stop { when: string; title: string; text: string; kind: 'now' | 'date' | 'dest'; more?: { summary: string; text: string } }
/** `fold`: a side question, shown closed (a details element) so it doesn't compete with the plan. */
export interface Extra { title: string; text: string; fold?: boolean }

export interface PlanView {
  plan: Plan;
  world: AccountWorld;
  /** The account's id, the same in both languages. */
  code: 'FHSA' | 'RRSP' | 'TFSA';
  full: string;
  title: string;
  /** Heading of the plan section under the hero. */
  planTitle: string;
  why: string;
  /** Why this account and not another, when there is something to say; may be empty. */
  whyMore: string;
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
  /** The account's name as the page shows it: FHSA / CELIAPP, RRSP / REER, TFSA / CELI. */
  name: string;
  /** The pill above the answer: "FHSA · First Home Savings Account"; in French the short name alone (plan-view.fr.ts). */
  tag: string;
}

/** The plan's words in a language. */
export const planCopy = (lang: Lang = 'en'): PlanCopy => (lang === 'fr' ? copyFr : copyEn);

/** Whole dollars the way the English plan has always written them: "$2,400". */
const enNumber = new Intl.NumberFormat('en-CA');
const money = (n: number) => `$${enNumber.format(Math.round(n))}`;

/** How the plan writes its figures in a language: whole dollars, cents per dollar ("18¢" / "18 ¢"), a
 *  dollar amount taken off ("−$615" / "−615 $"), a short date with its year, a date in words, a rate. */
export function planFormat(lang: Lang = 'en') {
  const F = formatter(lang);
  const m = lang === 'fr' ? F.money : money;
  return {
    money: m,
    cents: (rate: number) => (lang === 'fr' ? `${Math.round(rate * 100)} ¢` : `${Math.round(rate * 100)}¢`),
    minus: (n: number) => (Math.round(n) === 0 ? m(0) : `−${m(n)}`),
    shortDate: (iso: string) => (lang === 'fr' ? `${F.shortDay(iso)} ${iso.slice(0, 4)}` : shortDate(iso)),
    longDate: (iso: string) => F.longDate(iso),
    pct: (share: number) => F.pct(share),
  };
}

/** Where the age to sign a contract, and so to open a TFSA, is 19 (CRA, "Before you contribute to a TFSA"). TFSA room still starts at 18. */
const AGE_19: readonly string[] = ['BC', 'NB', 'NL', 'NS', 'NT', 'NU', 'YT'];
/** Rules the plan's words state that are not yearly figures: the most the Home Buyers' Plan lets you
 *  withdraw, the share of earned income that becomes RRSP room, and the tax on a TFSA excess, per month (CRA). */
const HBP_MAX = 60000;
const RRSP_RATE = 0.18;
/** plan.ts's rule, re-exported for the home page's FAQ. */
export { RRSP_FIRST_RATE };
/** The taxable income from which a province's combined bracket rate reaches RRSP_FIRST_RATE (0: from the first dollar). */
export function rrspFirstFrom(year: Parameters<typeof combinedBrackets>[0], province: Parameters<typeof combinedBrackets>[1]): number {
  return combinedBrackets(year, province).find((b) => b.combined >= RRSP_FIRST_RATE - 1e-9)?.lower ?? Infinity;
}
const TFSA_EXCESS_TAX = 0.01;

export const HORIZONS: Record<Goal, { options: number[]; start: number }> = {
  home: { options: [3, 5, 10], start: 5 },
  retire: { options: [10, 20, 30], start: 20 },
  flex: { options: [5, 10, 20], start: 10 },
};

export function planView(input: ViewInput, lang: Lang = 'en'): PlanView {
  return planViewIn(input, lang, planCopy(lang));
}

/** planView with its words given. The browser uses it so a page downloads only its own language's
 *  words (src/scripts/planner.ts); the build and the tests use planView. */
export function planViewIn(input: ViewInput, lang: Lang, t: PlanCopy): PlanView {
  const f = planFormat(lang);
  const M = f.money;
  const jan1 = (year: number) => f.longDate(`${year}-01-01`);
  const now = input.now ?? new Date();
  const plan = buildPlan({ ...input, now });
  const Y = CURRENT_YEAR;
  const L = PARAMS[Y].limits;
  // Room is counted for the calendar year the visitor is in (plan.ts, roomYear); tax stays on Y's rates.
  const R = plan.roomYear;
  const tfsaNew = plan.tfsaNew;
  /** Next January's TFSA limit, once the CRA has published it. */
  const tfsaNext: number | undefined = TFSA_LIMITS[R + 1];
  const p = input.province;
  const income = Math.max(0, Math.round(input.income));
  const monthly = input.cadence === 'month';
  const A = Math.max(0, Math.round(input.amount));
  const entered = Math.max(0, Math.round(input.entered));
  const each = t.each(M(monthly ? entered : A), monthly);
  const { lead, leadAmt, leadSave } = plan;
  const fhsaOpen = now.getTime() <= new Date(`${DEADLINES.fhsa.date}T23:59:59`).getTime();
  const rrspOpen = now.getTime() <= new Date(`${DEADLINES.rrsp.date}T23:59:59`).getTime();
  const lookback = R - 4;

  const code = lead === 'fhsa' ? 'FHSA' : lead === 'rrsp' ? 'RRSP' : 'TFSA';
  const world: AccountWorld = lead === 'fhsa' ? 'sun' : lead === 'rrsp' ? 'pine' : 'lake';
  const full = t.full[lead];
  const putIn = t.putIn(monthly ? M(entered) : undefined);
  /** Room holds part of the amount back this year, so nothing below may tell the saver to put all of it in. */
  const held = leadAmt < A;
  const under18 = lead === 'tfsa' && plan.tfsaSince !== null && plan.tfsaSince > R;
  /** Room starts this year, the year the saver turns 18: the account can only be opened from the 18th birthday, or the 19th where
   *  that is the age to sign a contract (CRA, "Before you contribute to a TFSA"; the room from 18 waits). */
  const turning18 = lead === 'tfsa' && plan.tfsaSince === R && input.birthYear !== undefined && R - input.birthYear === 18;
  const at19 = AGE_19.includes(input.province);
  /** Said after any suggestion to put more than a year's new room in a TFSA (tax review 2026-12-02, finding 6). */
  const tfsaRoomToo = (amount: number) => (amount > tfsaNew ? t.tfsaRoomToo(M(tfsaNew), R) : '');
  const extras: Extra[] = [];

  let title = t.startWith(lead);
  const why = t.why.is[lead];
  let whyMore = '';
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
    const deadline = f.longDate(lead === 'fhsa' ? DEADLINES.fhsa.date : DEADLINES.rrsp.date);
    whyMore = lead === 'fhsa' ? (plan.noTax ? t.why.fhsaNoTax : '') : t.why.rrsp(f.cents(plan.leadPerDollar));
    // "for 2026" is only said while a deposit can still count for 2026.
    bigLabel = monthly ? t.bigLabel.monthly : open ? t.bigLabel.forYear(Y) : t.bigLabel.inAYear;
    if (plan.noTax && leadAmt > 0) bigLabel = t.bigLabel.keep;
    bigValue = plan.noTax && leadAmt > 0 ? leadAmt : leadSave;
    big = M(bigValue);
    bigNote = leadAmt <= 0
      ? t.bigNote.askAmount
      : plan.noTax
      ? t.bigNote.noTax({ year: Y, fileYear: open ? Y : Y + 1, acct: lead })
      : monthly
        ? t.bigNote.monthly({ year: Y, amount: M(leadAmt), known })
        : open
          ? t.bigNote.open({ acct: lead, deadline, known })
          : t.bigNote.late({ year: Y, nextYear: Y + 1, known });
    sum = [
      // When room caps the deposit, the row is named for what goes in, so it can't contradict the sentence above it.
      { label: leadAmt < A ? t.sum.into(lead) : putIn, value: M(leadAmt) },
      { label: t.sum.noLonger, value: f.minus(leadSave), tone: leadSave > 0 ? 'mark' : undefined },
      { label: t.sum.cost, value: M(leadAmt - leadSave), tone: 'total' },
    ];
    timing = leadAmt <= 0
      ? t.timing.askAmount
      : plan.noTax
        ? t.timing.noTax({ income: M(income), p, year: Y })
        : leadSave <= 0
          ? t.timing.tooSmall
          : monthly
            ? t.timing.monthly(known)
            : t.timing.yearly(known);
    if (leadAmt > 0 && leadSave > 0) {
      const back = Math.max(0, Math.min(100, (leadSave / leadAmt) * 100));
      split = { you: 100 - back, back, youLabel: t.split.you(M(leadAmt - leadSave)), backLabel: t.split.back(M(leadSave)) };
      work = [
        { label: t.work.without(lead), value: '', tone: 'head' },
        { label: t.work.income, value: M(income) },
        { label: t.work.taxBoth(p), value: M(taxBefore) },
        { label: t.work.with(M(leadAmt), lead), value: '', tone: 'head' },
        { label: t.work.less(M(leadAmt)), value: M(Math.max(0, income - leadAmt)) },
        { label: t.work.tax, value: M(taxAfter) },
        { label: t.work.diff, value: M(leadSave), tone: 'total' },
      ];
      workNote = t.work.note({ save: M(leadSave), fed: M(plan.leadFedSave), provSave: M(provSave), p, cents: f.cents(plan.leadPerDollar) });
    }

    if (plan.restAmt > 0 && lead === 'fhsa') {
      const roomSaid = input.fhsaRoom === undefined ? t.other.roomNew(M(L.fhsaAnnual)) : t.other.roomYours(M(leadAmt));
      const alsoZero = plan.restUnused ? t.other.alsoZero : '';
      const tfsaLeft = plan.restAmt - plan.rrspAmt;
      extras.push({
        title: t.other.title(M(plan.restAmt)),
        text: plan.rrspAmt <= 0
          ? t.other.fhsaNoRrsp(roomSaid, tfsaRoomToo(plan.restAmt))
          : plan.rrspSave <= 0
            ? t.other.fhsaRrspNothing(roomSaid, tfsaRoomToo(plan.restAmt))
          : plan.rrspRoomKnown && tfsaLeft > 0
            ? t.other.fhsaSplit({ roomSaid, rrsp: M(plan.rrspAmt), rrspSave: M(plan.rrspSave), alsoZero, tfsa: M(tfsaLeft), tail: tfsaRoomToo(tfsaLeft) })
            : t.other.fhsaEither({ roomSaid, known: plan.rrspRoomKnown, rrspSave: M(plan.rrspSave), alsoZero, tail: tfsaRoomToo(plan.restAmt) }),
      });
    }
    if (plan.restAmt > 0 && lead === 'rrsp') {
      extras.push({ title: t.other.title(M(plan.restAmt)), text: t.other.rrsp(M(leadAmt), tfsaRoomToo(plan.restAmt)) });
    }
    if (plan.noTax && leadAmt > 0) {
      extras.push({ fold: true, title: t.flexible.title, text: t.flexible.text });
    } else if (plan.leadUnused) {
      extras.push({ fold: true, title: t.unused.title, text: t.unused.text(lead) });
    }
  } else {
    // A TFSA: no deduction, so the figures are about what is never taxed.
    const rrspPer = plan.rrspAmt > 0 ? plan.rrspSave / plan.rrspAmt : 0;
    if (plan.fhsaBlocked) {
      whyMore = t.tfsaWhy.blocked(jan1(lookback));
    } else if (plan.fhsaFull) {
      whyMore = t.tfsaWhy.fhsaFull({ year: R, lifetime: M(L.fhsaLifetime), annual: M(L.fhsaAnnual), nextJan1: jan1(R + 1) });
      extras.push({ fold: true, title: t.hbp.title, text: t.hbp.text(M(HBP_MAX)) });
    } else if (plan.noTax) {
      whyMore = t.tfsaWhy.noTax({ income: M(income), p, year: Y });
    } else if (plan.rrspFull) {
      whyMore = t.tfsaWhy.rrspFull({ year: rrspOpen ? Y : Y + 1, rate: f.pct(RRSP_RATE) });
    } else if (plan.kind === 'compare') {
      title = t.compareTitle;
      whyMore = t.tfsaWhy.compare(f.cents(rrspPer));
    }
    bigLabel = under18 ? t.tfsaBig.label.under18 : held ? t.tfsaBig.label.held : monthly ? t.tfsaBig.label.monthly : t.tfsaBig.label.plain;
    bigValue = under18 ? null : leadAmt;
    big = under18 ? String(plan.tfsaSince) : M(leadAmt);
    bigNote = under18 ? t.tfsaBig.note.under18 : t.tfsaBig.note.plain;
    sum = [
      { label: held ? t.tfsaSum.held : putIn, value: M(leadAmt) },
      { label: t.tfsaSum.breakToday, value: t.tfsaSum.none },
      { label: t.tfsaSum.onEarnings, value: t.tfsaSum.none, tone: 'mark' },
      { label: t.tfsaSum.onWithdrawal, value: t.tfsaSum.none },
    ];
    if (under18) title = t.under18Title;
    timing = t.tfsaTiming;
    if (!plan.noTax && !plan.rrspFull && plan.rrspSave > 0) {
      extras.push({
        fold: true,
        title: plan.kind === 'compare' ? t.rrspInstead.title.compare : input.goal === 'flex' ? t.rrspInstead.title.flex : t.rrspInstead.title.other,
        text: t.rrspInstead.text({ how: plan.rrspAmt < A ? 'limit' : held ? 'all' : 'same', amount: M(plan.rrspAmt), save: M(plan.rrspSave), known: plan.rrspRoomKnown }),
      });
    }
    if (turning18) {
      extras.unshift({
        title: at19 ? t.turning18.title19(p) : t.turning18.title18,
        text: at19 ? t.turning18.text19({ year: R, p, newRoom: M(tfsaNew) }) : t.turning18.text18(R),
      });
    }
    // More than the TFSA can be seen to take: the rest is named, never silently counted as going in.
    if (held) {
      extras.unshift(under18
        ? { title: t.notYet.title, text: t.notYet.text(plan.tfsaSince as number) }
        : {
          title: t.other.title(M(plan.restAmt)),
          text: plan.tfsaRoomKnown
            ? t.tfsaRest.known({
              since: plan.tfsaSince as number, room: M(plan.tfsaRoom), year: R,
              then: tfsaNext === undefined ? 'unknown' : plan.restAmt > tfsaNext ? 'part' : 'all',
              next: tfsaNext === undefined ? '' : M(tfsaNext), jan1: jan1(R + 1), overTax: f.pct(TFSA_EXCESS_TAX),
            })
            : t.tfsaRest.unknown({ newRoom: M(tfsaNew), year: R, first: TFSA_FIRST_YEAR, overTax: f.pct(TFSA_EXCESS_TAX) }),
        });
    }
  }

  // Room: one line about what the plan assumes, next to a field that removes the assumption.
  const room: PlanView['room'] = lead === 'fhsa'
    ? { kind: 'fhsa', text: input.fhsaRoom === undefined ? t.room.fhsaNew(M(L.fhsaAnnual), R) : input.fhsaRoom > L.fhsaAnnual + L.fhsaCarryForwardMax
      ? t.room.fhsaMax(M(L.fhsaAnnual + L.fhsaCarryForwardMax))
      : t.room.fhsaYours(M(input.fhsaRoom)) }
    : lead === 'rrsp'
      ? { kind: 'rrsp', text: plan.rrspRoomKnown ? t.room.rrspKnown : leadAmt > L.rrspDollar
        ? t.room.rrspBig(M(leadAmt), M(L.rrspDollar))
        : t.room.rrspAssume(M(leadAmt)) }
      : { kind: 'tfsa', text: under18
        ? t.room.tfsaUnder18(plan.tfsaSince as number)
        : t.room.tfsa({ newRoom: M(tfsaNew), year: R, first: TFSA_FIRST_YEAR }) };

  // Route: the same journey for everyone with this account, with the real dates.
  const T = t.route;
  const quebec = input.province === 'QC' ? T.quebec : '';
  const arrives = leadSave > 0 ? T.arrives.saving : T.arrives.keep;
  // No income tax this year: the deduction is kept for later, but only if it is reported now
  const keepIt = plan.noTax && leadAmt > 0;
  let route: Stop[];
  if (lead === 'fhsa') {
    route = [
      { kind: 'now', when: T.first, title: T.fhsa.open, text: T.fhsa.openText, more: T.fhsa.openMore },
      fhsaOpen
        ? { kind: 'date', when: T.by(f.shortDate(DEADLINES.fhsa.date)), title: !monthly ? T.putIn(M(leadAmt)) : held ? T.fhsa.putUpTo(M(leadAmt), Y) : T.fhsa.putWhatYouCan(Y), text: T.fhsa.onlyBy({ deadline: f.longDate(DEADLINES.fhsa.date), year: Y, monthly }) }
        : { kind: 'date', when: T.thisYear, title: monthly && !held ? T.putMonthly(M(entered)) : T.putIn(M(leadAmt)), text: T.fhsa.calendar },
      keepIt
        ? { kind: 'date', when: T.atTaxTime, title: T.report, text: T.fhsa.reportText(quebec) }
        : { kind: 'date', when: T.atTaxTime, title: T.claim, text: T.fhsa.claimText(arrives, quebec) },
      { kind: 'dest', when: T.fhsa.whenBuy, title: T.out, text: T.fhsa.outText, more: T.fhsa.outMore },
    ];
  } else if (lead === 'rrsp') {
    route = [
      { kind: 'now', when: T.first, title: T.rrsp.open, text: T.rrsp.openText },
      rrspOpen
        ? { kind: 'date', when: T.by(f.shortDate(DEADLINES.rrsp.date)), title: monthly && !held ? T.putMonthly(M(entered)) : T.putIn(M(leadAmt)), text: T.rrsp.canClaim(f.longDate(DEADLINES.rrsp.date), Y) }
        : { kind: 'date', when: T.thisYear, title: monthly && !held ? T.putMonthly(M(entered)) : T.putIn(M(leadAmt)), text: T.rrsp.sixty },
      keepIt
        ? { kind: 'date', when: rrspOpen ? T.by(f.shortDate(DEADLINES.filing.date)) : T.atTaxTime, title: T.report, text: T.rrsp.reportText(quebec) }
        : { kind: 'date', when: rrspOpen ? T.by(f.shortDate(DEADLINES.filing.date)) : T.atTaxTime, title: T.claim, text: T.rrsp.claimText(arrives, quebec) },
      { kind: 'dest', when: T.rrsp.inRetirement, title: T.rrsp.out, text: T.rrsp.outText },
    ];
  } else {
    route = [
      under18
        ? { kind: 'now', when: T.tfsa.inYear(plan.tfsaSince as number), title: T.tfsa.open, text: T.tfsa.under18Text }
        : turning18
          ? { kind: 'now', when: at19 ? T.tfsa.once19 : T.tfsa.once18, title: T.tfsa.open, text: T.tfsa.turningText({ at19, p }) }
          : { kind: 'now', when: T.first, title: T.tfsa.open, text: T.tfsa.openText },
      under18
        ? { kind: 'date', when: T.tfsa.from(plan.tfsaSince as number), title: T.tfsa.addOnce, text: T.tfsa.addOnceText }
        : { kind: 'date', when: T.tfsa.anyTime, title: held ? T.tfsa.putUpTo(M(leadAmt)) : monthly ? T.putMonthly(M(entered)) : T.tfsa.addWhen, text: T.tfsa.limitText({ newRoom: M(tfsaNew), year: R, next: tfsaNext === undefined ? undefined : M(tfsaNext), jan1: jan1(R + 1) }) },
      { kind: 'dest', when: T.tfsa.whenNeed, title: T.out, text: T.tfsa.outText },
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
      title: t.fhsaMaybe.title,
      text: t.fhsaMaybe.text({
        annual: M(L.fhsaAnnual), lifetime: M(L.fhsaLifetime), carry: M(L.fhsaCarryForwardMax), open: fhsaOpen,
        deadline: f.longDate(DEADLINES.fhsa.date), year: Y, openYear, since: jan1(openYear - 4), href: link(lang, '/fhsa-calculator/'),
      }),
    });
  }
  const routeNote = t.routeNote;

  // Growth: what regular saving could become, as a range and never as a promise.
  const horizons = HORIZONS[input.goal];
  const horizon = input.horizon && horizons.options.includes(input.horizon) ? input.horizon : horizons.start;
  // Only deposits the account has room for are counted (src/lib/plan.ts, roomRule), and when that
  // changes the figures the sentence above the chart says how, not a footnote.
  const projection = projectSavings(A, input.cadence, horizon, roomRule(input, plan));
  const said = growthWords({ plan, projection, each, amount: A, years: horizon, hadFhsa: lead === 'fhsa' && input.fhsaRoom !== undefined, income }, t, f);
  const growth: PlanView['growth'] = {
    title: t.growth.title(horizon),
    lead: said.lead,
    why: said.why,
    text: said.why ? `${said.lead} ${said.why}` : said.lead,
    caveat: t.growth.caveat({ home: input.goal === 'home', note: said.note }),
    horizons: horizons.options,
    horizon,
    projection,
  };

  const hash = new URLSearchParams({ p: input.province, i: String(income), r: String(lead === 'rrsp' ? leadAmt : 0), f: String(plan.fhsaAmt), y: String(Y) });
  // The growth calculator knows nothing about room, so it can only reproduce a picture no limit touched.
  const detail = lead === 'tfsa'
    ? projection.capped
      ? { href: link(lang, '/tfsa-calculator/'), label: t.detail.tfsaRoom }
      : { href: link(lang, `/investment-calculator/#${new URLSearchParams({ c: String(entered), f: input.cadence, y: String(horizon), r: String(GROWTH_RATES.mid * 100) })}`), label: t.detail.tryOther }
    : { href: link(lang, `${lead === 'fhsa' ? '/fhsa-calculator/' : '/rrsp-calculator/'}#${hash}`), label: t.detail.full };

  return {
    plan, world, code, full, title, planTitle: t.planTitle(lead), why, whyMore, bigLabel, big, bigValue, bigNote, split,
    sumTitle: lead === 'tfsa' ? t.sumTitle.tfsa : t.sumTitle.other, sum, timing, work, workNote, extras, room, route, routeNote, growth,
    cta: under18
      ? { open: false, title: t.cta.under18.title, button: t.cta.button(lead), lead: t.cta.under18.lead(plan.tfsaSince as number) }
      : { open: true, title: t.cta.open.title, button: t.cta.button(lead), lead: t.cta.open.lead },
    detail,
    announce: lead === 'tfsa'
      ? t.announce.tfsa(title, [why, whyMore].filter(Boolean).join(' '))
      : plan.noTax
        ? t.announce.noTax(title)
        : t.announce.saving({ title, save: M(leadSave), ifRoom: lead === 'rrsp' && !plan.rrspRoomKnown }),
    name: t.name[lead],
    tag: t.tag(t.name[lead], full),
  };
}

type PlanWriters = ReturnType<typeof planFormat>;

/**
 * The words above the growth chart: a lead sentence that says what goes in, a second paragraph
 * with the rule whenever a limit shaped the figures, and anything assumed (for the fine print).
 * Every figure comes from the projection, whose deposits already stop where the account's room
 * does, so the words can never promise more than the chart draws. What it could grow to is not
 * repeated here: the legend under the chart carries those three figures.
 */
function growthWords(a: { plan: Plan; projection: Projection; each: string; amount: number; years: number; hadFhsa: boolean; income: number }, t: PlanCopy, f: PlanWriters): { lead: string; why: string; note: string } {
  const { plan, projection: p, each, amount: A, years: n } = a;
  const M = f.money;
  const G = t.growth;
  const Y = CURRENT_YEAR;
  const L = PARAMS[Y].limits;
  const R = plan.roomYear;
  const tfsaNext: number | undefined = TFSA_LIMITS[R + 1];
  const d = p.byYear;
  const total = Math.round(p.deposits);
  if (A <= 0) return { lead: G.add, why: '', note: '' };

  if (plan.lead === 'fhsa') {
    const life = M(L.fhsaLifetime);
    // An existing FHSA: deposits made before today are unknown here and count toward the lifetime limit.
    const prior = a.hadFhsa ? G.fhsa.prior(life) : '';
    let cum = 0;
    let fullAt = 0; // the year the lifetime limit is reached, counted from 1
    d.forEach((x, i) => { cum += x; if (!fullAt && cum >= L.fhsaLifetime) fullAt = i + 1; });
    if (!p.capped) {
      return fullAt
        ? a.hadFhsa
          ? { lead: G.plain({ each, years: n, total: M(total), most: false }), why: G.fhsa.priorSooner(life), note: '' }
          : { lead: G.plain({ each, years: n, total: M(total), most: true }), why: '', note: '' }
        : { lead: G.plain({ each, years: n, total: M(total), most: false }), why: prior, note: '' };
    }
    // The years before the lifetime limit ends them (its last, smaller deposit aside)
    const last = fullAt || n;
    const steady = d.slice(0, fullAt && last > 1 && d[last - 1] < d[last - 2] ? last - 1 : last);
    const c = steady[steady.length - 1];
    const even = steady.every((x) => x === c);
    const thenEven = steady.length > 1 && steady.slice(1).every((x) => x === c);
    const lifetimeBites = fullAt > 0 && (fullAt < n || d[fullAt - 1] < c);
    // What goes in each year, and the yearly rule when the pattern is not a simple one:
    // "$8,000 a year is $40,000 from you", "Of your …, an FHSA takes $8,000 a year: $24,000 from you",
    // or, when no two years match, the total on its own
    const pattern = !even && !thenEven ? 'counting' : even ? (c < A ? 'takes' : 'each') : 'puts';
    const yearly = even || (thenEven && c >= A) ? '' : G.fhsa.yearly(M(L.fhsaAnnual), M(L.fhsaCarryForwardMax));
    const leadSay = (sum: string, when: Parameters<typeof G.fhsa.when>[0]) =>
      G.fhsa.lead({ pattern, each, c: M(c), first: M(steady[0]), entered: a.hadFhsa && steady[0] < A, sum, when });
    if (lifetimeBites) {
      // After the yearly rule, "That" would point at the room, not the total: name the limit instead
      const stops = G.fhsa.stops({ life, named: !!yearly, grows: fullAt < n });
      const sooner = a.hadFhsa ? G.fhsa.sooner : '';
      const after = fullAt < n ? G.fhsa.after(fullAt) : '';
      return { lead: leadSay(life, { byYear: fullAt }), why: `${yearly}${stops}${sooner}${after}`, note: '' };
    }
    const tail = fullAt && a.hadFhsa ? G.fhsa.priorSooner(life) : prior;
    return { lead: leadSay(M(total), { over: n, most: !!fullAt && !a.hadFhsa }), why: `${yearly}${tail}`.trim(), note: '' };
  }

  if (!p.capped) {
    // More than a year of new TFSA room only fits because room since 18 is counted: say what that assumes.
    const leans = plan.lead === 'tfsa' && plan.tfsaRoomKnown && A > plan.tfsaNew ? G.leans(plan.tfsaSince as number) : '';
    return { lead: G.plain({ each, years: n, total: M(total), most: false }), why: leans, note: '' };
  }

  // An RRSP or a TFSA with less room than the plan asks for: what is counted, then the rule behind it.
  const under18 = plan.lead === 'tfsa' && plan.tfsaSince !== null && plan.tfsaSince > R;
  const rule = plan.lead === 'rrsp'
    ? G.rule.rrsp(f.pct(RRSP_RATE), M(rrspNewRoom(a.income)))
    : under18
      ? G.rule.under18(plan.tfsaSince as number)
      : plan.tfsaRoomKnown
        ? G.rule.known({ since: plan.tfsaSince as number, room: M(plan.tfsaRoom), year: R, next: tfsaNext === undefined ? undefined : M(tfsaNext), jan1: f.longDate(`${R + 1}-01-01`) })
        : G.rule.unknown({ newRoom: M(plan.tfsaNew), year: R, next: tfsaNext === undefined ? undefined : M(tfsaNext), nextYear: R + 1 });
  const note = plan.lead === 'rrsp'
    ? G.note.rrsp(Y + 1, M(rrspDollarLimit(Y + 1)))
    : G.note.tfsa(LAST_ROOM_YEAR, M(TFSA_LIMITS[LAST_ROOM_YEAR]));
  if (total <= 0) return { lead: G.nothing(n), why: rule, note: '' };

  const c = d[d.length - 1];
  const thenEven = n > 1 && d.slice(1).every((x) => x === c) && d[0] !== c;
  const full = d.findIndex((x) => x < A); // years that take the whole amount before the room runs short
  let lead: string;
  if (thenEven) {
    const mark = plan.lead === 'rrsp' && !plan.rrspRoomKnown ? 'room' : plan.lead === 'rrsp' && d[0] < A ? 'limit' : '';
    lead = G.thenEven({ first: M(d[0]), mark, c: M(c), total: M(total), years: n });
  } else if (full >= 1) {
    lead = G.fitsFirst({ each, full, total: M(total), years: n });
  } else if (under18) {
    lead = G.under18({ since: plan.tfsaSince as number, total: M(total), years: n });
  } else {
    lead = G.counting(M(total), n);
  }
  return { lead, why: rule, note };
}

function shortDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1];
  return `${month} ${d}, ${y}`;
}

/** An account in three rows (a <dl class="facts">): money in, money out, limit. The home page's cards. */
export function factsHtml(copy: FactsCopy, figures: FactArgs, acct: 'fhsa' | 'rrsp' | 'tfsa'): string {
  const v = copy.of(figures)[acct];
  return (['in', 'out', 'room'] as const).map((k) => `<div class="fact-${k}"><dt>${copy.labels[k]}</dt><dd>${v[k]}</dd></div>`).join('');
}

/** Row list as HTML (a <dl class="sum">), shared by the build-time page and the browser. Values are our own strings. */
export function rowsHtml(rows: Row[]): string {
  return rows.map((r) => r.tone === 'head'
    ? `<div class="sum-row is-head"><dt>${r.label}</dt><dd></dd></div>`
    : `<div class="sum-row${r.tone ? ` is-${r.tone}` : ''}"><dt>${r.label}</dt><dd>${r.value}</dd></div>`).join('');
}

export function routeHtml(stops: Stop[]): string {
  return stops.map((s) => `<li class="stop stop-${s.kind}"><span class="stop-when">${s.when}</span><div><h4>${s.title}</h4><p>${s.text}</p>${s.more ? `<details class="stop-more"><summary>${s.more.summary}</summary><div>${s.more.text}</div></details>` : ''}</div></li>`).join('');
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
