import { describe, expect, it } from 'vitest';
import { expectedTime, pathSpread, tableArea, variance } from '@/engine/operations/pert';

const est = (optimistic: number, likely: number, pessimistic: number) => ({ optimistic, likely, pessimistic });

describe('PERT', () => {
  it('weighs the three estimates', () => {
    expect(expectedTime(est(4, 7, 16))).toBe(8);
    expect(variance(est(4, 7, 16))).toBe(4);
    expect(() => expectedTime(est(5, 4, 9))).toThrow(RangeError);
  });
  it('adds means and variances, not standard deviations', () => {
    expect(pathSpread([est(4, 7, 16), est(2, 5, 8), est(6, 12, 18)])).toEqual({ mean: 25, variance: 9, sd: 3 });
  });
  it('gives the areas of the usual table', () => {
    const TABLE = { 0: 0, 0.25: 0.0987, 0.5: 0.1915, 0.67: 0.2486, 0.75: 0.2734, 0.85: 0.3023, 1: 0.3413, 1.25: 0.3944, 1.28: 0.3997, 1.5: 0.4332, 1.64: 0.4495, 1.75: 0.4599, 1.96: 0.475, 2: 0.4772, 2.25: 0.4878, 2.33: 0.4901, 2.5: 0.4938, 2.75: 0.497, 3: 0.4987 };
    for (const [z, area] of Object.entries(TABLE)) expect(tableArea(Number(z)), z).toBe(area);
    expect(tableArea(-1)).toBe(0.3413);
  });
});
