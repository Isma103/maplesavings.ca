// Audit TC-01 (2026-12-09): the October 1 date in the FHSA's qualifying-withdrawal rule is when the home is bought or
// built, not when the agreement is signed. CRA, "Withdrawals and transfers out of your FHSAs": you must "have entered
// into a written agreement to buy or build a qualifying home before October 1 of the year following the date of
// withdrawal", that is, a home you will own, or that will be finished, by then. Every sentence on the site that names
// the agreement and October 1 says it that way, in both languages: copy modules and guide JSON alike.
import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const listed = (dir: string, ext: string) => readdirSync(new URL(dir + '/', root)).filter((f) => f.endsWith(ext)).map((f) => `${dir}/${f}`);
const files = [...listed('src/copy', '.ts'), ...listed('src/content/pages', '.json'), ...listed('src/content/pages/fr', '.json')].filter((f) => existsSync(new URL(f, root)));
const french = (f: string) => f.endsWith('.fr.ts') || f.includes('/fr/');
// No-break spaces, typed or escaped, read as plain spaces; straight and curly apostrophes alike
const read = (f: string) => readFileSync(new URL(f, root), 'utf8').replace(/\\u00a0| |\$\{NBSP\}/g, ' ').replace(/'/g, '’');

describe('the FHSA October 1 rule dates the home, not the agreement (TC-01)', () => {
  it('English: every “agreement to buy or build … October 1” sentence says the home is owned or finished by then', () => {
    const found: string[] = [];
    for (const f of files.filter((f) => !french(f))) {
      for (const m of read(f).matchAll(/[^.;:]*agreement to buy or build[^.;]*October 1[^.;]*/g)) {
        found.push(f);
        expect(m[0], f).toMatch(/you’ll own or finish before October 1|you’ll own, or that will be finished, before October 1|a home in Canada, yours or finished before October 1/);
      }
    }
    // The calculator's FAQ, the home plan, and two guides
    expect(new Set(found).size).toBeGreaterThanOrEqual(4);
  });

  it('French: every « entente écrite … 1er octobre » sentence dates the acquisition or the end of construction', () => {
    const found: string[] = [];
    for (const f of files.filter(french)) {
      for (const m of read(f).matchAll(/[^.;:]*entente écrite[^.;]*1er octobre[^.;]*/g)) {
        found.push(f);
        expect(m[0], f).toMatch(/dont vous serez propriétaire, ou dont la construction sera terminée, avant le 1er octobre|dont la date d’acquisition ou de fin de construction est avant le 1er octobre|une habitation, acquise ou terminée avant le 1er octobre/);
      }
    }
    expect(new Set(found).size).toBeGreaterThanOrEqual(4);
  });
});
