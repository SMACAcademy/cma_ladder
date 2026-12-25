/**
 * When to replace a machine that wears out, and whether to replace items that fail suddenly one by one or all at once.
 *
 *   wear, no interest:   average for n years = (price − resale value after n years + running costs so far) ÷ n
 *   wear, with interest: (price + present value of running costs − present value of the resale value) ÷ sum of the factors
 *   sudden failure:      failures of period t = N₀p(t) + N₁p(t − 1) + … + N(t − 1)p(1), each at the end of its period
 *
 * Pure functions. Present value factors are taken as given, so that the figures agree with a printed table.
 */

export interface Wear {
  price: number;
  /** Running cost and repairs of each year. */
  running: readonly number[];
  /** What the machine could be sold for at the end of each year. */
  resale: readonly number[];
}

export interface AverageRow {
  year: number;
  /** Running costs of all years so far. */
  runningTotal: number;
  /** Price less resale value. */
  fall: number;
  total: number;
  average: number;
  /** What this one year costs: its running cost and the fall in resale value during it. */
  ofYear: number;
}

function sameLength(m: Wear): void {
  if (m.running.length === 0 || m.running.length !== m.resale.length) throw new RangeError('give a running cost and a resale value for each year');
}

export function yearlyAverages(m: Wear): AverageRow[] {
  sameLength(m);
  let runningTotal = 0;
  return m.running.map((r, i) => {
    runningTotal += r;
    const resale = m.resale[i] as number;
    const fall = m.price - resale;
    const total = runningTotal + fall;
    return { year: i + 1, runningTotal, fall, total, average: total / (i + 1), ofYear: r + (i === 0 ? m.price : (m.resale[i - 1] as number)) - resale };
  });
}

/** The row with the lowest average; the earlier one if two are equal. */
export function cheapest<T extends { average: number }>(rows: readonly T[]): T {
  if (rows.length === 0) throw new RangeError('no rows');
  return rows.reduce((a, b) => (b.average < a.average ? b : a));
}

export interface WorthRow {
  year: number;
  /** Present value of all payments up to this year, less that of the resale value. */
  worth: number;
  /** Sum of the factors of the years in which running costs are paid. */
  factors: number;
  /** The equal yearly sum with this present value, paid at the same point of each year as the running costs. */
  average: number;
}

/** `factors[k]` is the present value of 1 at the end of year k + 1. Running costs are paid at the start or the end of each year. */
export function averagesWithInterest(m: Wear, factors: readonly number[], paid: 'start' | 'end'): WorthRow[] {
  sameLength(m);
  if (factors.length < m.running.length) throw new RangeError('give a factor for each year');
  const at = (year: number) => (year === 0 ? 1 : (factors[year - 1] as number));
  let [paidSoFar, sum] = [m.price, 0];
  return m.running.map((r, i) => {
    const f = at(paid === 'start' ? i : i + 1);
    paidSoFar += r * f;
    sum += f;
    const worth = paidSoFar - (m.resale[i] as number) * at(i + 1);
    return { year: i + 1, worth, factors: sum, average: worth / sum };
  });
}

/** Present value factors for the end of years 1 to n, rounded as in a printed table. */
export const factorTable = (percent: number, years: number, dp = 3): number[] =>
  Array.from({ length: years }, (_, i) => Math.round(10 ** dp / (1 + percent / 100) ** (i + 1)) / 10 ** dp);

function checkChances(chances: readonly number[]): void {
  if (chances.some((p) => p < 0) || Math.abs(chances.reduce((a, b) => a + b, 0) - 1) > 1e-9) throw new RangeError('the chances must add up to 1');
}

/** Average life in periods, if an item fails at the end of a period. */
export function meanLife(chances: readonly number[]): number {
  checkChances(chances);
  return chances.reduce((t, p, i) => t + (i + 1) * p, 0);
}

/**
 * Expected failures at the end of each period, when `count` items start new together and each one that fails is replaced
 * at once. With `whole`, every figure is rounded to whole items before the next period is worked.
 */
export function failures(count: number, chances: readonly number[], { periods = chances.length, whole = false } = {}): number[] {
  checkChances(chances);
  const fitted = [count];
  for (let t = 1; t <= periods; t++) {
    let n = 0;
    for (let k = 1; k <= Math.min(t, chances.length); k++) n += (fitted[t - k] as number) * (chances[k - 1] as number);
    // Clears the last binary digits, so that 40 does not come out as 39.99999.
    n = Math.round(n * 1e9) / 1e9;
    fitted.push(whole ? Math.round(n) : n);
  }
  return fitted.slice(1);
}

/** Cost of a period if every item is replaced only when it fails. */
export const costOneByOne = (count: number, chances: readonly number[], each: number): number => (count * each) / meanLife(chances);

export interface GroupRow {
  /** Periods from one group replacement to the next. */
  every: number;
  /** Failures replaced one by one in that time, those of the last period included. */
  failed: number;
  total: number;
  average: number;
}

/** Cost of replacing all items together every 1, 2, 3 … periods, and those that fail in between one by one. */
export function costsInGroups(count: number, chances: readonly number[], each: number, together: number, options: { periods?: number; whole?: boolean } = {}): GroupRow[] {
  let failed = 0;
  return failures(count, chances, options).map((n, i) => {
    failed += n;
    const total = count * together + failed * each;
    return { every: i + 1, failed, total, average: total / (i + 1) };
  });
}
