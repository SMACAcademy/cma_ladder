/** N07 shared pieces, also used by N08: pairs of rival firms, pay-off tables that say whose gains they show, and their readers. */
import type { McqQuestion, Table } from '@/content/types';
import { table } from '@/content/rich';
import type { PayOffs } from '@/engine/operations/games';
import type { Rng } from '../rng';

export { twoMarks } from '../C/C10.shared';

export interface Rivals {
  a: string;
  b: string;
  /** Short names, as they stand in tables and options. */
  A: string;
  B: string;
  /** What moves from one firm to the other. */
  unit: string;
  rows: readonly [string, string, string, string];
  cols: readonly [string, string, string, string];
}
const RIVALS: Rivals[] = [
  { a: 'Suvarna Paints', b: 'Kinnari Paints', A: 'Suvarna', B: 'Kinnari', unit: 'points of market share', rows: ['Price cut', 'TV campaign', 'Dealer bonus', 'New shades'], cols: ['Lower price', 'Free brush kit', 'Longer credit', 'Colour advice'] },
  { a: 'Toofan Couriers', b: 'Pavan Couriers', A: 'Toofan', B: 'Pavan', unit: 'hundreds of customers', rows: ['Lower rates', 'Night delivery', 'Live tracking', 'More branches'], cols: ['Cash back', 'Sunday pick-up', 'Phone app', 'Free packing'] },
  { a: 'Barnali Tea', b: 'Sonajhuri Tea', A: 'Barnali', B: 'Sonajhuri', unit: 'lakhs of rupees of sales', rows: ['Gift pack', 'Tasting stalls', 'Radio spots', 'Price cut'], cols: ['Extra weight', 'Shop displays', 'Film songs', 'Prize draw'] },
  { a: 'Tarangini Cinemas', b: 'Rangmahal Cinemas', A: 'Tarangini', B: 'Rangmahal', unit: 'hundreds of viewers a week', rows: ['Cheap mornings', 'Food offers', 'Better sound', 'Late shows'], cols: ['Family pass', 'New seats', 'Festival films', 'Free parking'] },
  { a: 'Vasundhara Pumps', b: 'Jaldhara Pumps', A: 'Vasundhara', B: 'Jaldhara', unit: 'orders a month', rows: ['Price cut', 'Long warranty', 'Free fitting', 'Farm shows'], cols: ['Easy loans', 'Repair vans', 'Old for new', 'Lower price'] },
  { a: 'Rajhans Buses', b: 'Mayura Buses', A: 'Rajhans', B: 'Mayura', unit: 'hundreds of passengers a week', rows: ['Lower fares', 'More trips', 'New coaches', 'Seat booking'], cols: ['Night service', 'Free snacks', 'Monthly pass', 'Extra stops'] },
  { a: 'Aarohi Coaching', b: 'Pratibha Coaching', A: 'Aarohi', B: 'Pratibha', unit: 'new students a term', rows: ['Fee discount', 'Evening batch', 'Free tests', 'Hostel'], cols: ['Scholarship', 'Online class', 'Trial week', 'Small groups'] },
  { a: 'Ujjwal Lamps', b: 'Kiranmala Lamps', A: 'Ujjwal', B: 'Kiranmala', unit: 'thousands of lamps', rows: ['Price cut', 'Longer life', 'Shop bonus', 'New designs'], cols: ['Twin pack', 'Free holder', 'Wide display', 'Trade credit'] },
];
export const pickRivals = (rng: Rng): Rivals => rng.pick(RIVALS);
export const rivalsOf = (q: Pick<McqQuestion, 'prompt'>): Rivals => RIVALS.find((r) => q.prompt.text.includes(r.a)) as Rivals;

/** '−4' with a true minus sign. */
export const sg = (n: number): string => (n < 0 ? `−${-n}` : String(n));
export const readSigned = (s: string | undefined): number => Number((s ?? '').replace('−', '-').replace(/[₹%,\s*]/g, ''));
export const at = <T>(xs: readonly T[], i: number): T => xs[i] as T;
export const uniq = <T>(xs: readonly T[]): T[] => [...new Set(xs)];

/** A game with whole pay-offs between `lo` and `hi`. */
export const drawGame = (rng: Rng, rows: number, cols: number, lo: number, hi: number): number[][] =>
  Array.from({ length: rows }, () => Array.from({ length: cols }, () => rng.int(lo, hi)));
/** Draws until a game passes; null after many tries. */
export function findGame<T>(rng: Rng, draw: (rng: Rng) => T, fits: (t: T) => boolean, tries = 250): T | null {
  for (let i = 0; i < tries; i++) {
    const g = draw(rng);
    if (fits(g)) return g;
  }
  return null;
}
/** No figure comes twice in a row or a column, so no line can equal another in part. */
export const noTies = (m: PayOffs): boolean => m.every((r) => new Set(r).size === r.length) && (m[0] ?? []).every((_, c) => new Set(m.map((r) => r[c])).size === m.length);

export const gainOf = (r: Rivals): string => `Gain of ${r.A} (rows) from ${r.B} (columns), in ${r.unit}`;
export const payTable = (r: Rivals, m: readonly (readonly (number | string)[])[], caption = gainOf(r)): Table =>
  table([`Choice of ${r.A}`, ...(m[0] ?? []).map((_, c) => at(r.cols, c))], m.map((row, i) => [at(r.rows, i), ...row.map((v) => (typeof v === 'number' ? sg(v) : v))]), caption);
export const opening = (r: Rivals): string => `${r.a} and ${r.b} compete for the same customers. The table shows what **${r.A}** gains from ${r.B}, in ${r.unit}. A minus sign is a loss to ${r.A}.`;
export const PLAY = (r: Rivals): string => `What one firm gains, the other loses. Both know the table and choose at the same time. ${r.A} wants a high figure, ${r.B} a low one.`;

/** The pay-offs of a printed table. */
export const readGame = (q: Pick<McqQuestion, 'prompt'>, t = 0): number[][] => (q.prompt.tables?.[t]?.rows ?? []).map((r) => r.slice(1).map(readSigned));
export const rowNames = (q: Pick<McqQuestion, 'prompt'>, t = 0): string[] => (q.prompt.tables?.[t]?.rows ?? []).map((r) => at(r, 0));
export const colNames = (q: Pick<McqQuestion, 'prompt'>, t = 0): string[] => (q.prompt.tables?.[t]?.head ?? []).slice(1);
export const list = (xs: readonly number[]): string => xs.map(sg).join(', ');
