/**
 * Shortening (crashing) a project: activities that can be done faster for more money, and the cost of the whole
 * project at each duration.
 *
 *   cost slope = (crash cost − normal cost) ÷ (normal time − crash time)
 *   total cost = normal cost of all activities + cost of the days saved + indirect cost per day × duration
 *
 * Whole days only. Each activity costs the same extra for every day saved, up to its limit.
 */
import { criticalPaths, schedule, type Job } from './network';

export interface CrashJob extends Job {
  /** Extra cost of each day saved. */
  slope: number;
  /** Days that can be saved: normal time − crash time. */
  most: number;
}

export function costSlope(p: { time: number; cost: number; crashTime: number; crashCost: number }): number {
  if (!(p.time > p.crashTime)) throw new RangeError('the crash time must be below the normal time');
  return (p.crashCost - p.cost) / (p.time - p.crashTime);
}

const shortened = (jobs: readonly CrashJob[], cut: readonly number[]): CrashJob[] => jobs.map((j, i) => ({ ...j, time: j.time - (cut[i] as number), most: j.most - (cut[i] as number) }));

export interface CrashPlan {
  duration: number;
  /** Extra direct cost over the normal plan. */
  extra: number;
  /** Days saved on each activity, in the order given. */
  cut: number[];
}

/** The least extra cost for every duration that can be reached, longest first. Every combination of whole days is tried. */
export function cheapestPlans(jobs: readonly CrashJob[]): CrashPlan[] {
  const best = new Map<number, CrashPlan>();
  const cut = jobs.map(() => 0);
  const walk = (i: number, extra: number): void => {
    if (i === jobs.length) {
      const { duration } = schedule(shortened(jobs, cut));
      if (extra < (best.get(duration)?.extra ?? Infinity)) best.set(duration, { duration, extra, cut: [...cut] });
      return;
    }
    const j = jobs[i] as CrashJob;
    for (let d = 0; d <= j.most; d += 1) {
      cut[i] = d;
      walk(i + 1, extra + d * j.slope);
    }
    cut[i] = 0;
  };
  walk(0, 0);
  return [...best.values()].sort((a, b) => b.duration - a.duration);
}

export interface CrashStep {
  /** Activities shortened by one day together. */
  ids: string[];
  /** Extra direct cost of this day. */
  cost: number;
  duration: number;
  /** Critical paths before the step. */
  critical: string[][];
}

/** The method by hand: a day at a time, the cheapest set of activities that shortens every critical path. Ties are reported by `tie`. */
export function crashByDays(jobs: readonly CrashJob[]): { steps: CrashStep[]; tie: boolean } {
  let now = [...jobs];
  const steps: CrashStep[] = [];
  let tie = false;
  for (;;) {
    const critical = criticalPaths(now);
    const able = now.filter((j) => j.most > 0 && critical.some((p) => p.includes(j.id)));
    const sets: { ids: string[]; cost: number }[] = [];
    for (let mask = 1; mask < 1 << able.length; mask += 1) {
      const set = able.filter((_, i) => mask & (1 << i));
      if (critical.every((p) => set.some((j) => p.includes(j.id)))) sets.push({ ids: set.map((j) => j.id), cost: set.reduce((s, j) => s + j.slope, 0) });
    }
    sets.sort((a, b) => a.cost - b.cost || a.ids.length - b.ids.length);
    const [first, second] = sets;
    if (!first) return { steps, tie };
    if (second && second.cost === first.cost) tie = true;
    now = now.map((j) => (first.ids.includes(j.id) ? { ...j, time: j.time - 1, most: j.most - 1 } : j));
    steps.push({ ids: first.ids, cost: first.cost, duration: schedule(now).duration, critical });
  }
}
