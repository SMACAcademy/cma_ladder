/** T28 shared pieces: machines that wear out, items that fail suddenly, clean figures for both, and readers of the printed tables. */
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion, Table } from '@/content/types';
import { table } from '@/content/rich';
import { cheapest, failures, meanLife, yearlyAverages, type AverageRow, type Wear } from '@/engine/operations/replacement';
import type { Rng } from '../rng';
import { count, readNumber, rupees } from '../C/costing.shared';

export { twoMarks } from '../C/C10.shared';

export const at = (xs: readonly number[], i: number): number => xs[i] as number;
export const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'] as const;
export const word = (n: number): string => NUM[n as 0];
export const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
export const upTo = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1);
export const wholeNumber = (x: number): boolean => Math.abs(x - Math.round(x)) < 1e-6;

// ---------------------------------------------------------------- machines that wear out

export interface Machine {
  /** 'A delivery van of Meghna Couriers' */
  a: string;
  /** 'the van' */
  the: string;
  one: string;
}
const MACHINES: Machine[] = [
  { a: 'A delivery van of Meghna Couriers', the: 'the van', one: 'van' },
  { a: 'A power loom of Indus Weaves', the: 'the loom', one: 'loom' },
  { a: 'A fork-lift truck of Damodar Warehousing', the: 'the truck', one: 'truck' },
  { a: 'A printing press of Lekha Printers', the: 'the press', one: 'press' },
  { a: 'A harvester of Punarva Farms', the: 'the harvester', one: 'harvester' },
  { a: 'An air compressor of Zuari Fabricators', the: 'the compressor', one: 'compressor' },
  { a: 'A minibus of Yatri Travels', the: 'the bus', one: 'bus' },
  { a: 'A packing machine of Annam Foods', the: 'the machine', one: 'machine' },
  { a: 'A concrete mixer of Setu Builders', the: 'the mixer', one: 'mixer' },
  { a: 'A lathe of Trinetra Tools', the: 'the lathe', one: 'lathe' },
];
export const pickMachine = (rng: Rng): Machine => rng.pick(MACHINES);

export const YEAR_END = 'A machine is replaced only at the end of a year, by one of the same kind with the same costs.';
export const NO_INTEREST = 'Interest and tax are left out.';

export interface WearCase extends Wear {
  rows: AverageRow[];
  best: AverageRow;
}

/** Costs that rise faster each year and a resale value that falls more slowly each year; the average falls to one best year inside the table and then rises. */
export function wearCase(rng: Rng, years: number, scrap: 'falls' | 'fixed', fits: (c: WearCase) => boolean = () => true): WearCase | null {
  for (let i = 0; i < 80; i++) {
    const price = rng.step(80_000, 480_000, 10_000);
    const round = (x: number) => 1000 * Math.round(x / 1000);
    const running = [round(price * (0.06 + 0.08 * rng.next()))];
    let rise = price * (0.015 + 0.03 * rng.next());
    while (running.length < years) {
      running.push(round(at(running, running.length - 1) + rise));
      rise *= 1.25 + 0.5 * rng.next();
    }
    let value = scrap === 'fixed' ? round(price * (0.05 + 0.1 * rng.next())) : price * (0.62 + 0.13 * rng.next());
    const keep = 0.62 + 0.14 * rng.next();
    const resale = running.map(() => {
      const v = round(value);
      if (scrap === 'falls') value *= keep;
      return v;
    });
    const rows = yearlyAverages({ price, running, resale });
    const best = cheapest(rows);
    const others = rows.filter((r) => r !== best);
    // The average must fall all the way to the best year and rise all the way after it.
    if (rows.some((r, k) => k > 0 && (r.average < at(rows.map((x) => x.average), k - 1)) !== (r.year <= best.year))) continue;
    if (best.year < 2 || best.year === years || others.some((r) => r.average - best.average < 0.006 * best.average)) continue;
    const c = { price, running, resale, rows, best };
    if (fits(c)) return c;
  }
  return null;
}

const YEAR = 'Year';
export const wearTable = (c: Wear, resale = true): Table =>
  table(
    [YEAR, 'Running cost of the year', ...(resale ? ['Resale value at the end of the year'] : [])],
    c.running.map((r, i) => [String(i + 1), rupees(r), ...(resale ? [rupees(at(c.resale, i))] : [])]),
  );

type Q = Pick<McqQuestion, 'prompt'>;
/** A column of the first table, as numbers. */
export const column = (q: Q, col: number): number[] => (q.prompt.tables?.[0]?.rows ?? []).map((r) => readNumber(r[col]));

// ---------------------------------------------------------------- items that fail suddenly

export interface Lot {
  /** 'The halls of Navarang Exhibitions' */
  where: string;
  many: string;
  one: string;
}
const LOTS: Lot[] = [
  { where: 'The halls of Navarang Exhibitions', many: 'lamps', one: 'lamp' },
  { where: 'The signals of a metro line', many: 'relays', one: 'relay' },
  { where: 'The switchboards of Vidyut Mills', many: 'fuses', one: 'fuse' },
  { where: 'The street lights of a town', many: 'bulbs', one: 'bulb' },
  { where: 'The server rooms of Ankur Net', many: 'fans', one: 'fan' },
  { where: 'The cold stores of Himalaya Fruits', many: 'sensors', one: 'sensor' },
  { where: 'The meters of a water board', many: 'batteries', one: 'battery' },
  { where: 'The spinning frames of Tarang Yarns', many: 'belts', one: 'belt' },
];
export const pickLot = (rng: Rng): Lot => rng.pick(LOTS);

/** Whole per cents, in steps of 5, that add up to 100 and rise to a peak late in life, as with items that age. */
function lifeTables(periods: number): number[][] {
  const out: number[][] = [];
  const add = (xs: number[], left: number) => {
    if (xs.length === periods - 1) {
      if (left >= 10) out.push([...xs, left]);
      return;
    }
    for (let p = 5; p <= left - 10 && p <= 45; p += 5) add([...xs, p], left - p);
  };
  add([], 100);
  return out.filter((xs) => at(xs, 0) <= 15 && at(xs, 1) >= at(xs, 0) && Math.max(...xs) <= 45 && at(xs, 0) + at(xs, 1) <= 40 && Math.max(...xs.slice(2)) >= 25);
}
const LIVES = { 4: lifeTables(4), 5: lifeTables(5) } as const;
export const pickLife = (rng: Rng, periods: 4 | 5, fits: (pct: readonly number[]) => boolean = () => true): number[] | null => {
  for (let i = 0; i < 60; i++) {
    const p = rng.pick(LIVES[periods]);
    if (fits(p)) return p;
  }
  return null;
};
export const chancesOf = (pct: readonly number[]): number[] => pct.map((p) => p / 100);
export const lifeOf = (pct: readonly number[]): number => Math.round(1e6 * meanLife(chancesOf(pct))) / 1e6;
export const failed = (n: number, pct: readonly number[], periods?: number): number[] => failures(n, chancesOf(pct), periods === undefined ? {} : { periods });

export const lifeTable = (one: string, pct: readonly number[]): Table =>
  table(['Month', `Share of new ${one} that fails in this month`], pct.map((p, i) => [String(i + 1), `${p}%`]));

export const MONTH_END = 'All start new together. What fails in a month is replaced one by one at the end of that month.';
export const ONE_BY_ONE = 'Each one is replaced only when it has failed.';
export const GROUP = 'All are replaced together at the end of the period, whatever their age. Those that fail in between, and in its last month, are replaced one by one at the end of the month in which they fail.';

/** '312', '46.5', '12,000'. */
export const short = (n: number, dp = 2): string => {
  const v = Math.round(n * 10 ** dp) / 10 ** dp;
  const [w = '0', f] = toDecimals(v, dp).split('.');
  const tail = (f ?? '').replace(/0+$/, '');
  return `${count(Number(w))}${tail === '' ? '' : `.${tail}`}`;
};
