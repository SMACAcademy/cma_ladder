/** Figures of production control (T10): the load of a work centre, progress against a plan, and the three lines of a Z chart. */

export interface WorkOrder {
  units: number;
  /** Minutes for one unit. */
  minutes: number;
  setup: number;
}

/** Minutes that a list of orders asks of a work centre, set-ups included. */
export const loadOf = (orders: readonly WorkOrder[]): number => orders.reduce((a, o) => a + o.setup + o.units * o.minutes, 0);

export interface Progress {
  /** Units that should be ready by now. */
  due: number;
  /** Units behind the plan; below zero if ahead. */
  behind: number;
  daysBehind: number;
  /** Units a day needed from now on to finish in time. */
  rate: number;
}
/** An order of `total` units, planned evenly over `days` days, of which `gone` are over with `made` units ready. */
export function progressOf(total: number, days: number, gone: number, made: number): Progress {
  const daily = total / days;
  const due = daily * gone;
  return { due, behind: due - made, daysBehind: (due - made) / daily, rate: (total - made) / (days - gone) };
}

export interface ZRow {
  month: number;
  cumulative: number;
  /** Total of the last twelve months. */
  moving: number;
}
/** The three lines of a Z chart: the month, the year so far, and the total of the last twelve months. */
export function zChart(last: readonly number[], now: readonly number[]): ZRow[] {
  let cumulative = 0;
  let moving = last.reduce((a, b) => a + b, 0);
  return now.map((month, i) => {
    cumulative += month;
    moving += month - (last[i] ?? 0);
    return { month, cumulative, moving };
  });
}

/** The gap between plan and output after each period, both added up from the start. Below zero: behind the plan. */
export function gaps(plan: readonly number[], made: readonly number[]): number[] {
  let gap = 0;
  return plan.map((p, i) => (gap += (made[i] ?? 0) - p));
}
