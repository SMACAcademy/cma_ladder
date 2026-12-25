import { describe, expect, it } from 'vitest';
import { DAY, DESIGN, EFFECTIVE, EVEN, FULL_ONE, GAIN, LINE, NEED, PAYS_FROM, PLAN, WIDER, pack } from '@/content/T/T03.pack';
import { templates } from '@/generators/T/T03';
import { packSuite } from './C01.suite';

describe('T03 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the lesson hold', () => {
    expect([DESIGN, EFFECTIVE, DAY.output / DESIGN, DAY.output / EFFECTIVE]).toEqual([8000, 6000, 0.675, 0.9]);
    expect([LINE.capacity, LINE.each, WIDER.capacity]).toEqual([500, [800, 500, 750], 750]);
    // 21,00,000 ÷ 500 = 4,200 and 300 batches × 2 = 600, over 4,000 × 75%.
    expect(NEED.hours).toBeCloseTo(4800, 6);
    expect([NEED.perMachine, NEED.machines]).toEqual([3000, 2]);
    expect([EVEN, FULL_ONE, PAYS_FROM, GAIN]).toEqual([[120_000, 160_000], 100_000, 180_000, 200_000]);
    // The profit of the example, output by output: one machine up to its limit, then two.
    const profit = (q: number) => q * PLAN.contribution - (q <= PLAN.upTo[0]! ? PLAN.fixed[0]! : PLAN.fixed[1]!);
    expect(profit(PLAN.demand) - profit(PLAN.upTo[0]!)).toBe(GAIN);
    expect(profit(PAYS_FROM)).toBe(profit(PLAN.upTo[0]!));
    expect(profit(170_000)).toBe(50_000);
  });
});
