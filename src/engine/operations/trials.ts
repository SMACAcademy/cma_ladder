/**
 * Pieces for larger simulations: numbers made by the residue method, work that is carried over to the next day, the
 * time of a project along its paths, money that comes in late, and cash that is kept at a floor by a loan.
 *
 * Pure functions. Drawn values always come from the caller, so a run can be repeated.
 */

export interface Residue {
  /** next = remainder of (a × last + b) ÷ m */
  a: number;
  b: number;
  m: number;
}
/** The first `n` numbers after the seed. */
export function residues({ a, b, m }: Residue, seed: number, n: number): number[] {
  if (![a, b, m, seed].every(Number.isInteger) || m < 2 || a < 1 || b < 0 || seed < 0) throw new RangeError('the residue method needs whole numbers, a from 1, b and the seed from 0 and m from 2');
  let r = seed;
  return Array.from({ length: n }, () => (r = (a * r + b) % m));
}
/** How many different numbers come before the string repeats itself, once it has settled. */
export function cycleLength(rule: Residue, seed: number): number {
  const seen = new Map<number, number>();
  const xs = residues(rule, seed, rule.m + 1);
  for (const [i, x] of xs.entries()) {
    const first = seen.get(x);
    if (first !== undefined) return i - first;
    seen.set(x, i);
  }
  throw new RangeError('no cycle found');
}

export interface CarriedDay {
  /** Left from the day before plus what came in. */
  work: number;
  done: number;
  left: number;
  /** Capacity that was not used. */
  spare: number;
}
/** What cannot be done on a day waits and is done first on the next one. */
export function carried(capacity: readonly number[], arrivals: readonly number[], waiting = 0): CarriedDay[] {
  let left = waiting;
  return arrivals.map((a, i) => {
    const work = left + a;
    const done = Math.min(work, capacity[i] as number);
    left = work - done;
    return { work, done, left, spare: (capacity[i] as number) - done };
  });
}

/** The project takes as long as its longest path; `critical` lists the paths of that length. */
export function projectTime(times: readonly number[], paths: readonly (readonly number[])[]): { time: number; critical: number[]; lengths: number[] } {
  const lengths = paths.map((p) => p.reduce((a, k) => a + (times[k] as number), 0));
  const time = Math.max(...lengths);
  return { time, critical: lengths.flatMap((l, i) => (l === time ? [i] : [])), lengths };
}

/**
 * Cash received in each month. `parts` are per cents of a sale that come in the same month, the next, and so on;
 * `before` are the sales of the months before the first, the latest one last.
 */
export function collections(sales: readonly number[], parts: readonly number[], before: readonly number[]): number[] {
  if (before.length < parts.length - 1) throw new RangeError('sales of earlier months are missing');
  const all = [...before, ...sales];
  return sales.map((_, i) => parts.reduce((a, p, lag) => a + ((all[before.length + i - lag] as number) * p) / 100, 0));
}

export interface LoanMonth {
  opening: number;
  net: number;
  /** On the loan at the start of the month. */
  interest: number;
  borrowed: number;
  repaid: number;
  closing: number;
  loan: number;
}
/** Cash is brought up to the floor by a loan at the end of a month; what lies above the floor pays the loan back. */
export function cashAtFloor(opening: number, net: readonly number[], floor: number, ratePerMonth: number): LoanMonth[] {
  let [cash, loan] = [opening, 0];
  return net.map((x) => {
    const start = cash;
    const interest = (loan * ratePerMonth) / 100;
    const reached = start + x - interest;
    const borrowed = Math.max(0, floor - reached);
    const repaid = Math.max(0, Math.min(loan, reached - floor));
    loan += borrowed - repaid;
    cash = reached + borrowed - repaid;
    return { opening: start, net: x, interest, borrowed, repaid, closing: cash, loan };
  });
}

/** Runs needed for an error that is `times` as small: the error falls with the square root of the number of runs. */
export const runsForSmallerError = (runs: number, times: number): number => runs * times * times;
