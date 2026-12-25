/**
 * Linear programmes in two variables, solved by their corners as on a graph. Both variables are zero or more.
 * A limit `{ a, b, sense, rhs }` reads: a·x + b·y sense rhs.
 */
export type Sense = '<=' | '>=' | '=';
export interface Limit {
  a: number;
  b: number;
  sense: Sense;
  rhs: number;
}
export type Point = readonly [x: number, y: number];

const EPS = 1e-9;
const same = (p: Point, q: Point) => Math.abs(p[0] - q[0]) < 1e-7 && Math.abs(p[1] - q[1]) < 1e-7;

/** Does a plan keep this limit? */
export function keeps(l: Limit, [x, y]: Point): boolean {
  const used = l.a * x + l.b * y;
  const near = EPS * Math.max(1, Math.abs(l.rhs));
  return l.sense === '<=' ? used <= l.rhs + near : l.sense === '>=' ? used >= l.rhs - near : Math.abs(used - l.rhs) <= near;
}

export const feasible = (limits: readonly Limit[], p: Point): boolean => p[0] >= -EPS && p[1] >= -EPS && limits.every((l) => keeps(l, p));

/** Where the lines of two limits cross, or null when they run side by side. */
export function crossing(p: Limit, q: Limit): Point | null {
  const det = p.a * q.b - p.b * q.a;
  if (Math.abs(det) < EPS) return null;
  return [(p.rhs * q.b - p.b * q.rhs) / det, (p.a * q.rhs - p.rhs * q.a) / det];
}

const AXES: readonly Limit[] = [
  { a: 1, b: 0, sense: '>=', rhs: 0 },
  { a: 0, b: 1, sense: '>=', rhs: 0 },
];

/** The corners of the feasible region, from the Y axis round to the X axis and back to the origin. */
export function corners(limits: readonly Limit[]): Point[] {
  const lines = [...AXES, ...limits];
  const found: Point[] = [];
  lines.forEach((p, i) => {
    for (const q of lines.slice(i + 1)) {
      const at = crossing(p, q);
      if (at && feasible(limits, at) && !found.some((f) => same(f, at))) found.push([at[0] + 0, at[1] + 0]);
    }
  });
  return found.sort((p, q) => q[1] - p[1] || (p[1] === 0 ? q[0] - p[0] : p[0] - q[0]));
}

export interface BestPlan {
  /** `none`: no plan keeps every limit. `endless`: the value can be made as good as one likes. */
  status: 'one' | 'many' | 'none' | 'endless';
  value: number;
  /** The best corners: two when every plan on the line between them is as good. */
  at: Point[];
}

/** The best plan for c·x + d·y. */
export function bestPlan(limits: readonly Limit[], [c, d]: Point, aim: 'max' | 'min'): BestPlan {
  const points = corners(limits);
  if (points.length === 0) return { status: 'none', value: NaN, at: [] };
  const sign = aim === 'max' ? 1 : -1;
  const worth = ([x, y]: Point) => c * x + d * y;
  // A direction one can follow for ever: along an axis, or along the line of a limit.
  const ways: Point[] = [[1, 0], [0, 1], ...limits.flatMap((l): Point[] => [[l.b, -l.a], [-l.b, l.a]])];
  const open = ways.some(([x, y]) => {
    const drift = (l: Limit) => l.a * x + l.b * y;
    return (
      x >= -EPS && y >= -EPS && sign * worth([x, y]) > EPS &&
      limits.every((l) => (l.sense === '<=' ? drift(l) <= EPS : l.sense === '>=' ? drift(l) >= -EPS : Math.abs(drift(l)) <= EPS))
    );
  });
  if (open) return { status: 'endless', value: sign * Infinity, at: [] };
  const value = sign * Math.max(...points.map((p) => sign * worth(p)));
  const at = points.filter((p) => Math.abs(worth(p) - value) < 1e-7 * Math.max(1, Math.abs(value)));
  return { status: at.length > 1 ? 'many' : 'one', value, at };
}

/** What a plan leaves of a "no more than" limit, or gives above an "at least" limit. */
export const spare = (l: Limit, [x, y]: Point): number => (l.sense === '>=' ? l.a * x + l.b * y - l.rhs : l.rhs - l.a * x - l.b * y);

/** Can this limit be struck out without changing the feasible region? */
export function redundant(limits: readonly Limit[], i: number): boolean {
  const own = limits[i] as Limit;
  const others = limits.filter((_, k) => k !== i);
  const over = bestPlan(others, [own.a, own.b], own.sense === '>=' ? 'min' : 'max');
  if (over.status === 'none') return true;
  if (over.status === 'endless' || own.sense === '=') return false;
  return own.sense === '>=' ? over.value >= own.rhs - EPS : over.value <= own.rhs + EPS;
}
