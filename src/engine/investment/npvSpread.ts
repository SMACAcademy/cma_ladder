/**
 * The spread of an NPV whose yearly flows are uncertain. Every yearly standard deviation is first brought to today with
 * the factor of its year; then the years are joined according to how they move together. Nothing is rounded here.
 */
import { normalArea } from '../stats/distribution';

const add = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

/** Each yearly standard deviation in money of today. */
export function todaysSpreads(deviations: readonly number[], factors: readonly number[]): number[] {
  if (deviations.length !== factors.length) throw new RangeError('one factor for each year');
  return deviations.map((s, i) => s * (factors[i] as number));
}

/** Years that do not influence each other: root of the sum of squares. */
export const spreadIndependent = (deviations: readonly number[], factors: readonly number[]): number => Math.sqrt(add(todaysSpreads(deviations, factors).map((x) => x * x)));
/** Years that move together fully (correlation 1): plain sum. */
export const spreadLinked = (deviations: readonly number[], factors: readonly number[]): number => add(todaysSpreads(deviations, factors));
/** Two parts that do not influence each other: one open each year, one that is the same tendency in all years. */
export const joinParts = (independent: number, linked: number): number => Math.hypot(independent, linked);
/** Two years with a given correlation, both spreads in money of today. */
export const spreadOfPair = (a: number, b: number, correlation: number): number => Math.sqrt(a * a + b * b + 2 * correlation * a * b);

/** The chance that a normally spread NPV lies below `level`. */
export function chanceBelow(mean: number, deviation: number, level: number): number {
  const z = (level - mean) / deviation;
  return z >= 0 ? 0.5 + normalArea(z) : 0.5 - normalArea(-z);
}

/** One path through the years: its joint probability and its NPV. */
export interface PathEnd { p: number; x: number }
export const expectedOf = (ends: readonly PathEnd[]): number => add(ends.map((e) => e.p * e.x));
export const deviationOf = (ends: readonly PathEnd[]): number => Math.sqrt(add(ends.map((e) => e.p * (e.x - expectedOf(ends)) ** 2)));
