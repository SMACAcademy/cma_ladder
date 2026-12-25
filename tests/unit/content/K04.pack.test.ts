import { describe, expect, it } from 'vitest';
import { BEST, CASH, FREE, LEVEL_COSTS, TIME, WORK, pack } from '@/content/K/K04.pack';
import { templates } from '@/generators/K/K04';
import { packSuite } from './C01.suite';

describe('K04 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the order redrawn', () => {
    expect(TIME).toEqual([54, 24]);
    expect(WORK[0]).toBeCloseTo(15_000, 6);
    expect(WORK[1]).toBeCloseTo(6250, 6);
    expect([FREE, FREE * 1750, 1750 * 300]).toEqual([5, 8750, 525_000]);
    expect([5 * 525_000 - 600_000, CASH]).toEqual([2_025_000, 975_000]);
  });

  it('the lunch boxes', () => {
    expect(LEVEL_COSTS).toEqual([375_000, 240_000, 215_000, 240_000]);
    expect(BEST).toBe(2);
    expect([300 * 150, 100 * 200, 800 * 150 + 250 * 200, 215_000 - 170_000 - 30_000]).toEqual([45_000, 20_000, 170_000, 15_000]);
    expect(JSON.stringify(pack)).toContain('1,65,000 + 50,000 = **₹ 2,15,000**');
  });

  it('the figures of cards and questions', () => {
    expect([1 / 0.8, 720_000 / 90, 9 * 100, Math.sqrt(9) * 100]).toEqual([1.25, 8000, 900, 300]);
    expect([20 * 90, 40 * 50, 1 + 9 + 3]).toEqual([1800, 2000, 13]);
    expect((10_000 * 1800 * 36 * 0.1) / 360).toBeCloseTo(180_000, 6);
    expect(180_000 + 150_000 - 300_000).toBe(30_000);
  });
});
