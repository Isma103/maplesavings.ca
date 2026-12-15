// What the tax review and the French review of the plain-language pass found (night of 2026-12-14 to 15), pinned
// so it can't come back. The pass made every page readable by someone who has never heard of an RRSP, a TFSA or
// an FHSA; these checks hold the simpler words to what is true:
//  - RRSP room is the most you can put in AND deduct, never "the most you are allowed to put in" (the CRA lets a
//    deposit go up to $2,000 over the limit without the penalty tax; what it limits is the deduction);
//  - the one sentence per account says the deduction has a limit, keeps the FHSA's conditions and the TFSA's "generally";
//  - the two figures the owner checks by hand: $60,000 with $5,000 saves $1,217 in Ontario and $1,516 in Quebec;
//  - the French says « taux d’imposition » (the CRA's and Revenu Québec's word) and none of the calques the review named.
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { deductionSavings } from '../src/lib/tax/engine';
import { DEADLINES } from '../src/lib/tax/params';
import { en as accountsEn } from '../src/copy/accounts.en';
import { fr as accountsFr } from '../src/copy/accounts.fr';
import { en as refundEn } from '../src/copy/tax-refund.en';
import { fr as refundFr } from '../src/copy/tax-refund.fr';
import { en as thpEn } from '../src/copy/take-home-pay.en';
import { fr as thpFr } from '../src/copy/take-home-pay.fr';

/** Non-breaking spaces as plain ones, so a phrase is found however it is spaced. */
const sp = (s: string) => s.replace(/[  ]/g, ' ');
const dir = (rel: string) => new URL(rel, import.meta.url);
const sources = [
  ...readdirSync(dir('../src/copy/')).filter((f) => f.endsWith('.ts')).map((f) => `../src/copy/${f}`),
  ...readdirSync(dir('../src/content/pages/')).filter((f) => f.endsWith('.json')).map((f) => `../src/content/pages/${f}`),
  ...readdirSync(dir('../src/content/pages/fr/')).filter((f) => f.endsWith('.json')).map((f) => `../src/content/pages/fr/${f}`),
].map((rel) => ({ rel, text: sp(readFileSync(dir(rel), 'utf8')) }));

describe('the one sentence per account (tax review B3, French review)', () => {
  it('reads every copy file and every guide', () => {
    expect(sources.length).toBeGreaterThan(70);
  });

  it('says the RRSP and FHSA deduction has a limit, in both languages', () => {
    for (const s of [accountsEn.rrsp, accountsEn.fhsa]) expect(s).toContain('money you put in, up to your limit, lowers the income you pay tax on');
    for (const s of [accountsFr.rrsp, accountsFr.fhsa]) expect(s).toContain('l’argent que vous y versez, jusqu’à votre plafond, réduit le revenu sur lequel vous payez de l’impôt');
  });

  it('keeps what makes each sentence true: withdrawals taxed, the CRA’s conditions, "generally … in Canada"', () => {
    expect(accountsEn.rrsp).toContain('it is taxed when you take it out');
    expect(accountsFr.rrsp).toContain('cet argent est imposé quand vous le retirez');
    expect(accountsEn.fhsa).toContain('when the CRA’s conditions are met');
    expect(accountsFr.fhsa).toContain('si les conditions de l’ARC sont remplies');
    for (const s of [accountsEn.tfsa, accountsEn.gloss.tfsa]) expect(s).toMatch(/generally not taxed in Canada/);
    for (const s of [accountsFr.tfsa, accountsFr.gloss.tfsa]) expect(sp(s)).toMatch(/généralement pas imposés? au Canada/);
  });

  it('the guides that type the sentences type the current ones', () => {
    const guide = (rel: string) => sources.find((s) => s.rel === rel)!.text;
    for (const g of ['blog__rrsp-vs-fhsa', 'blog__how-to-reduce-taxes-canada']) {
      for (const a of ['rrsp', 'fhsa', 'tfsa'] as const) {
        expect(guide(`../src/content/pages/${g}.json`), `${g}: ${a}`).toContain(accountsEn[a]);
        expect(guide(`../src/content/pages/fr/${g}.json`), `fr/${g}: ${a}`).toContain(sp(accountsFr[a]));
      }
    }
    for (const a of ['rrsp', 'fhsa'] as const) {
      expect(guide('../src/content/pages/blog__marginal-tax-rate-explained.json'), a).toContain(accountsEn[a]);
      expect(guide('../src/content/pages/fr/blog__marginal-tax-rate-explained.json'), a).toContain(sp(accountsFr[a]));
    }
  });
});

describe('room, said truly (tax review A1, B1, B2)', () => {
  it('nowhere glosses room as "the most you are allowed to put in": for an RRSP it is the most you can put in and deduct', () => {
    for (const s of sources) {
      expect(s.text, s.rel).not.toContain('(the most you are allowed to put in)');
      expect(s.text, s.rel).not.toContain('room is the most you are allowed to put in');
      expect(s.text, s.rel).not.toContain('(le maximum que vous avez le droit de verser)');
      expect(s.text, s.rel).not.toContain('sont le maximum que vous avez le droit de verser');
    }
  });

  it('the refund estimator’s field for tax already taken off is not only about pay (a pension or another slip counts)', () => {
    expect(refundEn.form.withheld).toBe('Income tax already taken off during the year');
    expect(sp(refundFr.form.withheld)).toBe('Impôt déjà retenu pendant l’année');
  });

  it('the marginal rate is what each dollar deducted saves, not each dollar deposited', () => {
    expect(thpEn.out.marg).toContain('each $1 deducted for an RRSP or FHSA');
    expect(sp(thpFr.out.marg)).toContain('chaque dollar déduit pour un REER ou un CELIAPP');
  });
});

describe('the two figures the owner checks by hand', () => {
  it('$60,000 with a $5,000 deduction: $1,217 in Ontario, $1,516 in Quebec', () => {
    const saved = (province: 'ON' | 'QC') => Math.round(deductionSavings({ year: DEADLINES.taxYear, province, employmentIncome: 60000 }, 5000));
    expect(DEADLINES.taxYear).toBe(2026);
    expect(saved('ON')).toBe(1217);
    expect(saved('QC')).toBe(1516);
  });
});

describe('the French the review named', () => {
  it('the marginal rate is a « taux d’imposition »', () => {
    for (const s of sources) expect(s.text, s.rel).not.toMatch(/taux d’impôt sur (vos|les) derniers dollars/);
  });

  it('none of the calques: money does not come off « le haut » of an income, an account does not « avoir des droits »', () => {
    for (const s of sources) {
      expect(s.text, s.rel).not.toMatch(/(soustraite|retranchée|retirée|déduite) du haut de (ce|votre|son) revenu/);
      expect(s.text, s.rel).not.toMatch(/(CELIAPP|compte) ouvert [^.]{0,40} a (des|les) droits/);
      expect(s.text, s.rel).not.toContain('Ce qui fait compter la déduction');
      expect(s.text, s.rel).not.toContain('plus cher que ce que vous l’avez payé');
      expect(s.text, s.rel).not.toContain('le compte en lequel');
      expect(s.text, s.rel).not.toContain('en franchise d’impôt');
    }
  });
});
