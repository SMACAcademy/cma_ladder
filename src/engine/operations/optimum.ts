/**
 * Best points of smooth functions (N14, N15): a search that needs no calculus, and quadratics in two variables with their
 * level point, the test of its kind, and the best point on a straight limit with the worth of one more unit of it.
 */

/** The place of the highest value between `lo` and `hi`, by ever finer steps. For a lowest value, give −f. */
export function highest(f: (x: number) => number, lo: number, hi: number, steps = 400): number {
  let [from, to, best] = [lo, hi, lo];
  for (let round = 0; round < 8; round += 1) {
    const step = (to - from) / steps;
    for (let i = 0; i <= steps; i += 1) {
      const x = from + i * step;
      if (f(x) > f(best)) best = x;
    }
    [from, to] = [Math.max(lo, best - step), Math.min(hi, best + step)];
  }
  return best;
}
export const lowest = (f: (x: number) => number, lo: number, hi: number, steps = 400): number => highest((x) => -f(x), lo, hi, steps);

/** xx·x² + xy·x·y + yy·y² + x·x + y·y + k */
export interface Quad {
  xx: number;
  xy: number;
  yy: number;
  x: number;
  y: number;
  k: number;
}
export interface Point {
  x: number;
  y: number;
}

export const quadAt = (f: Quad, { x, y }: Point): number => f.xx * x * x + f.xy * x * y + f.yy * y * y + f.x * x + f.y * y + f.k;
/** The two partial derivatives at a point. */
export const slopesAt = (f: Quad, { x, y }: Point): [number, number] => [2 * f.xx * x + f.xy * y + f.x, f.xy * x + 2 * f.yy * y + f.y];
/** D = AC − B², from the second partial derivatives A = 2xx, B = xy and C = 2yy. */
export const testFigure = (f: Quad): number => 4 * f.xx * f.yy - f.xy * f.xy;
export function kindOf(f: Quad): 'top' | 'bottom' | 'saddle' | 'open' {
  const d = testFigure(f);
  if (d === 0) return 'open';
  if (d < 0) return 'saddle';
  return f.xx < 0 ? 'top' : 'bottom';
}
/** The point at which both slopes are nil. */
export function levelPoint(f: Quad): Point {
  const d = testFigure(f);
  if (d === 0) throw new Error('The two slopes do not meet in one point.');
  return { x: (f.xy * f.y - 2 * f.yy * f.x) / d, y: (f.xy * f.x - 2 * f.xx * f.y) / d };
}

/** The limit a·x + b·y = m. */
export interface Limit {
  a: number;
  b: number;
  m: number;
}
/** The determinant of the bordered matrix: positive for a top on the limit, negative for a bottom. */
export const borderedFigure = (f: Quad, { a, b }: Pick<Limit, 'a' | 'b'>): number => 2 * a * b * f.xy - 2 * f.yy * a * a - 2 * f.xx * b * b;
/** The level point on the limit, and the multiplier: what one more unit of the limit adds to f. */
export function pointOnLimit(f: Quad, l: Limit): Point & { worth: number } {
  const det = borderedFigure(f, l);
  if (det === 0) throw new Error('The function has no single turning point on this limit.');
  // From (slope in x) ÷ a = (slope in y) ÷ b together with the limit.
  const x = (l.b * l.b * f.x - l.a * l.b * f.y + l.b * l.m * f.xy - 2 * l.a * l.m * f.yy) / det;
  const y = (l.a * l.a * f.y - l.a * l.b * f.x + l.a * l.m * f.xy - 2 * l.b * l.m * f.xx) / det;
  const [sx, sy] = slopesAt(f, { x, y });
  return { x, y, worth: l.a === 0 ? sy / l.b : sx / l.a };
}
