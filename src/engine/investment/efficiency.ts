/**
 * Tests of market efficiency: abnormal returns around an event, runs of rises and falls, serial correlation, a filter
 * rule, and what a price does when half-expected news arrives. Returns are in percent (1.5 means 1.5%).
 */
import { roundTo } from '../math/round';

const tidy = (x: number): number => roundTo(x, 9);
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

/** Actual return less the return that the market model gives for this day. */
export const abnormal = (actual: number, alpha: number, beta: number, market: number): number => tidy(actual - (alpha + beta * market));

/** Number of unbroken series of equal signs. Days without a change must be left out before. */
export const countRuns = (signs: readonly number[]): number => signs.reduce((n, s, i) => n + (i === 0 || s !== signs[i - 1] ? 1 : 0), 0);
/** Runs to be expected if the order of `up` rises and `down` falls is pure chance. */
export const expectedRuns = (up: number, down: number): number => tidy((2 * up * down) / (up + down) + 1);
export const runsDeviation = (up: number, down: number): number => {
  const [n, p] = [up + down, 2 * up * down];
  return Math.sqrt((p * (p - n)) / (n * n * (n - 1)));
};

/** Correlation of each change with the one before: products of neighbours ÷ sum of all squares, both from the average. */
export function serialCorrelation(changes: readonly number[]): number {
  const mean = sum(changes) / changes.length;
  const d = changes.map((x) => x - mean);
  return tidy(sum(d.slice(1).map((x, i) => x * (d[i] as number))) / sum(d.map((x) => x * x)));
}

export interface FilterTrip { buyDay: number; buy: number; sellDay: number; sell: number }
/** The first purchase and sale by a filter of `size` percent, at closing prices. Null if no full trip takes place. Days count from 1. */
export function filterTrip(closes: readonly number[], size: number): FilterTrip | null {
  let [low, buyDay, high] = [closes[0] as number, 0, 0];
  for (let i = 1; i < closes.length; i++) {
    const p = closes[i] as number;
    if (buyDay === 0) {
      if (p >= low * (1 + size / 100) - 1e-9) [buyDay, high] = [i + 1, p];
      low = Math.min(low, p);
    } else {
      if (p <= high * (1 - size / 100) + 1e-9) return { buyDay, buy: closes[buyDay - 1] as number, sellDay: i + 1, sell: p };
      high = Math.max(high, p);
    }
  }
  return null;
}

/** Price after an event that the market had thought `chance` percent likely; `worth` is its value for one share. */
export const priceAfterNews = (price: number, worth: number, chance: number, happens: boolean): number => tidy(price + (happens ? worth * (1 - chance / 100) : (-worth * chance) / 100));

/** Average ÷ (standard deviation ÷ root of n): how many standard errors an average lies away from nil. */
export const tValue = (average: number, deviation: number, n: number): number => average / (deviation / Math.sqrt(n));
