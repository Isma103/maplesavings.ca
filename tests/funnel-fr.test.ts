// A French page is counted under its English twin's tool code (src/lib/funnel.ts, toolFor): the visit log's
// calculator reports then cover both languages. Only the code changes; what is sent is the same list of codes.
import { describe, expect, it } from 'vitest';
import { toolFor, TOOLS } from '../src/lib/funnel';
import { ROUTES } from '../src/lib/i18n/routes';

describe('toolFor on French pages', () => {
  it('gives every French page the code of its English twin', () => {
    for (const [en, fr] of Object.entries(ROUTES)) {
      expect(toolFor(fr), fr).toBe(toolFor(en));
      expect(toolFor(fr.replace(/\/$/, '')), `${fr} without its slash`).toBe(toolFor(en));
    }
  });

  it('names the French calculators, the plan, a province, a guide and the guides index', () => {
    expect(toolFor('/fr/')).toBe('plan');
    expect(toolFor('/fr/calculateur-celiapp/')).toBe('fhsa');
    expect(toolFor('/fr/quebec/')).toBe('province');
    expect(toolFor(ROUTES['/blog/fhsa-deadline/'])).toBe('guide');
    expect(toolFor(ROUTES['/blog/'])).toBe('none');
  });

  it('leaves an unknown French address, or any other, as "none", and only ever returns a listed code', () => {
    expect(toolFor('/fr/nexiste-pas/')).toBe('none');
    expect(toolFor('/fr')).toBe('plan');
    for (const p of [...Object.keys(ROUTES), ...Object.values(ROUTES), '/x/', '/fr/x/']) expect(TOOLS).toContain(toolFor(p));
  });
});
