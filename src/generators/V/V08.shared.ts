/** V08 shared pieces: ventures, areas of the normal curve as tables print them, and readers for printed tables. */
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import { roundTo, toDecimals } from '@/engine/math/round';
import { normalArea } from '@/engine/stats/distribution';
import type { Rng } from '../rng';
import { rupees } from '../C/costing.shared';
import { readNumber } from '../shared/objective';
import { rowsOf } from './V07.shared';

export { INDEX, LAKH, at, dec, f3, keyed, patiently, rowsOf, signed, signedTemplate, tidy, twoMarks, whole } from './V07.shared';

export interface Venture {
  firm: string;
  /** 'a printing press for labels' */
  plan: string;
}
export const VENTURES: readonly Venture[] = [
  { firm: 'Alaknanda Labels', plan: 'a press for bottle labels' },
  { firm: 'Bhagirathi Kayaks', plan: 'a hire station for kayaks' },
  { firm: 'Chenab Walnuts', plan: 'a cracking plant for walnuts' },
  { firm: 'Dhansiri Bamboo', plan: 'a works for bamboo floors' },
  { firm: 'Ghaggar Seeds', plan: 'a seed bank with a shop' },
  { firm: 'Indravati Crafts', plan: 'a bronze workshop' },
  { firm: 'Jhelum Saffron', plan: 'a drying hall for saffron' },
  { firm: 'Koyna Batteries', plan: 'a line for scooter batteries' },
  { firm: 'Luni Leather', plan: 'a workshop for travel bags' },
  { firm: 'Manimala Rubber', plan: 'a line for rubber mats' },
  { firm: 'Noyyal Knits', plan: 'a hall for knitted sportswear' },
  { firm: 'Elathari Spices', plan: 'a mill for pepper and cardamom' },
];
export const pickVenture = (rng: Rng): Venture => rng.pick(VENTURES);

/** Area between the mean and z, four places. */
export const mid = (z: number): number => roundTo(normalArea(Math.abs(z)), 4);
/** Area to the left of z, four places. */
export const left = (z: number): number => roundTo(z < 0 ? 0.5 - mid(z) : 0.5 + mid(z), 4);
export const f2 = (x: number): string => (x < 0 ? '−' : '') + toDecimals(Math.abs(x), 2);
export const f4 = (x: number): string => toDecimals(x, 4);
/** z to two places, as a table of areas asks for it; null if it lies near the edge of rounding. */
export function twoPlaces(z: number): number | null {
  const r = Math.abs(z * 100);
  return Math.abs((r % 1) - 0.5) < 0.04 ? null : (Math.sign(z) * Math.round(r)) / 100;
}
const sorted = (zs: readonly number[]) => [...new Set(zs.map((z) => Math.round(z * 100) / 100))].sort((a, b) => a - b);
export const MIDDLE = 'Area between the middle of the curve and z';
export const LEFT = 'Area to the left of z';
export const middleTable = (zs: readonly number[]): Table => table(['z', MIDDLE], sorted(zs.map(Math.abs)).map((z) => [f2(z), f4(mid(z))]));
export const leftTable = (zs: readonly number[]): Table => table(['z', LEFT], sorted(zs).map((z) => [f2(z), f4(left(z))]));

type Q = Pick<McqQuestion, 'prompt'>;
/** Reads a figure of a table, with a minus sign if there is one. */
export const cell = (q: Q, t: number, r: number, c: number): number => {
  const s = rowsOf(q, t)[r]?.[c] ?? '';
  return (s.startsWith('−') ? -1 : 1) * readNumber(s);
};
/** The printed area for z (to two places). */
export const areaOf = (q: Q, t: number, z: number): number => readNumber(rowsOf(q, t).find((r) => (r[0]?.startsWith('−') ? -1 : 1) * readNumber(r[0]) === Math.round(z * 100) / 100)?.[1]);

export const CURVE = 'Take the NPV as normally spread. Give the chance in per cent, to two decimal places.';
export const NEAREST = 'Give the amount to the nearest rupee.';
export const squares = (xs: readonly number[]): string => `√(${xs.map((x) => `${rupees(Math.round(x))}²`).join(' + ')})`;

/** Picks the wanted outcome first and builds until it comes, so that every outcome is equally frequent. */
export const towards = <W, T>(outcomes: readonly W[], build: (rng: Rng, wanted: W) => T | null, tries = 80) => (rng: Rng): T | null => {
  const wanted = rng.pick(outcomes);
  for (let i = 0; i < tries; i++) {
    const r = build(rng, wanted);
    if (r !== null) return r;
  }
  return null;
};
