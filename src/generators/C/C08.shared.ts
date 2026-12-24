/** C08 shared pieces: stock movements that give whole prices, how they are printed, and how they are read again. */
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion, Table } from '@/content/types';
import { table } from '@/content/rich';
import type { Rng } from '../rng';
import { count, readNumber, rupees, type OptionFormat } from './costing.shared';
import type { Item } from './C07.shared';

/** A price for one unit, in rupees and paise. */
export const RATE: OptionFormat = { dp: 2, text: (n) => `₹ ${toDecimals(n, 2)}`, roundingNote: 'Prices in the options are rounded to two decimal places.' };

export const RETURN_RULE = 'Goods returned to store come in at the price at which they were issued and take their place after the stock then in hand.';
export const MOVING = 'A new average is worked out after every receipt.';

export interface Lot {
  qty: number;
  rate: number;
}

/** A receipt that moves the average price of a stock to another whole rupee. */
export function nextLot(rng: Rng, stock: Lot): { lot: Lot; average: number } | null {
  const average = stock.rate + rng.pick([-1, 1, 1]) * rng.int(2, 6);
  const qty = Math.round(stock.qty * rng.pick([0.5, 1, 1.5, 2, 3]));
  const rate = average + ((average - stock.rate) * stock.qty) / qty;
  if (qty % 10 !== 0 || rate % 1 !== 0 || rate < 10) return null;
  return { lot: { qty, rate }, average };
}

export const dayOf = (n: number, month: string): string => `${n} ${month.split(' ')[0]}`;

/** Movements in a table: date, what happened, quantity, price of a receipt. */
export function moveTable(rows: readonly { day: string; what: string; qty: number; rate?: number }[], i: Item): Table {
  return table(['Date', 'Movement', `Quantity (${i.many})`, `Price a ${i.one}`], rows.map((r) => [r.day, r.what, count(r.qty), r.rate === undefined ? '—' : rupees(r.rate)]));
}

export interface Move extends Lot {
  what: string;
}
/** The printed movements again, in order; an issue has no price. */
export const readMoves = (q: McqQuestion): Move[] =>
  (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ what: r[1] ?? '', qty: readNumber(r[2]), rate: readNumber(r[3]) }));
