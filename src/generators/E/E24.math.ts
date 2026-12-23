/** Forecasting arithmetic of E24. Exact values; the templates round. */

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
export const average = (xs: readonly number[]) => sum(xs) / xs.length;

/** Forecast for the next period: the mean of the latest `k` values. */
export const movingForecast = (ys: readonly number[], k = 3) => average(ys.slice(-k));

/** Last value plus the average yearly increase for each year ahead. */
export const trendForecast = (ys: readonly number[], ahead: number) =>
  (ys[ys.length - 1] as number) + (ahead * ((ys[ys.length - 1] as number) - (ys[0] as number))) / (ys.length - 1);

/** Least-squares line for an odd number of years with X = 0 at the middle year: a = ΣY ÷ n, b = ΣXY ÷ ΣX². */
export function leastSquares(ys: readonly number[]): { a: number; b: number; sumXY: number; sumXX: number } {
  const mid = (ys.length - 1) / 2;
  const sumXY = sum(ys.map((y, i) => (i - mid) * y));
  const sumXX = sum(ys.map((_, i) => (i - mid) ** 2));
  return { a: average(ys), b: sumXY / sumXX, sumXY, sumXX };
}
