import { describe, expect, it } from 'vitest';
import { CABINET, FIXED, FOR_RETURN, FULL, GIVEN_UP, LEAST, MC, MOST, PRICES, RETURN_AT_8000, SHARED, contribution, pack } from '@/content/K/K14.pack';
import { templates } from '@/generators/K/K14';
import { packSuite } from './C01.suite';

describe('K14 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example holds', () => {
    expect([MC, FULL, FIXED]).toEqual([640, 900, 2_600_000]);
    expect([FOR_RETURN, SHARED, MOST]).toEqual([1030, 1080, 900]);
    expect(PRICES.map(([, p]) => (p - 640) * 4000)).toEqual([0, 640_000, 1_040_000, 1_280_000, 1_560_000, 1_760_000]);
    expect(PRICES.filter(([, p]) => p > MOST)).toHaveLength(3);
    expect(contribution(CABINET.capacity)).toEqual([2_300_000, 2_800_000, 2_880_000, 2_700_000]);
    expect(contribution(6000)).toEqual([2_300_000, 2_400_000, 2_160_000, 1_800_000]);
    expect([GIVEN_UP, LEAST]).toEqual([480_000, 760]);
    expect([(MOST - LEAST) * 4000, (MOST + LEAST) / 2]).toEqual([560_000, 830]);
    // The slip in the why block: 2,000 lost sales at the old margin.
    expect(640 + (2000 * 360) / 4000).toBe(820);
    expect(RETURN_AT_8000).toBe(8);
    expect(((1080 - 640) / 640) * 100).toBe(68.75);
    expect(200_000 / 5 + 0.12 * 200_000).toBe(64_000);
  });

  it('the hand-written figures hold', () => {
    expect(300 + (6000 * 200 - 4000 * 240) / 2000).toBe(420);
    expect(300 + (200 * 300) / 1000 - 330).toBe(30);
    // On actual cost the profit is 170, shared 330 to 700.
    expect((170 * 330) / 1030).toBeCloseTo(54.47, 2);
    expect(490 - (500 - 15)).toBe(5);
  });
});
