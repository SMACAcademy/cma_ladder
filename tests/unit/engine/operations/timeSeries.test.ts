import { describe, expect, it } from 'vitest';
import { fitLine, onLine } from '@/engine/operations/forecast';
import { codedTime, errorSizes, halfAverages, levelToHundred, levelToNil, lineForParts, linkChain, seasonMeans, shiftOrigin } from '@/engine/operations/timeSeries';

describe('time series', () => {
  it('coded time adds to nil and gives the same trend as plain time', () => {
    expect(codedTime(5)).toEqual([-2, -1, 0, 1, 2]);
    expect(codedTime(6)).toEqual([-5, -3, -1, 1, 3, 5]);
    const ys = [12, 15, 14, 19, 21, 24];
    const [coded, plain] = [fitLine(codedTime(6), ys), fitLine([1, 2, 3, 4, 5, 6], ys)];
    expect(onLine(coded, 9)).toBeCloseTo(onLine(plain, 8), 9);
    expect(2 * coded.b).toBeCloseTo(plain.b, 9);
    expect(() => codedTime(1)).toThrow();
  });
  it('a line keeps its values when the origin moves', () => {
    const line = { a: 40, b: 3 };
    expect(onLine(shiftOrigin(line, 5), 2)).toBe(onLine(line, 7));
  });
  it('the four quarters of a yearly line add to the yearly value', () => {
    const line = { a: 480, b: 32 };
    const q = lineForParts(line, 4);
    for (const year of [0, 1, 3]) {
      const quarters = [-1.5, -0.5, 0.5, 1.5].map((k) => onLine(q, 4 * year + k));
      expect(quarters.reduce((a, b) => a + b, 0)).toBeCloseTo(onLine(line, year), 9);
    }
    expect(() => lineForParts(line, 1)).toThrow();
  });
  it('half averages: even and odd numbers of years', () => {
    expect(halfAverages([10, 12, 14, 16])).toEqual({ first: 11, second: 15, rise: 2, apart: 2 });
    expect(halfAverages([10, 12, 99, 16, 18])).toEqual({ first: 11, second: 17, rise: 2, apart: 3 });
    expect(() => halfAverages([1, 2, 3])).toThrow();
  });
  it('seasonal figures are levelled', () => {
    expect(seasonMeans([[null, 4], [6, 8], [10, null]])).toEqual([8, 6]);
    expect(levelToNil([5, -3, 4, -2])).toEqual([4, -4, 3, -3]);
    expect(levelToHundred([90, 110, 120, 80])).toEqual([90, 110, 120, 80]);
    expect(() => seasonMeans([[1, null], [2, null]])).toThrow();
    expect(() => seasonMeans([[1, 2], [2]])).toThrow();
  });
  it('the chain closes when each season is the same share of the one before', () => {
    // Seasons 80, 100, 120, 100 without any trend: the chain comes back to 100.
    const flat = linkChain([80, 125, 120, (100 / 120) * 100]);
    expect(flat.second).toBeCloseTo(100, 9);
    flat.indices.forEach((x, i) => expect(x).toBeCloseTo([80, 100, 120, 100][i]!, 9));
    // With a trend, the drift is spread over the seasons and the indices still average 100.
    const c = linkChain([90, 120, 110, 100]);
    expect(c.chain).toEqual([100, 120, 132, 132]);
    expect(c.second).toBeCloseTo(118.8, 9);
    expect(c.corrected[3]).toBeCloseTo(132 - 3 * 4.7, 9);
    expect(c.indices.reduce((a, b) => a + b, 0)).toBeCloseTo(400, 9);
    expect(() => linkChain([100])).toThrow();
  });
  it('sizes of errors', () => {
    expect(errorSizes([100, 200], [90, 220])).toEqual({ bias: -5, mad: 15, mse: 250, mape: 10 });
    expect(() => errorSizes([], [])).toThrow();
  });
});
