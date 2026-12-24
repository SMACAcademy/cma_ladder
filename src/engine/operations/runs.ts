/**
 * Production runs: the economic batch when goods come in while the batch is being made, the rhythm of the runs, and
 * the cost of batches of another size. With instant receipt (`make` left out) this is the plain economic batch.
 */
import { economicBatch } from '../costing/batch';

export interface Run {
  /** Demand and output of a working day. */
  use: number;
  make?: number;
  /** Working days a year. */
  days: number;
  setUp: number;
  /** Cost of holding one unit for a year. */
  hold: number;
}

/** Share of a batch that goes into the store: what is used during the run never gets there. */
export const storedShare = ({ use, make }: Pick<Run, 'use' | 'make'>): number => {
  if (make === undefined) return 1;
  if (make <= use) throw new RangeError('output of a day must be above demand');
  return (make - use) / make;
};

/** Products before quotients, so that round cases come out exact. */
export const bestRun = (r: Run): number => {
  storedShare(r);
  return r.make === undefined ? economicBatch(r.use * r.days, r.setUp, r.hold) : Math.sqrt((2 * r.use * r.days * r.setUp * r.make) / (r.hold * (r.make - r.use)));
};

export interface RunPlan {
  runs: number;
  /** Days from the start of a run to the start of the next one, days of making, and days without a run. */
  cycle: number;
  making: number;
  free: number;
  highest: number;
  setUp: number;
  hold: number;
  total: number;
}
export function runPlan(r: Run, size: number): RunPlan {
  const runs = (r.use * r.days) / size;
  const cycle = size / r.use;
  const making = r.make === undefined ? 0 : size / r.make;
  const highest = size * storedShare(r);
  const [setUp, hold] = [runs * r.setUp, (highest / 2) * r.hold];
  return { runs, cycle, making, free: cycle - making, highest, setUp, hold, total: setUp + hold };
}

/** Whole numbers of runs a year, compared by cost: the cheapest one. */
export function bestWholeRuns(demand: number, setUp: number, hold: number): { runs: number; total: number } {
  let best = { runs: 1, total: setUp + (demand * hold) / 2 };
  for (let n = 2; n <= 400; n++) {
    const total = n * setUp + (demand * hold) / (2 * n);
    if (total >= best.total) break;
    best = { runs: n, total };
  }
  return best;
}
