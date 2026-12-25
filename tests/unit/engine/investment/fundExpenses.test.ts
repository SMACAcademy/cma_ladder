import { describe, expect, it } from 'vitest';
import { slabCharge, slabParts } from '@/engine/investment/fundExpenses';

const SLABS = [{ width: 100, rate: 2 }, { width: 50, rate: 1.5 }, { width: Infinity, rate: 1 }];

describe('slab charges', () => {
  it('stops in the slab that is reached', () => {
    expect(slabParts(80, SLABS)).toEqual([{ part: 80, rate: 2, charge: 1.6 }]);
    expect(slabParts(100, SLABS)).toHaveLength(1);
    expect(slabParts(120, SLABS).map((p) => p.part)).toEqual([100, 20]);
  });
  it('adds up the parts', () => {
    expect(slabCharge(120, SLABS)).toBeCloseTo(2.3, 9);
    expect(slabCharge(400, SLABS)).toBeCloseTo(2 + 0.75 + 2.5, 9);
    expect(slabCharge(0, SLABS)).toBe(0);
  });
});
