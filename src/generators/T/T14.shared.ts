/** T14 shared pieces: freight tables as they are printed and read back, and draws of small problems with round loads. */
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import { level, type Cell, type Freight, type Loads } from '@/engine/operations/transport';
import type { Rng } from '../rng';
import { count, readNumber } from '../C/costing.shared';
import { at } from './T12.shared';

export { again, at, twoMarks, whole } from './T12.shared';

export const ROWS = ['A', 'B', 'C', 'D'];
export const COLS = ['P', 'Q', 'R', 'S'];
const LOADS = ['crates', 'sacks', 'drums', 'bales', 'cartons'] as const;
export const ONE: Record<string, string> = { crates: 'crate', sacks: 'sack', drums: 'drum', bales: 'bale', cartons: 'carton' };
export const pickLoad = (rng: Rng): string => rng.pick(LOADS);

const list = (xs: readonly string[]) => `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;
export const plants = (p: Freight) => list(ROWS.slice(0, p.supply.length));
export const shops = (p: Freight) => list(COLS.slice(0, p.demand.length));
export const intro = (firm: string, load: string, p: Freight): string =>
  `${firm} sends ${load} from plants ${plants(p)} to shops ${shops(p)}. The table shows the cost of ${ONE[load] === undefined ? 'one' : `a ${ONE[load]}`} on each route in rupees, what the plants can supply and what the shops need.`;

/** The cost table with supply and demand. A route can be barred, and a dummy line is named. */
export function freightTable(p: Freight, { barred, inside }: { barred?: Cell; inside?: 'cost' | 'profit' } = {}): Table {
  const rows = p.cost.map((r, i) => [at(ROWS, i), ...r.map((k, j) => (barred && barred[0] === i && barred[1] === j ? 'barred' : count(k))), count(at(p.supply, i))]);
  return table(['From', ...COLS.slice(0, p.demand.length), 'Supply'], [...rows, ['Demand', ...p.demand.map(count), '—']], inside === 'profit' ? 'Profit on each route (₹), supply and demand' : 'Cost on each route (₹), supply and demand');
}
export const planTable = (loads: Loads, names: { rows?: readonly string[]; cols?: readonly string[]; caption?: string } = {}): Table =>
  table(['From', ...(names.cols ?? COLS.slice(0, at(loads, 0).length))], loads.map((r, i) => [at(names.rows ?? ROWS, i), ...r.map((x) => (x === null ? '—' : count(x)))]), names.caption ?? 'Plan');

type WithPrompt = Pick<McqQuestion, 'prompt'>;
/** The first table of the prompt; a barred route gets a cost that no plan can bear. */
export const BAR = 10_000;
export function readFreight(q: WithPrompt): Freight {
  const rows = q.prompt.tables?.[0]?.rows ?? [];
  const body = rows.slice(0, -1);
  return {
    cost: body.map((r) => r.slice(1, -1).map((c) => (c === 'barred' ? BAR : readNumber(c)))),
    supply: body.map((r) => readNumber(r[r.length - 1])),
    demand: at(rows, rows.length - 1).slice(1, -1).map(readNumber),
  };
}
export const readPlan = (q: WithPrompt): Loads => (q.prompt.tables?.[1]?.rows ?? []).map((r) => r.slice(1).map((c) => (c === '—' ? null : readNumber(c))));
export const routeText = ([r, c]: Cell): string => `${at(ROWS, r)}–${at(COLS, c)}`;
export const readRoute = (s: string | undefined): Cell => {
  const m = /([A-D])–([P-S])/.exec(s ?? '');
  return [ROWS.indexOf(m?.[1] ?? ''), COLS.indexOf(m?.[2] ?? '')];
};

/** Random costs, and loads in steps of 5. `gap` is supply less demand. */
export function drawFreight(rng: Rng, m: number, n: number, { low = 3, high = 25, gap = 0 }: { low?: number; high?: number; gap?: number } = {}): Freight | null {
  const supply = Array.from({ length: m }, () => rng.step(20, 90, 5));
  const total = supply.reduce((a, b) => a + b, 0) - gap;
  const parts = Array.from({ length: n - 1 }, () => rng.step(20, 90, 5));
  const last = total - parts.reduce((a, b) => a + b, 0);
  if (last < 15 || last > 100) return null;
  return { cost: Array.from({ length: m }, () => Array.from({ length: n }, () => rng.int(low, high))), supply, demand: [...parts, last] };
}
export { level };
