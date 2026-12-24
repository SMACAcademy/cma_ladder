/** N04 shared pieces, also used by N05: firms that send goods, the tables of freight and plans, and draws of problems with round loads. */
import type { McqQuestion, Table } from '@/content/types';
import { table } from '@/content/rich';
import { used, type Cell, type Freight, type Loads } from '@/engine/operations/transport';
import type { Rng } from '../rng';
import { count, rupees, sum } from '../C/costing.shared';
import { COLS, ROWS, routeText } from '../T/T14.shared';
import { at } from './N07.shared';

export { twoMarks } from '../C/C10.shared';
export { again } from '../T/T12.shared';
export { COLS, ROWS, freightTable, planTable, readFreight, readPlan, readRoute, routeText } from '../T/T14.shared';
export { at, list as signedList, sg } from './N07.shared';

export interface World {
  firm: string;
  goods: string;
  one: string;
  from: string;
  froms: string;
  to: string;
  tos: string;
}
const WORLDS: readonly World[] = [
  { firm: 'Kasturi Rice Mills', goods: 'sacks', one: 'sack', from: 'mill', froms: 'mills', to: 'market', tos: 'markets' },
  { firm: 'Dhanush Bricks', goods: 'pallets', one: 'pallet', from: 'kiln', froms: 'kilns', to: 'site', tos: 'sites' },
  { firm: 'Purnima Dairy', goods: 'cans', one: 'can', from: 'dairy', froms: 'dairies', to: 'town', tos: 'towns' },
  { firm: 'Malhar Steel', goods: 'coils', one: 'coil', from: 'works', froms: 'works', to: 'depot', tos: 'depots' },
  { firm: 'Aranya Timber', goods: 'stacks', one: 'stack', from: 'sawmill', froms: 'sawmills', to: 'yard', tos: 'yards' },
  { firm: 'Vasanta Fertilisers', goods: 'bags', one: 'bag', from: 'plant', froms: 'plants', to: 'district', tos: 'districts' },
  { firm: 'Neelam Glass', goods: 'cases', one: 'case', from: 'furnace', froms: 'furnaces', to: 'dealer', tos: 'dealers' },
];
export const pickWorld = (rng: Rng): World => rng.pick(WORLDS);
export const worldOf = (text: string): World => WORLDS.find((w) => text.includes(w.firm)) as World;
export const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
export const listAnd = (xs: readonly string[]): string => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${at(xs, xs.length - 1)}`);
export const intro = (w: World, p: Freight): string =>
  `${w.firm} sends ${w.goods} from the ${w.froms} ${listAnd(ROWS.slice(0, p.supply.length))} to the ${w.tos} ${listAnd(COLS.slice(0, p.demand.length))}. The table shows the freight for one ${w.one} on each route, and the supply and demand of a week.`;

export const kAt = (p: Freight, [r, c]: Cell): number => at(at(p.cost, r), c);
export const loadAt = (x: Loads, [r, c]: Cell): number => at(at(x, r), c) ?? 0;
export const sameCell = (a: Cell, b: Cell): boolean => a[0] === b[0] && a[1] === b[1];
export const allCells = (p: Freight): Cell[] => p.cost.flatMap((r, i) => r.map((_, j): Cell => [i, j]));
export const emptyCells = (x: Loads): Cell[] => x.flatMap((r, i) => r.flatMap((v, j): Cell[] => (v === null ? [[i, j]] : [])));
/** 'A–P 40 × 7 + B–Q …' of the real loads. */
export const costLine = (p: Freight, x: Loads): string => used(x).filter((c) => loadAt(x, c) > 0).map((c) => `${count(loadAt(x, c))} × ${kAt(p, c)}`).join(' + ');
export const orderLine = (order: readonly Cell[], x: Loads): string => order.map((c) => `${routeText(c)} ${count(loadAt(x, c))}`).join(', ');
export const pathLine = (path: readonly Cell[]): string => path.map((c, i) => `${routeText(c)} (${i % 2 === 0 ? '+' : '−'})`).join(', ');
export const TIES_LEAST = 'If several open routes are equally cheap, the one that can take the largest load comes first.';
export const TIES_VOGEL = 'If penalties are equal, take the line with the cheapest route. If these are equal too, take the route that can take the larger load.';
export const CLOSED = 'Penalties are worked out again after each load, from the lines that are still open.';
export const WORST_FIRST = 'If several empty routes would save money, the one with the largest saving for each unit is used first.';

/** Costs between `low` and `high`, loads in steps of 5; `gap` is supply less demand. */
export function drawProblem(rng: Rng, m: number, n: number, { low = 4, high = 22, gap = 0, least = 15, most = 90 }: { low?: number; high?: number; gap?: number; least?: number; most?: number } = {}): Freight | null {
  const supply = Array.from({ length: m }, () => rng.step(Math.max(20, least), most, 5));
  const parts = Array.from({ length: n - 1 }, () => rng.step(least, most - 10, 5));
  const last = sum(supply) - gap - sum(parts);
  if (last < least || last > most + 10) return null;
  return { cost: Array.from({ length: m }, () => Array.from({ length: n }, () => rng.int(low, high))), supply, demand: rng.shuffle([...parts, last]) };
}
/** Row and column figures, as a table of two lines cannot show them on a phone: in words. */
export const figuresLine = ({ u, v }: { u: readonly number[]; v: readonly number[] }): { rows: string; cols: string } => {
  const f = (x: number) => (x < 0 ? `−${count(-x)}` : count(x));
  return { rows: u.map((x, i) => `${at(ROWS, i)} ${f(x)}`).join(', '), cols: v.map((x, i) => `${at(COLS, i)} ${f(x)}`).join(', ') };
};
/** Reads 'A 0, B −3' in the order of the lines. */
export const readFigures = (s: string | undefined): number[] => [...(s ?? '').matchAll(/[A-DP-S] (−?\d+)/g)].map((m) => Number((m[1] ?? '').replace('−', '-')));
export const firstTable = (q: Pick<McqQuestion, 'prompt'>): Table | undefined => q.prompt.tables?.[0];
export { table, count, rupees, sum };
