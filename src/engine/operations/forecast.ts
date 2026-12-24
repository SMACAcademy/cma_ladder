/**
 * Forecasts of demand from past figures: averages, exponential smoothing, the least-squares line, seasonal relatives
 * and the size of the errors. Lists run from the oldest period to the latest. Pure functions; the caller rounds.
 */
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
function need(ok: boolean, what: string): void {
  if (!ok) throw new RangeError(what);
}

/** The simple average of the latest `n` figures: the forecast of the next period. */
export function movingAverage(xs: readonly number[], n: number): number {
  need(Number.isInteger(n) && n > 0 && n <= xs.length, `${n} periods asked of ${xs.length}`);
  return add(xs.slice(-n)) / n;
}

/** Weights stand in the order of the figures they belong to, oldest first, and need not add to 1. */
export function weightedAverage(xs: readonly number[], weights: readonly number[]): number {
  need(xs.length === weights.length && add(weights) > 0, 'each figure needs a weight');
  return add(xs.map((x, i) => x * (weights[i] as number))) / add(weights);
}

/** Exponential smoothing: new forecast = old forecast + α × (actual − old forecast). Returns the first forecast and one after each actual. */
export function smooth(first: number, actuals: readonly number[], alpha: number): number[] {
  need(alpha > 0 && alpha <= 1, `the smoothing constant must be above 0 and at most 1, got ${alpha}`);
  return actuals.reduce<number[]>((f, a) => [...f, (f.at(-1) as number) + alpha * (a - (f.at(-1) as number))], [first]);
}

export interface Line {
  /** The height at X = 0. */
  a: number;
  /** The rise for each step of X. */
  b: number;
}

/** The least-squares line Y = a + bX. */
export function fitLine(xs: readonly number[], ys: readonly number[]): Line {
  const n = xs.length;
  need(n > 1 && ys.length === n, 'the line needs pairs of figures');
  const below = n * add(xs.map((x) => x * x)) - add(xs) ** 2;
  need(below !== 0, 'X must not be the same in every pair');
  const b = (n * add(xs.map((x, i) => x * (ys[i] as number))) - add(xs) * add(ys)) / below;
  return { a: (add(ys) - b * add(xs)) / n, b };
}
export const onLine = ({ a, b }: Line, x: number): number => a + b * x;

/** Seasonal relatives by simple averages: average of the season ÷ average of all figures. One row for each year. */
export function seasonalRelatives(years: readonly (readonly number[])[]): number[] {
  const seasons = years[0]?.length ?? 0;
  need(seasons > 1 && years.every((y) => y.length === seasons), 'each year needs the same seasons');
  const all = add(years.map(add)) / (years.length * seasons);
  return Array.from({ length: seasons }, (_, s) => add(years.map((y) => y[s] as number)) / years.length / all);
}

/** Centred averages over an even number of periods: half of each end and the whole of what lies between. Null where the list is too short. */
export function centredAverages(xs: readonly number[], n = 4): (number | null)[] {
  need(n % 2 === 0 && n > 0, 'centring is needed for an even number of periods');
  const h = n / 2;
  return xs.map((_, i) => (i < h || i + h >= xs.length ? null : (add(xs.slice(i - h + 1, i + h)) + ((xs[i - h] as number) + (xs[i + h] as number)) / 2) / n));
}

/** Error = actual − forecast. `bias` is the average with its sign, `mad` the average size. */
export function forecastErrors(actual: readonly number[], forecast: readonly number[]): { errors: number[]; bias: number; mad: number } {
  need(actual.length > 0 && actual.length === forecast.length, 'each actual figure needs a forecast');
  const errors = actual.map((a, i) => a - (forecast[i] as number));
  return { errors, bias: add(errors) / errors.length, mad: add(errors.map(Math.abs)) / errors.length };
}
