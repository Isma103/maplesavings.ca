import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';

// The tax review of the shorter wording (2026-12-31) found conditions that shortening had dropped. Each stays.
const read = (p: string) => readFileSync(p, 'utf8').replaceAll('\u00a0', ' ');
const guides = [...readdirSync('src/content/pages').filter((f) => f.endsWith('.json')).map((f) => `src/content/pages/${f}`), ...readdirSync('src/content/pages/fr').filter((f) => f.endsWith('.json')).map((f) => `src/content/pages/fr/${f}`)];
const copy = readdirSync('src/copy').filter((f) => f.endsWith('.ts')).map((f) => `src/copy/${f}`);

describe('conditions the shorter wording must keep', () => {
  it('the FHSA is tax-free when the withdrawal qualifies: the conditions are mostly on the buyer, not the home', () => {
    for (const f of [...copy, ...guides]) {
      const t = read(f).replace(/^\s*\/\/.*$/gm, '');
      expect(t, f).not.toMatch(/first home that qualifies|if the home qualifies|for a qualifying home/);
      expect(t, f).not.toMatch(/libre d’impôt pour une (première )?habitation admissible/);
    }
  });
  it('an FHSA closes by the earliest of three year-ends, never "when you buy"', () => {
    const [en, fr] = [read('src/copy/fhsa-calculator.en.ts'), read('src/copy/fhsa-calculator.fr.ts')];
    expect(en).toContain('the year after your first qualifying withdrawal');
    expect(en).not.toMatch(/stay open[^<]*until you buy/);
    expect(fr).toContain('l’année suivant votre premier retrait admissible');
    expect(fr).not.toContain('jusqu’à votre achat.');
  });
  it('the bonus: an eligible account, and the claim window counted from the day it is issued', () => {
    const [en, fr] = [read('src/copy/site.en.ts'), read('src/copy/site.fr.ts')];
    expect(en).toContain('in an eligible account within ${r.fundingDays} days');
    expect(en).toContain('${r.claimDays} days after it’s issued');
    expect(fr).toContain('dans un compte admissible en ${r.fundingDays} jours');
    expect(fr).toContain('${r.claimDays} jours suivant son émission');
  });
});
