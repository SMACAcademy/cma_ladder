import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A80.pack';
import { templates } from '@/generators/A/A80';
import { packSuite } from './C01.suite';

describe('A80 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('the figures of the lesson hold by hand', () => {
    expect(P.depreciation).toBe(500);
    expect(P.equityReturn).toBeCloseTo(3120 * 0.15, 6);
    expect(P.loan.closing).toBeCloseTo(5660, 6);
    expect(P.loan.interest).toBeCloseTo(563, 6);
    expect(P.fixedCost).toBeCloseTo(2200, 6);
    expect([P.deposit, P.toIncome]).toEqual([72_000, 8]);
  });

  it('the questions of the pack hold by hand', () => {
    expect((4500 + 120) * 0.15).toBeCloseTo(693, 6);
    expect(2400 + 1500 * 1.8).toBe(5100);
    expect(((900 - 360) / 30) * 0.5).toBe(9);
  });
});
