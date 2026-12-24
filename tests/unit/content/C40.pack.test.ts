import { describe, expect, it } from 'vitest';
import { MONTH, V, pack } from '@/content/C/C40.pack';
import { templates } from '@/generators/C/C40';
import { packSuite } from './C01.suite';

describe('C40 topic pack', () => {
  packSuite(pack, templates, 14);

  it('the worked example agrees with a hand working', () => {
    // 60,000 for 4,000 hours is 15 an hour; 900 fans are worth 3,600 hours.
    expect(V).toEqual({ cost: 54_000 - 59_100, expenditure: 56_250 - 59_100, efficiency: 54_000 - 56_250 });
    // The other routes in the lesson: ratio, percentages of the budget, labour.
    expect(56_250 * (3600 / 3750 - 1)).toBeCloseTo(V.efficiency, 6);
    expect(60_000 * (0.9 - 0.9375)).toBeCloseTo(V.efficiency, 6);
    expect((-13_500 / MONTH.wage) * 15).toBe(V.efficiency);
  });
});
