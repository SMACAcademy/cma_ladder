import { describe, expect, it } from 'vitest';
import { centredAverages, fitLine, forecastErrors, movingAverage, onLine, seasonalRelatives, smooth, weightedAverage } from '@/engine/operations/forecast';

describe('forecasts of demand', () => {
  it('averages', () => {
    expect(movingAverage([10, 20, 30, 44], 3)).toBeCloseTo(94 / 3, 9);
    expect(weightedAverage([30, 40, 50], [1, 3, 6])).toBe(45);
    expect(() => movingAverage([1, 2], 3)).toThrow(RangeError);
    expect(() => weightedAverage([1, 2], [1])).toThrow(RangeError);
  });
  it('smooths', () => {
    expect(smooth(100, [120, 90], 0.5)).toEqual([100, 110, 100]);
    // The same as weights that fade: α, α(1 − α), and the rest on the first forecast.
    expect(smooth(200, [230, 180, 260], 0.2).at(-1)).toBeCloseTo(0.2 * 260 + 0.16 * 180 + 0.128 * 230 + 0.512 * 200, 9);
    expect(() => smooth(1, [1], 0)).toThrow(RangeError);
  });
  it('fits the line of least squares', () => {
    const line = fitLine([1, 2, 3, 4], [3, 5, 4, 8]);
    expect(line.a).toBeCloseTo(1.5, 9);
    expect(line.b).toBeCloseTo(1.4, 9);
    expect(onLine(line, 5)).toBeCloseTo(8.5, 9);
    // No other line nearby has a smaller sum of squares.
    const miss = (a: number, b: number) => [3, 5, 4, 8].reduce((s, y, i) => s + (y - a - b * (i + 1)) ** 2, 0);
    for (const [da, db] of [[0.1, 0], [-0.1, 0], [0, 0.05], [0, -0.05], [0.1, -0.05]] as const) expect(miss(1.5 + da, 1.4 + db)).toBeGreaterThan(miss(1.5, 1.4));
    expect(() => fitLine([2, 2], [1, 3])).toThrow(RangeError);
  });
  it('finds the seasons', () => {
    const r = seasonalRelatives([[80, 120, 110, 90], [100, 140, 90, 70]]);
    expect(r.map((x) => Math.round(x * 1000))).toEqual([900, 1300, 1000, 800]);
    expect(r.reduce((a, b) => a + b, 0)).toBeCloseTo(4, 9);
    expect(centredAverages([10, 20, 30, 40, 50, 60])).toEqual([null, null, 30, 40, null, null]);
    expect(centredAverages([8, 12, 20, 16, 12, 4])[2]).toBe((4 + 12 + 20 + 16 + 6) / 4);
  });
  it('measures errors', () => {
    expect(forecastErrors([100, 90, 120], [95, 100, 110])).toEqual({ errors: [5, -10, 10], bias: 5 / 3, mad: 25 / 3 });
  });
});
