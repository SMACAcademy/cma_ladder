/**
 * The simplex method in exact fractions, for a maximum with "no more than" limits. Every table is kept, so that
 * questions can print it and answers can show each turn. The index row is Zj − Cj: a maximum is reached when
 * no figure in it is negative.
 */
import { Fraction } from '../math/fraction';

export const frac = (n: number, d = 1): Fraction => new Fraction(n, d);
const ZERO = frac(0);
export const isNeg = (f: Fraction): boolean => f.numerator < 0;
export const isPos = (f: Fraction): boolean => f.numerator > 0;
export const isNil = (f: Fraction): boolean => f.numerator === 0;
const less = (a: Fraction, b: Fraction): boolean => isNeg(a.sub(b));

export interface Programme {
  /** Contribution of a unit of each product. */
  worth: readonly number[];
  /** One line for each limit: what a unit of each product takes, and what there is. */
  limits: readonly { takes: readonly number[]; rhs: number }[];
}
export interface Tableau {
  /** Cj for every column: the products, then one slack for each limit. */
  worth: Fraction[];
  /** The column that is basic in each row. */
  basis: number[];
  rows: Fraction[][];
  rhs: Fraction[];
}
const get = <V>(xs: readonly V[], i: number): V => xs[i] as V;

export function firstTable({ worth, limits }: Programme): Tableau {
  return {
    worth: [...worth.map((c) => frac(c)), ...limits.map(() => ZERO)],
    basis: limits.map((_, i) => worth.length + i),
    rows: limits.map((l, i) => [...l.takes.map((k) => frac(k)), ...limits.map((_, j) => frac(i === j ? 1 : 0))]),
    rhs: limits.map((l) => frac(l.rhs)),
  };
}

const weigh = (t: Tableau, column: readonly Fraction[]): Fraction => column.reduce((s, f, i) => s.add(f.mul(get(t.worth, get(t.basis, i)))), ZERO);
export const zj = (t: Tableau, col: number): Fraction => weigh(t, t.rows.map((r) => get(r, col)));
/** Zj − Cj for every column. */
export const indexRow = (t: Tableau): Fraction[] => t.worth.map((c, j) => zj(t, j).sub(c));
export const total = (t: Tableau): Fraction => weigh(t, t.rhs);

/** The column with the most negative index figure; null when the table is final. `tie` marks a second one as low. */
export function entering(t: Tableau): { col: number; tie: boolean } | null {
  const index = indexRow(t);
  let col = -1;
  index.forEach((f, j) => {
    if (isNeg(f) && (col < 0 || less(f, get(index, col)))) col = j;
  });
  return col < 0 ? null : { col, tie: index.filter((f) => f.eq(get(index, col))).length > 1 };
}
/** Quantity ÷ figure of the entering column, only where that figure is above nil. */
export const ratios = (t: Tableau, col: number): (Fraction | null)[] => t.rows.map((r, i) => (isPos(get(r, col)) ? get(t.rhs, i).div(get(r, col)) : null));
/** The row with the lowest ratio; null when no figure of the column is above nil, so that the plan has no end. */
export function leaving(t: Tableau, col: number): { row: number; tie: boolean } | null {
  const rs = ratios(t, col);
  let row = -1;
  rs.forEach((f, i) => {
    if (f && (row < 0 || less(f, get(rs, row) as Fraction))) row = i;
  });
  return row < 0 ? null : { row, tie: rs.filter((f) => f?.eq(get(rs, row) as Fraction)).length > 1 };
}

/** One turn: the column enters the basis in this row. */
export function turn(t: Tableau, row: number, col: number): Tableau {
  const key = get(get(t.rows, row), col);
  const lead = get(t.rows, row).map((f) => f.div(key));
  const leadRhs = get(t.rhs, row).div(key);
  return {
    worth: t.worth,
    basis: t.basis.map((b, i) => (i === row ? col : b)),
    rows: t.rows.map((r, i) => (i === row ? lead : r.map((f, j) => f.sub(get(r, col).mul(get(lead, j)))))),
    rhs: t.rhs.map((f, i) => (i === row ? leadRhs : f.sub(get(get(t.rows, i), col).mul(leadRhs)))),
  };
}

export type Outcome = 'best' | 'endless';
/** Every table from the first to the last, always entering the most negative index figure. */
export function solve(p: Programme): { outcome: Outcome; tables: Tableau[]; tie: boolean } {
  const tables = [firstTable(p)];
  let tie = false;
  for (let k = 0; k < 30; k++) {
    const t = get(tables, tables.length - 1);
    const e = entering(t);
    if (!e) return { outcome: 'best', tables, tie };
    const l = leaving(t, e.col);
    if (!l) return { outcome: 'endless', tables, tie };
    tie = tie || e.tie || l.tie;
    tables.push(turn(t, l.row, e.col));
  }
  throw new Error('simplex: no end after 30 turns');
}

/** What each column stands at in a table: products first, then slacks. */
export const plan = (t: Tableau): Fraction[] => t.worth.map((_, j) => (t.basis.includes(j) ? get(t.rhs, t.basis.indexOf(j)) : ZERO));
/** Worth of one more unit of each resource, read under the slacks of the last table. */
export const shadowPrices = (t: Tableau): Fraction[] => indexRow(t).slice(t.worth.length - t.rows.length);
/** Is there a column outside the basis with an index of nil? Then other plans earn as much. */
export const hasEqualPlans = (t: Tableau): boolean => indexRow(t).some((f, j) => isNil(f) && !t.basis.includes(j));
/** How far a resource may rise or fall before its shadow price changes; null means without end. */
export function rangeOf(t: Tableau, limit: number): { up: Fraction | null; down: Fraction | null } {
  const col = t.worth.length - t.rows.length + limit;
  let [up, down]: [Fraction | null, Fraction | null] = [null, null];
  t.rows.forEach((r, i) => {
    const k = get(r, col);
    if (isNil(k)) return;
    const reach = get(t.rhs, i).div(k);
    if (isNeg(k)) up = up === null || less(ZERO.sub(reach), up) ? ZERO.sub(reach) : up;
    else down = down === null || less(reach, down) ? reach : down;
  });
  return { up, down };
}
/** The dual: rows and columns change places. Minimise limits · y, with what each product takes, valued at y, at least its worth. */
export const dualOf = (p: Programme): { cost: number[]; needs: { takes: number[]; rhs: number }[] } => ({
  cost: p.limits.map((l) => l.rhs),
  needs: p.worth.map((c, j) => ({ takes: p.limits.map((l) => get(l.takes, j)), rhs: c })),
});
