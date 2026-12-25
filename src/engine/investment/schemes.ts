/**
 * Judging a scheme: growth between two days, rolling periods, falls from a peak, lag behind an index, turnover, and the
 * fair value of shares without a market price. Rates are in per cent (12 means 12%).
 */
const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;

/** Compound yearly growth between two worths. */
export const yearlyGrowth = (first: number, last: number, years: number): number => ((last / first) ** (1 / years) - 1) * 100;
/** Yearly growth of every stretch of `span` periods, moved on by one period each time. */
export const rolling = (worths: readonly number[], span: number): number[] =>
  worths.slice(span).map((x, i) => yearlyGrowth(worths[i] as number, x, span));
/** Largest fall from a peak to a later low, in per cent of the peak (never below nil). */
export function largestFall(worths: readonly number[]): number {
  let [peak, worst] = [-Infinity, 0];
  for (const x of worths) {
    peak = Math.max(peak, x);
    worst = Math.max(worst, ((peak - x) / peak) * 100);
  }
  return worst;
}
/** Rise that makes good a fall. */
export const riseNeeded = (fall: number): number => (100 / (100 - fall) - 1) * 100;

/** Return of an index with its dividends: change of its level and the dividends in index points. */
export const totalIndexReturn = (first: number, last: number, dividends: number): number => ((last + dividends - first) / first) * 100;
/** Points by which an index fund falls short of its index: expenses, and cash that earns less than the index. */
export const expectedLag = (index: number, expenses: number, cashPart: number, cashRate: number): number => expenses + (cashPart / 100) * (index - cashRate);
/** Standard deviation of return differences, taken over `perYear` short periods in a year. */
export function yearlyTrackingError(differences: readonly number[], perYear: number, sample = true): number {
  const m = mean(differences);
  const v = differences.reduce((s, d) => s + (d - m) ** 2, 0) / (differences.length - (sample ? 1 : 0));
  return Math.sqrt(v * perYear);
}
/** Smaller of purchases and sales on average net assets, as a number of times. */
export const turnover = (bought: number, sold: number, averageAssets: number): number => Math.min(bought, sold) / averageAssets;

/**
 * Fair value of a listed share without trades: the mean of net worth per share and earnings at a quarter of the P/E of
 * its industry, less 10%. A loss counts as earnings of nil.
 */
export const fairValue = (netWorthPerShare: number, eps: number, industryPe: number): number => ((netWorthPerShare + Math.max(0, eps) * industryPe * 0.25) / 2) * 0.9;
/** Net assets at which the yearly fee just covers fixed costs, when `share`% of assets is spent on other costs. */
export const breakEvenAssets = (fixed: number, fee: number, share = 0): number => fixed / ((fee - share) / 100);
