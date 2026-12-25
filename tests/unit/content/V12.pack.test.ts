import { describe, expect, it } from 'vitest';
import { ALL, APART, CHARGED, DEAR, FACTOR, FIVE, LONG_RUN, RUNS, TOGETHER, pack } from '@/content/V/V12.pack';
import { normalArea } from '@/engine/stats/distribution';
import { templates } from '@/generators/V/V12';
import { packSuite } from './C01.suite';

describe('V12 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the ice plant agrees with a hand working', () => {
    expect(FACTOR).toBe(4.1);
    expect(DEAR).toBe(3.433);
    expect(RUNS).toEqual([23, -38, 64, 23, 44]);
    expect(FIVE.mean).toBeCloseTo(23.2, 10);
    expect(FIVE.spread).toBeCloseTo(Math.sqrt(1168.56), 8);
    expect(FIVE.spread).toBeCloseTo(34.18, 2);
    expect(FIVE.relative).toBeCloseTo(1.47, 2);
    expect(ALL).toEqual([{ npv: -38, chance: 10 }, { npv: -18, chance: 15 }, { npv: 3, chance: 20 }, { npv: 23, chance: 30 }, { npv: 44, chance: 10 }, { npv: 64, chance: 15 }]);
    expect(LONG_RUN).toBe(15);
    expect(CHARGED).toBeCloseTo(-5.01, 8);
    expect(APART).toBeCloseTo(14.14, 2);
    expect(TOGETHER).toBe(20);
  });

  it('cards and hand-written figures hold', () => {
    expect((33 - 68 / 4) * 0.2).toBeCloseTo(3.2, 10);
    expect(1 - 0.5 - Math.abs(normalArea(1.5))).toBeCloseTo(0.0668, 4);
    expect((1 - 1.07 ** -4) / 0.07).toBeCloseTo(3.387, 3);
    expect((1 - 1.07 ** -6) / 0.07).toBeCloseTo(4.767, 3);
    expect(0.2 * 4 + 0.45 * 5 + 0.35 * 6).toBeCloseTo(5.15, 10);
    expect(16 * 4.623 + 6.3 - 60).toBeCloseTo(20.27, 2);
    expect(26 * 4.623 - 60).toBeCloseTo(60.2, 2);
    expect([52 * 1.833 - 90, 52 * 1.646 - 90, 52 * 1.7395 - 90].map((x) => x.toFixed(2))).toEqual(['5.32', '-4.41', '0.45']);
    expect(30 + 0.2 * 35 - 6).toBe(31);
    expect(30 + 0.2 * (35 - 6)).toBeCloseTo(35.8, 10);
  });
});
