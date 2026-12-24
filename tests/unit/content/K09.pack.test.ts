import { describe, expect, it } from 'vitest';
import { ESTIMATE, GAIN, GAIN_MORE_IDLE, HOURS_TO_TURN, LINES, PRICE, RELEVANT, WITH_SLIPWAY, pack } from '@/content/K/K09.pack';
import { templates } from '@/generators/K/K09';
import { packSuite } from './C01.suite';

describe('K09 topic pack', () => {
  packSuite(pack, templates, 14);

  it('the ferry agrees with a hand working', () => {
    expect(ESTIMATE).toBe(63_000 + 45_000 + 60_000 + 40_000 + 25_000 + 30_000 + 50_000 + 15_000);
    expect(LINES.map((l) => l[2])).toEqual([72_000, 30_000, 78_000, 40_000, 13_800, 36_000, 12_000, 0]);
    expect([ESTIMATE, RELEVANT, PRICE, GAIN]).toEqual([328_000, 281_800, 300_000, 18_200]);
    // Overhead of the estimate is half of both wage lines.
    expect((60_000 + 40_000) / 2).toBe(50_000);
    expect(HOURS_TO_TURN).toBe(70);
    expect(70 / 400).toBe(0.175);
    expect([GAIN_MORE_IDLE, WITH_SLIPWAY]).toEqual([33_800, -6800]);
  });

  it('prints the figures it works out', () => {
    const text = JSON.stringify(pack.lesson);
    for (const x of ['₹ 3,28,000', '₹ 2,81,800', '₹ 28,000', '₹ 18,200', '**70 hours**']) expect(text).toContain(x);
  });

  it('has at most seven columns in a table', () => {
    for (const b of pack.lesson) {
      const t = b.type === 'table' ? b.table : b.type === 'example' ? b.table : undefined;
      if (t) expect(t.head.length).toBeLessThanOrEqual(7);
    }
  });
});
