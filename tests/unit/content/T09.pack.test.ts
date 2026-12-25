import { describe, expect, it } from 'vitest';
import { EQUAL, HAND, LINE, PLAN, ROOM, pack } from '@/content/T/T09.pack';
import { templates } from '@/generators/T/T09';
import { packSuite } from './C01.suite';

describe('T09 topic pack', () => {
  packSuite(pack, templates, 15);

  const cost = (w: { fixed: number; variable: number }, v: number) => w.fixed + v * w.variable;

  it('the lamps work out by hand', () => {
    expect([EQUAL, ROOM]).toEqual([40_000, 20]);
    expect([cost(HAND, EQUAL), cost(LINE, EQUAL)]).toEqual([620_000, 620_000]);
    expect([cost(HAND, PLAN), cost(LINE, PLAN)]).toEqual([760_000, 670_000]);
    expect([cost(HAND, PLAN) / PLAN, cost(LINE, PLAN) / PLAN]).toEqual([15.2, 13.4]);
    expect([cost(HAND, 35_000), cost(LINE, 35_000)]).toEqual([550_000, 595_000]);
  });

  it('the figures of the questions hold', () => {
    const [a, b, c] = [{ fixed: 50_000, variable: 20 }, { fixed: 150_000, variable: 10 }, { fixed: 400_000, variable: 5 }];
    expect([cost(a, 10_000), cost(c, 50_000)]).toEqual([cost(b, 10_000), cost(b, 50_000)]);
    expect([15_000 * 48 - 15_000 * 30 - 180_000, 15_000 * 48 - 15_000 * 39 - 180_000]).toEqual([90_000, -45_000]);
  });

  it('the figures of the scenes hold', () => {
    expect([6_000_000 / 3, 1_500_000 * 3 - 6_000_000, 2_500_000 * 3 - 6_000_000]).toEqual([2_000_000, -1_500_000, 1_500_000]);
    expect([500_000 / 0.5, Math.round(100 * (0.7 + 500_000 / 600_000))]).toEqual([1_000_000, 153]);
    expect((5000 + 50_000) / 2).toBe(27_500);
  });
});
