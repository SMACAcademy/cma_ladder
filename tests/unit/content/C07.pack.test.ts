import { describe, expect, it } from 'vitest';
import { AT_EOQ, AT_OFFER, LEVELS, LOT, pack } from '@/content/C/C07.pack';
import { templates } from '@/generators/C/C07';
import { packSuite } from './C01.suite';

describe('C07 topic pack', () => {
  packSuite(pack, templates, 15);

  it('every question carries the 2 marks of an Intermediate question', () => {
    const checks = pack.lesson.flatMap((b) => (b.type === 'check' ? [b.question] : []));
    expect([...pack.handwritten, ...checks].every((q) => q.marks === 2)).toBe(true);
  });

  it('the worked examples agree with a hand working', () => {
    // 2 x 12,000 x 90 / 6 = 3,60,000, root 600; 20 orders x 90 = 1,800; 300 x 6 = 1,800.
    expect(LOT).toBe(600);
    expect(AT_EOQ).toEqual({ orders: 20, purchase: 600_000, ordering: 1800, carrying: 1800, total: 603_600 });
    // 12,000 x 49 = 5,88,000; 6 orders 540; 1,000 x 49 x 12% = 5,880.
    expect(AT_OFFER).toEqual({ orders: 6, purchase: 588_000, ordering: 540, carrying: 5880, total: 594_420 });
    // 60 x 8 = 480; 480 - 240 = 240; 480 + 600 - 80 = 1,000; 620.
    expect(LEVELS).toEqual({ reorder: 480, minimum: 240, maximum: 1000, average: 620 });
    expect(JSON.stringify(pack.lesson)).toContain('₹ 9,180');
  });
});
