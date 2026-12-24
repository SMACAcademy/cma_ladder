/** K19 shared pieces: ventures under several doubts, tables of chances and their readers, a short table of the normal curve. */
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import { roundTo, toDecimals } from '@/engine/math/round';
import { normalArea } from '@/engine/stats/distribution';
import type { Chance } from '@/engine/strategic/doubt';
import type { Rng } from '../rng';
import { count } from '../C/costing.shared';
import { readNumber } from '../shared/objective';
import { cash, tidy } from './K16.shared';

export interface Venture {
  firm: string;
  /** 'a solar lantern' */
  thing: string;
  one: string;
  many: string;
  /** Price of a unit, rupees. */
  price: readonly number[];
}
export const VENTURES: readonly Venture[] = [
  { firm: 'Ujjwal Lanterns', thing: 'a solar lantern', one: 'lantern', many: 'lanterns', price: [400, 500, 600] },
  { firm: 'Bageshri Strings', thing: 'a travel sitar', one: 'sitar', many: 'sitars', price: [8000, 9000, 10000] },
  { firm: 'Charaka Foods', thing: 'a millet breakfast', one: 'pack', many: 'packs', price: [120, 150, 200] },
  { firm: 'Dhruvtara Maps', thing: 'a trekking atlas', one: 'atlas', many: 'atlases', price: [500, 600, 800] },
  { firm: 'Ekta Handlooms', thing: 'a festival shawl', one: 'shawl', many: 'shawls', price: [1200, 1500, 2000] },
  { firm: 'Falguni Perfumes', thing: 'a rose perfume', one: 'bottle', many: 'bottles', price: [600, 800, 1000] },
  { firm: 'Gyan Games', thing: 'a quiz box for families', one: 'box', many: 'boxes', price: [500, 700, 900] },
  { firm: 'Harit Compost', thing: 'a compost bin for balconies', one: 'bin', many: 'bins', price: [900, 1200, 1500] },
];
export const pickVenture = (rng: Rng): Venture => rng.pick(VENTURES);

/** Three chances in tenths. */
export const SPLITS = [[3, 5, 2], [2, 5, 3], [3, 4, 3], [2, 6, 2], [4, 4, 2], [2, 4, 4], [1, 6, 3], [3, 6, 1]] as const;
export const PAIRS = [[6, 4], [4, 6], [7, 3], [3, 7], [8, 2], [5, 5]] as const;
export const tenths = (xs: readonly number[]): number[] => xs.map((x) => x / 10);
export const prob = (p: number): string => String(tidy(p));

/** A table of one doubt: value and probability. */
export const doubtTable = (head: string, cs: readonly Chance[], show: (x: number) => string = (x) => count(x)): Table => table([head, 'Probability'], cs.map((c) => [show(c.x), prob(c.p)]));
type Q = Pick<McqQuestion, 'prompt'>;
export const rowsOf = (q: Q, t = 0): string[][] => (q.prompt.tables?.[t]?.rows ?? []) as string[][];
export const readDoubt = (q: Q, t: number, col = 1): Chance[] => rowsOf(q, t).map((r) => ({ x: readSigned(r[0]), p: Number(r[col]) }));
export const readSigned = (s: string | undefined): number => (/^\s*[−-]/.test(s ?? '') ? -1 : 1) * readNumber((s ?? '').replace(/^\s*[−-]/, ''));
export const signed = (x: number): string => cash(tidy(x));

/** Chance of a result below mean + z standard deviations, to four places, as printed in tables. */
export const below = (z: number): number => roundTo(z >= 0 ? 0.5 + normalArea(z) : 0.5 - normalArea(-z), 4);
export const Z = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2] as const;
export const curveTable = (): Table => table(['z', 'Chance of lying below mean + z standard deviations'], Z.map((z) => [z.toString(), toDecimals(below(z), 4)]));

/** Tries a build with narrow conditions more often before the seed is given up. */
export const patiently = <T>(build: (rng: Rng) => T | null, tries = 12) => (rng: Rng): T | null => {
  for (let i = 0; i < tries; i++) {
    const r = build(rng);
    if (r !== null) return r;
  }
  return null;
};
