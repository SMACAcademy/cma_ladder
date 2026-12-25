/**
 * The order of jobs on machines.
 *
 *   one machine        any order; finishing times, delays after the due date, and averages follow from it
 *   two machines       every job goes to the first and then to the second; Johnson's rule gives the least elapsed time
 *   three machines     the same rule on two made-up machines (first + second, second + third), if the longest time on
 *                      the second machine is not above the shortest time on the first or on the third
 *
 * Pure functions. One machine takes one job at a time, a job once begun is finished, and the clock starts at 0.
 */

export interface ShopJob {
  id: string;
  /** Time on each machine, in the order of the machines. */
  times: readonly number[];
}

export interface Visit {
  id: string;
  /** Start on each machine. */
  in: number[];
  /** End on each machine. */
  out: number[];
}

export interface ShopRun {
  rows: Visit[];
  /** From the start of the first job on the first machine to the end of the last job on the last machine. */
  elapsed: number;
  /** For each machine, the part of the elapsed time in which it does not work, before, between and after its jobs. */
  idle: number[];
}

const byId = <T extends { id: string }>(jobs: readonly T[], id: string): T => {
  const j = jobs.find((x) => x.id === id);
  if (!j) throw new RangeError(`no job ${id}`);
  return j;
};

/** Every job passes all machines in the same order, as early as it can. */
export function runShop(jobs: readonly ShopJob[], order: readonly string[]): ShopRun {
  if (order.length !== jobs.length || new Set(order).size !== jobs.length) throw new RangeError('the order must name every job once');
  const machines = jobs[0]?.times.length ?? 0;
  const free = Array.from({ length: machines }, () => 0);
  const rows = order.map((id): Visit => {
    const row: Visit = { id, in: [], out: [] };
    let ready = 0;
    byId(jobs, id).times.forEach((t, m) => {
      if (!(t >= 0)) throw new RangeError(`time of job ${id} must be zero or more`);
      const start = Math.max(ready, free[m] as number);
      ready = start + t;
      free[m] = ready;
      row.in.push(start);
      row.out.push(ready);
    });
    return row;
  });
  const elapsed = free.at(-1) ?? 0;
  return { rows, elapsed, idle: free.map((_, m) => elapsed - jobs.reduce((a, j) => a + (j.times[m] as number), 0)) };
}

/** Johnson's rule for two machines. Jobs that tie keep the order in which they were given. */
export function johnson(jobs: readonly ShopJob[]): string[] {
  const first = (j: ShopJob) => j.times[0] as number;
  const second = (j: ShopJob) => j.times[1] as number;
  const front = jobs.filter((j) => first(j) <= second(j)).sort((a, b) => first(a) - first(b));
  const back = jobs.filter((j) => first(j) > second(j)).sort((a, b) => second(b) - second(a));
  return [...front, ...back].map((j) => j.id);
}

/** True when the rule leaves a choice: two jobs with the same deciding time, or one job with equal times. */
export function hasTie(jobs: readonly ShopJob[]): boolean {
  const lows = (front: boolean) => jobs.filter((j) => (j.times[0] as number) <= (j.times[1] as number) === front).map((j) => Math.min(...j.times));
  return jobs.some((j) => j.times[0] === j.times[1]) || [lows(true), lows(false)].some((xs) => new Set(xs).size < xs.length);
}

export interface Reduction {
  /** The shortest time on the first machine is at least the longest on the second. */
  first: boolean;
  /** The shortest time on the third machine is at least the longest on the second. */
  third: boolean;
}
/** Which of the two conditions holds for three machines. One is enough. */
export function reducible(jobs: readonly ShopJob[]): Reduction {
  const col = (m: number) => jobs.map((j) => j.times[m] as number);
  const longest = Math.max(...col(1));
  return { first: Math.min(...col(0)) >= longest, third: Math.min(...col(2)) >= longest };
}

/** Three machines as two: first + second, and second + third. */
export const twoFromThree = (jobs: readonly ShopJob[]): ShopJob[] =>
  jobs.map(({ id, times: [a = 0, b = 0, c = 0] }) => ({ id, times: [a + b, b + c] }));

/** All orders of a short list. */
export function allOrders<T>(xs: readonly T[]): T[][] {
  return xs.length < 2 ? [[...xs]] : xs.flatMap((x, i) => allOrders([...xs.slice(0, i), ...xs.slice(i + 1)]).map((rest) => [x, ...rest]));
}

/** The least elapsed time over every order, with all the orders that reach it. For checking: n! runs. */
export function leastElapsed(jobs: readonly ShopJob[]): { elapsed: number; orders: string[][] } {
  const runs = allOrders(jobs.map((j) => j.id)).map((order) => ({ order, t: runShop(jobs, order).elapsed }));
  const elapsed = Math.min(...runs.map((r) => r.t));
  return { elapsed, orders: runs.filter((r) => r.t === elapsed).map((r) => r.order) };
}

// ---------------------------------------------------------------- one machine

export interface DueJob {
  id: string;
  time: number;
  /** Days from now to the promised date. */
  due: number;
}
export interface OneMachineRun {
  rows: { id: string; time: number; finish: number; due: number; late: number }[];
  /** Sum of the finishing times. */
  flow: number;
  /** Sum of the days after the due date; a job that is early counts as nil. */
  late: number;
  lateJobs: number;
  elapsed: number;
}

export function runOne(jobs: readonly DueJob[], order: readonly string[]): OneMachineRun {
  let clock = 0;
  const rows = order.map((id) => {
    const { time, due } = byId(jobs, id);
    clock += time;
    return { id, time, finish: clock, due, late: Math.max(0, clock - due) };
  });
  const add = (f: (r: OneMachineRun['rows'][number]) => number) => rows.reduce((a, r) => a + f(r), 0);
  return { rows, flow: add((r) => r.finish), late: add((r) => r.late), lateJobs: rows.filter((r) => r.late > 0).length, elapsed: clock };
}

/** Jobs from the lowest to the highest value of `key`; ties keep the order given. */
export const orderBy = <T extends { id: string }>(jobs: readonly T[], key: (j: T) => number): string[] =>
  [...jobs].sort((a, b) => key(a) - key(b)).map((j) => j.id);

export const slackOf = (j: DueJob): number => j.due - j.time;
export const criticalRatio = (j: DueJob): number => j.due / j.time;
