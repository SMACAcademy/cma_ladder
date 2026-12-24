import { describe, expect, it } from 'vitest';
import { BILL_YIELD, COST, LENT, pack } from '@/content/F/F08.pack';
import { templates } from '@/generators/F/F08';
import { packSuite } from './C01.suite';

describe('F08 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the bill and the repo of the lesson hold', () => {
    expect(BILL_YIELD).toBeCloseTo(5.7, 2);
    expect(100 / (1 + (0.06 * 91) / 365)).toBeCloseTo(98.53, 2);
    expect(LENT).toBe(4_80_00_000);
    expect(COST).toBe(55_233);
    expect(Math.round((1e9 * 0.06 * 3) / 365)).toBe(4_93_151);
    expect((5_00_000 * 0.1 * 73) / 365).toBeCloseTo(10_000, 6);
  });

  it('the figures of the questions hold', () => {
    expect((100 / 99) * 5).toBeCloseTo(5.05, 2);
    expect(((1.2 / 97.2) * 36_500) / 73).toBeCloseTo(6.17, 2);
    expect(((2.8 / 97.2) * 36_500) / 182).toBeCloseTo(5.78, 2);
    expect(Math.round((50e7 * 0.5 * 4) / 36_500)).toBe(27_397);
  });
});
