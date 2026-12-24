/** C07 shared pieces: things that are bought and stored, order-size figures that divide cleanly, and stock-level tables. */
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion, Table } from '@/content/types';
import { table } from '@/content/rich';
import type { Range } from '@/engine/costing/material';
import type { Rng } from '../rng';
import { cell, count, type OptionFormat } from './costing.shared';

export interface Item {
  name: string;
  /** '3,000 units' */
  many: string;
  one: string;
}

const ITEMS: Item[] = [
  { name: 'ball bearings', many: 'units', one: 'unit' },
  { name: 'brass valves', many: 'units', one: 'unit' },
  { name: 'control switches', many: 'units', one: 'unit' },
  { name: 'glass jars', many: 'units', one: 'unit' },
  { name: 'rubber seals', many: 'units', one: 'unit' },
  { name: 'copper wire', many: 'kg', one: 'kg' },
  { name: 'nylon granules', many: 'kg', one: 'kg' },
  { name: 'cotton yarn', many: 'kg', one: 'kg' },
  { name: 'aluminium strip', many: 'kg', one: 'kg' },
  { name: 'casting sand', many: 'kg', one: 'kg' },
];
export const pickItem = (rng: Rng): Item => rng.pick(ITEMS);

export const TIMES: OptionFormat = { dp: 1, text: (n) => `${toDecimals(n, 1)} times`, roundingNote: 'Figures in the options are rounded to one decimal place.' };
export const DAYS: OptionFormat = { dp: 0, text: (n) => `${count(n)} days`, roundingNote: 'Figures in the options are rounded to the nearest whole number of days.' };

export const EVEN_USE = 'Usage is even through the year, a new lot arrives as the last one runs out, and no safety stock is held.';

// ---------------------------------------------------------------- order size

export interface OrderCase {
  lot: number;
  orders: number;
  demand: number;
  perOrder: number;
  price: number;
  rate: number;
  /** Yearly cost of carrying one unit. */
  carry: number;
}

/** Every small set of figures whose order size, orders, cost per order and carrying cost are all whole. */
const CASES: OrderCase[] = [];
for (let lot = 100; lot <= 1500; lot += 50)
  for (const orders of [4, 5, 6, 8, 10, 12, 15, 16, 20, 24])
    for (const price of [20, 25, 30, 40, 50, 60, 75, 80, 100, 120, 150, 160, 200, 250])
      for (const rate of [8, 10, 12, 15, 16, 20]) {
        const carry = (price * rate) / 100;
        const perOrder = (lot * carry) / (2 * orders);
        if (carry % 1 === 0 && perOrder % 5 === 0 && perOrder >= 40 && perOrder <= 900) CASES.push({ lot, orders, demand: lot * orders, perOrder, price, rate, carry });
      }
export const orderCase = (rng: Rng, fits: (c: OrderCase) => boolean = () => true): OrderCase | null => {
  const c = rng.pick(CASES);
  return fits(c) ? c : null;
};

// ---------------------------------------------------------------- stock levels

export interface LevelCase {
  usage: Range;
  lead: Range;
  lot: number;
  per: 'day' | 'week';
}

/** Usage and lead time that spread evenly round the normal figure. */
export function levelCase(rng: Rng): LevelCase {
  const per = rng.pick(['day', 'week'] as const);
  const step = per === 'day' ? 5 : 20;
  const normal = step * rng.int(6, 20);
  const swing = step * rng.int(2, Math.floor(normal / step / 2));
  const [mid, gap] = per === 'day' ? [rng.int(5, 12), rng.int(1, 3)] : [rng.int(3, 6), rng.int(1, 2)];
  const usage = { min: normal - swing, normal, max: normal + swing };
  const lead = { min: mid - gap, normal: mid, max: mid + gap };
  return { usage, lead, per, lot: step * 10 * Math.ceil((normal * mid * (1.1 + rng.next())) / (step * 10)) };
}

const periods = (n: number, per: string) => `${n} ${per}${n === 1 ? '' : 's'}`;

/** The printed table of usage and lead time; the rows to show are named. */
export function levelTable(c: LevelCase, i: Item, show: readonly ('min' | 'normal' | 'max')[], leads: readonly ('min' | 'normal' | 'max')[], lot = true): Table {
  const name = { min: 'Minimum', normal: 'Normal', max: 'Maximum' };
  return table(['Particulars', 'Details'], [
    ...show.map((k) => [`${name[k]} usage`, `${count(c.usage[k])} ${i.many} a ${c.per}`]),
    ...leads.map((k) => [`${name[k]} lead time`, periods(c.lead[k], c.per)]),
    ...(lot ? [['Reorder quantity', `${count(c.lot)} ${i.many}`]] : []),
  ]);
}

/** The first number in the cell beside a label. */
export const num = (q: McqQuestion, label: string, col = 1): number => Number((/\d[\d,]*(?:\.\d+)?/.exec(cell(q, label, col) ?? '')?.[0] ?? 'NaN').replace(/,/g, ''));
