/** N14 shared pieces, also used by N15: firms and their goods, functions as they are printed, and a reader that turns a printed function back into one that can be worked. */
import type { McqQuestion } from '@/content/types';
import { formatRupees } from '@/engine/math/money';
import { highest, lowest } from '@/engine/operations/optimum';
import { evalExpr } from '../Q/Q13.shared';
import type { Rng } from '../rng';

export { twoMarks } from '../C/C10.shared';
export { at } from './N07.shared';

/** A firm whose goods are weighed. All of them sell at many thousands of rupees a tonne, so money is in thousands. */
export interface Bulk {
  firm: string;
  goods: string;
}
const BULK: Bulk[] = [
  { firm: 'Malhar Spices', goods: 'turmeric powder' },
  { firm: 'Palash Dyes', goods: 'textile dye' },
  { firm: 'Ketaki Teas', goods: 'green tea' },
  { firm: 'Shubhra Soaps', goods: 'soap powder' },
  { firm: 'Shyamal Resins', goods: 'pine resin' },
  { firm: 'Hansa Glues', goods: 'wood glue' },
  { firm: 'Navami Salts', goods: 'bath salt' },
  { firm: 'Triveni Waxes', goods: 'floor wax' },
];
export const pickBulk = (rng: Rng): Bulk => rng.pick(BULK);

/** A firm whose goods are counted. */
export interface Made {
  firm: string;
  many: string;
  one: string;
}
/** Goods that a buyer may meet at any price between about ₹ 100 and ₹ 1,200. */
const MADE: Made[] = [
  { firm: 'Barsana Looms', many: 'cushion covers', one: 'cushion cover' },
  { firm: 'Titli Toys', many: 'toy trains', one: 'toy train' },
  { firm: 'Chhaya Bags', many: 'school bags', one: 'school bag' },
  { firm: 'Komal Stools', many: 'stools', one: 'stool' },
  { firm: 'Dhruva Clocks', many: 'wall clocks', one: 'wall clock' },
  { firm: 'Mridang Toys', many: 'toy drums', one: 'toy drum' },
  { firm: 'Saanjh Lanterns', many: 'lanterns', one: 'lantern' },
  { firm: 'Pankhi Games', many: 'chess sets', one: 'chess set' },
  { firm: 'Nirjhar Mirrors', many: 'mirrors', one: 'mirror' },
  { firm: 'Vahini Trays', many: 'serving trays', one: 'serving tray' },
];
export const pickMade = (rng: Rng): Made => rng.pick(MADE);
/** The highest price at which these goods are still believable. */
export const DEAREST = 1200;

// ---------------------------------------------------------------- functions as printed

const tidy = (n: number) => Math.round(n * 1e6) / 1e6;
/** '1,200', '0.05', '−3' */
export const fig = (n: number): string => {
  const v = tidy(n);
  const text = Number.isInteger(v) ? formatRupees(Math.abs(v)).replace('₹ ', '') : String(Math.abs(v));
  return v < 0 ? `−${text}` : text;
};
/** Terms with spaced signs: [150, 'x'], [−2, 'x²'] and [60, ''] give '150x − 2x² + 60'. A factor of one is left out before a letter or a bracket. */
export function expr(...terms: (readonly [number, string])[]): string {
  const kept = terms.filter(([c]) => tidy(c) !== 0);
  const one = ([c, v]: readonly [number, string]) => (Math.abs(tidy(c)) === 1 && v !== '' && !v.startsWith('/') ? v : `${fig(Math.abs(c))}${v}`);
  if (kept.length === 0) return '0';
  return kept.map((t, i) => (i === 0 ? `${t[0] < 0 ? '−' : ''}${one(t)}` : `${t[0] < 0 ? '−' : '+'} ${one(t)}`)).join(' ');
}
/** A printed expression as a function of its letters. */
export const working = (text: string) => (vars: Record<string, number>): number => evalExpr(text.replace(/(\d),(?=\d)/g, '$1').replace(/\bln /g, 'log '), vars);
/** The function printed in bold after its name: '**C = 60 + 4x**'. */
export const printedAs = (text: string, name: string): string => (new RegExp(`\\*\\*${name} = ([^*]+)\\*\\*`).exec(text)?.[1] ?? 'missing').trim();
export const readFn = (q: Pick<McqQuestion, 'prompt'>, name: string, letter = 'x') => {
  const f = working(printedAs(q.prompt.text, name));
  return (x: number): number => f({ [letter]: x });
};
/** The slope of a function at a point, found with two near points. */
export const slope = (f: (x: number) => number, x: number, h = 1e-4): number => (f(x + h) - f(x - h)) / (2 * h);

/** Reading a printed text takes time, so the checks search with fewer steps a round. The result is as exact. */
export const peak = (f: (x: number) => number, lo: number, hi: number): number => highest(f, lo, hi, 40);
export const dip = (f: (x: number) => number, lo: number, hi: number): number => lowest(f, lo, hi, 40);
/** A function that is at most quadratic, taken from three of its values. */
export function quadratic(f: (x: number) => number): (x: number) => number {
  const [k, u, v] = [f(0), f(1), f(2)];
  const a = (v - 2 * u + k) / 2;
  return (x) => k + (u - k - a) * x + a * x * x;
}

// ---------------------------------------------------------------- conventions

export const IN_RUPEES = 'p is the price in rupees, x the number of units a month and C the total cost of the month in rupees.';
export const IN_THOUSANDS = 'x is the output in tonnes a day, all of which is sold. Money is in thousands of rupees.';
