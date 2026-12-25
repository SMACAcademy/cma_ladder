import { describe, expect, it } from 'vitest';
import { abnormal, countRuns, expectedRuns, filterTrip, priceAfterNews, runsDeviation, serialCorrelation, tValue } from '@/engine/investment/efficiency';

describe('tests of market efficiency', () => {
  it('takes the return of the market model off', () => {
    expect(abnormal(4, 0.1, 1.2, 2)).toBe(1.5);
    expect(abnormal(-1, 0, 0.5, -4)).toBe(1);
  });
  it('counts runs and knows how many chance would give', () => {
    expect(countRuns([1, 1, -1, -1, -1, 1, -1])).toBe(4);
    expect(countRuns([1])).toBe(1);
    // All orders of 2 rises and 2 falls: ++--, +-+-, +--+, -++-, -+-+, --++ have 2, 4, 3, 3, 4, 2 runs.
    const all = [2, 4, 3, 3, 4, 2];
    expect(expectedRuns(2, 2)).toBe(3);
    expect(runsDeviation(2, 2)).toBeCloseTo(Math.sqrt(all.reduce((s, x) => s + (x - 3) ** 2, 0) / 6), 9);
  });
  it('finds serial correlation', () => {
    // Products 2×(−1), (−1)×(−2), (−2)×1 add to −2; squares 4 + 1 + 4 + 1 = 10.
    expect(serialCorrelation([2, -1, -2, 1])).toBeCloseTo(-0.2, 9);
    expect(serialCorrelation([5, 2, 1, 4])).toBeCloseTo(-0.2, 9);
  });
  it('follows a filter from low to purchase and from high to sale', () => {
    expect(filterTrip([100, 96, 98, 101, 110, 106, 104], 5)).toEqual({ buyDay: 4, buy: 101, sellDay: 7, sell: 104 });
    expect(filterTrip([100, 102, 101], 5)).toBeNull();
    // 5% below 105 is 99.75, so a close of 100 is not yet a sale.
    expect(filterTrip([100, 105, 100], 5)).toBeNull();
  });
  it('moves a price by the surprise only', () => {
    expect(priceAfterNews(200, 10, 60, true)).toBe(204);
    expect(priceAfterNews(200, 10, 60, false)).toBe(194);
    expect(0.6 * 204 + 0.4 * 194).toBeCloseTo(200, 9);
  });
  it('sets an average against its standard error', () => {
    expect(tValue(0.9, 3, 25)).toBeCloseTo(1.5, 9);
  });
});
