import { describe, expect, it } from 'vitest';
import { CHEAP, CLAMP, COSTS, FIRST, MACHINE, OLD_SIZE, PLAIN, RHYTHM, SECOND, SIZES, THIRD, YEAR, pack } from '@/content/T/T07.pack';
import { templates } from '@/generators/T/T07';
import { packSuite } from './C01.suite';

/** Yearly cost from a day-by-day walk through one cycle: the stock at each moment, averaged by its two straight lines. */
const cost = (size: number, make: number, setUp: number) => {
  const run = size / make;
  const top = (make - PLAIN.use) * run;
  const cycle = size / PLAIN.use;
  const area = (top * run) / 2 + (top * (cycle - run)) / 2;
  return (PLAIN.days / cycle) * setUp + (area / cycle) * PLAIN.hold;
};

describe('T07 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the lesson hold', () => {
    expect([YEAR, FIRST, SECOND, THIRD]).toEqual([27_000, 3600, 4500, 2250]);
    expect(SIZES.map((_, i) => [COSTS[i]!.runs, COSTS[i]!.setUp, COSTS[i]!.hold, COSTS[i]!.total])).toEqual([[15, 36_000, 9000, 45_000], [7.5, 18_000, 18_000, 36_000], [3.75, 9000, 36_000, 45_000]]);
    expect(RHYTHM).toEqual({ runs: 6, cycle: 50, making: 18, free: 32, highest: 2880, setUp: 14_400, hold: 14_400, total: 28_800 });
    expect(OLD_SIZE.total).toBeCloseTo(29_520, 6);
    expect([CLAMP, CHEAP.total]).toEqual([600, 14_400]);
    // The size half-way between the outer two.
    expect((YEAR / 4500) * PLAIN.setUp + 2250 * PLAIN.hold).toBe(36_900);
  });

  it('no other batch is cheaper on the machine, with the old and with the new set-up', () => {
    for (let s = 500; s <= 9000; s += 50) {
      expect(cost(s, MACHINE.make, PLAIN.setUp)).toBeGreaterThanOrEqual(RHYTHM.total - 1e-6);
      expect(cost(s, MACHINE.make, CLAMP)).toBeGreaterThanOrEqual(CHEAP.total - 1e-6);
    }
    expect(cost(SECOND, MACHINE.make, PLAIN.setUp)).toBeCloseTo(RHYTHM.total, 6);
  });
});
