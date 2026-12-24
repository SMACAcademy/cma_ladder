import { describe, expect, it } from 'vitest';
import { LOT, NEED, PLANS, pack, planOf } from '@/content/F/F25.pack';
import { templates } from '@/generators/F/F25';
import { packSuite } from './C01.suite';

describe('F25 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the lesson', () => {
    expect(LOT).toBe(500);
    expect(500 * 500 * 48).toBe(2 * NEED * 500);
    const [now, offer] = PLANS;
    expect([now.ordering, now.carrying, now.total, now.money]).toEqual([24 * 500, 250 * 48, 3_600_000 + 24_000, 75_000]);
    expect([offer.buying, offer.ordering, offer.carrying, offer.money]).toEqual([3_564_000, 3000, 47_640, 297_000]);
    expect(now.total - offer.total).toBe(36_000 + 9000 - 35_640);
    // The lesson check: half a percent off.
    const half = planOf(2000, 298.5);
    expect(half.ordering + half.carrying).toBe(50_820);
    expect(half.total - now.total).toBe(8820);
    // Lots a fifth above the best size.
    expect((1.2 + 1 / 1.2) / 2).toBeLessThan(1.02);
  });
});
