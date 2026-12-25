/** Shared by the written questions of N05: tables with named lines, barred cells and dummies, and plans that are tested line by line. */
import type { Table } from '@/content/types';
import { M } from '@/engine/operations/freightCases';
import type { Freight, Loads } from '@/engine/operations/transport';
import { at, sum } from '@/generators/N/N04.shared';
import { num } from './kit';
import { route, signed, type Names } from './N04.kit';

export { at, sum } from '@/generators/N/N04.shared';
export { M, fill, highest, pickMaker, readCase, solve, usesBarred } from '@/generators/N/N05.shared';

const minus = (n: number) => (n < 0 ? `(${signed(n)})` : signed(n));
const cell = (k: number) => (k >= M ? 'M' : signed(k));
/** The cost table that is solved, with M for barred cells. */
export const costTable = (caption: string, corner: string, p: Freight, names: Names, side = 'Supply', foot = 'Demand'): Table => ({
  caption,
  head: [corner, ...names.cols, side],
  rows: [...p.cost.map((r, i) => [at(names.rows, i), ...r.map(cell), num(at(p.supply, i))]), [foot, ...p.demand.map(num), num(sum(p.demand))]],
});
/** Index of each empty cell; barred cells are named in one line. */
export const testLines = (p: Freight, x: Loads, { u, v }: { u: number[]; v: number[] }, names: Names): string => {
  const lines = x.flatMap((r, i) => r.flatMap((q, j) => {
    const k = at(at(p.cost, i), j);
    if (q !== null || k >= M) return [];
    return [`- ${route(names, [i, j])}: ${signed(k)} − ${minus(at(u, i))} − ${minus(at(v, j))} = ${signed(k - at(u, i) - at(v, j))}`];
  }));
  const barred = p.cost.some((r) => r.some((k) => k >= M));
  return `${lines.join('\n')}${barred ? '\nBarred cells hold M, so their figure is far above nil.' : ''}`;
};
export const figures = ({ u, v }: { u: number[]; v: number[] }, names: Names): string =>
  `Row figures u: ${u.map((x, i) => `${at(names.rows, i)} ${signed(x)}`).join(', ')}\nColumn figures v: ${v.map((x, j) => `${at(names.cols, j)} ${signed(x)}`).join(', ')}`;
export const plan = (x: Loads, names: Names): string => x.flatMap((r, i) => r.flatMap((v, j) => (v ? [`${route(names, [i, j])} ${num(v)}`] : []))).join(', ');
/** Load × cost of each cell that costs something. */
export const priced = (k: readonly (readonly number[])[], x: Loads): string =>
  x.flatMap((r, i) => r.flatMap((v, j) => { const c = at(k, i)[j] ?? 0; return v && c !== 0 ? [`${num(v)} × ${minus(c)}`] : []; })).join(' + ');
export const planCost = (k: readonly (readonly number[])[], x: Loads): number => sum(x.flatMap((r, i) => r.map((v, j) => (v ?? 0) * (at(k, i)[j] ?? 0))));
