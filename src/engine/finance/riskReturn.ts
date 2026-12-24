/**
 * Risk and return on securities. Rates are in percent (12 means 12%), so a variance or covariance is in percent squared.
 * Probabilities add up to 1. Past returns: the caller says whether they are the whole population or a sample.
 */
import { roundTo } from '../math/round';

const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
const at = (xs: readonly number[], i: number): number => xs[i] as number;
/** Clears the noise of decimals, so that 6.000000000000001 is 6. */
const tidy = (x: number): number => roundTo(x, 9);

/** Return for one year of holding: dividend and gain on the price at the start, in percent. */
export const holdingReturn = (start: number, end: number, dividend: number): number => ((end - start + dividend) / start) * 100;

export const expected = (xs: readonly number[], p: readonly number[]): number => tidy(sum(xs.map((x, i) => x * at(p, i))));
export const covarianceOf = (xs: readonly number[], ys: readonly number[], p: readonly number[]): number => {
  const [a, b] = [expected(xs, p), expected(ys, p)];
  return tidy(sum(xs.map((x, i) => at(p, i) * (x - a) * (at(ys, i) - b))));
};
export const varianceOf = (xs: readonly number[], p: readonly number[]): number => covarianceOf(xs, xs, p);

/** Sum of the products of deviations from the two averages: over n it is a population covariance, over n − 1 a sample one. */
export const deviationProducts = (xs: readonly number[], ys: readonly number[]): number => {
  const [a, b] = [sum(xs) / xs.length, sum(ys) / ys.length];
  return tidy(sum(xs.map((x, i) => (x - a) * (at(ys, i) - b))));
};
export const pastVariance = (xs: readonly number[], sample: boolean): number => tidy(deviationProducts(xs, xs) / (xs.length - (sample ? 1 : 0)));

/** Variance of two holdings: weight of the first, the two standard deviations and their correlation. */
export const pairVariance = (w: number, a: number, b: number, r: number): number => tidy((w * a) ** 2 + ((1 - w) * b) ** 2 + 2 * w * (1 - w) * r * a * b);
export const pairRisk = (w: number, a: number, b: number, r: number): number => Math.sqrt(Math.max(0, pairVariance(w, a, b, r)));
/** Weight of the first security in the mix with the lowest risk; it may lie outside 0 to 1, which would mean selling short. */
export const leastRiskWeight = (a: number, b: number, r: number): number => {
  const cov = r * a * b;
  const under = a * a + b * b - 2 * cov;
  if (under <= 0) throw new Error('two securities that move as one have no single mix of least risk');
  return (b * b - cov) / under;
};

export const beta = (covariance: number, marketVariance: number): number => covariance / marketVariance;
export const betaFromCorrelation = (r: number, own: number, market: number): number => (r * own) / market;
export const requiredReturn = (riskFree: number, b: number, market: number): number => tidy(riskFree + b * (market - riskFree));
/** Expected less required return: above nil the security lies above the security market line and is priced too low. */
export const alpha = (expectedReturn: number, riskFree: number, b: number, market: number): number => tidy(expectedReturn - requiredReturn(riskFree, b, market));
/** Market part of a variance; the rest is the part that a wide spread removes. */
export const marketVariancePart = (b: number, marketRisk: number): number => (b * marketRisk) ** 2;
/** Return on the capital market line for a mix of the market and the risk-free security. */
export const capitalLineReturn = (riskFree: number, market: number, marketRisk: number, risk: number): number => riskFree + ((market - riskFree) / marketRisk) * risk;
