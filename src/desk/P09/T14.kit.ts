/** Shared by the written questions of T14: plans with loads × cost, the steps of Vogel's method, and the test in words. */
import type { Table } from '@/content/types';
import { used, type Cell, type Freight, type Loads, type VogelStep } from '@/engine/operations/transport';
import { COLS, ROWS, readFreight } from '@/generators/T/T14.shared';
import type { DeskSheet } from '../types';
import { num } from './kit';
import { at } from './T12.kit';

export const WORLD = [
  { firm: 'Nandini Tiles', goods: 'crates', one: 'crate' },
  { firm: 'Himgiri Paper', goods: 'bales', one: 'bale' },
  { firm: 'Vamsadhara Salt', goods: 'sacks', one: 'sack' },
  { firm: 'Kalinga Paints', goods: 'drums', one: 'drum' },
  { firm: 'Mayura Soap', goods: 'cartons', one: 'carton' },
] as const;

export const loadAt = (x: Loads, [r, c]: Cell): number => at(at(x, r), c) ?? 0;
export const signed = (n: number): string => (n < 0 ? `−${num(-n)}` : num(n));
const minus = (n: number) => (n < 0 ? `(${signed(n)})` : signed(n));

export type Names = { rows: readonly string[]; cols: readonly string[] };
/** Names of the lines; one more line than the real ones is the dummy. */
export const namesOf = (p: Freight, m: number, n: number): Names => ({
  rows: p.supply.map((_, i) => (i < m ? at(ROWS, i) : 'Dummy')),
  cols: p.demand.map((_, i) => (i < n ? at(COLS, i) : 'Dummy')),
});
export const route = (names: Names, [r, c]: Cell): string => `${at(names.rows, r)}–${at(names.cols, c)}`;

/** Each used route as 'load × cost'. */
export const planTable = (caption: string, p: Freight, x: Loads, names: Names): Table => ({
  caption,
  head: ['From', ...names.cols, 'Supply'],
  rows: [
    ...x.map((r, i) => [at(names.rows, i), ...r.map((v, j) => (v === null ? '—' : `${num(v)} × ${at(at(p.cost, i), j)}`)), num(at(p.supply, i))]),
    ['Demand', ...p.demand.map(num), num(p.demand.reduce((a, b) => a + b, 0))],
  ],
});
export const costText = (p: Freight, x: Loads): string => used(x).filter((c) => loadAt(x, c) > 0 && at(at(p.cost, c[0]), c[1]) > 0).map((c) => `${num(loadAt(x, c))} × ${at(at(p.cost, c[0]), c[1])}`).join(' + ');

export const vogelTable = (steps: readonly VogelStep[], x: Loads, names: Names): Table => ({
  caption: 'Steps of Vogel’s method',
  head: ['Load', 'Penalties of the plants', 'Penalties of the shops', 'Route', 'Quantity'],
  rows: steps.map((s, i) => {
    const list = (side: 'row' | 'col', ls: VogelStep['rows']) => ls.map((l) => {
      const t = `${at(side === 'row' ? names.rows : names.cols, l.line)} ${l.penalty}`;
      return s.pick?.side === side && s.pick.line === l.line ? `**${t}**` : t;
    }).join(', ');
    return s.pick
      ? [String(i + 1), list('row', s.rows), list('col', s.cols), route(names, s.cell), num(loadAt(x, s.cell))]
      : [String(i + 1), 'one line is left', '—', route(names, s.cell), num(loadAt(x, s.cell))];
  }),
});

export const lineText = ({ u, v }: { u: number[]; v: number[] }, names: Names): string =>
  `Row figures u: ${u.map((x, i) => `${at(names.rows, i)} ${signed(x)}`).join(', ')}\nColumn figures v: ${v.map((x, i) => `${at(names.cols, i)} ${signed(x)}`).join(', ')}`;
/** Cost − u − v for every empty route, one line each. */
export const testText = (p: Freight, x: Loads, { u, v }: { u: number[]; v: number[] }, names: Names): string =>
  x.flatMap((r, i) => r.flatMap((q, j) => {
    if (q !== null) return [];
    const [k, a, b] = [at(at(p.cost, i), j), at(u, i), at(v, j)];
    return [`- ${route(names, [i, j])}: ${k} − ${minus(a)} − ${minus(b)} = ${signed(k - a - b)}`];
  })).join('\n');
export const loopText = (path: readonly Cell[], names: Names): string => path.map((c, i) => `${route(names, c)} (${i % 2 === 0 ? '+' : '−'})`).join(', ');

/** The first table of a printed sheet. */
export const readSheet = (s: DeskSheet): Freight => readFreight(s);
