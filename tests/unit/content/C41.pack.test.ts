import { describe, expect, it } from 'vitest';
import { V, pack } from '@/content/C/C41.pack';
import { templates } from '@/generators/C/C41';
import { packSuite } from './C01.suite';

describe('C41 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example agrees with a hand working', () => {
    // 30 workers × 8 hours: 240 a day at ₹ 40, so ₹ 9,600 a day. A toy bears ₹ 120.
    expect(V).toEqual({
      budget: 240_000, absorbed: 1870 * 120, cost: 224_400 - 246_000, expenditure: -6000, volume: -130 * 120,
      efficiency: 110 * 40, capacity: 5500 * 40 - 24 * 9600, calendar: -9600,
    });
    expect(V.efficiency + V.capacity + V.calendar).toBe(V.volume);
    expect(240_000 * (0.935 - 1)).toBeCloseTo(V.volume, 6);
  });
});
