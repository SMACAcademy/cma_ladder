/**
 * Two-person zero-sum games. A table holds what the row player gains and the column player loses, so the row player
 * wants high figures and the column player low ones. Pay-offs are whole numbers; shares and values are exact fractions.
 *
 * Pure functions.
 */
import { Fraction } from '../math/fraction';

export type PayOffs = readonly (readonly number[])[];

const width = (m: PayOffs): number => m[0]?.length ?? 0;
const cell = (m: PayOffs, r: number, c: number): number => (m[r] as readonly number[])[c] as number;
export const columnOf = (m: PayOffs, c: number): number[] => m.map((row) => row[c] as number);

export const rowLows = (m: PayOffs): number[] => m.map((row) => Math.min(...row));
export const columnHighs = (m: PayOffs): number[] => Array.from({ length: width(m) }, (_, c) => Math.max(...columnOf(m, c)));
/** What the row player can be sure of with one fixed choice. */
export const maximin = (m: PayOffs): number => Math.max(...rowLows(m));
/** The most that the column player can lose with one fixed choice. */
export const minimax = (m: PayOffs): number => Math.min(...columnHighs(m));

export interface Pair {
  row: number;
  col: number;
}
/** Every cell that is the lowest of its row and the highest of its column. */
export function saddles(m: PayOffs): Pair[] {
  const [lows, highs] = [rowLows(m), columnHighs(m)];
  return m.flatMap((row, r) => row.flatMap((v, c) => (v === lows[r] && v === highs[c] ? [{ row: r, col: c }] : [])));
}

/** The same game as the column player would write it: own choices in the rows, own gains in the cells. */
export const otherSide = (m: PayOffs): number[][] => Array.from({ length: width(m) }, (_, c) => columnOf(m, c).map((v) => 0 - v));

// ---------------------------------------------------------------- dominance

export interface Cut {
  line: 'row' | 'column';
  /** Place in the first table. */
  index: number;
  /** One line that is never worse, or two whose plain average is never worse. */
  by: number[];
}
export interface Reduced {
  rows: number[];
  cols: number[];
  cuts: Cut[];
}
const never = (worse: readonly number[], better: readonly number[]) => worse.every((v, i) => v <= (better[i] as number));

/** One line of `own` (indices `live`) that others beat, seen by a player who wants high figures. */
function beaten(own: PayOffs, live: readonly number[], across: readonly number[], averages: boolean): Omit<Cut, 'line'> | null {
  const line = (i: number) => across.map((k) => cell(own, i, k));
  for (const i of live) {
    const by = live.find((k) => k !== i && never(line(i), line(k)));
    if (by !== undefined) return { index: i, by: [by] };
  }
  if (!averages) return null;
  for (const i of live) {
    for (const a of live) {
      for (const b of live) {
        if (a >= b || a === i || b === i) continue;
        const [x, y] = [line(a), line(b)];
        if (never(line(i).map((v) => 2 * v), x.map((v, k) => v + (y[k] as number)))) return { index: i, by: [a, b] };
      }
    }
  }
  return null;
}

/** Strikes out beaten rows and columns until none is left; single lines before averages of two. */
export function reduceGame(m: PayOffs, averages = false): Reduced {
  let rows = m.map((_, r) => r);
  let cols = (m[0] ?? []).map((_, c) => c);
  const turned = otherSide(m);
  const cuts: Cut[] = [];
  for (;;) {
    let cut: Cut | null = null;
    for (const avg of averages ? [false, true] : [false]) {
      const row = beaten(m, rows, cols, avg);
      const col = row ? null : beaten(turned, cols, rows, avg);
      cut = row ? { line: 'row', ...row } : col ? { line: 'column', ...col } : null;
      if (cut) break;
    }
    if (!cut) return { rows, cols, cuts };
    const gone = cut.index;
    if (cut.line === 'row') rows = rows.filter((r) => r !== gone);
    else cols = cols.filter((c) => c !== gone);
    cuts.push(cut);
  }
}
export const part = (m: PayOffs, rows: readonly number[], cols: readonly number[]): number[][] => rows.map((r) => cols.map((c) => cell(m, r, c)));

// ---------------------------------------------------------------- mixed strategies

export interface Mixed {
  /** Share of each row and of each column; choices that are not used have a share of 0. */
  rows: Fraction[];
  cols: Fraction[];
  value: Fraction;
}
const whole = (n: number) => new Fraction(n, 1);
const ZERO = whole(0);

/** What the row player expects in each column when the rows are mixed in these shares. */
export const againstColumns = (m: PayOffs, rows: readonly Fraction[]): Fraction[] =>
  Array.from({ length: width(m) }, (_, c) => rows.reduce((sum, p, r) => sum.add(p.mul(whole(cell(m, r, c)))), ZERO));
/** What the row player expects from each row when the columns are mixed in these shares. */
export const againstRows = (m: PayOffs, cols: readonly Fraction[]): Fraction[] => m.map((row) => cols.reduce((sum, q, c) => sum.add(q.mul(whole(row[c] as number))), ZERO));

/** A two by two game without a saddle point, by the method of odds. */
export function solveTwo(m: PayOffs): Mixed {
  if (m.length !== 2 || width(m) !== 2) throw new RangeError('solveTwo needs a two by two game');
  if (saddles(m).length > 0) throw new RangeError('the game has a saddle point: its answer is a pair of single choices');
  const [a, b, c, d] = [cell(m, 0, 0), cell(m, 0, 1), cell(m, 1, 0), cell(m, 1, 1)];
  const sum = a + d - b - c;
  const [p, q] = [new Fraction(d - c, sum), new Fraction(d - b, sum)];
  return { rows: [p, whole(1).sub(p)], cols: [q, whole(1).sub(q)], value: new Fraction(a * d - b * c, sum) };
}

export interface Drawn extends Mixed {
  /** The two choices of the player with many choices that meet at the best point. */
  used: [number, number];
  /** False when more than one mix reaches the value. */
  unique: boolean;
}
/**
 * A game with two rows and three or more columns, read off the lower edge of the lines. No saddle point. Null if the
 * edge has a flat top: then the column player has one best choice and the row player many mixes.
 */
export function solveTwoRows(m: PayOffs): Drawn | null {
  if (m.length !== 2) throw new RangeError('solveTwoRows needs two rows');
  if (saddles(m).length > 0) throw new RangeError('the game has a saddle point');
  const n = width(m);
  let best: Drawn | null = null;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const pair = part(m, [0, 1], [i, j]);
      if (saddles(pair).length > 0) continue;
      const s = solveTwo(pair);
      const all = againstColumns(m, s.rows).map((f) => f.toNumber());
      if (all.some((v) => v < s.value.toNumber() - 1e-9)) continue;
      const touching = all.filter((v) => Math.abs(v - s.value.toNumber()) < 1e-9).length;
      const cols = Array.from({ length: n }, (_, c) => (c === i ? (s.cols[0] as Fraction) : c === j ? (s.cols[1] as Fraction) : ZERO));
      best ??= { rows: s.rows, cols, value: s.value, used: [i, j], unique: touching === 2 };
    }
  }
  return best;
}
/** A game with two columns and three or more rows, read off the upper edge of the lines. No saddle point. */
export function solveTwoColumns(m: PayOffs): Drawn | null {
  const s = solveTwoRows(otherSide(m));
  return s && { ...s, rows: s.cols, cols: s.rows, value: ZERO.sub(s.value) };
}
