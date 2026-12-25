/**
 * N12 shared pieces: networks with two or three paths whose activities can be shortened for money, the cheapest way
 * down a day at a time (only where it is the only one, and the best of all combinations), and texts for cuts.
 */
import { leastCosts, type LeastCost } from '@/engine/operations/crashPlans';
import { crashByDays, type CrashJob, type CrashStep } from '@/engine/operations/crashing';
import { jobPaths, pathTime } from '@/engine/operations/network';
import type { Rng } from '../rng';
import { at, listed, span } from './N10.shared';

export { FINISH_START, TIMES, again, after, at, distinct, jobPath, listed, pickPlan, readJobs, span, twoMarks, type Plan } from './N10.shared';
export { crashTable, readCrash } from '../T/T25.plans';
export type { CrashJob, CrashStep };

export const SAME_EACH_DAY = 'Any whole number of days up to the limit can be saved. Each day saved on an activity costs the same.';
export const days = (n: number): string => span(n, 'days');

/** What each activity waits for: two or three paths, with steps that some of them share. */
export const NETS: readonly (readonly (readonly [string, string])[])[] = [
  [['A', ''], ['B', 'A'], ['C', 'A'], ['D', 'B'], ['E', 'C'], ['F', 'DE']],
  [['A', ''], ['B', 'A'], ['C', 'A'], ['D', 'B'], ['E', 'BC'], ['F', 'DE']],
  [['A', ''], ['B', ''], ['C', 'A'], ['D', 'AB'], ['E', 'CD']],
  [['A', ''], ['B', 'A'], ['C', 'A'], ['D', 'A'], ['E', 'BC'], ['F', 'DE']],
  [['A', ''], ['B', ''], ['C', 'A'], ['D', 'B'], ['E', 'CD'], ['F', 'E']],
];
export const THREE = [NETS[1], NETS[2], NETS[3]] as (typeof NETS)[number][];

export function drawNet(rng: Rng, nets = NETS, low = 5, high = 14): CrashJob[] {
  const net = rng.pick(nets);
  const slopes = rng.shuffle(Array.from({ length: 24 }, (_, i) => (i + 4) * 500)).slice(0, net.length);
  return net.map(([id, list], i) => {
    const time = rng.int(low, high);
    return { id, after: [...list], time, slope: at(slopes, i), most: rng.next() < 0.12 ? 0 : rng.int(1, Math.min(3, Math.floor(time / 2))) };
  });
}

export interface Way {
  steps: CrashStep[];
  /** Cheapest plan for each length, longest first: `plans[k]` is k days shorter than normal. */
  plans: LeastCost[];
}
/** The steps by hand and the best of all combinations agree at every length, and each day costs more than the one before or as much. */
export function clearWay(jobs: readonly CrashJob[]): Way | null {
  const { steps, tie } = crashByDays(jobs);
  if (tie || steps.length < 3) return null;
  const plans = leastCosts(jobs);
  if (plans.length !== steps.length + 1) return null;
  let extra = 0;
  for (const [k, s] of steps.entries()) {
    extra += s.cost;
    const p = at(plans, k + 1);
    if (p.duration !== s.duration || p.extra !== extra || (k > 0 && s.cost < at(steps, k - 1).cost)) return null;
  }
  return { steps, plans };
}

/** Paths with their lengths, longest first. */
export const pathsOf = (jobs: readonly CrashJob[]) => jobPaths(jobs).map((ids) => ({ ids, t: pathTime(jobs, ids) })).sort((a, b) => b.t - a.t);

export interface Stage {
  ids: string[];
  cost: number;
  days: number;
  /** Length after the stage. */
  duration: number;
  critical: string[][];
}
/** Days that follow each other with the same cut and the same critical paths, taken together. */
export function stagesOf(steps: readonly CrashStep[]): Stage[] {
  const out: Stage[] = [];
  for (const s of steps) {
    const last = out.at(-1);
    if (last && last.ids.join() === s.ids.join() && last.critical.length === s.critical.length) {
      last.days += 1;
      last.duration = s.duration;
    } else out.push({ ids: s.ids, cost: s.cost, days: 1, duration: s.duration, critical: s.critical });
  }
  return out;
}
/** 'B', 'B with C' */
export const cutText = (ids: readonly string[]): string => (ids.length > 1 ? `${listed(ids)} together` : ids.join(''));
