/** N15 shared pieces: firms with two goods, profit functions of two unknowns as they are printed, and readers that find a best plan by trying whole numbers. */
import type { McqQuestion } from '@/content/types';
import { levelPoint, pointOnLimit, quadAt, testFigure, type Point, type Quad } from '@/engine/operations/optimum';
import type { Rng } from '../rng';
import { expr, printedAs, working, type Bulk } from './N14.shared';

export { dip, expr, fig, peak, printedAs, readFn, twoMarks, working } from './N14.shared';

/** A firm with two goods that share one place of work. */
export interface Pair {
  firm: string;
  x: string;
  y: string;
  oneX: string;
  oneY: string;
  /** 'the glazing room' */
  place: string;
}
const pair = (firm: string, x: string, oneX: string, y: string, oneY: string, place: string): Pair => ({ firm, x, oneX, y, oneY, place });
/** Small goods that a buyer may meet at any price between about ₹ 100 and ₹ 900. */
const PAIRS: Pair[] = [
  pair('Sheesham Works', 'trays', 'tray', 'stools', 'stool', 'the varnish room'),
  pair('Rasika Bags', 'bags', 'bag', 'belts', 'belt', 'the stitching room'),
  pair('Nalanda Lamps', 'desk lamps', 'desk lamp', 'wall lamps', 'wall lamp', 'the wiring room'),
  pair('Gulmohar Ceramics', 'vases', 'vase', 'bowls', 'bowl', 'the glazing room'),
  pair('Tarana Instruments', 'flutes', 'flute', 'tambourines', 'tambourine', 'the tuning room'),
  pair('Avani Cookware', 'griddles', 'griddle', 'pans', 'pan', 'the polishing room'),
  pair('Hariyali Tools', 'spades', 'spade', 'rakes', 'rake', 'the forge'),
  pair('Meghdoot Flasks', 'flasks', 'flask', 'mugs', 'mug', 'the engraving room'),
];
export const pickPair = (rng: Rng): Pair => rng.pick(PAIRS);
/** Firms with heavy goods that cost some hundreds of rupees a tonne. */
const HEAVY: Bulk[] = [
  { firm: 'Shila Crushers', goods: 'gravel' },
  { firm: 'Retika Sands', goods: 'washed sand' },
  { firm: 'Kankar Works', goods: 'stone chips' },
  { firm: 'Dhavala Quarries', goods: 'crushed limestone' },
  { firm: 'Mrittika Clays', goods: 'brick clay' },
  { firm: 'Haritima Farms', goods: 'garden compost' },
];
export const pickHeavy = (rng: Rng): Bulk => rng.pick(HEAVY);
export const WEEK = (g: Pair): string => `x is the number of ${g.x} and y the number of ${g.y} a week. Money is in rupees.`;

/** gx + hy − ax² − exy − by² − F */
export const printQuad = (f: Quad): string => expr([f.x, 'x'], [f.y, 'y'], [f.xx, 'x²'], [f.xy, 'xy'], [f.yy, 'y²'], [f.k, '']);
export const quadOf = (g: number, h: number, a: number, e: number, b: number, F = 0): Quad => ({ x: g, y: h, xx: -a, xy: -e, yy: -b, k: -F });

/** Any function that is at most quadratic in x and y, taken from six of its values. */
export function readQuad(text: string): Quad {
  const w = working(text);
  const f = (x: number, y: number) => w({ x, y });
  const k = f(0, 0);
  const [xx, yy] = [(f(2, 0) - 2 * f(1, 0) + k) / 2, (f(0, 2) - 2 * f(0, 1) + k) / 2];
  const [x, y] = [f(1, 0) - k - xx, f(0, 1) - k - yy];
  const xy = f(1, 1) - k - xx - yy - x - y;
  const r = (n: number) => Math.round(n * 1e6) / 1e6;
  return { xx: r(xx), xy: r(xy), yy: r(yy), x: r(x), y: r(y), k: r(k) };
}
export const quadFrom = (q: Pick<McqQuestion, 'prompt'>, name = 'P'): Quad => readQuad(printedAs(q.prompt.text, name));

/** The best plan in whole numbers, found by trying them all. `fits` says which plans are possible. */
export function bestWhole(value: (p: Point) => number, fits: (p: Point) => boolean = () => true, most = 90): Point {
  let best: Point = { x: 0, y: 0 };
  for (let x = 0; x <= most; x += 1) for (let y = 0; y <= most; y += 1) {
    const p = { x, y };
    if (fits(p) && value(p) > value(best)) best = p;
  }
  return best;
}

/** Draw again until the numbers work out whole. */
export function until<T>(draw: () => T | null, tries = 400): T | null {
  for (let i = 0; i < tries; i += 1) {
    const got = draw();
    if (got !== null) return got;
  }
  return null;
}

export interface Shop {
  f: Quad;
  /** Hours for one unit of each good. */
  hx: number;
  hy: number;
  /** Hours that there are. */
  m: number;
  free: Point;
  held: Point;
  worth: number;
}
/** A profit function and a limit of hours, with whole best plans both without the limit and on it. A worth below nil means that hours stay over. */
export function drawShop(rng: Rng, sign: 1 | -1 = 1): Shop | null {
  const [a, b, e] = [rng.int(1, 5), rng.int(1, 5), rng.pick([-3, -2, -1, 1, 2, 3, 4])];
  const [hx, hy] = [rng.int(1, 3), rng.int(1, 3)];
  const free = { x: rng.int(8, 40), y: rng.int(8, 40) };
  const f = quadOf(2 * a * free.x + e * free.y, e * free.x + 2 * b * free.y, a, e, b);
  const worth = sign * (sign > 0 ? rng.int(8, 90) : rng.int(3, 30));
  const d = testFigure(f);
  if (d < 3 || f.x < 20 || f.y < 20) return null;
  const held = { x: free.x - (worth * (2 * b * hx - e * hy)) / d, y: free.y - (worth * (2 * a * hy - e * hx)) / d };
  if (!Number.isInteger(held.x) || !Number.isInteger(held.y) || held.x < 3 || held.y < 3 || held.x === held.y) return null;
  if (Math.abs(held.x - free.x) + Math.abs(held.y - free.y) < 3) return null;
  return { f, hx, hy, m: hx * held.x + hy * held.y, free, held, worth };
}
export const same = (p: Point, q: Point): boolean => Math.abs(p.x - q.x) < 1e-6 && Math.abs(p.y - q.y) < 1e-6;
export { levelPoint, pointOnLimit, quadAt, testFigure, type Point, type Quad };
export const hoursEach = (g: Pair, s: Pick<Shop, 'hx' | 'hy'>): string => `A ${g.oneX} takes ${s.hx} ${s.hx === 1 ? 'hour' : 'hours'} in ${g.place}, a ${g.oneY} ${s.hy}.`;
/** The limit as printed: '2x + y = 60' */
export const limitText = (s: Pick<Shop, 'hx' | 'hy' | 'm'>): string => `${expr([s.hx, 'x'], [s.hy, 'y'])} = ${s.m}`;
/** Firms that split a budget between two media. */
export const MEDIA = [
  { firm: 'Sarangi Sweets', x: 'radio', y: 'posters' }, { firm: 'Jharna Mineral Water', x: 'film clips', y: 'leaflets' }, { firm: 'Mohini Cosmetics', x: 'web adverts', y: 'shop displays' }, { firm: 'Udaan Schoolbags', x: 'newspapers', y: 'bus boards' }, { firm: 'Swarna Rice', x: 'local television', y: 'wall paintings' }, { firm: 'Chirag Batteries', x: 'text messages', y: 'fair stalls' },
] as const;
/** Wages and hire that a reader would believe: ₹ 60 to ₹ 360 for an hour of handwork, up to ₹ 900 for a machine hour. */
export const fairHours = (machine: number, hand: number): boolean => machine >= 60 && machine <= 900 && hand >= 60 && hand <= 360;
/** Firms that make one good with machine hours and handwork. */
export const WORKS = [
  { firm: 'Vishwas Castings', what: 'castings' }, { firm: 'Kaveri Baskets', what: 'bamboo baskets' }, { firm: 'Sundari Prints', what: 'printed scarves' }, { firm: 'Himalaya Ropes', what: 'coils of rope' }, { firm: 'Dayal Tiles', what: 'boxes of tiles' }, { firm: 'Shikhar Wheels', what: 'trolley wheels' },
] as const;
