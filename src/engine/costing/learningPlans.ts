/**
 * Plans on a learning curve (cumulative average time model): the rate behind any two records, learning that ends at a unit,
 * a team that falls back after a break, and teams that learn apart. Rates in per cent. Pure functions; the caller rounds.
 */
import { extraTime, totalTime } from './learning';

const above = (name: string, x: number, least = 0): number => {
  if (!Number.isFinite(x) || x <= least) throw new RangeError(`${name} must be above ${least}, got ${x}`);
  return x;
};

/** The learning rate that leads from one cumulative average to a later one, for any two numbers of units. */
export function rateBetween(units: number, average: number, later: number, laterAverage: number): number {
  const doublings = Math.log2(above('later units', later, above('units', units)) / units);
  return 100 * (above('later average', laterAverage) / above('average', average)) ** (1 / doublings);
}

/** Time of the unit with this number: total for all up to it, less total for those before it. */
export const unitTime = (first: number, unit: number, rate: number): number => (unit === 1 ? first : extraTime(first, unit - 1, 1, rate));

/** Hours for `more` units after `made`, when no one gets quicker after unit `end`: each later unit takes the time of that one. */
export function untilPlateau(plan: { first: number; rate: number; made: number; more: number; end: number }): number {
  const { first, rate, made, more, end } = plan;
  const all = made + above('more units', more);
  const upTo = (n: number) => (n === 0 ? 0 : totalTime(first, Math.min(n, end), rate) + Math.max(0, n - end) * unitTime(first, end, rate));
  return upTo(all) - upTo(made);
}

/** Hours for `more` units when the team works as if it had made only `keeps` before. Nothing kept means a start at unit 1. */
export const afterBreak = (first: number, keeps: number, more: number, rate: number): number => extraTime(first, keeps, more, rate);

/** Hours of an order that is split among teams, each with the units that it has made before. */
export const apart = (first: number, rate: number, teams: readonly { made: number; more: number }[]): number =>
  teams.reduce((t, x) => t + (x.more === 0 ? 0 : extraTime(first, x.made, x.more, rate)), 0);
