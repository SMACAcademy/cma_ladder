/**
 * Two ways to allow for risk in a project: certainty equivalents, which cut the flow and discount at the risk-free
 * rate, and a risk-adjusted rate, which keeps the expected flow and raises the rate. Rates are percentages a year,
 * flows come at the end of years 1, 2, ... and nothing is rounded except factors for which `dp` asks.
 */
import { growth } from '../finance/annuity';
import { netPresentValue } from '../finance/investment';

/** The sure flows that a board takes as equal to the expected ones. */
export function sureFlows(flows: readonly number[], coefficients: readonly number[]): number[] {
  if (flows.length !== coefficients.length) throw new RangeError('one coefficient for each flow');
  return flows.map((f, i) => f * (coefficients[i] as number));
}

/** NPV by certainty equivalents. */
export const sureNpv = (riskFreePct: number, outlay: number, flows: readonly number[], coefficients: readonly number[], dp?: number): number =>
  netPresentValue(riskFreePct, outlay, sureFlows(flows, coefficients), dp);

/** The coefficient for year `n` that gives the same present value as discounting at `ratePct`: ((1 + risk-free) ÷ (1 + rate))ⁿ. */
export const matchingCoefficient = (riskFreePct: number, ratePct: number, n: number): number => growth(riskFreePct, n) / growth(ratePct, n);

/** The yearly risk-adjusted rate (percent) hidden in a coefficient for year `n`. */
export const hiddenRate = (riskFreePct: number, coefficient: number, n: number): number => ((1 + riskFreePct / 100) / coefficient ** (1 / n) - 1) * 100;

/** The coefficient for the last year at which NPV by certainty equivalents is nil; `earlier` are those of the years before. */
export function lastCoefficientAtNil(riskFreePct: number, outlay: number, flows: readonly number[], earlier: readonly number[], dp?: number): number {
  const last = flows.length - 1;
  const open = -sureNpv(riskFreePct, outlay, flows, [...earlier, 0], dp);
  const whole = sureNpv(riskFreePct, 0, flows, flows.map((_, i) => (i === last ? 1 : 0)), dp);
  return open / whole;
}

/** The beta of one trade of an all-equity group, when the beta of the group and of its other trade are known; `share` is the other trade's share of the value. */
export const otherBeta = (group: number, known: number, share: number): number => (group - share * known) / (1 - share);
