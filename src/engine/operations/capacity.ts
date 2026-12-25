/** Capacity planning: use of capacity, lines with a bottleneck, number of machines, and break-even with steps in fixed cost. */

const up = (x: number) => Math.ceil(x - 1e-9);

export interface Stage {
  /** Units an hour that one machine of the stage can do. */
  rate: number;
  machines: number;
}
/** Capacity of a line whose stages follow each other: that of its slowest stage. `at` is the place of the first such stage. */
export function lineCapacity(stages: readonly Stage[]): { capacity: number; at: number; each: number[] } {
  const each = stages.map((s) => s.rate * s.machines);
  const capacity = Math.min(...each);
  return { capacity, at: each.indexOf(capacity), each };
}

/** Units that must enter a line so that `good` units leave it, when each stage passes on only a share of what it gets. */
export const inputFor = (good: number, yields: readonly number[]): number => yields.reduceRight((x, y) => x / y, good);

export interface Job {
  /** Units a year. */
  demand: number;
  /** Processing time of one unit, in hours. */
  hours: number;
  /** Units in a batch and hours to set up for it. Leave out where there is no set-up. */
  batch?: number;
  setUp?: number;
}
/** Machines needed for a year's jobs. `cushion` is the share of the hours that is kept free. */
export function machinesNeeded(jobs: readonly Job[], hoursPerMachine: number, cushion: number): { hours: number; perMachine: number; exact: number; machines: number } {
  const hours = jobs.reduce((t, j) => t + j.demand * j.hours + (j.batch ? (j.demand / j.batch) * (j.setUp ?? 0) : 0), 0);
  const perMachine = hoursPerMachine * (1 - cushion);
  return { hours, perMachine, exact: hours / perMachine, machines: up(hours / perMachine) };
}

export interface Range {
  /** Largest output of the range, and the fixed cost that goes with it. */
  upTo: number;
  fixed: number;
}
/** Break-even output of each range of a stepped fixed cost, or null where it lies outside the range. */
export function steppedBreakEven(contribution: number, ranges: readonly Range[]): (number | null)[] {
  return ranges.map((r, i) => {
    const units = up(r.fixed / contribution);
    const from = i === 0 ? 0 : (ranges[i - 1] as Range).upTo;
    return units > from && units <= r.upTo ? units : null;
  });
}

/** Units that cannot be served in each period, when demand of a period is lost once capacity is used up. */
export const shortages = (demand: readonly number[], capacity: readonly number[]): number[] => demand.map((d, i) => Math.max(0, d - (capacity[i] as number)));
