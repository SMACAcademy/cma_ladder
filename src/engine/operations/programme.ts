/**
 * Linear programmes of any mixture of limits, highest or lowest, by the big M method in exact fractions. The tables are
 * those of `bigm.ts`; here the index row is read as Cj − Zj, a lowest cost is solved as it stands (artificial variables
 * cost +M), and the end of the work is named: a best plan, no plan, or no end. The second half reads the last table:
 * another plan that is as good, prices of the limits, and how far a limit or a contribution may move.
 */
import type { Fraction } from '../math/fraction';
import { below, bigIndex, bigTotal, bigTurn, firstBigTable, type BigTable, type Need, type Weight } from './bigm';
import { frac, isNeg, isNil, isPos } from './simplex';

export type { Need, Weight } from './bigm';
export interface Model {
  aim: 'max' | 'min';
  worth: readonly number[];
  /** Right sides are nil or more. */
  needs: readonly Need[];
}
export interface Turn {
  col: number;
  row: number;
  /** Quantity ÷ figure of the entering column, only where that figure is above nil. */
  ratios: (Fraction | null)[];
}
export interface Stage {
  aim: Model['aim'];
  table: BigTable;
  /** Cj − Zj for every column. */
  index: Weight[];
  z: Weight;
  /** The next turn; null in the last table. */
  turn: Turn | null;
  /** Two index figures, or two ratios, are equally good. */
  tieIn: boolean;
  tieOut: boolean;
}
const ZERO = frac(0);
const get = <V>(xs: readonly V[], i: number): V => xs[i] as V;
const turned = (w: Weight): Weight => ({ m: ZERO.sub(w.m), k: ZERO.sub(w.k) });
const sameWeight = (a: Weight, b: Weight) => a.m.eq(b.m) && a.k.eq(b.k);
export const isArtificial = (name: string): boolean => name.startsWith('A');

/** Contribution or cost of a column, in the sign of the problem: an artificial variable has −M in a maximum and +M in a minimum. */
export const worthOf = (aim: Model['aim'], t: BigTable, col: number): Weight => (aim === 'max' ? get(t.worth, col) : turned(get(t.worth, col)));

export function stageOf(aim: Model['aim'], table: BigTable): Stage & { open: boolean } {
  const low = bigIndex(table);
  const col = low.reduce((best, w, j) => (below(w, get(low, best)) ? j : best), 0);
  const base = { aim, table, index: aim === 'min' ? low : low.map(turned), z: aim === 'max' ? bigTotal(table) : turned(bigTotal(table)) };
  if (!below(get(low, col), { m: ZERO, k: ZERO })) return { ...base, turn: null, tieIn: false, tieOut: false, open: false };
  const ratios = ratiosOf(table, col);
  const row = lowest(ratios);
  const tieIn = low.some((w, j) => j !== col && sameWeight(w, get(low, col)));
  if (row < 0) return { ...base, turn: null, tieIn, tieOut: false, open: true };
  return { ...base, turn: { col, row, ratios }, tieIn, tieOut: ratios.some((f, i) => i !== row && f !== null && f.eq(get(ratios, row) as Fraction)), open: false };
}
export const ratiosOf = (t: BigTable, col: number): (Fraction | null)[] => t.rows.map((r, i) => (isPos(get(r, col)) ? get(t.rhs, i).div(get(r, col)) : null));
const lowest = (ratios: readonly (Fraction | null)[]): number =>
  ratios.reduce((low: number, f, i) => (f && (low < 0 || isNeg(f.sub(get(ratios, low) as Fraction))) ? i : low), -1);

export type Ending = 'best' | 'none' | 'endless';
export interface Solved {
  stages: Stage[];
  last: Stage;
  ending: Ending;
  tie: boolean;
}
export function solveModel(m: Model): Solved {
  const stages: Stage[] = [];
  let table = firstBigTable(m.aim === 'min' ? m.worth : m.worth.map((c) => -c), m.needs);
  for (let i = 0; i < 30; i++) {
    const { open, ...stage } = stageOf(m.aim, table);
    stages.push(stage);
    if (!stage.turn) {
      const short = table.basis.some((b, r) => isArtificial(get(table.names, b)) && !isNil(get(table.rhs, r)));
      return { stages, last: stage, ending: short ? 'none' : open ? 'endless' : 'best', tie: stages.some((s) => s.tieIn || s.tieOut) };
    }
    table = bigTurn(table, stage.turn);
  }
  throw new Error('programme: no end after 30 turns');
}

/** What a variable stands at in a table; nil when it is outside the basis. */
export function amount(t: BigTable, name: string): Fraction {
  const r = t.basis.findIndex((b) => get(t.names, b) === name);
  return r < 0 ? ZERO : get(t.rhs, r);
}

// ---------------------------------------------------------------- reading the last table

/** Columns outside the basis whose index is nil: each can enter without a change of Z. */
export const freeColumns = (s: Stage): number[] => s.index.flatMap((w, j) => (isNil(w.m) && isNil(w.k) && !s.table.basis.includes(j) && !isArtificial(get(s.table.names, j)) ? [j] : []));
/** The table after a column has entered; null when nothing would stop it. */
export function enter(s: Stage, col: number): Stage | null {
  const row = lowest(ratiosOf(s.table, col));
  if (row < 0) return null;
  return stageOf(s.aim, bigTurn(s.table, { row, col }));
}
const SUB = ['₁', '₂', '₃', '₄'];
const columnOf = (t: BigTable, i: number): number => t.names.indexOf(`s${get(SUB, i)}`);

/** Change of the best Z for one more unit on the right side of limit i, read from the last table. Null for an equation, whose column has gone. */
export function priceOf(s: Stage, needs: readonly Need[], i: number): Fraction | null {
  const col = columnOf(s.table, i);
  if (col < 0) return null;
  const { k } = get(s.index, col);
  return get(needs, i).sense === '>=' ? k : ZERO.sub(k);
}
export interface Reach {
  /** How far it may fall and rise; null is without end. Both are nil or more. */
  down: Fraction | null;
  up: Fraction | null;
}
const nearer = (a: Fraction | null, b: Fraction): Fraction => (a === null || isNeg(b.sub(a)) ? b : a);
/** How far the right side of limit i may move while the same variables stay in the basis. */
export function limitReach(s: Stage, needs: readonly Need[], i: number): Reach {
  const col = columnOf(s.table, i);
  const reach: Reach = { down: null, up: null };
  s.table.rows.forEach((r, k) => {
    const f = get(needs, i).sense === '>=' ? ZERO.sub(get(r, col)) : get(r, col);
    if (isNil(f)) return;
    const far = get(s.table.rhs, k).div(f);
    if (isPos(f)) reach.down = nearer(reach.down, far);
    else reach.up = nearer(reach.up, ZERO.sub(far));
  });
  return reach;
}
/** How far the contribution (or cost) of product j may move while the plan stays the best. */
export function worthReach(s: Stage, j: number): Reach {
  const row = s.table.basis.indexOf(j);
  const reach: Reach = { down: null, up: null };
  // Outside the basis only the side that makes the product more welcome has an end.
  if (row < 0) return s.aim === 'max' ? { down: null, up: ZERO.sub(get(s.index, j).k) } : { down: get(s.index, j).k, up: null };
  s.table.names.forEach((name, k) => {
    const f = get(get(s.table.rows, row), k);
    if (s.table.basis.includes(k) || isArtificial(name) || isNil(f)) return;
    // The index moves by −f for each rupee; it may move only as far as nil.
    const far = get(s.index, k).k.div(f);
    if (isPos(far)) reach.up = nearer(reach.up, far);
    else if (isNeg(far)) reach.down = nearer(reach.down, ZERO.sub(far));
    else if (isNeg(f) === (s.aim === 'max')) reach.up = ZERO;
    else reach.down = ZERO;
  });
  return reach;
}

// ---------------------------------------------------------------- the dual

export interface Dual {
  aim: Model['aim'];
  /** The right sides, after a limit with the unwelcome sign has been multiplied by −1. */
  worth: number[];
  /** One price for each limit; the price of an equation may have either sign. */
  free: boolean[];
  /** One limit for each variable; an equation for a variable that may have either sign. */
  limits: { takes: number[]; sense: '<=' | '>=' | '='; rhs: number }[];
}
/** The dual with prices of nil or more: a maximum is first brought to ≤, a minimum to ≥, and an equation gives a free price. */
export function dualModel(m: Model, unrestricted: readonly boolean[] = []): Dual {
  const wrong = m.aim === 'max' ? '>=' : '<=';
  const rows = m.needs.map((n) => (n.sense === wrong ? { takes: n.takes.map((k) => 0 - k), rhs: 0 - n.rhs, free: false } : { takes: [...n.takes], rhs: n.rhs, free: n.sense === '=' }));
  return {
    aim: m.aim === 'max' ? 'min' : 'max',
    worth: rows.map((r) => r.rhs),
    free: rows.map((r) => r.free),
    limits: m.worth.map((c, j) => ({ takes: rows.map((r) => get(r.takes, j) + 0), sense: unrestricted[j] ? '=' : m.aim === 'max' ? '>=' : '<=', rhs: c })),
  };
}
