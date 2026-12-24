/**
 * Decisions on top of the assignment problem: the shortest round trip by barring the legs of small rounds, and crews
 * that fly out with one flight and home with another.
 */
import { best, roundsOf, type Costs, type Plan, type Table } from './assignment';

const get = <T,>(xs: readonly T[], i: number): T => xs[i] as T;
export type Leg = readonly [from: number, to: number];

export const bar = (t: Costs, legs: readonly Leg[]): Table => t.map((r, i) => r.map((x, j) => (legs.some(([a, b]) => a === i && b === j) ? null : x)));

export interface Branch {
  /** The legs that may not be used in this branch. */
  barred: Leg[];
  /** The lowest total of an assignment; no round trip of this branch is shorter. Infinity if there is none. */
  total: number;
  plan: Plan;
  rounds: number[][];
  /** Another assignment has the same total. */
  tie: boolean;
  /** 'round': one round through all towns. 'dropped': a round that is at least as short is known. 'split': its smallest round was barred leg by leg. */
  end: 'round' | 'dropped' | 'split' | 'none';
}
function solve(t: Costs, barred: Leg[]): Omit<Branch, 'end'> {
  const b = best(bar(t, barred));
  const plan = get(b.plans, 0) ?? [];
  return Number.isFinite(b.total) ? { barred, total: b.total, plan, rounds: roundsOf(plan), tie: b.plans.length > 1 } : { barred, total: Infinity, plan: [], rounds: [], tie: false };
}
export const legsOf = (round: readonly number[]): Leg[] => round.map((x, i): Leg => [x, get(round, (i + 1) % round.length)]);
/** The round with the fewest towns; the first one if two are equally small. */
export const smallest = (rounds: readonly number[][]): number[] => get([...rounds].sort((a, b) => a.length - b.length), 0);

/**
 * All branches in the order of work. Every round trip misses at least one leg of a small round, so barring them one
 * after the other loses no round trip. The branches with the lowest totals come first on each level.
 */
export function byBranches(t: Costs): { branches: Branch[]; round: number[]; total: number } {
  const branches: Branch[] = [];
  let [round, total]: [number[], number] = [[], Infinity];
  let level = [solve(t, [])];
  while (level.length > 0) {
    const next: Omit<Branch, 'end'>[] = [];
    // Single rounds first: they decide which other branches can be dropped.
    for (const b of level) if (b.rounds.length === 1 && b.total < total) [round, total] = [get(b.rounds, 0), b.total];
    for (const b of level) {
      const end = b.total === Infinity ? 'none' : b.rounds.length === 1 ? 'round' : b.total >= total ? 'dropped' : 'split';
      branches.push({ ...b, end });
      if (end === 'split') next.push(...legsOf(smallest(b.rounds)).map((leg) => solve(t, [...b.barred, leg])));
    }
    level = next;
  }
  return { branches, round, total };
}

export interface Flight {
  /** Minutes after midnight. */
  leaves: number;
  lands: number;
}
const DAY = 1440;
/** Minutes from landing to the first departure of the daily flight that leaves the crew its rest. */
export function waitFor(lands: number, leaves: number, rest: number): number {
  const w = (((leaves - lands) % DAY) + DAY) % DAY;
  return w >= rest ? w : w + DAY;
}
/**
 * Flight i goes from X to Y, flight j from Y to X. A crew at home in X takes i first and waits in Y; one at home in Y
 * takes j first and waits in X. The shorter wait counts.
 */
export function crewPairs(out: readonly Flight[], back: readonly Flight[], rest: number): { inY: number[][]; inX: number[][]; least: number[][] } {
  const inY = out.map((i) => back.map((j) => waitFor(i.lands, j.leaves, rest)));
  const inX = out.map((i) => back.map((j) => waitFor(j.lands, i.leaves, rest)));
  return { inY, inX, least: inY.map((r, i) => r.map((x, j) => Math.min(x, get(get(inX, i), j)))) };
}
