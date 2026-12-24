/** Decisions with several doubts at once: combined results, the chance of a target, and probabilities revised after a report. */
import { binomialTerm } from '../stats/distribution';

/** One possible result and its probability. */
export interface Chance { p: number; x: number }

const add = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

/** All combinations of doubts that do not influence each other, with the result that `result` makes of their values. */
export function combine(doubts: readonly (readonly Chance[])[], result: (values: readonly number[]) => number): Chance[] {
  const all = doubts.reduce<{ p: number; v: number[] }[]>((sofar, d) => sofar.flatMap((s) => d.map((c) => ({ p: s.p * c.p, v: [...s.v, c.x] }))), [{ p: 1, v: [] }]);
  return all.map((s) => ({ p: s.p, x: result(s.v) }));
}

export const meanOf = (cs: readonly Chance[]): number => add(cs.map((c) => c.p * c.x));
export const varianceOfChances = (cs: readonly Chance[]): number => add(cs.map((c) => c.p * (c.x - meanOf(cs)) ** 2));
/** The chance that the result is at least `target`; a hair below counts as reaching it. */
export const chanceAtLeast = (cs: readonly Chance[], target: number): number => add(cs.filter((c) => c.x >= target - 1e-9).map((c) => c.p));

/** `prior[i]` is the chance of state i, `says[i]` the chance of the report if state i is true. */
export function revise(prior: readonly number[], says: readonly number[]): { report: number; after: number[] } {
  if (prior.length !== says.length || Math.abs(add(prior) - 1) > 1e-9) throw new RangeError('give a chance of the report for each state, and chances of the states that add up to 1');
  const joint = prior.map((p, i) => p * (says[i] as number));
  const report = add(joint);
  if (!(report > 0)) throw new RangeError('a report that never comes');
  return { report, after: joint.map((j) => j / report) };
}

/** The chance of finding k bad items in a sample of n when a share of `bad` of all items is bad. */
export const sampleChance = (n: number, k: number, bad: number): number => binomialTerm(n, bad, k);

/** Standard deviation of a sum of results that do not influence each other. */
export const deviationOfSum = (deviations: readonly number[]): number => Math.sqrt(add(deviations.map((d) => d * d)));
