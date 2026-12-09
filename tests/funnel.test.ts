import { describe, expect, it } from 'vitest';
import { FunnelLatch, REFERRAL_LINK, placementOf, toolFor } from '../src/lib/funnel';

describe('toolFor: the tool code comes from the page path alone', () => {
  it('names each calculator, the home plan, province pages and guides', () => {
    expect(toolFor('/')).toBe('plan');
    expect(toolFor('/fhsa-calculator/')).toBe('fhsa');
    expect(toolFor('/rrsp-calculator')).toBe('rrsp');
    expect(toolFor('/tfsa-calculator/')).toBe('tfsa');
    expect(toolFor('/take-home-pay/')).toBe('take_home');
    expect(toolFor('/tax-refund/')).toBe('tax_refund');
    expect(toolFor('/capital-gains/')).toBe('capital_gains');
    expect(toolFor('/investment-calculator/')).toBe('investment');
    expect(toolFor('/ontario/')).toBe('province');
    expect(toolFor('/quebec/')).toBe('province');
    expect(toolFor('/blog/rrsp-deadline/')).toBe('guide');
    expect(toolFor('/blog/')).toBe('none');
    expect(toolFor('/disclosure/')).toBe('none');
  });
});

describe('placementOf: only fixed codes leave the page', () => {
  it('keeps a known code and turns anything else into "other"', () => {
    expect(placementOf('result_panel')).toBe('result_panel');
    expect(placementOf('closing_band')).toBe('closing_band');
    expect(placementOf('72000')).toBe('other');
    expect(placementOf(undefined)).toBe('other');
  });
});

describe('FunnelLatch: once per page load, never for the example', () => {
  it('gives nothing for the example result shown at load', () => {
    const f = new FunnelLatch('fhsa');
    f.result(true);
    expect(f.settled()).toEqual([]);
    expect(f.planInView()).toEqual([]);
  });

  it('gives one start and one completion for twenty keystrokes', () => {
    const f = new FunnelLatch('fhsa');
    const events: string[] = [];
    for (let i = 0; i < 20; i++) {
      events.push(...f.change());
      f.result(true);
    }
    events.push(...f.settled(), ...f.settled());
    for (let i = 0; i < 5; i++) { events.push(...f.change()); f.result(true); events.push(...f.settled()); }
    expect(events).toEqual(['calculator_started', 'calculator_completed']);
  });

  it('does not complete while the answer is a prompt (no birth year, no amount)', () => {
    const f = new FunnelLatch('tfsa');
    f.change();
    f.result(false);
    expect(f.settled()).toEqual([]);
    f.change();
    f.result(true);
    expect(f.settled()).toEqual(['calculator_completed']);
  });

  it('keeps a pending completion through an edit that brings no new answer (Enter, leaving the field)', () => {
    const f = new FunnelLatch('rrsp');
    f.change();
    f.result(true);
    f.change(); // the `change` event Enter or blur fires, with no redraw after it
    expect(f.settled()).toEqual(['calculator_completed']);
  });

  it('cancels a pending completion when the next answer is only a prompt', () => {
    const f = new FunnelLatch('tfsa');
    f.change();
    f.result(true);
    f.change();
    f.result(false); // the visitor cleared the birth year
    expect(f.settled()).toEqual([]);
  });

  it('counts the plan as viewed only after a completed plan or "See the full plan", once', () => {
    const plan = new FunnelLatch('plan');
    expect(plan.planInView()).toEqual([]);
    plan.change();
    plan.result(true);
    plan.settled();
    expect(plan.planInView()).toEqual(['plan_viewed']);
    expect(plan.planInView()).toEqual([]);

    const asked = new FunnelLatch('plan');
    asked.fullPlan();
    expect(asked.planInView()).toEqual(['plan_viewed']);

    const calc = new FunnelLatch('fhsa');
    calc.fullPlan();
    expect(calc.planInView()).toEqual([]);
  });
});

describe('REFERRAL_LINK: how the funnel and the visit log recognise a referral link', () => {
  it('matches the rel every referral link carries, without bringing REFERRAL into the scripts every page loads', async () => {
    const { REFERRAL } = await import('../src/lib/site');
    expect(REFERRAL_LINK).toBe('a[rel~="sponsored"]');
    expect(REFERRAL.rel.split(/\s+/)).toContain('sponsored');
  });
});
