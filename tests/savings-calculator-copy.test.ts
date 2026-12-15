// The FHSA and RRSP calculators in two languages (src/copy/savings-calculator.*, room-calculator.*,
// fhsa-calculator.*, rrsp-calculator.*). Three promises:
//  1. English says exactly what it said before the copy moved out of the script: each sentence the script
//     writes is replayed here from the old template, over a grid of figures, and must match character for
//     character (the built pages are held to the same by scripts/compare-dist.mjs; the script's sentences
//     never reach a built page, so this is their check).
//  2. French states the same figures and the same structure: every amount the English sentence names, the
//     French one names too, written the French way; the same number of questions, links and lines.
//  3. French reads as French: no English left, no "undefined" or "NaN", no English-formatted figure, and the
//     typography of docs/FRENCH.md (a non-breaking space before : ; ? ! % $ ¢, the curly apostrophe).
import { describe, expect, it } from 'vitest';
import { en as calcEn, type CalcContext, type FhsaFigures } from '../src/copy/savings-calculator.en';
import { fr as calcFr } from '../src/copy/savings-calculator.fr';
import { en as roomEn } from '../src/copy/room-calculator.en';
import { fr as roomFr } from '../src/copy/room-calculator.fr';
import { en as fhsaEn, type FhsaPageArgs } from '../src/copy/fhsa-calculator.en';
import { fr as fhsaFr } from '../src/copy/fhsa-calculator.fr';
import { en as rrspEn, type RrspPageArgs } from '../src/copy/rrsp-calculator.en';
import { fr as rrspFr } from '../src/copy/rrsp-calculator.fr';
import { formatter, type Formatter } from '../src/lib/i18n/format';
import { link, type Lang } from '../src/lib/i18n';
import { countdown } from '../src/lib/dated';
import { provinceName } from '../src/lib/site';
import { PROVINCES } from '../src/lib/tax/engine';
import { DEADLINES, PARAMS, PUBLISHED_2027, CURRENT_YEAR } from '../src/lib/tax/params';
import { FHSA_LIMITS } from '../src/lib/fhsa';

const NBSP = ' ';
const E = formatter('en');
const Fr = formatter('fr');
const at = (iso: string) => new Date(`${iso}T12:00:00`);

/** The context the script builds (src/scripts/savings-calculator.ts), in a language. */
const ctx = (F: Formatter): CalcContext => {
  const y = Number(DEADLINES.fhsa.date.slice(0, 4));
  return { y, next: y + 1, fhsaDue: F.longDate(DEADLINES.fhsa.date), rrspDue: F.longDate(DEADLINES.rrsp.date), filingDue: F.longDate(DEADLINES.filing.date), fhsaDay: F.monthDay(DEADLINES.fhsa.date) };
};
const fhsaFigures = (F: Formatter): FhsaFigures => ({ annual: F.money(FHSA_LIMITS.annual), carry: F.money(FHSA_LIMITS.carryForwardMax), max: F.money(FHSA_LIMITS.annual + FHSA_LIMITS.carryForwardMax) });
const fhsaPage = (lang: Lang): FhsaPageArgs => {
  const F = formatter(lang);
  const room = PARAMS[CURRENT_YEAR].limits;
  return {
    L: (to) => link(lang, to), y: CURRENT_YEAR, next: CURRENT_YEAR + 1, due: F.longDate(DEADLINES.fhsa.date), dueDay: F.monthDay(DEADLINES.fhsa.date), january: F.month(1),
    annual: F.money(room.fhsaAnnual), carry: F.money(room.fhsaCarryForwardMax), max: F.money(room.fhsaAnnual + room.fhsaCarryForwardMax), lifetime: F.money(room.fhsaLifetime),
    zero: F.money(0), hbp: F.money(60000), incLow: F.money(60000), sLow: F.money(1776), incHigh: F.money(100000), sHigh: F.money(2380),
  };
};
const rrspPage = (lang: Lang): RrspPageArgs => {
  const F = formatter(lang);
  return {
    L: (to) => link(lang, to), y: CURRENT_YEAR, prev: CURRENT_YEAR - 1, next: CURRENT_YEAR + 1, due: F.longDate(DEADLINES.rrsp.date), yearStart: F.longDate(`${CURRENT_YEAR}-01-01`),
    share: F.pct(0.18), max: F.money(PARAMS[CURRENT_YEAR].limits.rrspDollar), nextMaxYear: 2027, nextMax: F.money(PUBLISHED_2027.rrspDollar), buffer: F.money(2000), penalty: F.pct(0.01), big: { k5: F.money(5000), k10: F.money(10000), salary: F.money(60000), on5: F.money(1217), on10: F.money(2220) }, abatement: F.pct(0.165),
  };
};

describe('the deadlines the script writes match the labels it used to type', () => {
  it('F.longDate and F.monthDay give the old English labels', () => {
    const x = ctx(E);
    expect(x.fhsaDue).toBe(DEADLINES.fhsa.label);
    expect(x.rrspDue).toBe(DEADLINES.rrsp.label);
    expect(x.filingDue).toBe(DEADLINES.filing.label);
    expect(x.fhsaDay).toBe('December 31');
    expect([x.y, x.next]).toEqual([2026, 2027]);
    expect(E.longDate('2027-12-31')).toBe('December 31, 2027');
    expect(E.longDate('2027-01-01')).toBe('January 1, 2027');
    expect([E.pct(0.01), E.pct(0.18), E.pct(0), E.money(0), E.money(2000), E.num(33810), E.num(0)]).toEqual(['1%', '18%', '0%', '$0', '$2,000', '33,810', '0']);
  });
});

describe('English: every sentence of the script, as the old template wrote it', () => {
  const s = calcEn.script;
  const x = ctx(E);
  const D = { fhsa: DEADLINES.fhsa.label, rrsp: DEADLINES.rrsp.label, filing: DEADLINES.filing.label };
  const $ = E.money;
  const amounts = [0, 1, 999, 1000, 2500, 8000, 16000, 33810, 123456];

  it('field notes, warnings and the line under the saving', () => {
    for (const a of amounts) for (const b of amounts) {
      expect(s.rrspNote.over($(a), $(b))).toBe(`This assumes you have ${$(a)} of RRSP room. One year adds ${$(b)} at most, so that much only fits with room you haven’t used from earlier years.`);
      expect(s.rrspNote.within($(a))).toBe(`Assumes ${$(a)} of RRSP room (the amount you’re allowed to put in and deduct). No earnings last year means no new room.`);
      for (const year of [2025, 2026]) {
        const old = `${a > 0 ? `Only ${$(a)} can be deducted for ${year}. You can deduct the other ${$(b)}` : `None of this can be deducted for ${year}. You can deduct it`} in a later year once you have room, but more than $2,000 over your limit is taxed at 1% a month.`;
        expect(s.rrspWarn({ deductible: a > 0 ? $(a) : null, later: $(b), year, buffer: E.money(2000), penalty: E.pct(0.01) })).toBe(old);
      }
      for (const fhsaOn of [true, false]) expect(s.savingsLine.none(fhsaOn)).toBe(`Add an amount for your ${fhsaOn ? 'FHSA or RRSP' : 'RRSP'} to see what it takes off your tax.`);
      for (const ifRoom of [true, false]) {
        expect(s.savingsLine.back(a % 100, ifRoom, $(b))).toBe(`About <b>${a % 100}¢</b> comes back for each dollar you put in${ifRoom ? ', if you have that much RRSP room (your limit is on your latest Notice of Assessment, which the CRA sends after you file)' : ''}. You still put in the full ${$(b)}. When you file, the saving usually means a bigger refund or a smaller bill. It is an estimated tax saving, not a refund amount.`);
      }
      expect(s.youLabel($(a))).toBe(`${$(a)} from you`);
      // An estimated saving, never a refund (audit CRO-05)
      expect(s.backLabel($(a))).toBe(`${$(a)} less tax`);
      // One sentence for screen readers: the answer's own label and figure
      for (const year of [2025, 2026]) {
        expect(s.announce.saving(year, $(a))).toBe(`Income tax you’d no longer pay for ${year}: ${$(a)}.`);
        expect(s.announce.tax(year, $(a))).toBe(`Your estimated income tax for ${year}: ${$(a)}.`);
      }
    }
    expect(s.savingsLine.empty).toBe('Enter your income to see your savings.');
    // A deposit that saves nothing says why (audit CRO-01, CRO-02)
    expect(s.savingsLine.zero($(0), 2026)).toBe('At $0 of income you’d pay no income tax for 2026, so a deposit has nothing to lower yet. An FHSA or RRSP deduction you don’t claim now can be claimed in a later year.');
    expect(s.savingsLine.noTax(2026)).toBe('At this income you’d pay no income tax for 2026, so this deposit has nothing to lower this year. A deduction you don’t claim now can be claimed in a later year, when it saves more.');
    expect(s.savingsLine.noRoom({ amt: $(5000), year: 2026, buffer: $(2000), penalty: E.pct(0.01) })).toBe('With no RRSP room left, none of this $5,000 can be deducted for 2026, and more than $2,000 over your limit is taxed at 1% a month.');
    expect(s.lowIncome(s.provOf('NB', provinceName('en', 'NB')))).toBe('At lower incomes, New Brunswick’s low-income tax reduction can cut provincial tax further, sometimes to zero. This estimate leaves it out.');
    expect(calcEn.fields.withheld).toEqual({ label: 'Tax already taken off your pay', hint: 'T4 box 22', hintQc: 'T4 box 22 plus RL-1 box E', placeholder: 'Optional' });
    expect([calcEn.cta.sameSaving, calcEn.cta.newTab]).toEqual(['Any bank or investing app that offers these accounts follows the same tax rules.', 'Opens in a new tab.']);
    expect(s.savingsLine.over).toBe('You’re putting in more than you earn, so part of the deduction has nothing to reduce. You can claim the unused part in a later year.');
    expect(s.peek).toEqual({ saving: 'Less tax', tax: 'Income tax' });
    expect([s.refund, s.owing]).toEqual(['Estimated refund', 'Estimated balance owing']);
    expect(s.filled).toBe('Filled in with what you entered earlier in this visit. It stays on this device.');
    expect(s.shared).toEqual({ copied: 'Link copied. Your numbers stay in the link, not on our server.', updated: 'Link updated in your address bar' });
    for (const p of PROVINCES) expect(s.provOf(p, provinceName('en', p))).toBe(provinceName('en', p));
  });

  it('the bracket chart and its notes', () => {
    for (const c of [0, 1, 25, 53]) {
      expect(s.ladderQuestion.each(c)).toBe(`Why each dollar saves about ${c}¢`);
      expect(s.ladderQuestion.next(c)).toBe(`Why your next dollar is taxed about ${c}¢`);
    }
    expect(s.ladderQuestion.nothing).toBe('Why a deduction saves nothing at this income');
    for (const [b, m] of [[0.2005, 0.2965], [0.3148, 0.3348]]) {
      for (const on of [true, false]) {
        expect(s.ladderNote.above(E.pct(b), E.pct(m), on)).toBe(`Your bracket rate is ${E.pct(b)}, but your marginal rate is ${E.pct(m)}: at your income a lower taxable income also ${on ? 'gets you more of Ontario’s low-income tax credit (LIFT) or lowers the Ontario health premium' : 'gets you more of a credit that shrinks as income rises, or lowers a surtax or premium'}, so each dollar saves more than the bracket alone.`);
      }
      expect(s.ladderNote.below(E.pct(b), E.pct(m))).toBe(`Your bracket rate is ${E.pct(b)}, but credits linked to your income bring your marginal rate to ${E.pct(m)}.`);
    }
    expect(s.marker(E.k(60000))).toBe(`Your taxable income ${E.k(60000)}`);
    expect(s.chartLabel($(60000), E.pct(0.2965), $(5000))).toBe(`Bracket chart: taxable income ${$(60000)} reaches a combined rate of ${E.pct(0.2965)}; contributions remove the top ${$(5000)}.`);
    expect([s.recap.year(2025), s.recap.rrsp($(5000)), s.recap.room($(10000)), s.recap.fhsa($(8000)), s.recap.other($(1200)), s.recap.withheld($(9000))])
      .toEqual(['Tax year 2025', 'RRSP $5,000', 'RRSP limit $10,000', 'FHSA $8,000', 'Other income $1,200', 'Tax taken off $9,000']);
  });

  it('the cards under the answer', () => {
    const i = s.insights;
    expect(i.band.title($(4200), 30)).toBe(`Your next ${$(4200)} of deductions still saves about 30¢ per dollar`);
    expect(i.band.body(20)).toBe('After that you drop into a lower bracket and each extra dollar saves about 20¢. Anything beyond can wait for a higher-income year: an RRSP or FHSA deduction you don’t use can be claimed in a later year.');
    expect(i.fhsaFirst).toEqual({ title: 'For a first home, the FHSA usually comes before the RRSP', body: 'Both are deductible, but a qualifying FHSA withdrawal for a first home is tax-free and never repaid. Home Buyers’ Plan withdrawals from an RRSP must be paid back over 15 years.' });
    expect(i.firstHome.title).toBe('Buying a first home? An FHSA (First Home Savings Account) gives the same deduction, and a qualifying withdrawal for the home is tax-free');
    expect(i.firstHome.body($(FHSA_LIMITS.annual), $(FHSA_LIMITS.lifetime))).toBe('If, this year and in the previous four calendar years, you haven’t lived in a home owned by you or your current spouse or common-law partner, you can likely open an FHSA: $8,000 a year, $40,000 in total.');
    expect(`<button type="button" class="cta-try" data-turn-fhsa>${i.firstHome.act} <span aria-hidden="true">→</span></button>`).toBe('<button type="button" class="cta-try" data-turn-fhsa>See what an FHSA would save you <span aria-hidden="true">→</span></button>');
    expect(i.later.title).toBe('You could get more by claiming later');
    expect(i.later.fhsa(25)).toBe('With these figures, your next dollar of income would be taxed at less than 25%. A deduction saves more when that rate is higher. An FHSA lets you put the money in now and claim the deduction in a later year, when your income is higher.');
    expect(i.later.rrsp(25)).toBe('With these figures, your next dollar of income would be taxed at less than 25%. A deduction saves more when that rate is higher. A contribution made now can be claimed in a year your income is higher. A TFSA is another option this year.');
    for (const year of [2025, 2026] as const) {
      const limit = PARAMS[year].limits.rrspDollar;
      expect(i.limit.body(E.pct(0.18), $(limit), year)).toBe(`New room is 18% of last year’s earned income (mostly pay from work), up to ${$(limit)} for ${year}, plus unused room. Your exact limit is on your Notice of Assessment (the summary the CRA sends after you file) or in <a href="https://www.canada.ca/en/revenue-agency/services/e-services/cra-login-services.html">CRA My Account</a>. Add it to the calculator to see what you can deduct this year.`);
    }
    const stillRates = 'The figures here are still 2026 rates: they show what a 2026 deposit saved, and roughly what the same deposit would save for 2027.';
    expect(i.stillRates(x)).toBe(stillRates);
    for (const day of ['2026-12-08', '2026-12-30', '2026-12-31', '2027-02-28']) {
      const fLeft = countdown(DEADLINES.fhsa.date, at(day)) ?? '';
      const rLeft = countdown(DEADLINES.rrsp.date, at(day)) ?? '';
      expect(i.fhsaThis.title(x, fLeft)).toBe(`FHSA: ${fLeft} to count for 2026`);
      expect(i.rrspThis.title(x, rLeft)).toBe(`RRSP: ${rLeft} to count for 2026`);
    }
    expect(i.fhsaThis.body(x)).toBe(`FHSA contributions count for 2026 only if they’re in by ${D.fhsa}; there’s no 60-day grace period. RRSP contributions count until ${D.rrsp}.`);
    expect(i.fhsaNext.title(x)).toBe('FHSA: deposits made now count for 2027');
    expect(i.fhsaNext.body(x, stillRates)).toBe(`The 2026 deadline was ${D.fhsa}, and the FHSA has no grace period. ${stillRates}`);
    expect(i.rrspThis.body(x)).toBe(`RRSP contributions made by ${D.rrsp} can be deducted on your 2026 return, filed by ${D.filing}.`);
    expect(i.rrspNext.title(x)).toBe('RRSP: deposits made now count for 2027');
    expect(i.rrspNext.body(x, stillRates)).toBe(`The 2026 deadline was ${D.rrsp}. ${stillRates}`);
  });

  it('the next step: titles, bodies, steps and buttons', () => {
    const c = s.cta;
    // One run of text each (the script writes it with textContent), and every one names Wealthsimple
    expect(c.button.fhsa).toBe('Open an FHSA at Wealthsimple');
    expect(c.button.rrsp).toBe('Open an RRSP at Wealthsimple');
    expect(c.button.tfsa).toBe('Open a TFSA at Wealthsimple');
    expect(c.button.any).toBe('Open a Wealthsimple account');
    for (const qc of [true, false]) {
      const old = (y: string) => (qc ? `The tax returns: line 20800 of your ${y}federal return and line 214 of your Québec return` : `The tax return: line 20800 of your ${y}return`);
      expect(c.claim(qc)).toBe(old(''));
      expect(c.claim(qc, 2026)).toBe(old('2026 '));
    }
    expect(c.claimFhsa(2026)).toBe('The tax return: line 20805 of your 2026 return');
    expect(c.claimFhsa(2027)).toBe('The tax return: line 20805 of your 2027 return');
    expect(c.claimFhsaLow(2026)).toBe('The tax return: line 20805 of your 2026 return, or a later year’s if your income will be higher');
    expect(c.claimFhsaPart(2026)).toBe('The tax return: on line 20805 of your 2026 return, only what lowers your tax; the rest can wait for a later year');
    expect(c.claimFhsaLater(2027)).toBe('The tax return: Schedule 15 of your 2027 return now, and line 20805 in a year the deduction lowers your tax');
    expect(c.fhsaPutSome(D.fhsa)).toBe(`The deposit: any amount by ${D.fhsa}, or nothing yet`);
    expect(c.fhsaThis.noTax(x)).toBe('An FHSA opened by December 31 starts your room');
    expect(c.fhsaThis.noTaxBody(x, $(8000))).toBe(`At this income a deposit saves no tax for 2026. Opening your first FHSA by ${D.fhsa} still gives you $8,000 of room for 2026, and a deduction you don’t claim now can be claimed in a later year, when it saves more.`);
    expect(c.fhsaNext.bodyNoTax(x)).toBe(`The 2026 deadline was ${D.fhsa}. Opening the account still starts your room for 2027. At this income a deposit saves no tax at 2026 rates, and a deduction you don’t claim now can be claimed in a later year, when it saves more.`);
    expect(c.noRoom.title).toBe('No RRSP room left? A TFSA has its own');
    expect(c.noRoom.body(x, $(0))).toBe('Your RRSP deduction limit is $0, so an RRSP deposit wouldn’t lower your 2026 tax. A TFSA (Tax-Free Savings Account) gives no deduction, but what it earns generally isn’t taxed in Canada, and its room is separate from your RRSP’s.');
    expect(c.noRoom.wait).toBe('New RRSP room: your next Notice of Assessment shows it');
    expect(c.who).toBe('Who can open one: Canadian residents who are at least 18 (19 in some provinces) and no older than 71 at the end of the year they open it, and who haven’t lived, this year or in the past four calendar years, in a home owned by them or their current spouse or common-law partner.');
    for (const latest of [true, false]) expect(c.pastYear.title(latest, 2026)).toBe(`Planning ahead? Switch to 2026 to see ${latest ? 'the latest' : 'this year’s'} savings`);
    for (const [fhsaAhead, rrspAhead] of [[true, true], [false, true], [false, false]]) {
      const old = `The 2025 contribution deadlines have passed.` + (fhsaAhead
        ? ` The same accounts work for 2026: FHSA by ${D.fhsa}, RRSP by ${D.rrsp}.`
        : rrspAhead ? ` For 2026, an RRSP deposit still counts until ${D.rrsp}.` : '');
      expect(c.pastYear.body(x, 2025, fhsaAhead ? 'both' : rrspAhead ? 'rrsp' : 'none')).toBe(old);
    }
    expect(c.tfsa.title).toBe('A TFSA keeps your RRSP room for a higher-income year');
    expect(c.tfsa.body(25)).toBe('With these figures, your next dollar of income would be taxed at less than 25%. A deduction saves more when that rate is higher. A TFSA (Tax-Free Savings Account) gives no deduction, so a deposit takes nothing off this year’s tax. What it earns generally isn’t taxed in Canada, and using one keeps your RRSP room for a higher-income year, when the deduction is worth more.');
    expect(c.tfsa.open).toBe('The account: a TFSA (often a few minutes online)');
    expect(c.tfsa.before($(PARAMS[2026].limits.tfsa), 2026, $(PUBLISHED_2027.tfsa), E.longDate('2027-01-01'))).toBe(`The deposit: up to $7,000 for 2026 plus unused room (${$(PUBLISHED_2027.tfsa)} more from January 1, 2027)`);
    expect(c.tfsa.arrived($(PUBLISHED_2027.tfsa), E.longDate('2027-01-01'))).toBe(`The deposit: up to your room (${$(PUBLISHED_2027.tfsa)} of new room arrived on January 1, 2027)`);
    expect([c.tfsa.room, c.tfsa.keep]).toEqual(['The deposit: up to your room', 'Your RRSP room: kept for a later year']);
    expect([c.fhsaOpen.existing, c.fhsaOpen.fresh, c.rrspOpen]).toEqual(['The account: an FHSA, a new one or the one you have', 'The account: an FHSA (often a few minutes online)', 'The account: an RRSP (often a few minutes online)']);
    const newRoom = PARAMS[2026].limits.fhsaAnnual;
    for (const amt of [6000, 8000, 16000]) {
      for (const by of ['December 31, 2027', 'December 31, 2026']) {
        const old = amt > newRoom ? `The deposit: ${$(amt)} by ${by}, if your FHSA has that much room (a new one has ${$(newRoom)})` : `The deposit: ${$(amt)} by ${by}`;
        expect(c.fhsaPut($(amt), by, amt > newRoom ? $(newRoom) : null)).toBe(old);
      }
      const save = $(Math.round(amt * 0.2965));
      expect(c.fhsaNext.body(x, $(amt), save)).toBe(`The 2026 deadline was ${D.fhsa}. Opening the account still starts your room, and what you put in during 2027 comes off your 2027 income. At 2026 rates, ${$(amt)} would save about ${save}.`);
      expect(c.fhsaThis.example(x, $(amt), save)).toBe(`Example: ${$(amt)} in an FHSA by ${D.fhsa} cuts 2026 tax by about ${save}`);
      expect(c.fhsaThis.contribute(x, save)).toBe(`By December 31, this deposit would save about ${save} in tax`);
      expect(c.fhsaThis.open(x, save)).toBe(`In an FHSA by December 31, this deposit would save about ${save} in tax`);
      for (const day of ['2026-12-08', '2026-12-30', '2026-12-31']) {
        const cd = countdown(DEADLINES.fhsa.date, at(day)) ?? '';
        const left = cd.charAt(0).toUpperCase() + cd.slice(1);
        expect(c.fhsaThis.withRrsp(x, left, save)).toBe(`${left} to count for 2026, with no 60-day grace period. That’s the FHSA part of your saving; the other ${save} comes from your RRSP, which you can fund until ${D.rrsp}.`);
        for (const ex of [true, false]) {
          expect(c.fhsaThis.alone(x, left, ex, $(amt))).toBe(`${left} to count for 2026. ${ex ? 'This' : 'Your'} ${$(amt)} only reduces ${ex ? '' : 'your '}2026 tax if it’s in the FHSA by ${D.fhsa}: there’s no 60-day grace period.`);
        }
        expect(c.rrspThis.body(x, left)).toBe(`${left} to count for 2026. A contribution made in the first 60 days of 2027 still lowers your 2026 tax, and a transfer needs time to arrive.`);
      }
      expect(c.rrspNext.body(x, $(amt), save)).toBe(`The 2026 deadline was ${D.rrsp}. What you put in now is deducted on your 2027 return, or a later one if you choose. At 2026 rates, ${$(amt)} would save about ${save}.`);
      expect(c.rrspNext.put($(amt))).toBe(`The deposit: ${$(amt)}, at any time`);
      expect(c.rrspThis.example(x, $(amt), save)).toBe(`Example: ${$(amt)} in an RRSP by ${D.rrsp} cuts 2026 tax by about ${save}`);
      expect(c.rrspThis.title(x, save)).toBe(`By ${D.rrsp}, this deposit would save about ${save} in tax`);
      expect(c.rrspThis.put(x, $(amt))).toBe(`The deposit: ${$(amt)} by ${D.rrsp}`);
      const needs = `An RRSP (Registered Retirement Savings Plan) is a retirement savings account. Money you put in, up to your limit, lowers the income you pay tax on. The money is taxed when you take it out. You haven’t entered a contribution, so this uses ${$(amt)} as an example. It needs ${$(amt)} of RRSP room (your limit is on your Notice of Assessment, the summary the CRA sends after you file): a workplace pension, or low earnings last year, can leave you less.`;
      const tryIt = '<button type="button" class="cta-try" data-try>Try your own amount <span aria-hidden="true">→</span></button>';
      expect(`${c.sample.thisBody(x, $(amt))}${`<button type="button" class="cta-try" data-try>${c.sample.tryIt} <span aria-hidden="true">→</span></button>`}`).toBe(`${needs} It’s tax you’d no longer owe for 2026, not a refund amount.${tryIt}`);
      expect(c.sample.nextBody(x, $(amt))).toBe(`${needs} The 2026 deadline was ${D.rrsp}: a deposit made now is deducted on your 2027 return or a later one.`);
      expect(c.sample.thisTitle($(amt), save)).toBe(`Example: ${$(amt)} into an RRSP would take about ${save} off this tax`);
      expect(c.sample.nextTitle(x, $(amt), save)).toBe(`Example: ${$(amt)} into an RRSP would save about ${save} in tax, at 2026 rates`);
    }
    expect(c.fhsaNext.title(x)).toBe('An FHSA deposit made now counts for 2027');
    expect(c.rrspNext.title(x)).toBe('An RRSP deposit made now counts for 2027');
    expect(c.sample.put(x)).toBe(`The deposit: by ${D.rrsp}`);
    expect(c.sample.putLater).toBe('The deposit: at any time');
    expect([calcEn.cta.title, calcEn.cta.body]).toEqual(['What makes the deduction count', 'The deduction is the amount subtracted from your income before tax is worked out. It counts only if the money is in the account itself (an FHSA or RRSP), not in a regular savings account.']);
  });

  it('the room card', () => {
    const f = roomEn.fhsa;
    for (const year of [2023, 2025]) for (const a of amounts) {
      expect(f.excess(year, $(a), E.pct(0.01))).toBe(` Your ${year} deposits were ${$(a)} over that year’s room. We assume it’s still in the account, which lowers this year’s room; if you withdrew it, your room is higher. An over-contribution is taxed at 1% a month until it’s fixed, so check CRA My Account.`);
    }
    expect(f.reached($(FHSA_LIMITS.lifetime))).toBe('You have reached the $40,000 lifetime limit.');
    for (const Y of [2026, 2027]) for (const carry of [0, 4000, 8000]) for (const cause of ['lifetime', 'excess', null] as const) for (const left of [0, 8000, 40000]) for (const put of [0, 5000]) {
      const why = cause === 'lifetime' ? ' (capped by your lifetime limit)' : cause === 'excess' ? ' (lowered by an earlier over-contribution)' : '';
      const old = `$8,000 for ${Y}${carry ? ` + ${$(carry)} carried forward` : ''}${why}${put ? `, minus the ${$(put)} you’ve put in so far` : ''}. ${$(left)} of your $40,000 lifetime limit is left.`;
      expect(f.detail({ annual: $(FHSA_LIMITS.annual), year: Y, carry: carry ? $(carry) : null, cause, put: put ? $(put) : null, left: $(left), lifetime: $(FHSA_LIMITS.lifetime) })).toBe(old);
    }
    // What was already put in this year counts against this year's room (audit S2-T05)
    expect([f.out(2026), f.outLeft(2026), f.putIn(2025), f.putInSoFar(2026)]).toEqual(['Your 2026 FHSA room', 'Room left for 2026', 'Put in during 2025', 'Put in so far in 2026']);
    expect(f.over(2026, $(1000), E.pct(0.01))).toBe(' That’s $1,000 more than your 2026 room. An over-contribution is taxed at 1% a month until it’s fixed, so check CRA My Account.');
    expect(roomEn.live(f.out(2026), $(8000))).toBe('Your 2026 FHSA room: $8,000.');
    expect(f.shortcut).toBe('Shortcut: <a href="https://www.canada.ca/en/revenue-agency/services/e-services/cra-login-services.html">CRA My Account</a>, the CRA’s online account, shows your exact FHSA room (the CRA calls it “participation room”).');
    expect(f.notYet(2026)).toBe('2026 (or not opened yet)');
    const r = roomEn.rrsp;
    expect(r.empty).toBe('Add last year’s income');
    // Not the deduction limit, which already counts last year's earnings (audit S2-T10)
    expect([r.unused(2025), r.unusedHint(2025), r.unusedNote(2026)]).toEqual(['Unused room at the end of 2025', 'a line on your 2025 Notice of Assessment', 'Already have your 2026 RRSP deduction limit from that notice? That figure is your answer.']);
    expect(r.emptyDetail(E.pct(0.18), $(33810))).toBe('New room is 18% of what you earned last year, up to $33,810, plus room you haven’t used.');
    for (const earned of [1000, 60000, 250000]) for (const pa of [0, 3000]) for (const unused of [0, 12000]) {
      const fresh = Math.max(0, Math.min(earned * 0.18, 33810) - pa);
      const old = `${$(fresh)} of new room (18% of ${$(earned)}, up to $33,810${pa ? ', minus your pension adjustment' : ''}) plus ${$(unused)} carried forward. Your Notice of Assessment has the exact figure.`;
      expect(r.detail({ fresh: $(fresh), share: E.pct(0.18), earned: $(earned), max: $(33810), pa: !!pa, unused: $(unused) })).toBe(old);
    }
  });

  it('the field notes about FHSA room', () => {
    const f = calcEn.fields.fhsa;
    const fig = fhsaFigures(E);
    expect(f.hint(fig)).toBe('up to $8,000 a year');
    expect(f.note(fig)).toBe('More than $8,000 only fits if your FHSA was open before this year and has unused room carried forward. A new FHSA has $8,000 of room.');
    expect(f.warn(fig)).toBe('The most you can put in an FHSA in one year is $16,000 ($8,000 plus up to $8,000 carried forward). We’ve used $16,000.');
  });
});

// ── French ──

/** Every string a copy object produces, functions called with sample arguments of the right shape. */
function strings(lang: Lang): string[] {
  const F = formatter(lang);
  const c = lang === 'fr' ? calcFr : calcEn;
  const room = lang === 'fr' ? roomFr : roomEn;
  const fp = lang === 'fr' ? fhsaFr : fhsaEn;
  const rp = lang === 'fr' ? rrspFr : rrspEn;
  const x = ctx(F);
  const $ = F.money;
  const s = c.script;
  const out: string[] = [];
  const walk = (v: unknown): void => {
    if (typeof v === 'string') out.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  // The plain strings of every file
  walk([c, room, fp, rp]);
  // Every sentence with figures, the way the script and the pages call them
  const fig = fhsaFigures(F);
  walk([c.fields.income.placeholder(F.num(60000)), c.fields.fhsa.hint(fig), c.fields.fhsa.note(fig), c.fields.fhsa.warn(fig), c.fields.province.opensOn(provinceName(lang, 'QC')), c.fine.after(F.longDate('2026-12-08'))]);
  for (const p of PROVINCES) walk(s.provOf(p, provinceName(lang, p)));
  walk([s.rrspNote.over($(40000), $(33810)), s.rrspNote.within($(5000))]);
  for (const deductible of [$(3000), null]) walk(s.rrspWarn({ deductible, later: $(2000), year: 2026, buffer: $(2000), penalty: F.pct(0.01) }));
  walk([s.savingsLine.none(true), s.savingsLine.none(false), s.savingsLine.back(30, true, $(5000)), s.savingsLine.back(30, false, $(5000))]);
  walk([s.savingsLine.zero($(0), 2026), s.savingsLine.noTax(2026), s.savingsLine.noRoom({ amt: $(5000), year: 2026, buffer: $(2000), penalty: F.pct(0.01) })]);
  for (const p of ['NL', 'NS', 'NB'] as const) walk(s.lowIncome(s.provOf(p, provinceName(lang, p))));
  walk([s.ladderQuestion.each(30), s.ladderQuestion.next(30), s.youLabel($(3500)), s.backLabel($(1500)), s.announce.saving(2026, $(1500)), s.announce.tax(2026, $(9000))]);
  walk([s.ladderNote.above(F.pct(0.2005), F.pct(0.2965), true), s.ladderNote.above(F.pct(0.2005), F.pct(0.2965), false), s.ladderNote.below(F.pct(0.3148), F.pct(0.2965))]);
  walk([s.recap.year(2025), s.recap.rrsp($(5000)), s.recap.room($(10000)), s.recap.fhsa($(8000)), s.recap.other($(1200)), s.recap.withheld($(9000))]);
  walk([s.marker(F.k(61500)), s.chartLabel($(61500), F.pct(0.2965), $(5000))]);
  const i = s.insights;
  const fLeft = countdown(DEADLINES.fhsa.date, at('2026-12-08'), lang) ?? '';
  const rLeft = countdown(DEADLINES.rrsp.date, at('2027-02-28'), lang) ?? '';
  walk([i.band.title($(4200), 30), i.band.body(20), i.firstHome.body($(8000), $(40000)), i.later.fhsa(25), i.later.rrsp(25), i.limit.body(F.pct(0.18), $(33810), 2026)]);
  walk([i.stillRates(x), i.fhsaThis.title(x, fLeft), i.fhsaThis.body(x), i.fhsaNext.title(x), i.fhsaNext.body(x, i.stillRates(x)), i.rrspThis.title(x, rLeft), i.rrspThis.body(x), i.rrspNext.title(x), i.rrspNext.body(x, i.stillRates(x))]);
  const k = s.cta;
  const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
  walk([k.claim(true), k.claim(true, 2026), k.claim(false), k.claim(false, 2026), k.claimFhsa(2026), k.pastYear.title(true, 2026), k.pastYear.title(false, 2026)]);
  walk([k.claimFhsaLow(2026), k.claimFhsaPart(2026), k.claimFhsaLater(2027), k.fhsaPutSome(x.fhsaDue), k.fhsaNext.bodyNoTax(x), k.fhsaThis.noTax(x), k.fhsaThis.noTaxBody(x, $(8000)), k.noRoom.body(x, $(0))]);
  for (const ahead of ['both', 'rrsp', 'none'] as const) walk(k.pastYear.body(x, 2025, ahead));
  walk([k.tfsa.body(25), k.tfsa.before($(7000), 2026, $(7500), F.longDate('2027-01-01')), k.tfsa.arrived($(7500), F.longDate('2027-01-01'))]);
  walk([k.fhsaPut($(16000), x.fhsaDue, $(8000)), k.fhsaPut($(8000), x.fhsaDue, null), k.fhsaNext.title(x), k.fhsaNext.body(x, $(8000), $(1776))]);
  walk([k.fhsaThis.example(x, $(8000), $(1776)), k.fhsaThis.contribute(x, $(3552)), k.fhsaThis.open(x, $(1776)), k.fhsaThis.withRrsp(x, cap(fLeft), $(1110))]);
  for (const ex of [true, false]) walk(k.fhsaThis.alone(x, cap(fLeft), ex, $(8000)));
  walk([k.rrspNext.title(x), k.rrspNext.body(x, $(5000), $(1110)), k.rrspNext.put($(5000)), k.rrspThis.example(x, $(5000), $(1110)), k.rrspThis.title(x, $(1110)), k.rrspThis.body(x, cap(rLeft)), k.rrspThis.put(x, $(5000))]);
  walk([k.sample.thisTitle($(5000), $(1110)), k.sample.thisBody(x, $(5000)), k.sample.put(x), k.sample.nextTitle(x, $(5000), $(1110)), k.sample.nextBody(x, $(5000))]);
  // The room card
  walk([room.fhsa.lede($(8000), $(8000)), room.fhsa.notYet(2026), room.fhsa.putIn(2024), room.fhsa.reached($(40000)), room.fhsa.excess(2024, $(2000), F.pct(0.01))]);
  for (const carry of [$(8000), null]) for (const cause of ['lifetime', 'excess', null] as const) for (const put of [$(5000), null]) walk(room.fhsa.detail({ annual: $(8000), year: 2026, carry, cause, put, left: $(24000), lifetime: $(40000) }));
  walk([room.fhsa.putInSoFar(2026), room.fhsa.out(2026), room.fhsa.outLeft(2026), room.fhsa.over(2026, $(1000), F.pct(0.01)), room.live(room.fhsa.out(2026), $(8000)), room.rrsp.unused(2025), room.rrsp.unusedNote(2026)]);
  walk([room.rrsp.earned(2025), room.rrsp.earnedPlaceholder(F.num(60000)), room.rrsp.unusedHint(2025), room.rrsp.pa(2025), room.rrsp.out(2026), room.rrsp.emptyDetail(F.pct(0.18), $(33810))]);
  for (const pa of [true, false]) walk(room.rrsp.detail({ fresh: $(10800), share: F.pct(0.18), earned: $(60000), max: $(33810), pa, unused: $(5000) }));
  // The pages
  const a = fhsaPage(lang);
  walk([fp.title(a), fp.description(a), fp.chip.before(a), fp.chip.after(a), fp.band.title.before(a), fp.band.body.before(a), fp.band.body.next(a), fp.band.body.later(a), fp.basics(a), fp.faq(a), fp.more(a).map((m) => m.label)]);
  const b = rrspPage(lang);
  walk([rp.title(b), rp.description(b), rp.chip.before(b), rp.chip.after(b), rp.band.title.before(b), rp.band.body.before(b), rp.band.body.next(b), rp.faq(b), rp.more(b).map((m) => m.label)]);
  return out.filter(Boolean);
}

describe('French: the same figures and the same structure', () => {
  it('the pages ask the same questions, give the same lines and links, and link to French pages only', () => {
    const ae = fhsaPage('en'), af = fhsaPage('fr');
    expect(fhsaFr.faq(af).length).toBe(fhsaEn.faq(ae).length);
    expect(fhsaFr.basics(af).length).toBe(fhsaEn.basics(ae).length);
    expect(fhsaFr.more(af).map((m) => m.href)).toEqual(fhsaEn.more(ae).map((m) => link('fr', m.href)));
    const be = rrspPage('en'), bf = rrspPage('fr');
    expect(rrspFr.faq(bf).length).toBe(rrspEn.faq(be).length);
    expect(rrspFr.more(bf).map((m) => m.href)).toEqual(rrspEn.more(be).map((m) => link('fr', m.href)));
    for (const m of [...fhsaFr.more(af), ...rrspFr.more(bf)]) expect(m.href).toMatch(/^\/fr\//);
    // Our own pages in French, and the CRA's French pages (audit F01, F02)
    for (const f of [...rrspFr.faq(bf), ...fhsaFr.faq(af)]) for (const h of f.a.matchAll(/href="([^"]+)"/g)) expect(h[1]).toMatch(/^(\/fr\/|https:\/\/www\.canada\.ca\/fr\/)/);
    expect(calcFr.fields.withheld.hintQc).toBe('case 22 du T4 et case E du relevé 1');
  });

  it('every figure an English answer states, the French answer states, written the French way', () => {
    const pairs: [string, string, Formatter][] = [];
    const ae = fhsaPage('en'), af = fhsaPage('fr');
    fhsaEn.faq(ae).forEach((q, i) => pairs.push([q.q + q.a, fhsaFr.faq(af)[i].q + fhsaFr.faq(af)[i].a, Fr]));
    const be = rrspPage('en'), bf = rrspPage('fr');
    rrspEn.faq(be).forEach((q, i) => pairs.push([q.q + q.a, rrspFr.faq(bf)[i].q + rrspFr.faq(bf)[i].a, Fr]));
    for (const [enText, frText] of pairs) {
      for (const m of enText.matchAll(/\$([\d,]+)/g)) expect(frText, enText).toContain(Fr.money(Number(m[1].replace(/,/g, ''))));
      for (const m of enText.matchAll(/(\d+)%/g)) expect(frText, enText).toContain(`${m[1]}${NBSP}%`);
      for (const m of enText.matchAll(/\b(20\d\d)\b/g)) expect(frText, enText).toContain(m[1]);
    }
    // The script's sentences: the same amounts, rates and dates
    const x = ctx(Fr);
    expect(calcFr.script.cta.fhsaThis.example(x, Fr.money(8000), Fr.money(1776))).toBe(`Exemple${NBSP}: 8${NBSP}000${NBSP}$ dans un CELIAPP d’ici le 31 décembre 2026 réduit l’impôt de 2026 d’environ 1${NBSP}776${NBSP}$`);
    expect(calcFr.script.cta.rrspThis.put(x, Fr.money(5000))).toBe(`La cotisation${NBSP}: 5${NBSP}000${NBSP}$ au plus tard le 1er mars 2027`);
    expect(calcFr.script.rrspWarn({ deductible: Fr.money(3000), later: Fr.money(2000), year: 2026, buffer: Fr.money(2000), penalty: Fr.pct(0.01) })).toContain(`de plus de 2${NBSP}000${NBSP}$ est imposée à 1${NBSP}% par mois`);
    expect(calcFr.fields.fhsa.warn(fhsaFigures(Fr))).toBe(`Le maximum que vous pouvez verser dans un CELIAPP en une année est de 16${NBSP}000${NBSP}$ (8${NBSP}000${NBSP}$ plus jusqu’à 8${NBSP}000${NBSP}$ de droits reportés). Nous avons utilisé 16${NBSP}000${NBSP}$.`);
  });

  it('each province takes its own article: « l’impôt du Québec », « de l’Ontario », « des Territoires du Nord-Ouest »', () => {
    const of = (p: (typeof PROVINCES)[number]) => calcFr.script.provOf(p, provinceName('fr', p));
    expect(of('QC')).toBe('du Québec');
    expect(of('ON')).toBe('de l’Ontario');
    expect(of('BC')).toBe('de la Colombie-Britannique');
    expect(of('NT')).toBe('des Territoires du Nord-Ouest');
    expect(of('NL')).toBe('de Terre-Neuve-et-Labrador');
    expect(of('PE')).toBe('de l’Île-du-Prince-Édouard');
    for (const p of PROVINCES) expect(of(p)).toMatch(new RegExp(`^(du |de la |de l’|des |de )${provinceName('fr', p)}$`));
  });

  it('the line every calculator must show is there', () => {
    expect(calcFr.fine.before).toContain('Estimations seulement. Vos résultats peuvent différer de votre avis de cotisation.');
  });

  it('an estimated saving is never called a refund', () => {
    const text = strings('fr').join(' ');
    // "remboursement" only where English says refund (the refund row, the fold hint, "not a refund amount") or repay
    for (const s of strings('fr')) {
      if (/économi/i.test(s) && /remboursement/i.test(s)) expect(s, s).toMatch(/pas un montant de remboursement|sous forme de remboursement|votre remboursement$/);
    }
    expect(text).toContain('économie d’impôt');
  });
});

describe('French reads as French', () => {
  const fr = strings('fr');
  const text = fr.map((s) => s.replace(/<[^>]+>/g, ''));

  it('no "undefined", "NaN", "null" or "[object Object]"', () => {
    for (const s of fr) expect(s, s).not.toMatch(/undefined|NaN|\bnull\b|\[object/);
  });

  it('no English left', () => {
    const tells = /\b(the|and|your|you|with|tax|income|room|deadline|savings?|refund|estimate|Notice|Assessment|RRSP|FHSA|TFSA|CRA|calculator|Open|Example|province pages?|bracket|marginal rate|per dollar|carried forward|LIFT)\b/;
    for (const s of text) expect(s, s).not.toMatch(tells);
  });

  it('no figure written the English way', () => {
    for (const s of text) {
      expect(s, s).not.toMatch(/\$\d/); // "$8,000"
      expect(s, s).not.toMatch(/\d,\d{3}\b/); // "60,000"
      expect(s, s).not.toMatch(/\d\.\d+\s?%/); // "29.7%"
      expect(s, s).not.toMatch(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/);
      expect(s, s).not.toMatch(/\d¢/); // "25¢"
    }
  });

  it('a non-breaking space, never an ordinary one, before : ; ? ! % $ ¢', () => {
    for (const s of text) expect(s, s).not.toMatch(/ [:;?!%$¢]/);
    for (const s of text) expect(s, s).not.toMatch(/[A-Za-zÀ-ÿ0-9)][:;?!%¢](?:\s|$)/);
  });

  it('the curly apostrophe, never the straight one, in text', () => {
    for (const s of text) expect(s, s).not.toMatch(/[A-Za-zÀ-ÿ]'[A-Za-zÀ-ÿ]/);
  });

  it('titles and descriptions fit what search engines show', () => {
    const a = fhsaPage('fr'), b = rrspPage('fr');
    for (const t of [fhsaFr.title(a), rrspFr.title(b)]) {
      expect(t).toMatch(/^Calculateur (CELIAPP|REER) 2026/);
      expect(`${t} | MapleSavings`.length).toBeLessThanOrEqual(65);
    }
    for (const d of [fhsaFr.description(a), rrspFr.description(b)]) {
      expect(d.length).toBeGreaterThanOrEqual(120);
      expect(d.length).toBeLessThanOrEqual(158);
    }
    expect(fhsaFr.title(a)).not.toBe(rrspFr.title(b));
  });
});
