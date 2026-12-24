/** Shared by the written questions on limiting factors (C36): product lines, and the best mix for a number of hours. */
import type { Rng } from '@/generators/rng';
import { bestMix } from '@/engine/costing/marginal';

export { grab, rupeeCheck, statement, unitCheck, type Row } from '../P08/C22.kit';

export interface Goods {
  firm: string;
  /** The material that all three products take. */
  stuff: string;
  names: readonly [string, string, string];
}
const GOODS: Goods[] = [
  { firm: 'Nilima Kitchenware', stuff: 'steel', names: ['Kettles', 'Steamers', 'Trays'] },
  { firm: 'Harit Garden Tools', stuff: 'steel', names: ['Spades', 'Rakes', 'Shears'] },
  { firm: 'Surya Lights', stuff: 'brass', names: ['Lanterns', 'Lamps', 'Torches'] },
  { firm: 'Vasant Furniture', stuff: 'wood', names: ['Desks', 'Shelves', 'Benches'] },
  { firm: 'Megha Rainwear', stuff: 'rubber', names: ['Raincoats', 'Umbrellas', 'Gumboots'] },
  { firm: 'Tarang Sports', stuff: 'wood', names: ['Bats', 'Stumps', 'Pads'] },
  { firm: 'Lipi Stationery', stuff: 'paper', names: ['Files', 'Folders', 'Registers'] },
  { firm: 'Dhara Pumps', stuff: 'steel', names: ['Hand pumps', 'Foot pumps', 'Valves'] },
];
export const pickGoods = (rng: Rng): Goods => rng.pick(GOODS);
export const at = (xs: readonly number[], i: number): number => xs[i] as number;
/** Places of the products, best first. */
export const ranked = (xs: readonly number[]): [number, number, number] => [0, 1, 2].sort((a, b) => at(xs, b) - at(xs, a)) as [number, number, number];
export const total = (xs: readonly number[], ys: readonly number[]): number => xs.reduce((s, x, i) => s + x * at(ys, i), 0);
export const mixOf = (each: readonly number[], hours: readonly number[], demand: readonly number[], available: number, promised?: readonly number[]): number[] =>
  bestMix(each.map((c, i) => ({ contribution: c, factor: at(hours, i), demand: at(demand, i), ...(promised ? { promised: at(promised, i) } : {}) })), available);
export const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);
