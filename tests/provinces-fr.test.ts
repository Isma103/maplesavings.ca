// The province and territory pages and the bracket guides in two languages (src/lib/provinces.ts,
// src/copy/province.*.ts, src/copy/brackets.*.ts). The English pages are held to their old markup by
// scripts/compare-dist.mjs; these tests hold the French to the English: the same figures in every
// sentence, nothing left in English, French typography, and each province named with its own
// preposition and article ("au Québec", "en Ontario", "dans les Territoires du Nord-Ouest").
import { describe, expect, it } from 'vitest';
import { provinceView, provinceNotes, noteFigures, guidePage, guideFigures, bracketsCopy, num } from '../src/lib/provinces';
import { PROVINCES, PROVINCE_NAMES } from '../src/lib/tax/engine';
import { BRACKETS } from '../src/lib/tax/brackets';
import { PARAMS, YEARS } from '../src/lib/tax/params';
import { provinceName } from '../src/lib/site';
import { PROVINCE_IN, PROVINCE_OF } from '../src/copy/province.fr';
import { formatter } from '../src/lib/i18n/format';

const NBSP = ' ';

/** Every string in a value (objects, arrays, links). */
function strings(v: unknown): string[] {
  if (typeof v === 'string') return [v];
  if (Array.isArray(v)) return v.flatMap(strings);
  if (v && typeof v === 'object') return Object.values(v).flatMap(strings);
  return [];
}
const text = (s: string) => s.replace(/<[^>]+>/g, '');

/** The numbers a sentence states, in order of size: "$22,769" and "22 769 $" are both 22769, "5.60%" and "5,60 %" both 5.6. */
function numbersEn(s: string): number[] {
  return (text(s).match(/\d[\d,]*(?:\.\d+)?/g) ?? []).map((m) => Number(m.replace(/,/g, ''))).sort((a, b) => a - b);
}
function numbersFr(s: string): number[] {
  const joined = text(s).replace(/(\d) (?=\d{3}(?!\d))/g, '$1');
  return (joined.match(/\d+(?:,\d+)?/g) ?? []).map((m) => Number(m.replace(',', '.'))).sort((a, b) => a - b);
}

/** What a province page states in words, without the links (paths have no figures to compare). */
function sentences(v: ReturnType<typeof provinceView>) {
  const parts = (p: typeof v.byIncome.fhsa) => p.map((x) => (typeof x === 'string' ? x : x.text)).join('');
  return {
    source: v.rates.source,
    rows: v.rates.rows.map((r) => `${r.range} ${r.rate}`).join(' | '),
    intro: v.byIncome.intro,
    byIncome: v.byIncome.rows.map((r) => `${r.inc} ${r.tax} ${r.marginal} ${r.saves}`).join(' | '),
    column: v.byIncome.th.saves,
    fhsa: parts(v.byIncome.fhsa),
    notes: [v.specific.intro, ...v.specific.notes].join(' | '),
    more: parts(v.specific.more),
    ...Object.fromEntries(v.faq.flatMap((f, i) => [[`q${i}`, f.q], [`a${i}`, f.a]])),
    h1: v.h1,
    year: String(v.year),
  };
}

const ENGLISH_WORDS = /\b(the|and|of|to|with|your|you|tax|taxes|income|bracket|brackets|rate|rates|Over|from|First|Next|Federal|federal|Basic|amount|RRSP|FHSA|TFSA|CRA|CPP|QPP|QPIP|EI|LIFT|PEI|BC|Home|Quebec|Questions people ask|Keep going)\b/;
const ENGLISH_MONTHS = /\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/;

/** French strings must not show English, English-formatted figures or broken values. */
function expectFrench(s: string) {
  const t = text(s);
  expect(t, t).not.toMatch(/undefined|NaN|\[object|Infinity/);
  expect(t, t).not.toMatch(ENGLISH_WORDS);
  expect(t, t).not.toMatch(ENGLISH_MONTHS);
  expect(t, t).not.toMatch(/\$\s?\d/); // "$60,000": the dollar sign goes after the amount
  expect(t, t).not.toMatch(/\d\.\d/); // "5.5": the decimal mark is a comma
  expect(t.replace(/\d+,\d+ [%¢]/g, ''), t).not.toMatch(/\d,\d{3}(?!\d)/); // "60,000": digits are grouped with a space
  // Typography (docs/FRENCH.md): a non-breaking space, never an ordinary one or none, before : ; ? ! % $ ¢
  expect(t, t).not.toMatch(/ [:;?!%$¢]/);
  expect(t, t).not.toMatch(/[A-Za-zÀ-ÿ0-9)][:;?!%$¢](?:\s|$)/);
  expect(t, t).not.toMatch(/\d[%$¢]/);
  // The curly apostrophe, never the straight one
  expect(t, t).not.toMatch(/[A-Za-zÀ-ÿ]'[A-Za-zÀ-ÿ]/);
  // Guillemets with non-breaking spaces inside
  expect(t, t).not.toMatch(/«[^ ]|[^ ]»/);
}

describe('province names in French', () => {
  it('each province has its "in" and "of" forms, built on its French name', () => {
    for (const code of PROVINCES) {
      const name = provinceName('fr', code);
      expect(PROVINCE_IN[code].endsWith(name), code).toBe(true);
      expect(PROVINCE_OF[code].endsWith(name), code).toBe(true);
      expect(PROVINCE_IN[code]).toMatch(/^(en|au|aux|à|à l’|dans les) /);
      expect(PROVINCE_OF[code]).toMatch(/^(de|de la|de l’|du|des) /);
    }
    expect(PROVINCE_IN.QC).toBe('au Québec');
    expect(PROVINCE_IN.ON).toBe('en Ontario');
    expect(PROVINCE_IN.NT).toBe('dans les Territoires du Nord-Ouest');
    expect(PROVINCE_IN.PE).toBe('à l’Île-du-Prince-Édouard');
    expect(PROVINCE_OF.ON).toBe('de l’Ontario');
    expect(PROVINCE_OF.QC).toBe('du Québec');
  });
});

describe('province pages', () => {
  for (const code of PROVINCES) {
    it(`${code}: the French page states the same figures as the English, sentence by sentence`, () => {
      const en = sentences(provinceView('en', code));
      const fr = sentences(provinceView('fr', code));
      expect(Object.keys(fr)).toEqual(Object.keys(en));
      for (const k of Object.keys(en) as (keyof typeof en)[]) {
        expect(numbersFr(fr[k]), `${code} ${k}: ${fr[k]}`).toEqual(numbersEn(en[k]));
      }
    });

    it(`${code}: the French page is all French, typeset the French way`, () => {
      const v = provinceView('fr', code);
      const words = strings({ ...v, others: v.others.links.map((p) => p.name), faqMore: v.faqMore.map((m) => m.label), crumbs: v.crumbs.map((c) => c.label) })
        .filter((s) => !s.startsWith('/fr/'));
      for (const s of words) expectFrench(s);
      // Every link goes to a French page
      for (const href of [...v.faqMore.map((m) => m.href), ...v.others.links.map((p) => p.href), ...v.crumbs.flatMap((c) => (c.href ? [c.href] : []))]) expect(href).toMatch(/^\/fr\//);
      for (const p of [...v.byIncome.fhsa, ...v.specific.more]) if (typeof p !== 'string') expect(p.href).toMatch(/^\/fr\//);
      // Named with its own preposition, never as "in <name>"
      expect(v.h1).toContain(PROVINCE_IN[code]);
      expect(v.faqTitle).toContain(PROVINCE_IN[code]);
      expect(v.rates.h).toContain(PROVINCE_OF[code]);
    });

    it(`${code}: the title fits a results page and the description is 120 to 160 characters`, () => {
      for (const lang of ['en', 'fr'] as const) {
        const v = provinceView(lang, code);
        expect(`${v.title} | MapleSavings`.length, v.title).toBeLessThanOrEqual(60);
        if (lang === 'fr') {
          expect(v.description.length, v.description).toBeGreaterThanOrEqual(120);
          expect(v.description.length, v.description).toBeLessThanOrEqual(160);
        }
      }
    });
  }

  it('French titles and descriptions are unique', () => {
    const views = PROVINCES.map((c) => provinceView('fr', c));
    expect(new Set(views.map((v) => v.title)).size).toBe(PROVINCES.length);
    expect(new Set(views.map((v) => v.description)).size).toBe(PROVINCES.length);
  });

  it('the English page names each province as before', () => {
    expect(provinceView('en', 'QC').h1).toBe('Quebec income tax calculator');
    expect(provinceView('en', 'NL').title).toBe('Newfoundland Income Tax Calculator 2026');
    expect(provinceView('en', 'NT').title).toBe('Northwest Territories Tax Calculator 2026');
    expect(provinceView('en', 'YT').faq[1].q).toBe('What is the marginal tax rate at $75,000 in the Yukon?');
    expect(provinceView('en', 'ON').others.links.map((p) => p.name)).toEqual(PROVINCES.filter((c) => c !== 'ON').map((c) => PROVINCE_NAMES[c]));
  });

  it('the other provinces are listed in French alphabetical order on a French page', () => {
    const names = provinceView('fr', 'QC').others.links.map((p) => p.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'fr-CA')));
    expect(names.indexOf('Île-du-Prince-Édouard')).toBeLessThan(names.indexOf('Manitoba'));
    expect(names).not.toContain('Québec');
  });

  it('the Quebec page uses Revenu Québec’s words: RRQ, RQAP, the abatement, the deduction for workers', () => {
    const v = provinceView('fr', 'QC');
    const all = [v.specific.intro, ...v.specific.notes].join(' ');
    for (const term of ['Revenu Québec', 'RRQ', 'RQAP', 'abattement du Québec remboursable', 'déduction pour travailleur', 'assurance-emploi']) expect(all).toContain(term);
    const p = PARAMS[2026];
    const F = formatter('fr');
    expect(all).toContain(`${F.money(p.quebecWorkerDeductionMax)}`);
    expect(all).toContain(`16,5${NBSP}%`);
    expect(v.rates.source).toContain('Revenu Québec');
  });
});

describe('province notes', () => {
  it('every note is a function of the engine’s data: change a bracket and the note follows', () => {
    const n = num('en');
    for (const code of PROVINCES) {
      const f = noteFigures(code);
      const intro = provinceNotes('en', code).intro;
      // Each province's intro states at least one of its own bracket figures or its basic personal amount
      const own = [n.money(f.bpa), ...f.brackets.map(([lo, r]) => [n.money(lo), n.rate(r)]).flat()];
      expect(own.some((s) => intro.includes(s)), `${code}: ${intro}`).toBe(true);
    }
  });

  it('the Ontario top rate with its surtaxes is the one the engine applies', () => {
    const f = noteFigures('ON');
    const top = BRACKETS[2026].ON.brackets.at(-1)![1];
    expect(f.on.topWithSurtax).toBeCloseTo(top * 1.56, 10);
    expect(f.on.lift.end).toBeCloseTo(50000, 6);
  });
});

describe('bracket guides', () => {
  for (const year of YEARS.filter((y) => y >= 2025)) {
    it(`${year}: the French page states the same figures as the English`, () => {
      const en = guidePage('en', year);
      const fr = guidePage('fr', year);
      for (const k of ['title', 'eyebrow', 'h1'] as const) expect(numbersFr(fr[k]), k).toEqual(numbersEn(en[k]));
      fr.faq.forEach((f, i) => {
        expect(numbersFr(f.q)).toEqual(numbersEn(en.faq[i].q));
        expect(numbersFr(f.a)).toEqual(numbersEn(en.faq[i].a));
      });
      expect(fr.faq.length).toBe(en.faq.length);
      for (const s of strings(fr)) expectFrench(s);
      expect(fr.description.length).toBeGreaterThanOrEqual(120);
      expect(fr.description.length).toBeLessThanOrEqual(160);
      expect(fr.title).not.toBe(guidePage('fr', year === 2025 ? 2026 : 2025).title);
    });
  }

  it('every sentence of the guide says the same figures in French, with the figures the component passes', () => {
    const en = bracketsCopy('en');
    const fr = bracketsCopy('fr');
    const N = { en: num('en'), fr: num('fr') };
    const year = 2026;
    const fp = PARAMS[year].federal;
    const fed = BRACKETS[year].federal.brackets;
    const say = (lang: 'en' | 'fr') => {
      const t = lang === 'en' ? en : fr;
      const n = N[lang];
      const F = formatter(lang);
      return {
        intro: t.intro(year, true),
        fed: t.fed.h(year),
        bpa: t.fed.bpa({ year, max: fp.bpaMax, min: fp.bpaMin, from: fp.bpaPhaseOut[0], to: fp.bpaPhaseOut[1], low: fed[0][1] }, n),
        range: t.range(n.money(0), n.money(fed[1][0])),
        over: t.over(n.money(fed.at(-1)![0])),
        exampleH: t.example.h(n.money(100000)),
        exampleAria: t.example.aria(n.money(100000)),
        first: t.example.first(n.money(fed[1][0]), n.rate(fed[0][1])),
        next: t.example.next(n.money(100000 - fed[1][0]), n.rate(fed[1][1])),
        after: t.example.after(n.money(fed[1][0]), n.rate(fed[1][1])),
        changed: t.changed.h(2025, year),
        starts: t.changed.starts(3),
        note: t.changed.note2026({ year, prev: 2025, low: fed[0][1], prevLow: BRACKETS[2025].federal.brackets[0][1], cut: F.longDate('2025-07-01'), indexed: 0.02 }, n),
        prov: t.prov.h(year),
        provIntro: t.prov.intro(n.rate(fed.at(-1)![1]), n.rate(fp.quebecAbatement)),
        rrsp: t.rrsp.p({ year, income: 120000, amount: 10000, saved: 3689, plan: '/' }, n),
        toNext: t.toNext(2026, '/'),
        toPrev: t.toPrev(2025, '/'),
      };
    };
    const e = say('en');
    const f = say('fr');
    for (const k of Object.keys(e) as (keyof typeof e)[]) expect(numbersFr(f[k]), `${k}: ${f[k]}`).toEqual(numbersEn(e[k]));
    for (const s of [...Object.values(f), ...strings(fr)].filter((s) => typeof s === 'string')) expectFrench(s as string);
    expect(e.note).toBe('The lowest federal rate fell to 14% on July 1, 2025, so 2025 used a blended 14.5% for the year. 2026 is the first full year at 14%. Thresholds rose 2% with inflation.');
    expect(f.note).toContain('1er juillet 2025');
  });

  it('guide figures come from the bracket tables', () => {
    expect(guideFigures(2026)).toEqual({ year: 2026, count: 5, low: 0.14, top: 0.33, bpa: PARAMS[2026].federal.bpaMax, abatement: 0.165 });
    expect(guideFigures(2025).low).toBe(0.145);
  });
});

describe('figures, written the French way', () => {
  it('num: the same digits as English, French marks', () => {
    const en = num('en');
    const fr = num('fr');
    expect(en.money(22769)).toBe('$22,769');
    expect(fr.money(22769)).toBe(`22${NBSP}769${NBSP}$`);
    expect(en.pct(0.056)).toBe('5.60%');
    expect(fr.pct(0.056)).toBe(`5,60${NBSP}%`);
    expect(en.pct(0.0043, 3)).toBe('0.430%');
    expect(fr.pct(0.0043, 3)).toBe(`0,430${NBSP}%`);
    expect(en.rate(0.08)).toBe('8%');
    expect(fr.rate(0.205)).toBe(`20,5${NBSP}%`);
    expect(en.rate(0.1405)).toBe('14.05%');
    expect(en.cents(0.0356)).toBe('3.56¢');
    expect(fr.cents(0.05)).toBe(`5${NBSP}¢`);
    expect(en.short(75000)).toBe('$75k');
    expect(fr.short(75000)).toBe(`75${NBSP}000${NBSP}$`);
  });
});
