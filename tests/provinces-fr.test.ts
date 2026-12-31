// The province and territory pages and the bracket guides in two languages (src/lib/provinces.ts,
// src/copy/province.*.ts, src/copy/brackets.*.ts). The English pages are held to their old markup by
// scripts/compare-dist.mjs; these tests hold the French to the English: the same figures in every
// sentence, nothing left in English, French typography, and each province named with its own
// preposition and article ("au Québec", "en Ontario", "dans les Territoires du Nord-Ouest").
import { describe, expect, it } from 'vitest';
import { provinceView, provinceNotes, noteFigures, guidePage, guideFigures, bracketsCopy, num, workedExample, comparison, guideExample, guideSources, SALARY, SOURCES, MB_CRA_PAGE } from '../src/lib/provinces';
import { PROVINCES, PROVINCE_NAMES, calculateTax, marginalRate, statutoryRates, bracketTax } from '../src/lib/tax/engine';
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
    lede: v.lede,
    ratesIntro: v.rates.intro,
    source: parts(v.rates.source),
    // The RRSP section: what the table shows, what its rows assume, the row worked out, the links
    rrsp: [v.rrsp.intro, v.rrsp.after, v.rrsp.deadlineNow, v.rrsp.caption, v.rrsp.explain.h, ...v.rrsp.explain.rows.map((r) => `${r.label} ${r.amount}`), v.rrsp.explain.note].join(' | '),
    // Quebec only: the combined table's words (its rows are held to the engine in tests/quebec-combined-rates.test.ts)
    combined: v.combined ? [v.combined.intro, v.combined.caption, parts(v.combined.sources), v.combined.left.h, ...v.combined.left.items].join(' | ') : '',
    exampleH: v.example.h,
    exampleIntro: v.example.intro,
    exampleRows: v.example.rows.map((r) => `${r.label} ${r.amount}`).join(' | '),
    exampleCredits: v.example.credits,
    compare: v.compare.items.join(' | '),
    rows: v.rates.rows.map((r) => `${r.range} ${r.rate}`).join(' | '),
    intro: v.byIncome.intro,
    byIncome: v.byIncome.rows.map((r) => `${r.inc} ${r.tax} ${r.marginal} ${r.saves}`).join(' | '),
    column: v.byIncome.th.saves,
    fhsa: parts(v.byIncome.fhsa),
    notes: [v.specific.intro, ...(v.specific.rules ?? []).flatMap((r) => [r.name, r.amount, r.who]), ...v.specific.notes].join(' | '),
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
      // The official source is linked in French
      for (const p of v.rates.source) if (typeof p !== 'string') expect(p.href).toMatch(/\/fr\/|cap=i10$/);
      // Named with its own preposition, never as "in <name>"
      expect(v.h1).toContain(PROVINCE_IN[code]);
      expect(v.rrsp.h).toContain(PROVINCE_IN[code]);
      expect(v.rates.h).toContain(PROVINCE_OF[code]);
    });

    it(`${code}: the title fits a results page and the description is 120 to 160 characters`, () => {
      for (const lang of ['en', 'fr'] as const) {
        const v = provinceView(lang, code);
        // The French readers chose "Calcul d’impôt 2026, Territoires du Nord-Ouest" (the territory's whole name,
        // 5bba7dc): with " | MapleSavings" it is 61 characters, one over the guideline. Results pages cut titles
        // by width, not by count, and the name comes before the site's, so nothing that matters is cut.
        const max = lang === 'fr' && code === 'NT' ? 61 : 60;
        expect(`${v.title} | MapleSavings`.length, v.title).toBeLessThanOrEqual(max);
        if (lang === 'fr') {
          expect(v.description.length, v.description).toBeGreaterThanOrEqual(120);
          expect(v.description.length, v.description).toBeLessThanOrEqual(158);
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
    expect(v.rates.source.map((p) => (typeof p === 'string' ? p : p.text)).join('')).toContain('Revenu Québec');
  });
});

describe('province pages: what is specific to each (audit 2026-12-08, F09, F03, G6, G11)', () => {
  const textOf = (parts: (string | { href: string; text: string })[]) => parts.map((p) => (typeof p === 'string' ? p : p.text)).join('');

  it('the worked example adds up line by line, and its total is the table’s $50,000 row', () => {
    for (const code of PROVINCES) {
      for (const lang of ['en', 'fr'] as const) {
        const v = provinceView(lang, code);
        const e = workedExample(code);
        const sum = (keys: string[]) => e.lines.filter((l) => keys.includes(l.key)).reduce((s, l) => s + l.amount, 0);
        const at = (key: string) => e.lines.find((l) => l.key === key)!.amount;
        expect(sum(['fedBasic', 'fedCredits', 'abatement']), code).toBe(at('fed'));
        expect(sum(['provBasic', 'provCredits', 'surtax', 'reduction', 'healthPremium']), code).toBe(at('prov'));
        expect(at('fed') + at('prov'), code).toBe(at('total'));
        // The same dollars as the table's row and the comparison
        const row = v.byIncome.rows.find((r) => r.inc === num(lang).money(SALARY))!;
        expect(v.example.rows.at(-1)!.amount, code).toBe(row.tax);
        expect(v.compare.items[0], code).toContain(row.tax);
        // Every line is within a dollar of the engine's own figure for it
        const t = calculateTax({ year: 2026, province: code, employmentIncome: SALARY });
        const own: Record<string, number> = { fedBasic: t.federal.basic, fedCredits: -t.federal.credits, abatement: -t.federal.abatement, provBasic: t.provincial.basic, provCredits: -t.provincial.credits, surtax: t.provincial.surtax, reduction: -t.provincial.reduction, healthPremium: t.provincial.healthPremium };
        for (const l of e.lines) if (l.key in own) expect(Math.abs(l.amount - own[l.key]), `${code} ${l.key}`).toBeLessThanOrEqual(1);
      }
    }
  });

  it('the worked example by hand: Ontario and Quebec at $50,000', () => {
    // Ontario: taxable 49,535 (50,000 less the enhanced CPP deduction, 1% of 50,000 − 3,500 = 465).
    // Federal 49,535 × 14% = 6,934.90; credits 2,949.77; federal tax 3,985.13 → $3,985.
    // Ontario 49,535 × 5.05% = 2,501.52; credits 813.34; Health Premium 600 (48,600 to 72,000 step);
    // LIFT 875 − 5% × (49,535 − 32,500) = 23.25. Ontario tax 2,264.93; total 6,250.06 → $6,250.
    // Ontario prints 6,250 − 3,985 = $2,265. Rounded one by one, its lines say 2,502 − 813 − 23 + 600 = 2,266, a
    // dollar too many: it comes off the line it changes least, 2,501.52 → 2,501 (0.52 away; −814 would be 0.66).
    const on = workedExample('ON').lines.map((l) => [l.key, l.amount]);
    expect(on).toEqual([['fedBasic', 6935], ['fedCredits', -2950], ['fed', 3985], ['provBasic', 2501], ['provCredits', -813], ['reduction', -23], ['healthPremium', 600], ['prov', 2265], ['total', 6250]]);
    // Quebec: federal 6,934.90 − 2,979.55 = 3,955.35, less the 16.5% abatement (652.63) = 3,302.72 → $3,303.
    // Quebec tax on 49,535 − 1,450 (6% of 50,000, capped at 1,450) = 48,085 × 14% = 6,731.90, less 18,952 × 14% = 2,653.28,
    // so 4,078.62. Total 3,302.72 + 4,078.62 = 7,381.34 → $7,381, so Quebec tax prints as 7,381 − 3,303 = $4,078.
    // Federal lines one by one: 6,935 − 2,980 − 653 = 3,302, a dollar short: −2,979.55 → −2,979 (0.55 away).
    // Quebec lines: 6,732 − 2,653 = 4,079, a dollar too many: −2,653.28 → −2,654 (0.72 away; 6,731 would be 0.90).
    const qc = workedExample('QC');
    expect(qc.provTaxable).toBe(48085);
    expect(qc.lines.map((l) => [l.key, l.amount])).toEqual([['fedBasic', 6935], ['fedCredits', -2979], ['abatement', -653], ['fed', 3303], ['provBasic', 6732], ['provCredits', -2654], ['prov', 4078], ['total', 7381]]);
    // PEI needs no move: 5,325.42 → 5,325 and −1,721.09 → −1,721 give 3,604 = 7,589 − 3,985
    expect(workedExample('PE').lines.filter((l) => l.key.startsWith('prov')).map((l) => l.amount)).toEqual([5325, -1721, 3604]);
    expect(provinceView('en', 'QC').example.rows.map((r) => r.amount)).toContain('−$2,979');
    expect(provinceView('fr', 'QC').example.rows.at(-1)!.amount).toBe(`7${NBSP}381${NBSP}$`);
  });

  it('the comparison ranks all 13 the way the page prints them', () => {
    const en = (c: (typeof PROVINCES)[number]) => provinceView('en', c).compare.items;
    // Income tax on $50,000: Nunavut 5,056 is the lowest, Nova Scotia 8,159 the highest, Ontario 6,250 the 6th lowest
    expect(en('NU')[0]).toBe('Income tax on a $50,000 salary: $5,056, the lowest of the 13 provinces and territories.');
    expect(en('NS')[0]).toContain('$8,159, the highest of the 13');
    expect(en('ON')[0]).toContain('$6,250, the 6th lowest');
    // Lowest combined rate: 14% + 5.05% = 19.05% (2nd lowest, after Nunavut's 18%); Quebec 14% × (1 − 16.5%) + 14% = 25.69%
    expect(en('ON')[1]).toBe('Combined rate in the lowest brackets: 19.05% (14% federal plus 5.05% provincial), the 2nd lowest.');
    expect(en('QC')[1]).toBe('Combined rate in the lowest brackets: 25.69% (14% federal less the Quebec abatement, plus 14% for Quebec), the highest.');
    // Top combined rate: Alberta and Yukon both 33% + 15% = 48%, with Saskatchewan, NWT and Nunavut below them
    expect(en('AB')[2]).toBe('Top combined rate: 48.00%, the 4th lowest (tied with the Yukon).');
    expect(provinceView('fr', 'YT').compare.items[2]).toBe(`Taux combiné maximal${NBSP}: 48,00${NBSP}%, le 4e plus bas (à égalité avec l’Alberta).`);
    expect(en('NL')[2]).toBe('Top combined rate: 54.80%, the highest.');
    // Each rank counts the provinces above and below it, so the 13 positions add up
    const ranks = PROVINCES.map((c) => comparison(c).tax);
    expect(ranks.map((r) => r.low).sort((a, b) => a - b)).toEqual(PROVINCES.map((_, i) => i + 1));
  });

  it('the $75,000 marginal rate is the statutory rate in all 13, and Quebec shows 36.12% (G6)', () => {
    for (const code of PROVINCES) {
      const v = provinceView('en', code);
      const t = calculateTax({ year: 2026, province: code, employmentIncome: 75000 });
      const quebecDeduction = code === 'QC' ? Math.min(75000 * 0.06, PARAMS[2026].quebecWorkerDeductionMax) : 0;
      const statutory = statutoryRates(2026, code, t.taxableIncome, quebecDeduction).combined;
      expect(v.faq[1].a, code).toContain(`<strong>${num('en').pct(statutory)}</strong>`);
    }
    // 20.5% × (1 − 16.5%) + 19% = 36.1175%
    expect(provinceView('en', 'QC').faq[1].a).toContain('<strong>36.12%</strong>');
    expect(provinceView('fr', 'QC').faq[1].a).toContain(`<strong>36,12${NBSP}%</strong>`);
  });

  it('Manitoba: the source is its Act, and the note says why the CRA page shows other thresholds (F03, TS-02)', () => {
    const v = provinceView('en', 'MB');
    expect(textOf(v.rates.source)).toBe('Basic personal amount: $15,780, generally free of provincial tax. Sources: The Income Tax Act (Manitoba), CRA payroll formulas (T4127), 2026.');
    expect(v.rates.source.some((p) => typeof p !== 'string' && p.href === SOURCES.en.mbAct)).toBe(true);
    // Unchanged since 2024 in the engine's own tables, as the Act's s. 4.1(2) says
    expect(BRACKETS[2024].MB).toEqual(BRACKETS[2026].MB);
    expect(BRACKETS[2025].MB).toEqual(BRACKETS[2026].MB);
    expect(v.specific.intro).toBe('Manitoba’s bracket thresholds ($47,000 and $100,000) and its basic personal amount ($15,780) are the same for 2026 as for 2024: Manitoba no longer raises them with inflation.');
    expect(v.specific.notes[1]).toBe('The CRA’s 2026 rates page lists other thresholds: $47,564 and $101,200. Manitoba’s Income Tax Act, the CRA’s 2026 payroll formulas (T4127) and its 2025 Manitoba form (MB428) use $47,000 and $100,000, and so do we.');
    // The CRA page's figures are the Act's raised 1.2%, the indexation Manitoba cancelled
    expect(MB_CRA_PAGE[2026]).toEqual([Math.round(47000 * 1.012), Math.round(100000 * 1.012)]);
    // No province page says its brackets were "checked against the CRA" any more
    for (const code of PROVINCES) expect(provinceView('en', code).description, code).not.toContain('CRA-checked');
  });

  it('each source line links the official page in the page’s language', () => {
    // The agency is named in full before its link, the first time the page speaks of it (plain-language pass)
    expect(provinceView('en', 'ON').rates.source[0]).toMatch(/Source: Canada Revenue Agency \(CRA\), $/);
    expect(provinceView('en', 'ON').rates.source[1]).toEqual({ href: SOURCES.en.craYear, text: '2026 rates' });
    expect(provinceView('fr', 'ON').rates.source[0]).toMatch(new RegExp(`Source${NBSP}: Agence du revenu du Canada \\(ARC\\), $`));
    expect(provinceView('fr', 'ON').rates.source[1]).toEqual({ href: SOURCES.fr.craYear, text: 'taux de 2026' });
    expect(provinceView('en', 'QC').rates.source[1]).toEqual({ href: SOURCES.en.rq, text: 'Revenu Québec' });
    expect(provinceView('fr', 'QC').rates.source[1]).toEqual({ href: SOURCES.fr.rq, text: 'Revenu Québec' });
  });

  it('PEI: the low-income reduction the engine applies is on the page (F09)', () => {
    // 350 less 5% of net income over 23,000: gone at 23,000 + 350 / 5% = 30,000
    const f = noteFigures('PE');
    expect(f.pe).toEqual({ base: 350, threshold: 23000, rate: 0.05, end: 30000 });
    const rule = provinceView('en', 'PE').specific.rules![0];
    expect(rule).toEqual({ name: 'PEI low-income tax reduction', amount: 'Up to $350 for a single person, less 5% of net income over $23,000', who: 'Net income under $30,000. From $23,000, each dollar put into an RRSP saves an extra 5¢.' });
    // The extra 5¢ is the engine's: at $25,000 (net 24,785) the marginal rate is 14% + 9.5% + 5% = 28.5%
    expect(marginalRate({ year: 2026, province: 'PE', employmentIncome: 25000 })).toBeCloseTo(0.285, 6);
  });

  it('NL, NS and NB say their low-income reduction is left out; the NWT note names its own lowest rate (S2-T08, G11)', () => {
    for (const code of ['NL', 'NS', 'NB'] as const) {
      const says = (lang: 'en' | 'fr') => { const r = provinceView(lang, code).specific.rules![0]; return `${r.name}. ${r.amount}. ${r.who}`; };
      expect(says('en'), code).toMatch(/low-income tax reduction \(left out here\)\. Cuts provincial tax further, sometimes to zero\. Lower incomes: your tax can be lower than shown\./);
      expect(says('fr'), code).toMatch(/pour les personnes à faible revenu \(non comptée ici\)\. Réduit davantage l’impôt provincial, parfois jusqu’à zéro/);
    }
    expect(provinceView('en', 'NT').specific.notes[0]).toBe('Credits are calculated at 5.9%, the territory’s lowest rate.');
  });

  it('Quebec: two returns, and the deduction for workers counts self-employment income too (S2-T01)', () => {
    const en = provinceView('en', 'QC').specific;
    expect(en.intro).toContain('two tax returns: the federal T1 with the Canada Revenue Agency (CRA) and the TP-1 with Revenu Québec');
    expect(en.notes[1]).toContain('6% of your employment income and net self-employment income, up to $1,450 for 2026');
    expect(provinceView('fr', 'QC').specific.notes[1]).toContain(`6${NBSP}% de vos revenus d’emploi et de vos revenus nets de travail autonome`);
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
      expect(fr.description.length).toBeLessThanOrEqual(158);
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
        intro: t.intro(year, { low: n.rate(fed[0][1]), lowTo: n.money(fed[1][0]), top: n.rate(fed.at(-1)![1]), topFrom: n.money(fed.at(-1)![0]) }),
        sources: guideSources(lang, year).map((p) => (typeof p === 'string' ? p : p.text)).join(''),
        fed: t.fed.h(year),
        bpa: t.fed.bpa({ year, max: fp.bpaMax, min: fp.bpaMin, from: fp.bpaPhaseOut[0], to: fp.bpaPhaseOut[1], low: fed[0][1] }, n).flat().join(' '),
        range: t.range(n.money(0), n.money(fed[1][0])),
        over: t.over(n.money(fed.at(-1)![0])),
        exampleH: t.example.h(n.money(100000)),
        exampleAria: t.example.aria(n.money(100000)),
        first: t.example.first(n.money(fed[1][0]), n.rate(fed[0][1])),
        next: t.example.next(n.money(100000 - fed[1][0]), n.rate(fed[1][1])),
        after: t.example.after(n.money(fed[1][0]), n.rate(fed[1][1])),
        changed: t.changed.h(2025, year),
        starts: t.changed.starts(3),
        note: t.changed.note2026({ year, prev: 2025, low: fed[0][1], prevLow: BRACKETS[2025].federal.brackets[0][1], cut: F.longDate('2025-07-01'), indexed: 0.02 }, n).flat().join(' '),
        prov: t.prov.h(year),
        provIntro: t.prov.intro(n.rate(fed.at(-1)![1]), n.rate(fp.quebecAbatement)).flat().join(' '),
        rrsp: t.rrsp.p({ year, income: 120000, amount: 10000, saved: 3689 }, n).flat().join(' '),
        toNext: t.toNext(2026, '/'),
        toPrev: t.toPrev(2025, '/'),
      };
    };
    const e = say('en');
    const f = say('fr');
    for (const k of Object.keys(e) as (keyof typeof e)[]) expect(numbersFr(f[k]), `${k}: ${f[k]}`).toEqual(numbersEn(e[k]));
    for (const s of [...Object.values(f), ...strings(fr)].filter((s) => typeof s === 'string')) expectFrench(s as string);
    expect(e.note).toBe('Lowest rate Fell to 14% on July 1, 2025. For 2025, one blended rate of 14.5% covers the whole year. 2026 is the first full year at 14%. Thresholds The incomes where each bracket starts rose 2% with inflation.');
    expect(f.note).toContain('1er juillet 2025');
  });

  it('the worked example adds up on screen in both years (LEFT.json: 17,058 was printed under 8,319 + 8,738)', () => {
    // 2025: 57,375 × 14.5% = 8,319.375 → 8,319; 42,625 × 20.5% = 8,738.125 → 8,738; 8,319 + 8,738 = 17,057
    expect(guideExample(2025)).toMatchObject({ t1: 57375, lines: [8319, 8738], total: 17057 });
    // 2026: 58,523 × 14% = 8,193.22 → 8,193; 41,477 × 20.5% = 8,502.785 → 8,503; total 16,696
    expect(guideExample(2026)).toMatchObject({ t1: 58523, lines: [8193, 8503], total: 16696 });
    for (const year of [2025, 2026] as const) expect(Math.abs(guideExample(year).total - bracketTax(100000, BRACKETS[year].federal.brackets))).toBeLessThanOrEqual(1);
  });

  it('the sources under the provincial table link the official pages and explain Manitoba (F03, TS-02, F13)', () => {
    const en = guideSources('en', 2026);
    const links = en.filter((p): p is { href: string; text: string } => typeof p !== 'string').map((p) => p.href);
    expect(links).toEqual([SOURCES.en.craAll, SOURCES.en.rq, SOURCES.en.mbAct]);
    expect(guideSources('fr', 2026).filter((p) => typeof p !== 'string').map((p) => (p as { href: string }).href)).toEqual([SOURCES.fr.craAll, SOURCES.fr.rq, SOURCES.fr.mbAct]);
    expect(en.slice(-2)).toEqual([' has kept its thresholds at $47,000 and $100,000 since 2024, as the CRA’s 2026 payroll formulas (T4127) and its 2025 Manitoba form (MB428) do.', ' The CRA’s 2026 rates page lists $47,564 and $101,200.']);
    for (const year of [2025, 2026] as const) {
      const n = { en: guideSources('en', year), fr: guideSources('fr', year) };
      const join = (p: typeof n.en) => p.map((x) => (typeof x === 'string' ? x : x.text)).join('');
      expect(numbersFr(join(n.fr))).toEqual(numbersEn(join(n.en)));
      // The guide promises only what its tables show: no "checked against the CRA", no provincial basic amounts
      for (const lang of ['en', 'fr'] as const) {
        const p = guidePage(lang, year);
        expect(p.description).not.toMatch(/CRA|ARC|basic personal|montants personnels/);
        const b = BRACKETS[year].federal.brackets, nn = num(lang);
        expect(bracketsCopy(lang).intro(year, { low: nn.rate(b[0][1]), lowTo: nn.money(b[1][0]), top: nn.rate(b.at(-1)![1]), topFrom: nn.money(b.at(-1)![0]) })).not.toMatch(/checked against|vérifiés auprès/);
      }
    }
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
