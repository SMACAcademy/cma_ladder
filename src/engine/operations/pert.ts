/**
 * PERT: activity times that are not certain, each given by an optimistic, a most likely and a pessimistic estimate.
 *
 *   expected time = (o + 4m + p) ÷ 6;     standard deviation = (p − o) ÷ 6;     variance = its square
 *
 * The length of the critical path is taken as normal, with the sums of the expected times and of the variances.
 */
import { normalArea } from '../stats/distribution';

export interface Estimate {
  optimistic: number;
  likely: number;
  pessimistic: number;
}

function check({ optimistic: o, likely: m, pessimistic: p }: Estimate): void {
  if (!(o >= 0 && o <= m && m <= p && Number.isFinite(p))) throw new RangeError(`estimates must rise from optimistic to pessimistic, got ${o}, ${m}, ${p}`);
}

export function expectedTime(e: Estimate): number {
  check(e);
  return (e.optimistic + 4 * e.likely + e.pessimistic) / 6;
}

export function variance(e: Estimate): number {
  check(e);
  return (e.pessimistic - e.optimistic) ** 2 / 36;
}

/** Mean and variance of activities done one after another, whose times do not depend on each other. */
export function pathSpread(path: readonly Estimate[]): { mean: number; variance: number; sd: number } {
  const v = path.reduce((s, e) => s + variance(e), 0);
  return { mean: path.reduce((s, e) => s + expectedTime(e), 0), variance: v, sd: Math.sqrt(v) };
}

/** The area between the mean and z, as a table with four places prints it. */
export const tableArea = (z: number): number => Math.round(normalArea(Math.abs(z)) * 1e4) / 1e4;
