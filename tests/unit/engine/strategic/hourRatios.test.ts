import { describe, expect, it } from 'vitest';
import { hourRatios, jointEfficiency } from '@/engine/strategic/hourRatios';

describe('ratios from hours', () => {
  it('works a month with a lost day by hand', () => {
    const r = hourRatios({ maximum: 12_500, budgeted: 10_000, possible: 9600, worked: 9120, standard: 9576 });
    expect(r).toEqual({ usage: 80, calendar: 96, capacity: 95, efficiency: 105, activity: 95.76 });
  });
  it('multiplies up to the activity ratio', () => {
    for (const [possible, worked, standard] of [[9000, 9900, 8800], [10_400, 7000, 9100], [10_000, 12_000, 6000]] as const) {
      const r = hourRatios({ budgeted: 10_000, possible, worked, standard });
      expect((r.calendar * r.capacity * r.efficiency) / 1e4).toBeCloseTo(r.activity, 9);
    }
  });
  it('leaves the calendar at 100 when the days are those of the budget', () => {
    expect(hourRatios({ budgeted: 8000, worked: 7200, standard: 7560 })).toEqual({ usage: 100, calendar: 100, capacity: 90, efficiency: 105, activity: 94.5 });
  });
  it('weights the shops by their hours', () => {
    expect(jointEfficiency([{ worked: 3000, standard: 3300 }, { worked: 1000, standard: 700 }])).toBe(100);
  });
  it('refuses hours that make no sense', () => {
    expect(() => hourRatios({ budgeted: 0, worked: 1, standard: 1 })).toThrow(RangeError);
    expect(() => hourRatios({ budgeted: 1, worked: 1, standard: -1 })).toThrow(RangeError);
    expect(() => jointEfficiency([])).toThrow(RangeError);
  });
});
