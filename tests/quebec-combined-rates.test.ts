// Search wave 1, item 6: the federal and Quebec rates side by side on /quebec/ and /fr/quebec/. Every row is the
// engine's own statutory rate (federal after the Quebec abatement), each row's two rates add up to its combined
// rate as printed, and no other province page carries the table.
import { describe, expect, it } from 'vitest';
import { provinceView } from '../src/lib/provinces';
import { combinedBrackets, PROVINCES, statutoryRates } from '../src/lib/tax/engine';
import { PARAMS, CURRENT_YEAR } from '../src/lib/tax/params';

const NBSP = ' ';
/** "17.1175%" / "17,1175 %" back to 0.171175. */
const rate = (s: string) => Number(s.replace(/[%   ]/g, '').replace(',', '.')) / 100;

describe('the combined federal + Quebec rate table', () => {
  const en = provinceView('en', 'QC').combined!;
  const fr = provinceView('fr', 'QC').combined!;

  it('is on the Quebec page only, in both languages', () => {
    for (const code of PROVINCES.filter((c) => c !== 'QC')) {
      expect(provinceView('en', code).combined, code).toBeNull();
      expect(provinceView('fr', code).combined, code).toBeNull();
    }
    expect(en.rows).toHaveLength(fr.rows.length);
  });

  it(`${CURRENT_YEAR}: eight rows, from 25.69% up to 53.305%, each the engine's statutory rate`, () => {
    const brackets = combinedBrackets(CURRENT_YEAR, 'QC', 0);
    expect(en.rows).toHaveLength(8);
    brackets.forEach((b, i) => {
      const at = statutoryRates(CURRENT_YEAR, 'QC', b.lower + 0.01);
      for (const row of [en.rows[i], fr.rows[i]]) {
        expect(rate(row.fed)).toBeCloseTo(at.federal, 8);
        expect(rate(row.prov)).toBeCloseTo(at.provincial, 8);
        expect(rate(row.total)).toBeCloseTo(at.combined, 8);
        // The sum a reader can do in their head: federal + Quebec = combined, as printed
        expect(rate(row.fed) + rate(row.prov)).toBeCloseTo(rate(row.total), 8);
      }
    });
    expect(en.rows.map((r) => r.total)).toEqual(['25.69%', '30.69%', '36.1175%', '41.1175%', '45.71%', '47.46%', '49.965%', '53.305%']);
    expect(en.rows[0]).toEqual({ range: '$0 to $54,345', fed: '11.69%', prov: '14%', total: '25.69%' });
    expect(en.rows[2].range).toBe('$58,523 to $108,680');
    expect(en.rows[7].range).toBe('Over $258,482');
    expect(fr.rows[2]).toEqual({ range: `58${NBSP}523${NBSP}$ à${NBSP}108${NBSP}680${NBSP}$`, fed: `17,1175${NBSP}%`, prov: `19${NBSP}%`, total: `36,1175${NBSP}%` });
  });

  it('names the abatement, the year and the deduction for workers from params', () => {
    const P = PARAMS[CURRENT_YEAR];
    expect(P.federal.quebecAbatement).toBe(0.165);
    expect(en.intro).toContain('16.5% refundable Quebec abatement');
    expect(fr.intro).toContain(`abattement du Québec remboursable de 16,5${NBSP}%`);
    expect(en.caption).toBe(`Combined federal and Quebec marginal tax rates, ${CURRENT_YEAR}`);
    const note = (parts: typeof en.note) => parts.map((p) => (typeof p === 'string' ? p : p.text)).join('');
    expect(note(en.note)).toContain(`up to $${P.quebecWorkerDeductionMax.toLocaleString('en-CA')} in ${CURRENT_YEAR}`);
    expect(note(fr.note)).toContain(`jusqu’à 1${NBSP}450${NBSP}$ en ${CURRENT_YEAR}`);
    // Sources: the CRA's rates and Revenu Québec's, linked in both languages
    expect(en.note.filter((p) => typeof p !== 'string').map((p) => (p as { href: string }).href)).toEqual([
      'https://www.canada.ca/en/revenue-agency/services/tax/individuals/tax-rates-brackets/current-year.html',
      'https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/',
    ]);
    expect(fr.note.filter((p) => typeof p !== 'string').map((p) => (p as { href: string }).href)).toEqual([
      'https://www.canada.ca/fr/agence-revenu/services/impot/particuliers/taux-imposition-tranches-revenu/annee-en-cours.html',
      'https://www.revenuquebec.ca/fr/citoyens/declaration-de-revenus/produire-votre-declaration-de-revenus/taux-dimposition/',
    ]);
  });
});
