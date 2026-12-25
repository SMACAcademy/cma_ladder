/**
 * The big M method for a lowest cost with "at least", "no more than" and "exactly" limits. The cost is turned into a
 * maximum of Z = −cost, each artificial variable has the contribution −M, and a figure of the index row has two
 * parts: so many M, and a rest. The index row is Zj − Cj; the most negative figure enters.
 */
import type { Fraction } from '../math/fraction';
import type { Sense } from './linear';
import { frac, isNeg, isNil, isPos, turn as turnRows } from './simplex';

/** m·M + k */
export interface Weight {
  m: Fraction;
  k: Fraction;
}
export interface Need {
  takes: readonly number[];
  sense: Sense;
  rhs: number;
}
export interface BigTable {
  names: string[];
  worth: Weight[];
  basis: number[];
  rows: Fraction[][];
  rhs: Fraction[];
}
const SUB = ['₁', '₂', '₃', '₄'];
const NIL: Weight = { m: frac(0), k: frac(0) };
const get = <V>(xs: readonly V[], i: number): V => xs[i] as V;
const minus = (a: Weight, b: Weight): Weight => ({ m: a.m.sub(b.m), k: a.k.sub(b.k) });
/** M outweighs every plain figure. */
export const below = (a: Weight, b: Weight): boolean => {
  const d = minus(a, b);
  return isNeg(d.m) || (isNil(d.m) && isNeg(d.k));
};

export function firstBigTable(cost: readonly number[], needs: readonly Need[]): BigTable {
  const cols: { name: string; worth: Weight; figures: number[]; start?: number }[] = [
    ...cost.map((c, j) => ({ name: `x${get(SUB, j)}`, worth: { m: frac(0), k: frac(-c) }, figures: needs.map((n) => get(n.takes, j)) })),
    ...needs.flatMap((n, i) => (n.sense === '=' ? [] : [{ name: `s${get(SUB, i)}`, worth: NIL, figures: needs.map((_, r) => (r === i ? (n.sense === '<=' ? 1 : -1) : 0)), ...(n.sense === '<=' ? { start: i } : {}) }])),
    ...needs.flatMap((n, i) => (n.sense === '<=' ? [] : [{ name: `A${get(SUB, i)}`, worth: { m: frac(-1), k: frac(0) }, figures: needs.map((_, r) => (r === i ? 1 : 0)), start: i }])),
  ];
  return {
    names: cols.map((c) => c.name),
    worth: cols.map((c) => c.worth),
    basis: needs.map((_, i) => cols.findIndex((c) => c.start === i)),
    rows: needs.map((_, i) => cols.map((c) => frac(get(c.figures, i)))),
    rhs: needs.map((n) => frac(n.rhs)),
  };
}
const weigh = (t: BigTable, column: readonly Fraction[]): Weight =>
  column.reduce((s, f, i) => { const w = get(t.worth, get(t.basis, i)); return { m: s.m.add(f.mul(w.m)), k: s.k.add(f.mul(w.k)) }; }, NIL);
export const bigIndex = (t: BigTable): Weight[] => t.worth.map((c, j) => minus(weigh(t, t.rows.map((r) => get(r, j))), c));
export const bigTotal = (t: BigTable): Weight => weigh(t, t.rhs);

export interface BigTurn {
  col: number;
  row: number;
  /** Quantity ÷ figure of the entering column, only where that figure is above nil. */
  ratios: (Fraction | null)[];
}
/** The next turn, or null in the last table. `tie`: another choice was as good, also if only the M are compared. */
export function nextTurn(t: BigTable): (BigTurn & { tie: boolean }) | null {
  const index = bigIndex(t);
  const col = index.reduce((low, w, j) => (below(w, get(index, low)) ? j : low), 0);
  if (!below(get(index, col), NIL)) return null;
  const ratios = t.rows.map((r, i) => (isPos(get(r, col)) ? get(t.rhs, i).div(get(r, col)) : null));
  const row = ratios.reduce((low, f, i) => (f && (low < 0 || isNeg(f.sub(get(ratios, low) as Fraction))) ? i : low), -1);
  if (row < 0) throw new Error('big M: the cost has no lower end');
  const tie = index.some((w, j) => j !== col && w.m.eq(get(index, col).m)) || ratios.some((f, i) => i !== row && f?.eq(get(ratios, row) as Fraction));
  return { col, row, ratios, tie };
}
/** One turn. The column of an artificial variable is left out once it has left the basis. */
export function bigTurn(t: BigTable, { row, col }: Pick<BigTurn, 'row' | 'col'>): BigTable {
  const gone = get(t.basis, row);
  const n = turnRows({ worth: t.worth.map((w) => w.k), basis: t.basis, rows: t.rows, rhs: t.rhs }, row, col);
  if (!get(t.names, gone).startsWith('A')) return { ...t, basis: n.basis, rows: n.rows, rhs: n.rhs };
  const keep = <V>(xs: readonly V[]) => xs.filter((_, j) => j !== gone);
  return { names: keep(t.names), worth: keep(t.worth), basis: n.basis.map((b) => (b > gone ? b - 1 : b)), rows: n.rows.map(keep), rhs: n.rhs };
}
export function solveBigM(cost: readonly number[], needs: readonly Need[]): { tables: BigTable[]; turns: BigTurn[]; tie: boolean; feasible: boolean } {
  const tables = [firstBigTable(cost, needs)];
  const turns: BigTurn[] = [];
  let tie = false;
  for (let i = 0; i < 30; i++) {
    const t = get(tables, tables.length - 1);
    const n = nextTurn(t);
    if (!n) return { tables, turns, tie, feasible: t.basis.every((b, r) => !get(t.names, b).startsWith('A') || isNil(get(t.rhs, r))) };
    tie = tie || n.tie;
    turns.push(n);
    tables.push(bigTurn(t, n));
  }
  throw new Error('big M: no end after 30 turns');
}
/** What a variable stands at in a table. */
export const valueOf = (t: BigTable, name: string): Fraction => { const r = t.basis.indexOf(t.names.indexOf(name)); return r < 0 ? frac(0) : get(t.rhs, r); };
