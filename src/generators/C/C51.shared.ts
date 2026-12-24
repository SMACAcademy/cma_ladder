/** Probabilities, tables of risk and stock cases shared by the templates of C51. */
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import { stockPayoff } from '@/engine/costing/decisions';
import type { Rng } from '../rng';
import type { Setting } from './C50.shared';
import { count, rupees } from './costing.shared';

/** Whole tenths: three probabilities that add up to 1. */
export const THREE = [[2, 5, 3], [3, 5, 2], [1, 6, 3], [3, 6, 1], [2, 6, 2], [4, 5, 1], [1, 5, 4], [5, 3, 2], [2, 3, 5], [6, 3, 1], [1, 3, 6], [4, 4, 2], [2, 4, 4], [3, 3, 4]] as const;
/** Four of them, with one clear peak. */
export const FOUR = [[1, 2, 4, 3], [2, 4, 3, 1], [1, 4, 3, 2], [2, 3, 4, 1], [4, 3, 2, 1], [1, 2, 3, 4], [3, 4, 2, 1], [2, 1, 4, 3], [3, 1, 4, 2]] as const;
export const pickThree = (rng: Rng): number[] => rng.pick(THREE).map((x) => x / 10);
export const pickFour = (rng: Rng): number[] => rng.pick(FOUR).map((x) => x / 10);

export const tidy = (x: number): number => Math.round(x * 1e6) / 1e6;
export const prob = (p: number): string => String(tidy(p));
/** ₹ 20,000 or −₹ 20,000. */
export const cash = (x: number): string => (x < 0 ? `−${rupees(-x)}` : x === 0 ? 'Nil' : rupees(x));
/** A signed figure of a table in ₹ thousand, inside a sum: 45, (−20). */
export const part = (x: number): string => (x < 0 ? `(−${count(-x)})` : count(x));
export const readCash = (s: string | undefined): number => {
  const t = s ?? '';
  return t === 'Nil' ? 0 : (t.startsWith('−') ? -1 : 1) * Number(t.replace(/[−₹,\s]/g, ''));
};

const LAST = 'Probability';
/** Payoffs in ₹ thousand, with the probabilities as the last row. */
export const riskTable = (s: Setting, t: readonly (readonly number[])[], p: readonly number[], caption: string, rows: readonly string[] = s.acts): Table => ({
  ...table(['Choice', ...s.events], [...t.map((r, i) => [rows[i] as string, ...r.map((x) => (x < 0 ? `−${-x}` : String(x)))]), [LAST, ...p.map(prob)]]), caption,
});
/** The table read back from a printed question. */
export function riskGrid(q: Pick<McqQuestion, 'prompt'>): { acts: string[]; t: number[][]; p: number[] } {
  const rows = q.prompt.tables?.[0]?.rows ?? [];
  const nums = (r: readonly string[] | undefined) => (r ?? []).slice(1).map((x) => Number(x.replace('−', '-')));
  const body = rows.filter((r) => r[0] !== LAST);
  return { acts: body.map((r) => r[0] as string), t: body.map(nums), p: nums(rows.find((r) => r[0] === LAST)) };
}

/** A seller who must buy before the demand is known. */
export interface Goods { who: string; many: string; one: string }
export const GOODS: readonly Goods[] = [
  { who: 'A flower shop near a temple', many: 'garlands', one: 'garland' },
  { who: 'A bakery in Mysuru', many: 'fresh cakes', one: 'cake' },
  { who: 'A stall at a railway station', many: 'lunch boxes', one: 'lunch box' },
  { who: 'A fish seller at a harbour', many: 'crates of prawns', one: 'crate' },
  { who: 'A dairy booth', many: 'cups of curd', one: 'cup' },
  { who: 'A juice counter in an office block', many: 'bottles of juice', one: 'bottle' },
  { who: 'A salad bar beside a gym', many: 'salad bowls', one: 'bowl' },
  { who: 'An evening paper shop', many: 'evening papers', one: 'paper' },
];
/** Cost, price and what a piece left over brings. A piece sold gains another amount than a piece left over loses. */
export const PRICES = [[30, 50, 15], [40, 60, 10], [40, 70, 25], [50, 80, 10], [60, 100, 30], [45, 70, 15], [60, 90, 40], [80, 120, 20], [50, 90, 20], [70, 100, 30], [20, 50, 10], [25, 40, 5]] as const;

export interface StockCase { goods: Goods; cost: number; price: number; salvage: number; gain: number; over: number; d: number[]; p: number[]; t: number[][] }
export function stockCase(rng: Rng, levels: 3 | 4): StockCase {
  const goods = rng.pick(GOODS);
  const [cost, price, salvage] = rng.pick(PRICES);
  const gap = rng.pick([10, 20]);
  const start = gap * rng.int(2, 6);
  const d = Array.from({ length: levels }, (_, i) => start + i * gap);
  const p = levels === 3 ? pickThree(rng) : pickFour(rng);
  return { goods, cost, price, salvage, gain: price - cost, over: cost - salvage, d, p, t: d.map((stock) => d.map((demand) => stockPayoff({ price, cost, salvage, stock, demand }))) };
}
export const demandTable = (x: Pick<StockCase, 'd' | 'p'>, label: string): Table => table([label, 'Probability'], x.d.map((n, i) => [String(n), prob(x.p[i] as number)]));
/** The facts of a stock case, read back: cost, price, salvage and the table of demand. */
export function readStock(q: Pick<McqQuestion, 'prompt'>): { c: number; p: number; s: number; d: number[]; w: number[] } {
  const [c, p, s] = [...q.prompt.text.matchAll(/₹ (\d+)/g)].map((m) => Number(m[1])) as [number, number, number];
  const rows = q.prompt.tables?.[0]?.rows ?? [];
  return { c, p, s, d: rows.map((r) => Number(r[0])), w: rows.map((r) => Number(r[1])) };
}
