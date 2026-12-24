/**
 * T12 and T13 shared pieces: linear limits printed as learners write them ('3x + 2y ≤ 240') and read back,
 * the goods and resources of the questions, and draws of small programmes with whole corners.
 */
import type { CommonError } from '@/content/types';
import { corners, crossing, type Limit, type Point, type Sense } from '@/engine/operations/linear';
import type { Rng } from '../rng';
import { count, readNumber, rupees } from '../C/costing.shared';

export { twoMarks } from '../C/C10.shared';

export const SIGN: Record<Sense, string> = { '<=': '≤', '>=': '≥', '=': '=' };
export const le = (a: number, b: number, rhs: number): Limit => ({ a, b, sense: '<=', rhs });
export const ge = (a: number, b: number, rhs: number): Limit => ({ a, b, sense: '>=', rhs });

/** '3x + 2y', 'x − y', '4y': terms with a coefficient of nil are left out. */
export function sumText(ks: readonly number[], names: readonly string[] = ['x', 'y']): string {
  const parts = ks.flatMap((k, i) => (k === 0 ? [] : [{ minus: k < 0, text: `${Math.abs(k) === 1 ? '' : count(Math.abs(k))}${names[i]}` }]));
  return parts.map((p, i) => (i === 0 ? `${p.minus ? '−' : ''}${p.text}` : ` ${p.minus ? '−' : '+'} ${p.text}`)).join('') || '0';
}
export const limitText = (l: Limit): string => `${sumText([l.a, l.b])} ${SIGN[l.sense]} ${count(l.rhs)}`;
export const pointText = ([x, y]: Point): string => `(${count(x)}, ${count(y)})`;

/** The programme as it is printed in a question. */
export function modelText(aim: 'Maximise' | 'Minimise', [c, d]: Point, limits: readonly { limit: Limit; name: string }[]): string {
  return `${aim} Z = ${sumText([c, d])}\nsubject to\n${limits.map((l) => `${limitText(l.limit)} (${l.name})`).join('\n')}\nx, y ≥ 0`;
}

const TERMS = /^(?:(−?)([\d,]*)x)?(?: ?([+−]?) ?([\d,]*)y)?$/;
function coefficients(s: string): [number, number] {
  const m = TERMS.exec(s.trim());
  if (!m) return [NaN, NaN];
  const size = (t: string | undefined) => (t === undefined || t === '' ? 1 : readNumber(t));
  const hasX = /x/.test(s);
  const hasY = /y/.test(s);
  return [hasX ? (m[1] === '−' ? -1 : 1) * size(m[2]) : 0, hasY ? (m[3] === '−' ? -1 : 1) * size(m[4]) : 0];
}
const LIMIT = /(−?[\d,]*[xy](?: [+−] [\d,]*y)?) (≤|≥|=) ([\d,]+)/g;
/** Every limit printed in a text, in order, apart from the closing 'x, y ≥ 0'. */
export function limitsIn(text: string): Limit[] {
  return [...text.replace(/x, y ≥ 0/g, '').matchAll(LIMIT)].map((m) => {
    const [a, b] = coefficients(m[1] as string);
    return { a, b, sense: m[2] === '≤' ? '<=' : m[2] === '≥' ? '>=' : '=', rhs: readNumber(m[3]) };
  });
}
/** The two worths of 'Z = 40x + 30y'. */
export function worthsIn(text: string): Point {
  const m = /Z = (−?[\d,]*x \+ [\d,]*y)/.exec(text);
  return coefficients(m?.[1] ?? '');
}

export interface Goods {
  x: string;
  y: string;
  /** 'a desk' */
  oneX: string;
  oneY: string;
  resources: readonly [string, string, string];
}
const GOODS: Goods[] = [
  { x: 'desks', y: 'racks', oneX: 'a desk', oneY: 'a rack', resources: ['sawing hours', 'sanding hours', 'painting hours'] },
  { x: 'shirts', y: 'kurtas', oneX: 'a shirt', oneY: 'a kurta', resources: ['cutting hours', 'stitching hours', 'ironing hours'] },
  { x: 'lamps', y: 'fans', oneX: 'a lamp', oneY: 'a fan', resources: ['casting hours', 'wiring hours', 'testing hours'] },
  { x: 'cakes', y: 'pies', oneX: 'a cake', oneY: 'a pie', resources: ['mixing hours', 'oven hours', 'packing hours'] },
  { x: 'bags', y: 'belts', oneX: 'a bag', oneY: 'a belt', resources: ['cutting hours', 'sewing hours', 'finishing hours'] },
  { x: 'vases', y: 'bowls', oneX: 'a vase', oneY: 'a bowl', resources: ['turning hours', 'glazing hours', 'kiln hours'] },
];
export const pickGoods = (rng: Rng): Goods => rng.pick(GOODS);

export const whole = (...xs: number[]) => xs.every((x) => Math.abs(x - Math.round(x)) < 1e-9);
export const at = <V>(xs: readonly V[], i: number): V => xs[i] as V;
/** Draw again, up to `n` times, until the figures suit. */
export const again = <V>(n: number, draw: (rng: Rng) => V | null) => (rng: Rng): V | null => {
  for (let i = 0; i < n; i++) {
    const v = draw(rng);
    if (v !== null) return v;
  }
  return null;
};
export const samePoint = (p: Point, q: Point) => p[0] === q[0] && p[1] === q[1];
/** Slips whose figure is not whole are left out, so that no option has to be rounded. */
export const wholeOnly = (errors: CommonError<number>[]): CommonError<number>[] => errors.filter((e) => whole(e.value));
export const worthAt = ([c, d]: Point, [x, y]: Point) => c * x + d * y;
export const worthText = ([c, d]: Point, [x, y]: Point) => `${c} × ${count(x)} + ${d} × ${count(y)} = ${rupees(c * x + d * y)}`;

export interface Mix {
  limits: [Limit, Limit, Limit];
  points: Point[];
  /** Where the first two lines cross. */
  p: Point;
}
/**
 * Three "no more than" limits: two lines that cross at whole numbers, the first the steeper, and a third
 * limit that cuts the region. Every corner has whole figures.
 */
export function drawMix(rng: Rng): Mix | null {
  for (let i = 0; i < 300; i++) {
    const [a1, b1, a2, b2] = [rng.int(1, 5), rng.int(1, 5), rng.int(1, 5), rng.int(1, 5)];
    if (a1 * b2 <= a2 * b1) continue;
    const p: Point = [rng.step(10, 80, 5), rng.step(10, 80, 5)];
    const [one, two] = [le(a1, b1, a1 * p[0] + b1 * p[1]), le(a2, b2, a2 * p[0] + b2 * p[1])];
    const kind = rng.int(0, 2);
    const [a3, b3] = kind === 0 ? [1, 0] : kind === 1 ? [0, 1] : [rng.int(1, 5), rng.int(1, 5)];
    const third = le(a3, b3, a3 * p[0] + b3 * p[1] + 5 * rng.int(1, 6));
    const limits: Mix['limits'] = [one, two, third];
    const points = corners(limits);
    // The third limit cuts off a corner of the region of the first two.
    if (points.length !== 5 || !points.every(([x, y]) => whole(x, y)) || new Set(limits.map((l) => l.a / Math.max(l.b, 1e-6))).size < 3) continue;
    if (points.some((q, k) => points.some((r, m) => m > k && Math.abs(q[0] - r[0]) + Math.abs(q[1] - r[1]) < 4))) continue;
    return { limits, points, p };
  }
  return null;
}

/** Two "at least" limits whose lines cross at whole numbers, with whole corners on both axes. The first line is the steeper. */
export function drawNeeds(rng: Rng): { limits: [Limit, Limit]; points: Point[]; p: Point } | null {
  for (let i = 0; i < 300; i++) {
    const [a1, b1, a2, b2] = [rng.int(1, 6), rng.int(1, 6), rng.int(1, 6), rng.int(1, 6)];
    if (a1 * b2 <= a2 * b1) continue;
    const p: Point = [rng.step(10, 60, 5), rng.step(10, 60, 5)];
    const limits: [Limit, Limit] = [ge(a1, b1, a1 * p[0] + b1 * p[1]), ge(a2, b2, a2 * p[0] + b2 * p[1])];
    const points = corners(limits);
    if (points.length !== 3 || !points.every(([x, y]) => whole(x, y))) continue;
    return { limits, points, p };
  }
  return null;
}
/** All crossings of the lines of a programme with each other and with the axes that are not corners of its region. */
export function falseCorners(limits: readonly Limit[], points: readonly Point[]): Point[] {
  const lines = [ge(1, 0, 0), ge(0, 1, 0), ...limits];
  const out: Point[] = [];
  lines.forEach((l, i) =>
    lines.slice(i + 1).forEach((m) => {
      const q = crossing(l, m);
      if (q && q[0] >= 0 && q[1] >= 0 && whole(...q) && ![...points, ...out].some((r) => r[0] === q[0] && r[1] === q[1])) out.push(q);
    }),
  );
  return out;
}
