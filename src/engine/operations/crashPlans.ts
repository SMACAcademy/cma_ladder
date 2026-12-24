/**
 * Crashing in larger networks: the cheapest plan for every length from all combinations of days, the sets of
 * activities that cut through several critical paths at once, and the way back from a project crashed in full.
 *
 * Whole days only; each day saved on an activity costs the same, up to its limit.
 */
import type { CrashJob } from './crashing';
import { jobPaths } from './network';

export interface LeastCost {
  duration: number;
  /** Least extra direct cost over the normal plan for just this length. */
  extra: number;
  /** Days saved on each activity, in the order given. */
  cut: number[];
  /** Number of plans with this cost and length. */
  ways: number;
}

/** Which activities each path holds, by their place in the list. */
const placesOf = (jobs: readonly CrashJob[]): number[][] => jobPaths(jobs).map((p) => p.map((id) => jobs.findIndex((j) => j.id === id)));
const total = (xs: readonly number[]) => xs.reduce((a, x) => a + x, 0);

/** Every combination of whole days is tried; longest first. */
export function leastCosts(jobs: readonly CrashJob[]): LeastCost[] {
  const paths = placesOf(jobs);
  const best = new Map<number, LeastCost>();
  const cut = jobs.map(() => 0);
  const walk = (i: number, extra: number): void => {
    const j = jobs[i];
    if (!j) {
      const duration = Math.max(...paths.map((p) => total(p.map((k) => (jobs[k] as CrashJob).time - (cut[k] as number)))));
      const old = best.get(duration);
      if (!old || extra < old.extra) best.set(duration, { duration, extra, cut: [...cut], ways: 1 });
      else if (extra === old.extra) old.ways += 1;
      return;
    }
    for (let d = 0; d <= j.most; d += 1) {
      cut[i] = d;
      walk(i + 1, extra + d * j.slope);
    }
    cut[i] = 0;
  };
  walk(0, 0);
  return [...best.values()].sort((a, b) => b.duration - a.duration);
}

export interface CutSet {
  ids: string[];
  cost: number;
}
/** Sets of activities that take a day off every one of the paths, none with an activity too many; cheapest first. */
export function cutSets(paths: readonly (readonly string[])[], slopes: Readonly<Record<string, number>>): CutSet[] {
  const ids = Object.keys(slopes);
  const hits = (set: readonly string[]) => paths.every((p) => set.some((id) => p.includes(id)));
  const out: CutSet[] = [];
  for (let mask = 1; mask < 1 << ids.length; mask += 1) {
    const set = ids.filter((_, i) => mask & (1 << i));
    if (hits(set) && set.every((id) => !hits(set.filter((x) => x !== id)))) out.push({ ids: set, cost: total(set.map((id) => slopes[id] as number)) });
  }
  return out.sort((a, b) => a.cost - b.cost || a.ids.length - b.ids.length);
}

/** Total float of each activity when the project takes `times`, in the order given. */
export function floatsWith(jobs: readonly CrashJob[], times: readonly number[]): number[] {
  const lengths = placesOf(jobs).map((p) => ({ p, t: total(p.map((k) => times[k] as number)) }));
  const end = Math.max(...lengths.map((x) => x.t));
  return jobs.map((_, i) => end - Math.max(...lengths.filter((x) => x.p.includes(i)).map((x) => x.t)));
}

export interface BackStep {
  id: string;
  /** Float that the activity has before the step. */
  float: number;
  days: number;
  saved: number;
}
/** From the project crashed in full: days are given back to the dearest activity that has float, without a longer project. */
export function giveBack(jobs: readonly CrashJob[]): { steps: BackStep[]; cut: number[]; extra: number } {
  const cut = jobs.map((j) => j.most);
  const steps: BackStep[] = [];
  for (;;) {
    const floats = floatsWith(jobs, jobs.map((j, i) => j.time - (cut[i] as number)));
    let pick = -1;
    jobs.forEach((j, i) => {
      if ((cut[i] as number) > 0 && (floats[i] as number) > 0 && (pick < 0 || j.slope > (jobs[pick] as CrashJob).slope)) pick = i;
    });
    if (pick < 0) return { steps, cut, extra: total(jobs.map((j, i) => j.slope * (cut[i] as number))) };
    const [j, float] = [jobs[pick] as CrashJob, floats[pick] as number];
    const days = Math.min(float, cut[pick] as number);
    cut[pick] = (cut[pick] as number) - days;
    steps.push({ id: j.id, float, days, saved: days * j.slope });
  }
}
