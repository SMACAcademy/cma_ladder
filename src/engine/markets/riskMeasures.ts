/**
 * Measures of financial risk: value at risk by the normal method and from past results, its scaling and its sum over two
 * positions, the average loss beyond it, and the expected loss of a loan. Losses are positive figures. Rates are in percent.
 */
const at = (xs: readonly number[], i: number): number => xs[i] as number;

/** Value at risk by the normal method. `mean` is the expected return of the period; over a day it is taken as nil. */
export const normalVar = (value: number, deviation: number, z: number, mean = 0): number => (value * (z * deviation - mean)) / 100;
/** From one length of time to another, if the days are unrelated and alike. */
export const overDays = (oneDay: number, days: number): number => oneDay * Math.sqrt(days);
/** Two positions with a correlation, both held. A short position enters with a minus sign. */
export const together = (a: number, b: number, correlation: number): number => Math.sqrt(Math.max(0, a * a + b * b + 2 * correlation * a * b));

/** The loss that was exceeded in exactly `beyond` of the listed results. */
export function historicalVar(results: readonly number[], beyond: number): number {
  const losses = results.map((r) => -r).sort((x, y) => y - x);
  if (beyond < 0 || beyond >= losses.length) throw new Error('the list is too short for this level');
  return at(losses, beyond);
}
/** Average of the results that are worse than the value at risk (expected shortfall). */
export function averageBeyond(results: readonly number[], beyond: number): number {
  const losses = results.map((r) => -r).sort((x, y) => y - x).slice(0, beyond);
  return losses.reduce((a, b) => a + b, 0) / losses.length;
}

/** Exposure at default × chance of default × part that is lost. The chance and the part are in percent. */
export const expectedLoss = (exposure: number, chance: number, lost: number): number => (exposure * chance * lost) / 10_000;
/** Part of an exposure that is lost if security of a given worth is sold at a cost (percent of its price). */
export const partLost = (exposure: number, security: number, cost: number): number => (Math.max(0, exposure - security * (1 - cost / 100)) / exposure) * 100;
