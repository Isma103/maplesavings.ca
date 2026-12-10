// Guides, audit 2026-12-08: the year each dated guide speaks about, the FHSA guide's wording after its
// deadline (G4), where the limits guide says the RRSP starts to pay (F06), and the official sources (F01/TS-03).
import { describe, expect, it } from 'vitest';
import { DEADLINES, PARAMS, PUBLISHED_2027 } from '../src/lib/tax/params';
import { BRACKETS } from '../src/lib/tax/brackets';
import { combinedBrackets, PROVINCES, type Province } from '../src/lib/tax/engine';
import { TFSA_LIMITS } from '../src/lib/tfsa';
import { dayAfter, pick, type DatedText } from '../src/lib/dated';
import { en as fhsaEn, type FhsaDeadlineArgs } from '../src/copy/fhsa-deadline.en';
import { fr as fhsaFr } from '../src/copy/fhsa-deadline.fr';
import { GUIDE_SOURCES, sourcesFor, SOURCES_READ } from '../src/copy/guide-sources';

describe('the year the dated guides speak about (F1)', () => {
  it('is the deadlines’ tax year, 2026, until the CRA publishes the next RRSP deadline', () => {
    expect(DEADLINES.taxYear).toBe(2026);
    // The FHSA guide takes its year from its own deadline; it must be the same year.
    expect(Number(DEADLINES.fhsa.date.slice(0, 4))).toBe(DEADLINES.taxYear);
    // The RRSP deadline is in the next year (the 60-day window).
    expect(Number(DEADLINES.rrsp.date.slice(0, 4))).toBe(DEADLINES.taxYear + 1);
  });
  it('has next year’s RRSP and TFSA limits for the limits and RRSP deadline guides', () => {
    const N = DEADLINES.taxYear + 1;
    expect(N).toBe(2027);
    expect(PUBLISHED_2027.rrspDollar).toBe(35390);
    expect(TFSA_LIMITS[N]).toBe(7500);
    expect(PARAMS[DEADLINES.taxYear].limits.rrspDollar).toBe(33810);
  });
});

describe('FHSA deadline guide: what a deposit saves, before and after December 31 (G4)', () => {
  const x: FhsaDeadlineArgs = {
    L: (p) => p, Y: 2026, next: 2027, due: 'December 31, 2026', dueDay: 'December 31', dueShort: 'Dec 31', jan1: 'January 1',
    annual: '$8,000', carry: '$8,000', lifetime: '$40,000', twoYears: '$16,000',
    save60: '$1,811', save90: '$2,372', salary60: '$60,000', salary90: '$90,000', rrspDue: 'March 1, 2027', penalty: '1%',
  };
  const due = DEADLINES.fhsa.date;
  for (const [lang, t] of [['en', fhsaEn], ['fr', fhsaFr]] as const) {
    const saves: DatedText[] = [
      { until: due, text: t.body.saves.before(x) },
      { from: dayAfter(due), text: t.body.saves.after(x) },
    ];
    it(`${lang}: says "2026 tax" only until the deadline, and still gives the same figures after it`, () => {
      const before = pick(saves, new Date(2026, 11, 31, 12))!.text;
      const after = pick(saves, new Date(2027, 0, 5, 12))!.text;
      const later = pick(saves, new Date(2028, 2, 5, 12))!.text;
      expect(before).toBe(t.body.saves.before(x));
      expect(after).toBe(t.body.saves.after(x));
      expect(later).toBe(after);
      if (lang === 'en') {
        expect(before).toContain('lowers 2026 income tax');
        expect(after).not.toContain('lowers 2026 income tax');
        expect(after).toContain('at 2026 rates');
      } else {
        expect(before).toContain('l’impôt sur le revenu de 2026');
        expect(after).not.toContain('l’impôt sur le revenu de 2026');
        expect(after).toContain('aux taux de 2026');
      }
      for (const s of [before, after]) {
        expect(s).toContain(x.save60);
        expect(s).toContain(x.save90);
        // Dated text is set with textContent: it must be plain text.
        expect(s).not.toMatch(/[<>]/);
        expect(s).not.toContain('count for 2027');
      }
    });
  }
  it('after the deadline, the title and description answer the January question', () => {
    expect(fhsaEn.titleAfter(x)).toBe('FHSA Deadline: Dec 31, No 60-Day Grace Period');
    expect(fhsaEn.descriptionAfter(x)).toContain('counts for 2027, not 2026');
    expect(fhsaFr.descriptionAfter(x)).toContain('compte pour 2027, pas pour 2026');
    for (const d of [fhsaEn.descriptionAfter(x), fhsaFr.descriptionAfter(x)]) {
      expect(d.length).toBeGreaterThanOrEqual(120);
      expect(d.length).toBeLessThanOrEqual(158);
    }
  });
});

describe('limits guide: where the RRSP starts to pay (F06)', () => {
  // The first taxable income at which the combined statutory rate reaches 25%.
  const from25 = (p: Province) => combinedBrackets(2026, p).find((b) => b.combined >= 0.25 - 1e-9)!.lower;
  const fedLine = BRACKETS[2026].federal.brackets[1][0];
  it('is the federal second bracket, $58,523, shown as about $58,500', () => {
    expect(fedLine).toBe(58523);
    expect(Math.round(fedLine / 500) * 500).toBe(58500);
  });
  it('in Alberta, BC, Ontario and the territories', () => {
    for (const p of ['AB', 'BC', 'ON', 'NT', 'NU', 'YT'] as const) expect(from25(p), p).toBe(fedLine);
  });
  it('lower in Quebec, the Atlantic provinces, Manitoba and Saskatchewan', () => {
    for (const p of ['QC', 'NS', 'PE', 'NL', 'NB', 'MB', 'SK'] as const) expect(from25(p), p).toBeLessThan(fedLine);
  });
  it('and the two lists cover every province and territory', () => {
    expect(PROVINCES.length).toBe(13);
  });
});

describe('official sources under the guides (F01/TS-03)', () => {
  it('each language links its own pages, with the same list of sources', () => {
    expect(Object.keys(GUIDE_SOURCES.fr).sort()).toEqual(Object.keys(GUIDE_SOURCES.en).sort());
    for (const s of Object.values(GUIDE_SOURCES.en)) {
      expect(s.href).toMatch(/^https:\/\//);
      expect(s.href).not.toMatch(/\/fr\/|[?&]lang=fr/);
    }
    for (const s of Object.values(GUIDE_SOURCES.fr)) {
      expect(s.href).toMatch(/^https:\/\//);
      expect(s.href).not.toMatch(/\/en\//);
      // French typography: a non-breaking space before a colon
      expect(s.label).not.toMatch(/[^ ]:/);
    }
  });
  it('reads the official pages on a dated day, and keeps the order a guide asks for', () => {
    expect(SOURCES_READ).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(sourcesFor('en', ['hbp', 'fhsaWithdraw']).map((s) => s.href)).toEqual([GUIDE_SOURCES.en.hbp.href, GUIDE_SOURCES.en.fhsaWithdraw.href]);
    expect(GUIDE_SOURCES.en.hbp.href).toContain('withdraw-funds-rrsp-s-under-home-buyers-plan');
    expect(GUIDE_SOURCES.fr.hbp.href).toContain('comment-retirer-fonds-reer-cadre-regime-accession-a-propriete');
  });
});
