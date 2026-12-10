// The year turning over (search-season critique, item 9): every wording the site chooses by date, read with the clock
// at the days the critique names, must not name a day that has passed as one still to come, and must not say that a
// deposit made that day counts for a tax year it can't count for. The rule lives in scripts/dated-rules.mjs, shared
// with scripts/check-dist.mjs, which applies it to every [data-dated] element of the built site (the wordings the
// .astro pages build themselves); this file applies it to the views and proves the rule itself catches both faults.
import { describe, expect, it } from 'vitest';
import { CLOCKS, checkDated, pickOn, problemsOn, rrspDeadlineFor, staleOn, wrongYearOn } from '../scripts/dated-rules.mjs';
import { countdown, dayAfter, sixtiethDay, type DatedText } from '../src/lib/dated';
import { businessDay, filingDeadlineView } from '../src/lib/deadlines';
import { planView } from '../src/lib/plan-view';
import type { Goal } from '../src/lib/plan';
import { provinceView } from '../src/lib/provinces';
import { PROVINCES } from '../src/lib/tax/engine';
import { CURRENT_YEAR, DEADLINES, FILING } from '../src/lib/tax/params';
import { fillGuide, fillGuideDates } from '../src/lib/guide-dates';

const LANGS = ['en', 'fr'] as const;
const noon = (day: string) => new Date(`${day}T12:00:00`);

/** Every dated wording (an array of { from?, until?, text }) and every other string in a view. */
function walk(v: unknown, dated: DatedText[][] = [], strings: string[] = []): { dated: DatedText[][]; strings: string[] } {
  if (typeof v === 'string') strings.push(v);
  else if (Array.isArray(v) && v.length && v.every((e) => e && typeof e === 'object' && 'text' in e && ('until' in e || 'from' in e))) dated.push(v as DatedText[]);
  else if (Array.isArray(v)) v.forEach((e) => walk(e, dated, strings));
  else if (v && typeof v === 'object') Object.values(v).forEach((e) => walk(e, dated, strings));
  return { dated, strings };
}
const sentences = (html: string) => html.replace(/<[^>]+>/g, ' ').split(/(?<=[.!?])\s+/).filter((s) => /20\d\d/.test(s));

describe('the rule catches both faults, in both languages', () => {
  it('is read on the days the critique names', () => {
    expect(CLOCKS).toEqual(['2026-12-31', '2027-01-01', '2027-03-01', '2027-03-02', '2027-04-30', '2027-05-01', '2027-06-16']);
  });
  it('is read on the live seasons’ own deadlines and the days after them, so a season moved without its clocks fails', () => {
    expect(CLOCKS).toEqual(expect.arrayContaining([
      DEADLINES.fhsa.date, dayAfter(DEADLINES.fhsa.date), DEADLINES.rrsp.date, dayAfter(DEADLINES.rrsp.date),
      FILING.filing.date, dayAfter(FILING.filing.date), dayAfter(FILING.selfEmployed.date),
    ]));
  });
  it('reads a date written without its year, a colon before it, and a wording that is only a date (code review W3-02)', () => {
    const ref = CLOCKS[0];
    for (const [text, day] of [
      ['2026 deposits due by December 31', '2027-01-01'], ['Open your FHSA by December 31', '2027-01-01'], ['2026 deposits due by March 1', '2027-03-02'],
      ['2026 returns due April 30', '2027-05-01'], ['Self-employed: due June 15', '2027-06-16'], ['Dec 31', '2027-01-01'],
      ['Date limite des cotisations : 31 décembre 2026', '2027-01-01'], ['Cotisations 2026 : au plus tard le 31 décembre', '2027-01-01'],
      ['1er mars', '2027-03-02'], ['31 déc.', '2027-01-01'],
    ] as const) {
      expect(staleOn(text, day, ref), `${text} on ${day}`).toHaveLength(1);
      // The day before it passes, each is still true
      const before = new Date(Date.parse(`${day}T12:00:00Z`) - 86400000).toISOString().slice(0, 10);
      expect(staleOn(text, before, ref), `${text} on ${before}`).toEqual([]);
    }
    // Without a first day to place it, a date with no year is not read (the plan's strings), and words are not dates
    expect(staleOn('Open your FHSA by December 31', '2027-01-01')).toEqual([]);
    expect(staleOn('You may 2 times, or 2 maisons, by then', '2027-06-16', ref)).toEqual([]);
    // A wording that starts after the date places it in the next year
    expect(checkDated([{ from: '2027-01-01', text: 'Deposits for 2027 are due by December 31' }])).toEqual([]);
  });
  it('a past day named as still to come', () => {
    expect(staleOn('To count for 2026, a deposit has to be in your RRSP by March 1, 2027.', '2027-03-01')).toEqual([]);
    expect(staleOn('To count for 2026, a deposit has to be in your RRSP by March 1, 2027.', '2027-03-02')).toHaveLength(1);
    expect(staleOn('Your 2026 return is due April 30, 2027.', '2027-05-01')).toHaveLength(1);
    expect(staleOn('Pour compter pour 2026, la cotisation doit être versée au plus tard le 1er mars 2027.', '2027-03-02')).toHaveLength(1);
    expect(staleOn('La déclaration de 2026 doit être produite au plus tard le 30 avril 2027.', '2027-05-01')).toHaveLength(1);
    // Said in the past, or about a day still ahead: true on that day
    expect(staleOn('The RRSP deadline for the 2026 tax year was March 1, 2027.', '2027-03-02')).toEqual([]);
    expect(staleOn('Your 2026 return was due April 30, 2027.', '2027-05-01')).toEqual([]);
    expect(staleOn('Your 2026 return is due June 15, 2027 if you are self-employed.', '2027-05-01')).toEqual([]);
  });
  it('a deposit said to count for a year it can’t count for', () => {
    expect(wrongYearOn('Deposits made now count for 2026.', '2027-03-01')).toEqual([]); // the RRSP's 60 days
    expect(wrongYearOn('Deposits made now count for 2026.', '2027-03-02')).toHaveLength(1);
    expect(wrongYearOn('FHSA deposits now count for 2026.', '2027-01-01')).toHaveLength(1); // no 60 days for the FHSA
    expect(wrongYearOn('FHSA deposits now count for 2027.', '2027-01-01')).toEqual([]);
    expect(wrongYearOn('Les cotisations versées maintenant comptent pour 2026.', '2027-03-02')).toHaveLength(1);
    expect(wrongYearOn('Les cotisations au CELIAPP versées maintenant comptent pour 2027.', '2027-01-01')).toEqual([]);
  });
  it('a wording whose window holds the day is the one read, as the browser picks it', () => {
    const chip: DatedText[] = [
      { until: '2027-03-01', text: 'Deposits have to be in by March 1, 2027 to count for 2026.' },
      { from: '2027-03-02', text: 'Deposits made now count for 2027.' },
    ];
    expect(pickOn(chip, '2027-03-02')?.text).toBe('Deposits made now count for 2027.');
    expect(checkDated(chip)).toEqual([]);
    // The same chip with its second window a day late: the first wording outlives its date
    expect(checkDated([{ ...chip[0], until: '2027-03-02' }, { ...chip[1], from: '2027-03-03' }])).toHaveLength(1);
  });
  it('the RRSP deadline rule matches the site’s own and the CRA’s dates', () => {
    expect(rrspDeadlineFor(2025)).toBe('2026-03-02'); // the 60th day, March 1, 2026, was a Sunday
    expect(rrspDeadlineFor(DEADLINES.taxYear)).toBe(DEADLINES.rrsp.date);
    expect(rrspDeadlineFor(2027)).toBe('2028-02-29'); // 2028 is a leap year: the 60th day is February 29, a Tuesday
    for (const y of [2026, 2027, 2028, 2029, 2030]) expect(rrspDeadlineFor(y - 1)).toBe(businessDay(sixtiethDay(y)));
  });
});

describe('the wordings the views choose by date, read on each day', () => {
  for (const lang of LANGS) {
    it(`${lang}: the home page plan, for each goal, on each day`, () => {
      let read = 0;
      for (const day of CLOCKS) for (const goal of ['home', 'retire', 'flex'] as Goal[]) {
        const v = planView({ goal, ownedRecently: goal === 'home' ? false : undefined, income: 75000, province: 'ON', amount: 6000, cadence: 'month', entered: 500, now: noon(day) }, lang);
        const { dated, strings } = walk(v);
        const found = [...dated.flatMap(checkDated), ...strings.flatMap(sentences).flatMap((s) => problemsOn(s, day))];
        expect(found, `${goal} on ${day}`).toEqual([]);
        read += strings.flatMap(sentences).filter((x) => /(January|February|March|April|May|June|December|janvier|février|mars|avril|mai|juin|décembre)/.test(x)).length;
      }
      expect(read, 'sentences with a date were read').toBeGreaterThan(20);
    });
    it(`${lang}: the filing deadline guide's chip, short answer and NETFILE line`, () => {
      const { dated } = walk(filingDeadlineView(lang));
      expect(dated.length).toBeGreaterThanOrEqual(3);
      expect(dated.flatMap(checkDated)).toEqual([]);
    });
    it(`${lang}: the RRSP deadline line of all 13 province pages`, () => {
      for (const code of PROVINCES) {
        const { dated } = walk(provinceView(lang, code));
        expect(dated.length, code).toBeGreaterThan(0);
        expect(dated.flatMap(checkDated), code).toEqual([]);
      }
    });
  }
  it('a countdown never counts down to a day that has passed', () => {
    for (const day of CLOCKS) for (const lang of LANGS) for (const d of [DEADLINES.fhsa.date, DEADLINES.rrsp.date, FILING.filing.date, FILING.selfEmployed.date]) {
      if (d < day) expect(countdown(d, noon(day), lang), `${d} on ${day}`).toBeNull();
    }
  });
});

describe('the tax year each season speaks of (the January, March and June switches in docs/PROGRESS.md)', () => {
  it('each season’s dates belong to its tax year', () => {
    for (const s of [DEADLINES, FILING]) {
      expect(s.fhsa.date).toBe(`${s.taxYear}-12-31`);
      expect(s.rrsp.date).toBe(rrspDeadlineFor(s.taxYear));
      expect(s.filing.date.slice(0, 4)).toBe(String(s.taxYear + 1));
      expect(s.selfEmployed.date.slice(0, 4)).toBe(String(s.taxYear + 1));
    }
  });
  it('the seasons move in order: CURRENT_YEAR in January, DEADLINES after the RRSP deadline, FILING after June 15', () => {
    // DEADLINES never runs ahead of the year whose rates the site uses, and FILING never runs ahead of DEADLINES
    expect(DEADLINES.taxYear).toBeLessThanOrEqual(CURRENT_YEAR);
    expect(FILING.taxYear).toBeLessThanOrEqual(DEADLINES.taxYear);
    expect(CURRENT_YEAR - FILING.taxYear).toBeLessThanOrEqual(1);
  });
});

describe('the JSON guides name no date of their own (src/lib/guide-dates.ts)', () => {
  type Guide = { body: string; faq: { q: string; a: string }[] };
  const guides = import.meta.glob(['../src/content/pages/blog__*.json', '../src/content/pages/fr/blog__*.json'], { eager: true, import: 'default' }) as Record<string, Guide>;
  const DATE = /\b(January|February|March|April|May|June|July|August|September|October|November|December)[\s ]\d{1,2},?[\s ]20\d\d|\b\d{1,2}(er)?[\s  ](janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)[\s  ]20\d\d/i;
  const texts = (g: Guide) => [g.body, ...g.faq.flatMap((f) => [f.q, f.a])];
  it('every deadline in a guide is a name filled in from DEADLINES, in both languages', () => {
    expect(Object.keys(guides).length).toBeGreaterThanOrEqual(6);
    for (const [file, g] of Object.entries(guides)) for (const t of texts(g)) expect(t.match(DATE)?.[0], file).toBeUndefined();
    const filled = Object.entries(guides).flatMap(([file, g]) => texts(fillGuide(g, file.includes('/fr/') ? 'fr' : 'en')));
    expect(filled.join(' ')).not.toMatch(/\{[A-Za-z]+\}/);
    expect(filled.join(' ')).toContain(`for 2026, by March 1, 2027`);
    expect(filled.join(' ')).toMatch(/pour 2026, au plus tard le 1er.mars 2027|1er.mars 2027/);
    expect(() => fillGuideDates('by {rrspDeadline}', 'en')).toThrow(/unknown date name/);
  });
  // Sentence by sentence, inside each paragraph, list item or table row (a row's cells together: "Contribution
  // deadline for {depositYear} | {rrspDue} | {fhsaDue}" is one statement)
  const units = (t: string) => t.split(/<\/?(?:li|tr|p|h[23])\b[^>]*>/).flatMap((b) => b.replace(/<[^>]+>/g, ' ').split(/(?<=[.!?])\s+/));
  it('a sentence that names a deadline names its tax year as {depositYear}, never typed (tax review W3, T-1)', () => {
    let named = 0;
    for (const [file, g] of Object.entries(guides)) for (const t of texts(g)) for (const s of units(t)) {
      if (!/\{(fhsaDue|rrspDue)\}/.test(s)) continue;
      if (s.includes('{depositYear}')) named++;
      expect(s.match(/\b20\d\d\b/g), `${file}: a year typed beside a deadline: ${s.slice(0, 120)}`).toBeNull();
    }
    expect(named, 'sentences with a deadline and its year').toBeGreaterThanOrEqual(10);
  });
  it('after the March move (DEADLINES on 2027), no guide puts 2026 beside the 2027 deadlines', () => {
    const march = { taxYear: 2027, fhsa: { date: '2027-12-31' }, rrsp: { date: rrspDeadlineFor(2027) } };
    const dates = { en: ['February 29, 2028', 'December 31, 2027'], fr: ['29 février 2028', '31 décembre 2027'] };
    let read = 0;
    for (const [file, g] of Object.entries(guides)) {
      const lang = file.includes('/fr/') ? 'fr' : 'en';
      for (const t of texts(g)) for (const raw of units(t)) {
        if (!/\{(fhsaDue|rrspDue)\}/.test(raw)) continue;
        let s = fillGuideDates(raw, lang, march).replace(/[  ]/g, ' ');
        for (const d of dates[lang]) s = s.split(d).join('DATE');
        expect(s, file).toContain('DATE');
        for (const y of s.match(/\b20\d\d\b/g) ?? []) expect(Number(y), `${file}: ${s.slice(0, 120)}`).toBe(2027);
        read++;
      }
    }
    expect(read).toBeGreaterThanOrEqual(10);
  });
});

describe('the calculators take their year from params.ts, so the January tax-year update moves them all', () => {
  // A rates year typed into a calculator, a view or the year switch: CURRENT_YEAR (or FILING.taxYear for the refund
  // estimator, whose page throws if its YEAR and FILING disagree) is the one place. The year-by-year guides, the
  // 2027 guide and dated facts (a source's year, a law's start) are not rates years and are not looked at.
  // Also the comparisons and declarations a script writes (code review W3-04): `let year: Year = 2026`, `year !== 2026`,
  // `getFullYear() > 2026`, `hash.get('y') === '2025'`
  const RATES_YEAR = /(PARAMS|BRACKETS)\[20\d\d\]|\byear: 20\d\d\b|\b(takeHome|gains|savings|deductionSavings|incomeTax|calculateTax)\(20\d\d|data-year="20\d\d"|\bconst (YEAR|year)(: Year)? = 20\d\d\b|\b(?:let|const|var)\s+(?:year|YEAR|Y|PREV|prev)\b(?:\s*:\s*Year)?\s*=\s*20\d\d\b|\b(?:year|YEAR)\s*[!=]==?\s*20\d\d\b|getFullYear\(\)\s*[<>]=?\s*20\d\d\b|\.get\('y'\)\s*===\s*'20\d\d'/;
  const files = import.meta.glob(['../src/scripts/*.ts', '../src/lib/*.ts', '../src/components/*.astro', '../src/pages/**/*.astro'], { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;
  const ALLOWED: Record<string, RegExp> = {
    '../src/pages/tax-refund.astro': /const YEAR = 2026;/, // guarded against FILING.taxYear by the page itself
    '../src/pages/about.astro': /FIRST_GUIDES = \{ year: 2026/, // the month the first guides were published
    '../src/pages/investment-calculator.astro': /PAG = \{ year: 2026/, // the edition of the FP Canada / IQPF guidelines
    '../src/components/BracketsGuide.astro': /year === 20(25|26)\b/, // the year-by-year guides' own lines (2025's link to 2026, 2026's notes)
  };
  it('no rates year is typed outside params.ts', () => {
    expect(Object.keys(files).length).toBeGreaterThan(60);
    const found: string[] = [];
    for (const [file, src] of Object.entries(files)) {
      if (/brackets-2027|guide-2027|tax-brackets-canada-20\d\d|paliers-imposition-canada-20\d\d/.test(file)) continue;
      src.split('\n').forEach((line, i) => {
        if (/^\s*(\/\/|\*|\/\*)/.test(line) || !RATES_YEAR.test(line) || ALLOWED[file]?.test(line)) return;
        found.push(`${file}:${i + 1}: ${line.trim().slice(0, 120)}`);
      });
    }
    expect(found).toEqual([]);
  });
});
