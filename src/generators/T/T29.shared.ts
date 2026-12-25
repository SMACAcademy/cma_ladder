/** T29 shared pieces: spare parts and the machines that use them, and printed tables of chances. */
import { toDecimals } from '@/engine/math/round';
import type { Table } from '@/content/types';
import { table } from '@/content/rich';
import { chanceTable } from '@/engine/operations/spares';
import type { Rng } from '../rng';

export interface Part {
  one: string;
  many: string;
  /** 'the presses of Lohit Metals' */
  on: string;
}
const PARTS: Part[] = [
  { one: 'seal', many: 'seals', on: 'the filling machines of Himsagar Drinks' },
  { one: 'drive belt', many: 'drive belts', on: 'the looms of Mayura Cloths' },
  { one: 'starter motor', many: 'starter motors', on: 'the buses of Sahyog Buses' },
  { one: 'control card', many: 'control cards', on: 'the presses of Lohit Metals' },
  { one: 'valve', many: 'valves', on: 'the pumps of Khanij Stone' },
  { one: 'bearing', many: 'bearings', on: 'the cranes of Tarini Port' },
  { one: 'heating rod', many: 'heating rods', on: 'the ovens of Annam Foods' },
  { one: 'sensor', many: 'sensors', on: 'the cold stores of Shital Foods' },
];
export const pickPart = (rng: Rng): Part => rng.pick(PARTS);

const HEAVY = [
  { one: 'gear', many: 'gears', of: 'press' }, { one: 'roller', many: 'rollers', of: 'paper machine' }, { one: 'liner', many: 'liners', of: 'grinding mill' },
  { one: 'cylinder', many: 'cylinders', of: 'compressor' }, { one: 'impeller', many: 'impellers', of: 'water turbine' }, { one: 'hoisting motor', many: 'hoisting motors', of: 'port crane' },
] as const;
/** Dear parts that are bought once, together with a machine. */
export const pickHeavy = (rng: Rng) => rng.pick(HEAVY);

export const CHANCE = 'The chances are rounded to three decimal places. Failures are taken to come by pure chance.';
export const UNSOLD = 'A spare that is never needed is worth nothing in the end.';

export interface Need {
  mean: number;
  /** Chance that at most 0, 1, 2 … parts are needed. */
  upTo: number[];
}
/** Needs in a lead time that average 2 to 7 parts, with the chances up to a little beyond 99%. */
export function need(rng: Rng): Need {
  const mean = rng.pick([2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7]);
  const all = chanceTable(mean, 20);
  return { mean, upTo: all.slice(0, all.findIndex((p) => p >= 0.99) + 1) };
}
/** The part of the table that matters: from a little below the average to its end. */
export const needTable = (many: string, x: Need): Table => {
  const from = Math.max(0, Math.floor(x.mean) - 1);
  return table([`Number of ${many}`, 'Chance that at most so many are needed'], x.upTo.slice(from).map((p, i) => [String(from + i), toDecimals(p, 3)]));
};

/** Chances, in whole per cents, that exactly 0, 1, 2, 3 and 4 parts are needed in the life of a machine. */
export const LIVES = [
  [50, 28, 14, 6, 2], [60, 24, 10, 4, 2], [40, 30, 18, 9, 3], [55, 25, 12, 6, 2], [35, 32, 20, 9, 4], [65, 20, 9, 4, 2], [45, 30, 15, 7, 3], [30, 34, 21, 11, 4],
] as const;
export const lifeTable = (many: string, pct: readonly number[]): Table =>
  table([`${many.charAt(0).toUpperCase()}${many.slice(1)} needed in the life of the machine`, 'Chance'], pct.map((p, n) => [n === 0 ? 'None' : String(n), `${p}%`]));
