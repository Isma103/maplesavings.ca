// Search wave 1, item 6: the federal and Quebec rates side by side on /quebec/ and /fr/quebec/. Every row is the
// engine's own statutory rate (federal after the Quebec abatement), each row's two rates add up to its combined
// rate as printed, and no other province page carries the table.
import { describe, expect, it } from 'vitest';
import { bpaStep, calcExample, num, provinceView } from '../src/lib/provinces';
import { combinedBrackets, marginalRate, PROVINCES, statutoryRates } from '../src/lib/tax/engine';
import { formatter } from '../src/lib/i18n/format';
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
    // What the bracket rates leave out is a short list in a fold under the table (plain-language pass): three items
    expect(en.left.items).toHaveLength(3);
    expect(fr.left.items).toHaveLength(3);
    expect(en.left.h).toBe('What these rates leave out');
    expect(en.left.items.join(' ')).toContain(`up to $${P.quebecWorkerDeductionMax.toLocaleString('en-CA')} in ${CURRENT_YEAR}`);
    expect(en.left.items.join(' ')).toContain(`for an employee, each Quebec bracket starts up to $${P.quebecWorkerDeductionMax.toLocaleString('en-CA')} higher.`);
    expect(fr.left.items.join(' ')).toContain(`jusqu’à 1${NBSP}450${NBSP}$ en ${CURRENT_YEAR}`);
    expect(fr.left.items.join(' ')).toContain(`chaque palier québécois commence jusqu’à 1${NBSP}450${NBSP}$ plus haut`);
    // Sources: the CRA's rates and Revenu Québec's, linked in both languages, in their own line under the table
    expect(en.sources.filter((p) => typeof p !== 'string').map((p) => (p as { href: string }).href)).toEqual([
      'https://www.canada.ca/en/revenue-agency/services/tax/individuals/tax-rates-brackets/current-year.html',
      'https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/',
    ]);
    expect(fr.sources.filter((p) => typeof p !== 'string').map((p) => (p as { href: string }).href)).toEqual([
      'https://www.canada.ca/fr/agence-revenu/services/impot/particuliers/taux-imposition-tranches-revenu/annee-en-cours.html',
      'https://www.revenuquebec.ca/fr/citoyens/declaration-de-revenus/produire-votre-declaration-de-revenus/taux-dimposition/',
    ]);
  });

  it('says what the bracket rates leave out: the federal basic personal amount phase-out, by the engine’s own amount', () => {
    const P = PARAMS[CURRENT_YEAR];
    const [from, to] = P.federal.bpaPhaseOut;
    // By hand (2026): (16,452 − 14,829) / (258,482 − 181,440) × 14% × (1 − 16.5%) = 0.2463 points
    expect(bpaStep(CURRENT_YEAR)).toBeCloseTo(((P.federal.bpaMax - P.federal.bpaMin) / (to - from)) * 0.14 * 0.835, 10);
    expect(bpaStep(2026)).toBeCloseTo(0.002463, 6);
    // The table's row for that range, plus the step, is the engine's marginal rate there (tax review F2: 50.2113% at $250,000)
    const row = combinedBrackets(2026, 'QC', 0).find((b) => b.lower === 181440)!;
    expect(row.combined).toBeCloseTo(0.49965, 8);
    expect(row.combined + bpaStep(2026)).toBeCloseTo(marginalRate({ year: 2026, province: 'QC', employmentIncome: 250000 }), 4);
    expect(marginalRate({ year: 2026, province: 'QC', employmentIncome: 250000 })).toBeCloseTo(0.502113, 5);
    expect(en.left.items[0]).toBe('Between $181,440 and $258,482, the federal basic personal amount shrinks as income rises, which adds about 0.25 percentage points. The table of tax by income counts it.');
    expect(en.left.items[1]).toBe('Benefits and credits that depend on your income, such as the Canada Groceries and Essentials Benefit (formerly the GST/HST credit), the Canada child benefit, the solidarity tax credit and the work premium.');
    expect(fr.left.items[0]).toContain(`Entre 181${NBSP}440${NBSP}$ et 258${NBSP}482${NBSP}$, le montant personnel de base fédéral diminue`);
    expect(fr.left.items[0]).toContain(`ajoute environ 0,25${NBSP}point de pourcentage`);
    expect(fr.left.items[1]).toContain('le crédit d’impôt pour solidarité et la prime au travail');
    // The table is true without the fold: its caption says these are marginal rates, its first column that they are on taxable income
    expect([en.caption.startsWith('Combined federal and Quebec marginal tax rates'), en.th.income]).toEqual([true, 'Taxable income']);
  });

  it('the French Quebec page is titled with the words searched for, the headings in both languages too', () => {
    expect(provinceView('fr', 'QC').title).toBe(`Impôt Québec ${CURRENT_YEAR}${NBSP}: calcul et taux combinés`);
    expect(`${provinceView('fr', 'QC').title} | MapleSavings`.length).toBeLessThanOrEqual(60);
    expect(provinceView('en', 'QC').title).toBe(`Quebec Income Tax Calculator ${CURRENT_YEAR}`);
    expect(fr.h).toBe(`Taux d’imposition combinés fédéral et Québec ${CURRENT_YEAR}`);
    expect(en.h).toBe(`Combined federal and Quebec tax rates for ${CURRENT_YEAR}`);
  });
});

// Wave-1 tax review F5: one rate, one way of printing it. 0.2965 is stored as 0.29649999…, and the tables' own rounding
// (toFixed) wrote it "29.6%" while the formatter wrote "29.7%" a few lines above.
describe('a rate is rounded the same way in the sentence, the description and the tables', () => {
  it('half up from the printed value, in both languages', () => {
    const stored = 0.205 + 0.0915; // 0.29650000000000004 or 0.2964999…, depending on the sum
    for (const v of [0.2965, 0.2964999999999964, 0.2965000000000001, stored]) {
      expect(num('en').pct(v, 1)).toBe('29.7%');
      expect(formatter('en').pct(v, 1)).toBe('29.7%');
      expect(num('fr').pct(v, 1)).toBe(`29,7${NBSP}%`);
      expect(formatter('fr').pct(v, 1)).toBe(`29,7${NBSP}%`);
    }
    expect(num('en').pct(0.53305)).toBe('53.31%');
    expect(num('en').pct(0.2405, 1)).toBe('24.1%');
  });
  it('the Ontario page states 29.7% wherever the rate is 29.65%', () => {
    const v = provinceView('en', 'ON');
    expect(formatter('en').pct(calcExample('ON').mBefore, 1)).toBe('29.7%');
    expect(v.description).toContain('(29.7% at $75k)');
    for (const r of v.byIncome.rows.filter((r) => ['$60,000', '$75,000'].includes(r.inc))) expect(r.marginal).toBe('29.7%');
  });
});
