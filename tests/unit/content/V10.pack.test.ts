import { describe, expect, it } from 'vitest';
import { AREAS, GROW_ONE, KEPT, Q, SELL_ANY, SELL_LATE, SELL_ONE, STAGE_RIGHT, pack } from '@/content/V/V10.pack';
import { callValue } from '@/engine/investment/realOptions';
import { templates } from '@/generators/V/V10';
import { packSuite } from './C01.suite';

describe('V10 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the kiln agrees with a hand working', () => {
    expect(Q).toBeCloseTo((110 - 70) / 80, 12);
    expect(SELL_ONE).toBeCloseTo((0.5 * 22) / 1.1, 10);
    expect(GROW_ONE).toBeCloseTo((0.5 * (60 - 38)) / 1.1, 10);
    expect(KEPT).toBeCloseTo((0.5 * 43) / 1.1, 10);
    expect(SELL_LATE).toBeCloseTo(8.88, 2);
    expect(SELL_ANY).toBeCloseTo(10, 10);
  });

  it('the second stage agrees with a hand working', () => {
    expect(Math.log(60 / 64)).toBeCloseTo(-0.0645, 4);
    expect((-0.0645 + 0.18) / 0.4).toBeCloseTo(0.289, 3);
    expect(AREAS).toEqual([0.6141, 0.4562]);
    expect(STAGE_RIGHT).toBeCloseTo(60 * 0.6141 - 64 * 0.9048 * 0.4562, 10);
    expect(Math.abs(STAGE_RIGHT - callValue({ worth: 60, price: 64, years: 1, ratePct: 10, volatilityPct: 40 }))).toBeLessThan(0.05);
  });

  it('hand-written figures hold', () => {
    expect((0.375 * 15) / 1.05).toBeCloseTo(5.357, 3);
    expect((0.375 * 15 - 0.625 * 5) / 1.05).toBeCloseTo(2.381, 3);
    expect((0.625 * 15) / 1.05).toBeCloseTo(8.929, 3);
    expect((0.5 * 104 + 0.5 * 90) / 1.05).toBeCloseTo(92.381, 3);
    expect((70 * 1.05 - 56) / 35).toBeCloseTo(0.5, 12);
    expect((0.5 * 21) / 1.05).toBeCloseTo(10, 12);
    expect(50 * 0.7 - 44 * 0.55 - 8).toBeCloseTo(2.8, 12);
    // The two areas fit the two sums: d1 = 0.52 and d2 = 0.13 give 0.70 and 0.55.
    const spread = 0.5244 - 0.1257;
    expect(Math.log(50 / 44) / spread + spread / 2).toBeCloseTo(0.5244, 1);
  });
});
