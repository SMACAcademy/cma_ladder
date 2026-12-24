/**
 * Runs of a Monte Carlo simulation of a project: what the results say together. The draws themselves are in
 * `engine/operations/simulation`. NPVs may be negative. Nothing is rounded, except the factors, which have three decimals
 * as in printed tables.
 */
import { annuityFactor, pvFactor } from '../finance/investment';
import { drawn } from '../operations/simulation';
import { mean } from '../stats/averages';
import { standardDeviation } from '../stats/dispersion';
import { areaBelow } from './realOptions';

/** A level cash flow for the life of the run. */
export const levelRun = (outlay: number, cash: number, years: number, ratePct: number): number => cash * annuityFactor(ratePct, years, 3) - outlay;
/** One cash flow for each year. */
export const yearsRun = (outlay: number, flows: readonly number[], ratePct: number): number => flows.reduce((s, f, i) => s + f * pvFactor(ratePct, i + 1, 3), -outlay);
/** Level cash before tax; the outlay is written off in equal parts over the life. */
export const taxedRun = (outlay: number, cash: number, years: number, ratePct: number, taxPct: number): number => levelRun(outlay, cash - ((cash - outlay / years) * taxPct) / 100, years, ratePct);

export interface Picture {
  mean: number;
  /** Standard deviation: all runs in the divisor, or one less if `sample`. */
  spread: number;
  /** Spread for each rupee of the mean. */
  relative: number;
  /** Share of the runs with an NPV below nil, in per cent. */
  losses: number;
}
export function picture(npvs: readonly number[], sample = false): Picture {
  const [m, s] = [mean(npvs), standardDeviation(npvs, !sample)];
  return { mean: m, spread: s, relative: s / m, losses: (100 * npvs.filter((x) => x < 0).length) / npvs.length };
}
/** Average of the runs that lose money, as a positive sum. */
export const lossWhenItLoses = (npvs: readonly number[]): number => -mean(npvs.filter((x) => x < 0));
/** The result that a given share of the runs reach or beat. */
export function reachedBy(npvs: readonly number[], sharePct: number): number {
  const below = npvs.length * (1 - sharePct / 100);
  if (Math.abs(below - Math.round(below)) > 1e-9) throw new RangeError(`${sharePct}% of ${npvs.length} runs is no whole number`);
  return [...npvs].sort((a, b) => a - b)[Math.round(below)] as number;
}
/** Chance, in per cent, that a normal result lies below `limit`. */
export const chanceBelow = (limit: number, average: number, spread: number): number => 100 * areaBelow((limit - average) / spread);

/** The second factor is drawn from the row of chances that belongs to the value of the first. */
export function linkedDraw(first: { values: readonly number[]; chances: readonly number[]; number: number }, second: { values: readonly number[]; chances: readonly (readonly number[])[]; number: number }): [number, number] {
  const [a] = drawn(first.values, first.chances, [first.number]) as [number];
  const [b] = drawn(second.values, second.chances[first.values.indexOf(a)] as readonly number[], [second.number]) as [number];
  return [a, b];
}
