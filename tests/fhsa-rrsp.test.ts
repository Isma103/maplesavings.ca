// FHSA participation room and RRSP deductibility (Codex review 2026-12-01, findings 1 and 2).
import { describe, expect, it } from 'vitest';
import { fhsaRoom, rrspDeductible } from '../src/lib/fhsa';
import { deductionSavings } from '../src/lib/tax/engine';

describe('FHSA participation room (replayed year by year)', () => {
  it('opened 2023, nothing until $16,000 in 2025: unused 2023 room expired, so 2026 room is $8,000', () => {
    // 2023: room 8,000, used 0 -> carry 8,000. 2024: room 16,000, used 0 -> carry capped at 8,000.
    // 2025: room 16,000, used 16,000 -> carry 0. 2026: 8,000 (lifetime left 24,000).
    const r = fhsaRoom(2023, { 2023: 0, 2024: 0, 2025: 16000 }, 2026);
    expect(r.room).toBe(8000);
    expect(r.carryForward).toBe(0);
    expect(r.lifetimeLeft).toBe(24000);
    expect(r.excessYear).toBeNull();
  });
  it('opened 2023, $8,000 in 2023 and 2024, nothing in 2025: 2026 room is $16,000', () => {
    const r = fhsaRoom(2023, { 2023: 8000, 2024: 8000, 2025: 0 }, 2026);
    expect(r.room).toBe(16000);
    expect(r.carryForward).toBe(8000);
  });
  it('opened 2023, never contributed: carry-forward is capped, so room is $16,000, not $32,000', () => {
    expect(fhsaRoom(2023, {}, 2026).room).toBe(16000);
  });
  it('opening in the target year gives $8,000 and no carry-forward; not opened gives nothing earlier', () => {
    expect(fhsaRoom(2026, {}, 2026)).toMatchObject({ room: 8000, carryForward: 0, lifetimeLeft: 40000 });
    expect(fhsaRoom(2027, {}, 2026).room).toBe(0);
  });
  it('RRSP transfers count like contributions, and the lifetime cap binds', () => {
    // 8,000 x 3 + 8,000 (2026 room) would leave 8,000; with 36,000 deposited only 4,000 is left
    const r = fhsaRoom(2023, { 2023: 8000, 2024: 16000, 2025: 12000 }, 2026);
    expect(r.excessYear).toBe(2024); // 16,000 > 8,000 room in 2024 (2023 was fully used)
    expect(r.lifetimeLeft).toBe(4000);
    expect(r.room).toBeLessThanOrEqual(4000);
  });
  it('an over-contribution not withdrawn reduces next year’s room: $10,000 in 2025 -> $6,000 for 2026', () => {
    expect(fhsaRoom(2025, { 2025: 10000 }, 2026).room).toBe(6000);
  });
  it('flags an over-contribution in the year it happened', () => {
    const r = fhsaRoom(2024, { 2024: 10000 }, 2026);
    expect(r.excessYear).toBe(2024);
    expect(r.excessAmount).toBe(2000);
  });
});

describe('RRSP deductibility', () => {
  it('first job in 2026, no prior earned income: a $2,000 deposit deducts and saves $0 this year', () => {
    // Room for 2026 comes from 2025 earned income, which was 0, so the 2026 deduction limit is 0.
    const { deductible, carriedForward } = rrspDeductible(2000, 0);
    expect(deductible).toBe(0);
    expect(carriedForward).toBe(2000);
    expect(deductionSavings({ year: 2026, province: 'ON', employmentIncome: 50000 }, deductible)).toBe(0);
  });
  it('accumulated room above the annual dollar limit is fully deductible', () => {
    expect(rrspDeductible(50000, 60000)).toEqual({ deductible: 50000, carriedForward: 0 });
  });
  it('a contribution above the limit is only deductible up to the limit', () => {
    expect(rrspDeductible(12000, 9000)).toEqual({ deductible: 9000, carriedForward: 3000 });
  });
  it('unknown limit returns the full amount (the UI must label it as conditional)', () => {
    expect(rrspDeductible(5000, null)).toEqual({ deductible: 5000, carriedForward: 0 });
  });
});
