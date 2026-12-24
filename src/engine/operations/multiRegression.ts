/**
 * Regression with two causes, the share of the variation that a fit explains, the weights of exponential smoothing and
 * an input–output model with two industries. Pure functions; the caller rounds.
 */
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
function need(ok: boolean, what: string): void {
  if (!ok) throw new RangeError(what);
}
const products = (xs: readonly number[], ys: readonly number[]) => add(xs.map((x, i) => x * (ys[i] as number)));

export interface Plane {
  /** The height where both causes are nil. */
  b0: number;
  b1: number;
  b2: number;
}
/** Sums of squares and products of the deviations from the means. */
export interface DeviationSums { s11: number; s22: number; s12: number; s1y: number; s2y: number }

export function deviationSums(x1: readonly number[], x2: readonly number[], y: readonly number[]): DeviationSums {
  const n = y.length;
  need(n > 2 && x1.length === n && x2.length === n, 'each case needs both causes and a result');
  const from = (xs: readonly number[]) => { const m = add(xs) / n; return xs.map((x) => x - m); };
  const [d1, d2, dy] = [from(x1), from(x2), from(y)];
  return { s11: products(d1, d1), s22: products(d2, d2), s12: products(d1, d2), s1y: products(d1, dy), s2y: products(d2, dy) };
}
/** Both slopes from the sums. If the two causes move together exactly, there is no answer. */
export function slopesFrom({ s11, s22, s12, s1y, s2y }: DeviationSums): { b1: number; b2: number } {
  const below = s11 * s22 - s12 * s12;
  need(Math.abs(below) > 1e-9, 'the two causes move together exactly');
  return { b1: (s22 * s1y - s12 * s2y) / below, b2: (s11 * s2y - s12 * s1y) / below };
}
/** The least-squares plane Y = b0 + b1X1 + b2X2. */
export function fitTwo(x1: readonly number[], x2: readonly number[], y: readonly number[]): Plane {
  const { b1, b2 } = slopesFrom(deviationSums(x1, x2, y));
  return { b0: (add(y) - b1 * add(x1) - b2 * add(x2)) / y.length, b1, b2 };
}
export const onPlane = ({ b0, b1, b2 }: Plane, x1: number, x2: number): number => b0 + b1 * x1 + b2 * x2;

/** Total variation of the results, what the fit leaves, and the share it explains. */
export function shareExplained(y: readonly number[], fitted: readonly number[]): { total: number; left: number; share: number } {
  need(y.length > 1 && y.length === fitted.length, 'each result needs a fitted value');
  const mean = add(y) / y.length;
  const total = add(y.map((v) => (v - mean) ** 2));
  need(total > 0, 'all results are the same');
  const left = add(y.map((v, i) => (v - (fitted[i] as number)) ** 2));
  return { total, left, share: 1 - left / total };
}

/** Weights of the last n figures, latest first, and what is left for the forecast with which it all began. */
export function smoothingWeights(alpha: number, n: number): { weights: number[]; start: number } {
  need(alpha > 0 && alpha <= 1 && Number.isInteger(n) && n > 0, 'the constant must be above 0 and at most 1');
  return { weights: Array.from({ length: n }, (_, k) => alpha * (1 - alpha) ** k), start: (1 - alpha) ** n };
}

/** `input[i][j]`: what industry j takes from industry i for one rupee of its output. Returns the output of both for a final demand. */
export function twoIndustries(input: readonly (readonly [number, number])[], demand: readonly [number, number]): [number, number] {
  const [[a, b], [c, d]] = input as [[number, number], [number, number]];
  const below = (1 - a) * (1 - d) - b * c;
  need([a, b, c, d].every((x) => x >= 0) && a < 1 && d < 1 && below > 0, 'the industries use up more than they make');
  return [((1 - d) * demand[0] + b * demand[1]) / below, (c * demand[0] + (1 - a) * demand[1]) / below];
}
