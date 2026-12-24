import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { FIGURES as F, pack, worthToday } from '@/content/F/F31.pack';
import { templates } from '@/generators/F/F31';
import { packSuite } from './C01.suite';

describe('F31 topic pack', () => {
  packSuite(pack, templates, 12);

  it('the figures of the example hold', () => {
    expect(F.walter.map((x) => toDecimals(x, 2))).toEqual(['208.33', '191.67', '166.67']);
    // A dividend of 8 that grows at 9%, for a holder who asks 12%.
    expect([F.growth, Number(toDecimals(F.gordon, 2))]).toEqual([9, 266.67]);
    expect(F.mm.p1.map((x) => Math.round(x * 100) / 100)).toEqual([104, 112]);
    expect(F.mm.money).toEqual([2_000_000, 1_200_000]);
    expect([Math.round(2_000_000 / 104), Math.round(1_200_000 / 112)]).toEqual([19_231, 10_714]);
    expect(worthToday(8)).toBeCloseTo(10_000_000, 4);
    expect(worthToday(0)).toBeCloseTo(10_000_000, 4);
    expect(F.lintner).toBe(10);
  });
});
