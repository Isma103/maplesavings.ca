// The TFSA room and investment growth calculators in two languages (src/copy/tfsa*.ts, src/copy/invest*.ts,
// yearsMonths in src/lib/invest.ts). English: what the scripts write is exactly what they wrote before the
// French side (the built pages are held to that by scripts/compare-dist.mjs, but the words a script writes
// as the visitor types are not in the built HTML, so they are pinned here). French: every line says
// something, in French, with French figures, and the sums the answers show still add up once written in French.
import { describe, expect, it } from 'vitest';
import { yearsMonths, solve, type InvestParams, type Mode } from '../src/lib/invest';
import { fr as durationFr } from '../src/copy/invest-duration.fr';
import { tfsaRoom, sumLimits, TFSA_LIMITS, TFSA_FIRST_YEAR, TFSA_EXCESS_TAX } from '../src/lib/tfsa';
import { formatter, parseMoney } from '../src/lib/i18n/format';
import { en as tfsaEn, type TfsaArgs } from '../src/copy/tfsa.en';
import { fr as tfsaFr } from '../src/copy/tfsa.fr';
import { en as tfsaScriptEn } from '../src/copy/tfsa-script.en';
import { fr as tfsaScriptFr } from '../src/copy/tfsa-script.fr';
import { en as investEn, type InvestArgs } from '../src/copy/invest.en';
import { fr as investFr } from '../src/copy/invest.fr';
import { en as investScriptEn } from '../src/copy/invest-script.en';
import { fr as investScriptFr } from '../src/copy/invest-script.fr';
import { link, type Lang } from '../src/lib/i18n';

const NB = ' ';
const Y = 2026;

const tfsaArgs = (lang: Lang): TfsaArgs => {
  const F = formatter(lang);
  return {
    L: (to) => link(lang, to), year: Y, next: Y + 1, first: TFSA_FIRST_YEAR, limit: F.money(TFSA_LIMITS[Y]), nextLimit: F.money(TFSA_LIMITS[Y + 1]), total: F.money(sumLimits(TFSA_FIRST_YEAR, Y)), excessTax: F.pct(TFSA_EXCESS_TAX, 0),
    nextTotal: F.money(sumLimits(TFSA_FIRST_YEAR, Y + 1)), oldestBorn: TFSA_FIRST_YEAR - 18,
    ex: { born: 2000, room: F.money(sumLimits(2018, Y)), nextRoom: F.money(sumLimits(2018, Y + 1)) },
    tfsaFirstBelow: F.pct(0.25, 0), src: { account: 'https://example.org/account', limits: 'https://example.org/limits', opening: 'https://example.org/opening' },
  };
};
const investArgs = (lang: Lang): InvestArgs => {
  const F = formatter(lang);
  return {
    L: (to) => link(lang, to), year: Y,
    // 10,000 × 1.06^10 = 17,908 → 17,900; 10,000 × 1.06^20 = 32,071 → 32,100; 6% / 12 = 0.5% a month; 1.005^12 − 1 = 6.17%
    ex: { rate: F.pct(0.06, 0), start: F.money(10000), y1: 10, at1: F.money(17900), y2: 20, at2: F.money(32100), monthlyStep: F.pct(0.005, 1), monthlyYear: F.pct(0.0617, 2) },
    pag: { year: 2026, href: 'https://example.org/', bonds: F.pct(0.032), shares: F.pct(0.063) },
    tfsa: F.money(7000), tfsaFirst: 2009, fhsaAnnual: F.money(8000), fhsaLifetime: F.money(40000), rrspRate: F.pct(0.18, 0), rrspDollar: F.money(33810),
  };
};

/** Every string a copy object holds; its functions are called by `call` with the arguments the page or the script gives them. */
function strings(value: unknown, call: (name: string, f: (...a: never[]) => unknown) => unknown[], path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, call, `${path}[${i}]`));
  if (typeof value === 'function') return call(path, value as (...a: never[]) => unknown).flatMap((v, i) => strings(v, call, `${path}(${i})`));
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => strings(v, call, path ? `${path}.${k}` : k));
  return [];
}
const textOf = (html: string) => html.replace(/<[^>]+>/g, '');
const FF = formatter('fr');

/** Every French string of the two calculators, with French figures in it. */
function FRENCH_COPY(): [string, string][] {
  const tx = tfsaArgs('fr'), ix = investArgs('fr');
  const tfsaPage: Record<string, unknown[][]> = {
    'title': [[tx, true], [tx, false]], 'description': [[tx, true], [tx, false]], 'chip.now': [[tx]], 'chip.next': [[tx]],
    'out.fine': [[tx]], 'byBirth.roomFor': [[2026], [2027]], 'byBirth.orEarlier': [[1991]], 'byBirth.note': [[tx]],
    'faq': [[tx]], 'more': [[tx]], 'lede': [[tx]],
  };
  const tfsaScript: Record<string, unknown[][]> = {
    sinceYear: [[2027]], recapIn: [[FF.money(5000)]], recapOut: [[FF.money(1500)]], label: [[2026]], overLabel: [[2026]],
    subAsk: [[2009, FF.money(109000), 2026]], subYoung: [[2027]], subOver: [[FF.pct(TFSA_EXCESS_TAX, 0)]], subRoom: [[2020]],
    january: [[2027, ''], [2027, FF.money(2000)]], overBy: [[FF.money(500)]], limitsAdded: [[2026, 2026, 1], [2020, 2026, 7]],
    overIn: [[2026]], roomIn: [[2026]], warn: [[FF.money(2000)]],
    say: [[tfsaScriptFr.label(2026), FF.money(83500), ''], [tfsaScriptFr.label(2026), FF.money(0), tfsaScriptFr.subYoung(2027)]],
  };
  // The calculator's example (TS-01), in the words the page gives it
  const gx = { start: FF.money(10000), add: FF.money(500), rate: FF.pct(0.06, 0), years: 25, end: FF.money(381063) };
  const investPage: Record<string, unknown[][]> = { 'faq': [[ix]], 'more': [[ix]], 'answer': [[gx]], 'exampleLine': [[gx]], 'nextStep.body': [[]] };
  const investScript: Record<string, unknown[][]> = {
    workingOut: Object.values(investScriptFr.modeNames).map((n) => [n]), compounding: Object.values(investFr.form.compOptions).map((o) => [o]),
    balanceAfter: [[1], [25]], putInLabel: [[true], [false]], bar: [[3, FF.money(12345)]],
    rateValue: [[FF.pct(0.0625, 2)]], yearsValue: [[1], [25]],
    yours: [[{ ...gx, perMonth: true }], [{ ...gx, perMonth: false, years: 1, rate: FF.pct(0.0625, 2) }]],
    say: [[investScriptFr.balanceAfter(25), FF.money(381063), ''], [investScriptFr.notReachableLabel, investScriptFr.outOfReach, `${investScriptFr.tryLabel} ${investScriptFr.tryValue}.`]],
  };
  const caller = (table: Record<string, unknown[][]>) => (name: string, f: (...a: never[]) => unknown) => {
    const calls = table[name];
    if (!calls) throw new Error(`no sample arguments for ${name}`);
    return calls.map((args) => (f as (...a: unknown[]) => unknown)(...args));
  };
  // The pages put the year and the plan's link where the copy marks them: {year}, [link text]
  return [
    ...strings(tfsaFr, caller(tfsaPage)), ...strings(tfsaScriptFr, caller(tfsaScript)),
    ...strings(investFr, caller(investPage)), ...strings(investScriptFr, caller(investScript)),
  ].map(([where, text]): [string, string] => [where, text.replaceAll('{year}', '2026').replace(/[[\]]/g, '')]);
}

describe('English: the words the scripts write are the ones they wrote before', () => {
  const s = tfsaScriptEn;
  const m = formatter('en').money;
  it('TFSA room answer', () => {
    expect(s.sinceYear(2027)).toBe('Since 2027');
    expect(s.recapIn(m(5000))).toBe('$5,000 in');
    expect(s.recapOut(m(1500))).toBe('$1,500 out');
    expect(s.label(2026)).toBe('Your TFSA room for 2026');
    expect(s.overLabel(2026)).toBe('You’re over your TFSA limit for 2026');
    expect(s.subAsk(2009, m(109000), 2026)).toBe('Room starts the year you turn 18. The yearly limits since 2009 add up to $109,000 for 2026.');
    expect(s.subYoung(2027)).toBe('Room starts the year you turn 18. Your first room arrives in 2027.');
    expect(s.subOver(formatter('en').pct(TFSA_EXCESS_TAX, 0))).toBe('You have put in more than your room allows. The extra is taxed at 1% a month until you take it out or new room absorbs it.');
    // 2026-12-08 (compliance C5): "generally", like every other sentence on the site about tax inside a TFSA
    expect(s.subRoom(2020)).toBe('Your room started in 2020. What it earns inside a TFSA generally isn’t taxed in Canada.');
    expect(s.january(2027, '')).toBe('On January 1, 2027');
    expect(s.january(2027, m(2000))).toBe('On January 1, 2027, with this year’s $2,000 back');
    expect(s.overBy(m(500))).toBe('over by $500');
    expect(s.limitsAdded(2026, 2026, 1)).toBe('Limits from 2026 to 2026, added up (1 year)');
    expect(s.limitsAdded(2020, 2026, 7)).toBe('Limits from 2020 to 2026, added up (7 years)');
    expect(s.overIn(2026)).toBe('Over the limit in 2026');
    expect(s.roomIn(2026)).toBe('Room you can use in 2026');
    expect(s.warn(m(2000))).toBe('The $2,000 you took out this year isn’t room yet. Putting it back before January 1 uses up other room, and goes over if you have none.');
    // New 2026-12-08 (accessibility F1): the one sentence a screen reader hears once typing stops
    expect(s.say(s.label(2026), m(83500), '')).toBe('Your TFSA room for 2026: $83,500.');
    expect(s.say(s.label(2026), m(0), s.subYoung(2027))).toBe('Your TFSA room for 2026: $0. Room starts the year you turn 18. Your first room arrives in 2027.');
  });
  it('TFSA page title and description, with and without next year published', () => {
    const x = tfsaArgs('en');
    expect(tfsaEn.title(x, true)).toBe('TFSA Contribution Room Calculator 2026 & 2027');
    expect(tfsaEn.title(x, false)).toBe('TFSA Contribution Room Calculator 2026');
    // Rewritten 2026-12-09 (PLAN-CRITIQUE W1-A1): "by year of birth" and the answer itself, from the CRA's limits
    // and the condition the total depends on, in Canada since 2009 (wave-1 review: a newcomer has less room)
    expect(tfsaEn.description(x, false)).toBe('TFSA contribution room by year of birth: $109,000 for 2026 if born in 1991 or earlier, in Canada since 2009 and never contributed. Past withdrawals counted.');
    expect(tfsaEn.description(x, true)).toBe('TFSA contribution room by year of birth: $109,000 for 2026 if born in 1991 or earlier, in Canada since 2009 and never contributed; $116,500 for 2027.');
    const xf = tfsaArgs('fr');
    expect(tfsaFr.description(xf, false)).toBe('Droits de cotisation CELI par année de naissance : 109 000 $ en 2026 si né ou née en 1991 ou avant, au Canada depuis 2009, jamais cotisé. Retraits compris.');
    expect(tfsaFr.description(xf, true)).toBe('Droits de cotisation CELI par année de naissance : 109 000 $ en 2026 si né ou née en 1991 ou avant, au Canada depuis 2009, jamais cotisé ; 116 500 $ en 2027.');
    for (const nextPublished of [true, false]) expect(tfsaFr.description(xf, nextPublished).length).toBeLessThanOrEqual(158);
  });
  it('investment answer', () => {
    const w = investScriptEn;
    expect(w.workingOut(w.modeNames.returnrate)).toBe('Working out: the return you’d need');
    expect(w.compounding('Twice a year')).toBe('Compounding twice a year');
    expect(w.putInLabel(true)).toBe('What to put in, a month');
    expect(w.putInLabel(false)).toBe('What to put in, a year');
    expect(w.balanceAfter(25)).toBe('Balance after 25 years');
    expect(w.bar(3, m(12345))).toBe('Year 3: $12,345');
    // New 2026-12-08 (accessibility F1, F5): what the sliders and the answer say to a screen reader
    expect(w.rateValue(formatter('en').pct(0.0625, 2))).toBe('6.25% a year');
    expect(w.yearsValue(1)).toBe('1 year');
    expect(w.yearsValue(25)).toBe('25 years');
    expect(w.say(w.balanceAfter(25), m(381063), '')).toBe('Balance after 25 years: $381,063.');
  });
  it('yearsMonths reads as it did', () => {
    expect(yearsMonths(0)).toBe('0 months');
    expect(yearsMonths(1)).toBe('1 month');
    expect(yearsMonths(11)).toBe('11 months');
    expect(yearsMonths(12)).toBe('1 year');
    expect(yearsMonths(13)).toBe('1 year 1 month');
    expect(yearsMonths(26)).toBe('2 years 2 months');
    expect(yearsMonths(24.4)).toBe('2 years');
  });
});

describe('the marks the pages fill in', () => {
  it('each language marks the year once in the two TFSA labels, and one link in the investment note', () => {
    for (const c of [tfsaEn, tfsaFr]) for (const k of ['outBeforeHint', 'outNow'] as const) expect(c.form[k].split('{year}'), k).toHaveLength(2);
    for (const c of [investEn, investFr]) expect(c.out.fine.split(/[[\]]/)).toHaveLength(3);
  });
  it('English: the marked sentences read as before', () => {
    expect(tfsaEn.form.outBeforeHint.replace('{year}', '2026')).toBe('before 2026');
    expect(tfsaEn.form.outNow.replace('{year}', '2026')).toBe('Taken out so far in 2026');
  });
});

describe('French', () => {
  it('yearsMonths: singular for 0 and 1, "mois" invariable, non-breaking spaces', () => {
    expect(yearsMonths(0, durationFr)).toBe(`0${NB}mois`);
    expect(yearsMonths(1, durationFr)).toBe(`1${NB}mois`);
    expect(yearsMonths(12, durationFr)).toBe(`1${NB}an`);
    expect(yearsMonths(13, durationFr)).toBe(`1${NB}an et 1${NB}mois`);
    expect(yearsMonths(26, durationFr)).toBe(`2${NB}ans et 2${NB}mois`);
    expect(investScriptFr.balanceAfter(1)).toBe(`Solde après 1${NB}an`);
    expect(investScriptFr.balanceAfter(25)).toBe(`Solde après 25${NB}ans`);
  });

  it('every line exists and holds no "undefined", "NaN" or "[object"', () => {
    const lines = FRENCH_COPY();
    expect(lines.length).toBeGreaterThan(80);
    for (const [where, s] of lines) {
      expect(s.trim(), where).not.toBe('');
      expect(s, where).not.toMatch(/undefined|NaN|\[object/);
    }
  });

  it('no English left: no English account names, no English words, no English figures', () => {
    const TELLTALE = /\b(TFSA|RRSP|FHSA|CRA|the|and|your|you|year|years|month|room|limit|balance|growth|with|from|what|Next|Open|Since|over|Working|Compounding|Added|Example|Result)\b/;
    for (const [where, s] of FRENCH_COPY()) {
      const text = textOf(s);
      expect(text, where).not.toMatch(TELLTALE);
      expect(text, `${where}: English money`).not.toMatch(/\$\s?\d|\d,\d{3}\b/);
      expect(text, `${where}: English decimal point`).not.toMatch(/\d\.\d/);
      expect(s, `${where}: English page address`).not.toMatch(/href="\/(?!fr\/)/);
    }
  });

  it('French typography: non-breaking space before : ; ? ! % $ » and after «, curly apostrophes', () => {
    for (const [where, s] of FRENCH_COPY()) {
      const text = textOf(s);
      expect(text, where).not.toMatch(/ [:;?!%$»]/);
      expect(text, where).not.toMatch(/«(?! )/);
      expect(text, where).not.toMatch(/[^\s («][:;?!»](?![/\d])/);
      expect(text, where).not.toMatch(/\d[%$]/);
      expect(text, where).not.toContain("'");
    }
  });

  it('titles and descriptions sized for search results, and different from each other', () => {
    const x = tfsaArgs('fr');
    const pages = [
      { title: tfsaFr.title(x, true), description: tfsaFr.description(x, true) },
      { title: tfsaFr.title(x, false), description: tfsaFr.description(x, false) },
      { title: investFr.title, description: investFr.description },
    ];
    for (const p of pages) {
      expect(`${p.title} | MapleSavings`.length, p.title).toBeLessThanOrEqual(60);
      expect(p.description.length, p.description).toBeGreaterThanOrEqual(120);
      expect(p.description.length, p.description).toBeLessThanOrEqual(158);
    }
    expect(tfsaFr.title(x, true)).not.toBe(investFr.title);
  });

  // The French review (2026-12-08) dropped « Vos résultats peuvent différer de votre avis de cotisation » from
  // these two: neither works out tax, so there is no notice of assessment to differ from. Each still opens on
  // what it is: an estimate (TFSA room) or estimates (a growth illustration).
  it('every calculator says its results are estimates, and these two do not talk of a notice of assessment', () => {
    const tfsaFine = tfsaFr.out.fine(tfsaArgs('fr'));
    expect(tfsaFine.startsWith('Estimation seulement')).toBe(true);
    expect(investFr.out.fine.startsWith('Estimations seulement.')).toBe(true);
    for (const s of [tfsaFine, investFr.out.fine]) expect(s).not.toContain('avis de cotisation');
  });

  it('the TFSA answer adds up once written in French: limits + withdrawals back − deposits = room', () => {
    const F = formatter('fr');
    for (const c of [
      { birthYear: 1990, contributed: 40000, withdrawnBefore: 5000, withdrawnThisYear: 2000 },
      { birthYear: 2004, contributed: 12345, withdrawnBefore: 0, withdrawnThisYear: 0 },
      { birthYear: 1980, contributed: 120000, withdrawnBefore: 1000, withdrawnThisYear: 0 },
    ]) {
      const r = tfsaRoom({ year: Y, ...c });
      const lines = [F.money(sumLimits(r.startYear, Y)), F.money(c.withdrawnBefore), F.money(c.contributed)].map((s) => parseMoney(s, 'fr'));
      const total = parseMoney(F.money(r.excess > 0 ? r.excess : r.room), 'fr');
      expect(lines[0] + lines[1] - lines[2], JSON.stringify(c)).toBe(r.excess > 0 ? -total : total);
    }
  });

  it('the investment answer adds up once written in French: start + added + growth = balance', () => {
    const F = formatter('fr');
    const base: InvestParams = { startingAmount: 10000, contributionAmount: 500, contributionFreq: 'monthly', contributionTiming: 'end', annualRate: 0.06, compoundFreq: 'monthly', years: 25, targetAmount: 500000 };
    for (const mode of ['endamount', 'contributeamount', 'returnrate', 'startingamount', 'investlength'] as Mode[]) {
      const r = solve(mode, base);
      if (!r.achievable) continue;
      // The script's rows: rounded start, rounded additions, growth as the difference, rounded balance
      const start = Math.round(r.startingAmount), added = Math.round(r.totalContributions), end = Math.round(r.endBalance);
      const shown = [F.money(start), F.money(added), F.money(end - start - added)].map((s) => parseMoney(s, 'fr'));
      expect(shown[0] + shown[1] + shown[2], mode).toBe(parseMoney(F.money(end), 'fr'));
    }
  });
});
