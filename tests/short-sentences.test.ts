// The plain-language pass, measured (night of 2026-12-14, docs/METRICS.md v14.4): with each account said in one
// sentence of 29 to 53 words on every page, the pass had made the average sentence a reader sees longer than on the
// live site, and the RRSP and FHSA calculators' intros twice as long, which pushed the first field down a phone's
// first screen (to the very bottom of it on the French FHSA calculator). These tests hold what fixed it:
//  - an account is said in two or three short sentences, none over 20 words, in both languages;
//  - in passing, an RRSP or an FHSA is said in a few words, so the sentence around it stays short;
//  - the RRSP and FHSA calculators' intros carry the first sentence only; the rest is under the account's own field
//    (src/components/SavingsField.astro, held by e2e/calculator-first-screen.spec.ts);
//  - the TFSA calculator's intro carries the first sentence only, which already says what a TFSA does to your tax.
// What the sentences must still claim (the limit, the CRA's conditions, "generally") is in reviews-2026-12-15.test.ts.
import { describe, expect, it } from 'vitest';
import * as accountsEn from '../src/copy/accounts.en';
import * as accountsFr from '../src/copy/accounts.fr';
import { en as rrspEn } from '../src/copy/rrsp-calculator.en';
import { fr as rrspFr } from '../src/copy/rrsp-calculator.fr';
import { en as fhsaEn } from '../src/copy/fhsa-calculator.en';
import { fr as fhsaFr } from '../src/copy/fhsa-calculator.fr';
import { en as tfsaEn } from '../src/copy/tfsa.en';
import { fr as tfsaFr } from '../src/copy/tfsa.fr';

/** Non-breaking spaces as plain ones. */
const sp = (s: string) => s.replace(/[  ]/g, ' ');
/** Words as a reader counts them: a lone « : » or « ? » is not one. */
const words = (s: string) => sp(s).split(' ').filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const sentences = (s: string) => sp(s).split(/(?<=[.!?])\s+/);

describe('each account is said in short sentences', () => {
  for (const [lang, a] of [['English', accountsEn], ['French', accountsFr]] as const) {
    it(`${lang}: no sentence of a definition is longer than 20 words`, () => {
      for (const text of [a.RRSP, a.FHSA, a.TFSA, a.PAIR]) {
        for (const s of sentences(text)) expect(words(s), s).toBeLessThanOrEqual(20);
      }
    });

    it(`${lang}: a definition is its first sentence, what the account is, then the rest`, () => {
      expect(a.RRSP).toBe(`${a.RRSP_IS} ${a.RRSP_TAX}`);
      expect(a.FHSA).toBe(`${a.FHSA_IS} ${a.FHSA_TAX}`);
      expect(a.TFSA).toBe(`${a.TFSA_IS} ${a.TFSA_OUT}`);
      for (const text of [a.RRSP, a.FHSA]) expect(sentences(text), text).toHaveLength(3);
      expect(sentences(a.TFSA), a.TFSA).toHaveLength(2);
      for (const first of [a.RRSP_IS, a.FHSA_IS, a.TFSA_IS]) expect(sentences(first), first).toHaveLength(1);
      // a TFSA gives no deduction, so its first sentence is the one that says what it does to your tax, with its
      // condition: said alone, "A TFSA is a savings account." tells a reader nothing
      expect(sp(a.TFSA_IS)).toMatch(/generally not taxed in Canada\.$|généralement pas imposés au Canada\.$/);
      // the object the pages and tests read holds the same parts
      const o = lang === 'English' ? accountsEn.en : accountsFr.fr;
      expect(o.is).toEqual({ rrsp: a.RRSP_IS, fhsa: a.FHSA_IS });
      expect(o.tax).toEqual({ rrsp: a.RRSP_TAX, fhsa: a.FHSA_TAX });
    });

    it(`${lang}: in passing, an RRSP and an FHSA are said in a few words, without a clause about tax`, () => {
      for (const gloss of [a.RRSP_GLOSS, a.FHSA_GLOSS]) {
        expect(words(gloss), gloss).toBeLessThanOrEqual(9);
        expect(sp(gloss)).not.toMatch(/lowers the income|réduit le revenu/);
      }
    });
  }
});

describe('the RRSP and FHSA calculators open with one sentence about the account', () => {
  const intros: [string, string, string, string][] = [
    ['/rrsp-calculator/', rrspEn.lede, accountsEn.RRSP_IS, accountsEn.RRSP_TAX],
    ['/fr/calculateur-reer/', rrspFr.lede, accountsFr.RRSP_IS, accountsFr.RRSP_TAX],
    ['/fhsa-calculator/', fhsaEn.lede, accountsEn.FHSA_IS, accountsEn.FHSA_TAX],
    ['/fr/calculateur-celiapp/', fhsaFr.lede, accountsFr.FHSA_IS, accountsFr.FHSA_TAX],
  ];
  for (const [page, lede, is, tax] of intros) {
    it(`${page}: the intro starts with what the account is and leaves the rest to the field`, () => {
      expect(lede.startsWith(`${is} `), lede).toBe(true);
      expect(lede).not.toContain(tax);
      // before the worked example that the page adds: two sentences, 45 words at most (the French FHSA intro has 43)
      expect(sentences(lede), lede).toHaveLength(2);
      expect(words(lede), lede).toBeLessThanOrEqual(45);
    });
  }
});

describe('the TFSA calculator opens with one sentence about the account', () => {
  const x = { oldestBorn: 1991, first: 2009, total: '$109,000', year: 2026, nextTotal: '$116,500', next: 2027 };
  const intros: [string, string, string, string][] = [
    ['/tfsa-calculator/', tfsaEn.lede(x as never), accountsEn.TFSA_IS, accountsEn.TFSA_OUT],
    ['/fr/calculateur-celi/', tfsaFr.lede(x as never), accountsFr.TFSA_IS, accountsFr.TFSA_OUT],
  ];
  for (const [page, lede, is, out] of intros) {
    it(`${page}: the intro starts with what a TFSA is, then says what the calculator shows`, () => {
      expect(lede.startsWith(`${is} `), lede).toBe(true);
      expect(lede).not.toContain(out);
      // in French the sentence after it names the account: « y verser » alone would point at « au Canada »
      if (page.startsWith('/fr/')) expect(sp(sentences(lede)[1])).toContain('dans un CELI cette année');
      for (const s of sentences(lede)) expect(words(s), s).toBeLessThanOrEqual(22);
    });
  }
});
