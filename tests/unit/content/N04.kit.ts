/** Second methods for the tests of N04 and N05: tables read from the page, first plans and loops written apart from the engine. */
import type { RichText } from '@/content/types';
import { flow } from '../engine/operations/transport.flow';
import { n } from './C01.suite';

export type Pair = [number, number];
type Grid = readonly (readonly number[])[];
export type Sheet = { prompt: RichText };
export const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const rowsOf = (q: Sheet, t = 0) => q.prompt.tables![t]!.rows;
export const cost = (q: Sheet) => rowsOf(q).slice(0, -1).map((r) => r.slice(1, -1).map((c) => (/barred/i.test(c) ? 9_999 : n(c))));
export const supply = (q: Sheet) => rowsOf(q).slice(0, -1).map((r) => n(r.at(-1)));
export const demand = (q: Sheet) => rowsOf(q).at(-1)!.slice(1, -1).map((c) => n(c));
export const loads = (q: Sheet, t = 1) => rowsOf(q, t).map((r) => r.slice(1).map((c) => (c === '—' ? null : n(c))));
export const cellAt = (s: string): Pair => ['ABCD'.indexOf(s[0]!), 'PQRS'.indexOf(s[2]!)];
export const nameOf = ([i, j]: Pair) => `${'ABCD'[i]}–${'PQRS'[j]}`;
export const price = (k: Grid, x: (number | null)[][]) => add(x.flatMap((r, i) => r.map((v, j) => (v ?? 0) * k[i]![j]!)));
export const ask = (q: Sheet, re: RegExp) => re.exec(q.prompt.text)!.slice(1);
/** The lowest cost by the flow method, from the printed table. */
export const lowest = (q: Sheet) => flow(cost(q), supply(q), demand(q)).cost;

type Rule = (open: Pair[], c: Grid, room: (x: Pair) => number) => Pair;
export function firstPlan(c: Grid, s0: readonly number[], d0: readonly number[], next: Rule) {
  const [s, d] = [[...s0], [...d0]];
  const x: (number | null)[][] = c.map((r) => r.map(() => null));
  const order: Pair[] = [];
  for (;;) {
    const open = c.flatMap((r, i) => r.map((_, j): Pair => [i, j])).filter(([i, j]) => s[i]! > 0 && d[j]! > 0);
    if (open.length === 0) return { x, order, cost: price(c, x) };
    const [i, j] = next(open, c, ([a, b]) => Math.min(s[a]!, d[b]!));
    const v = Math.min(s[i]!, d[j]!);
    x[i]![j] = v; s[i]! -= v; d[j]! -= v; order.push([i, j]);
  }
}
export const corner: Rule = (open) => open[0]!;
/** The cheapest open route; among equals the one with most room. */
export const cheap: Rule = (open, c, room) => [...open].sort((a, b) => c[a[0]]![a[1]]! - c[b[0]]![b[1]]! || room(b) - room(a))[0]!;
export const penalties = (open: Pair[], c: Grid) => [0, 1].flatMap((side) => [0, 1, 2, 3].map((k) => open.filter((o) => o[side] === k).sort((a, b) => c[a[0]]![a[1]]! - c[b[0]]![b[1]]!))).filter((l) => l.length > 1)
  .map((l) => ({ gap: c[l[1]![0]]![l[1]![1]]! - c[l[0]![0]]![l[0]![1]]!, cells: l.filter((o) => c[o[0]]![o[1]]! === c[l[0]![0]]![l[0]![1]]!) }));
export const penal: Rule = (open, c, room) => {
  if (new Set(open.map((o) => o[0])).size === 1 || new Set(open.map((o) => o[1])).size === 1) return cheap(open, c, room);
  const lines = penalties(open, c);
  const top = Math.max(...lines.map((l) => l.gap));
  return cheap(lines.filter((l) => l.gap === top).flatMap((l) => l.cells), c, room);
};
export const startOf = (q: Sheet, rule: Rule) => firstPlan(cost(q), supply(q), demand(q), rule);

/** The corners of the loop of an empty route, found by walking from its place back to its source over used routes. */
export function corners(x: (number | null)[][], [r, c]: Pair): Pair[] {
  const walk = (col: number, seen: string[], path: Pair[]): Pair[] | null => {
    for (let i = 0; i < x.length; i++) {
      if (x[i]![col] === null || seen.includes(`r${i}`)) continue;
      const p: Pair[] = [...path, [i, col]];
      if (i === r) return p;
      for (let j = 0; j < x[i]!.length; j++) {
        if (x[i]![j] === null || seen.includes(`c${j}`)) continue;
        const done = walk(j, [...seen, `r${i}`, `c${j}`], [...p, [i, j]]);
        if (done) return done;
      }
    }
    return null;
  };
  return walk(c, [`c${c}`], [[r, c]])!;
}
/** What one unit round the loop changes, and how much can move. */
export const change = (k: Grid, x: (number | null)[][], cell: Pair) => {
  const path = corners(x, cell);
  return { per: add(path.map(([i, j], z) => (z % 2 === 0 ? 1 : -1) * k[i]![j]!)), most: Math.min(...path.filter((_, z) => z % 2 === 1).map(([i, j]) => x[i]![j]!)), path };
};
export const empties = (x: (number | null)[][]) => x.flatMap((r, i) => r.flatMap((v, j) => (v === null ? [[i, j] as Pair] : [])));
/** Goods that must run over one route first; the rest at the lowest cost. */
export const withFixed = (k: Grid, s: number[], d: number[], [r, c]: Pair, q: number) => q * k[r]![c]! + flow(k, s.map((v, i) => (i === r ? v - q : v)), d.map((v, j) => (j === c ? v - q : v))).cost;
