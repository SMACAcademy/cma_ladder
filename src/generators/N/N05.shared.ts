/** N05 shared pieces: makers with normal time and overtime, tables with barred routes and dummies, and best plans when totals differ. */
import type { McqQuestion, Table } from '@/content/types';
import { table } from '@/content/rich';
import { M, bestPlan } from '@/engine/operations/freightCases';
import type { Freight, Loads } from '@/engine/operations/transport';
import type { Rng } from '../rng';
import { count, sum } from '../C/costing.shared';
import { COLS, ROWS, at, sg } from './N04.shared';
import { readSigned } from './N07.shared';

export { M };
export { readSigned };
export interface Maker { firm: string; goods: string; one: string }
const MAKERS: readonly Maker[] = [
  { firm: 'Tarangini Pumps', goods: 'pumps', one: 'pump' },
  { firm: 'Shyamala Cycles', goods: 'cycles', one: 'cycle' },
  { firm: 'Indukala Coolers', goods: 'coolers', one: 'cooler' },
  { firm: 'Pallavi Chairs', goods: 'chairs', one: 'chair' },
  { firm: 'Vrinda Heaters', goods: 'heaters', one: 'heater' },
  { firm: 'Kamakshi Mixers', goods: 'mixers', one: 'mixer' },
];
export const pickMaker = (rng: Rng): Maker => rng.pick(MAKERS);

const shown = (k: number) => (k >= M ? 'barred' : sg(k));
/** Any problem as a table: `rows` and `cols` name the lines, `side` and `foot` the totals. */
export const caseTable = (caption: string, corner: string, rows: readonly string[], cols: readonly string[], p: Freight, side = 'Supply', foot = 'Demand'): Table =>
  table([corner, ...cols.slice(0, p.demand.length), side], [...p.cost.map((r, i) => [at(rows, i), ...r.map(shown), count(at(p.supply, i))]), [foot, ...p.demand.map(count), '—']], caption);
/** Reads table `t`: signed figures, 'barred' as M. */
export function readCase(q: Pick<McqQuestion, 'prompt'>, t = 0): Freight {
  const rows = q.prompt.tables?.[t]?.rows ?? [];
  const body = rows.slice(0, -1);
  return {
    cost: body.map((r) => r.slice(1, -1).map((c) => (c === 'barred' ? M : readSigned(c)))),
    supply: body.map((r) => readSigned(r[r.length - 1])),
    demand: at(rows, rows.length - 1).slice(1, -1).map(readSigned),
  };
}

/** Totals made equal: a dummy row (costs `short`) if goods are missing, a dummy column (costs `spare`) if some are left over. */
export function fill(p: Freight, { short, spare }: { short?: readonly number[]; spare?: readonly number[] } = {}): Freight {
  const gap = sum(p.supply) - sum(p.demand);
  if (gap > 0) return { cost: p.cost.map((r, i) => [...r, spare?.[i] ?? 0]), supply: p.supply, demand: [...p.demand, gap] };
  if (gap < 0) return { cost: [...p.cost, p.demand.map((_, j) => short?.[j] ?? 0)], supply: [...p.supply, -gap], demand: p.demand };
  return p;
}
/** Does the plan send goods over a barred route? The total says nothing about it, as a large plan can cost more than M. */
export const usesBarred = (p: Freight, x: Loads): boolean => x.some((r, i) => r.some((v, j) => (v ?? 0) > 0 && at(at(p.cost, i), j) >= M));
/** The best plan, or null if it needs a barred route. */
export function solve(q: Freight): { loads: Loads; cost: number } | null {
  const b = bestPlan(q);
  return b && !usesBarred(q, b.loads) ? b : null;
}
export const swapCell = (p: Freight, r: number, c: number, k: number): Freight => ({ ...p, cost: p.cost.map((row, i) => row.map((x, j) => (i === r && j === c ? k : x))) });
export const highest = (m: readonly (readonly number[])[]): number => Math.max(...m.flat());
/** Profits as losses against the highest one; a dummy earns nothing. */
export const turned = (q: Freight): Freight => { const top = highest(q.cost); return { ...q, cost: q.cost.map((r) => r.map((x) => top - x)) }; };
/** Highest profit when all totals are equal (dummy cells hold what the dummy earns). */
export function bestProfit(q: Freight): { loads: Loads; profit: number } | null {
  const b = solve(turned(q));
  return b && { loads: b.loads, profit: sum(q.cost.flatMap((r, i) => r.map((x, j) => x * (at(at(b.loads, i), j) ?? 0)))) };
}
export const nameR = (i: number, m: number): string => (i < m ? at(ROWS, i) : 'Dummy');
export const nameC = (j: number, n: number): string => (j < n ? at(COLS, j) : 'Dummy');
/** 'A–P 40, B–Q 20' of the real loads; lines beyond m and n are the dummy. */
export const loadsLine = (x: Loads, rows: readonly string[], cols: readonly string[]): string =>
  x.flatMap((r, i) => r.flatMap((v, j) => (v ? [`${at(rows, i)}–${at(cols, j)} ${count(v)}`] : []))).join(', ');
export const worth = (x: Loads, k: readonly (readonly number[])[]): string =>
  x.flatMap((r, i) => r.flatMap((v, j) => { const c = at(at(k, i), j); return v && c !== 0 ? [`${count(v)} × ${c < 0 ? `(${sg(c)})` : c}`] : []; })).join(' + ');
export const rowsOf = (m: number): string[] => [...ROWS.slice(0, m), 'Dummy'];
export const colsOf = (n: number): string[] => [...COLS.slice(0, n), 'Dummy'];
/** A plan without a test: the cheapest open cells of the group `first`, then the cheapest of all others. */
export function inTurn(p: Freight, first: (cell: readonly [number, number]) => boolean): number {
  const [s, d] = [[...p.supply], [...p.demand]];
  const cells = p.cost.flatMap((r, i) => r.map((k, j) => ({ i, j, k, late: first([i, j]) ? 0 : 1 }))).sort((a, b) => a.late - b.late || a.k - b.k);
  let z = 0;
  for (const { i, j, k } of cells) {
    const v = Math.min(at(s, i), at(d, j));
    z += v * k; s[i] = at(s, i) - v; d[j] = at(d, j) - v;
  }
  return z;
}
/** The plan that always takes the best open route of the table and never looks back; `up` for profits. */
export function hasty(p: Freight, up = false): number {
  const [s, d] = [[...p.supply], [...p.demand]];
  const cells = p.cost.flatMap((r, i) => r.map((k, j) => ({ i, j, k }))).sort((a, b) => (up ? b.k - a.k : a.k - b.k));
  let z = 0;
  for (const { i, j, k } of cells) {
    const v = Math.min(at(s, i), at(d, j));
    z += v * k; s[i] = at(s, i) - v; d[j] = at(d, j) - v;
  }
  return z;
}
