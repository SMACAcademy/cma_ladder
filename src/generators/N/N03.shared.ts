/** N03 shared pieces: last tables with whole prices, tables moved by a change of a right side, and names for the limits. */
import type { Table } from '@/content/types';
import type { Fraction } from '@/engine/math/fraction';
import { limitReach, priceOf, worthReach, type Reach } from '@/engine/operations/programme';
import type { Rng } from '../rng';
import { frac } from '@/engine/operations/simplex';
import { S, at, bestByPlans, clean, drawModel, solveModel, type Model, type Printed, type Solved, type Spec, type Stage } from './N02.shared';

export * from './N02.shared';
export { frac };
export { dualModel, limitReach, priceOf, worthReach } from '@/engine/operations/programme';

export const n0 = (f: Fraction): number => f.toNumber();
export const isWholeF = (f: Fraction | null | undefined): f is Fraction => f !== null && f !== undefined && f.denominator === 1;
export const Y = ['y₁', 'y₂', 'y₃', 'y₄'];
export const DEPTS = [
  ['cutting', 'sewing', 'finishing'], ['casting', 'grinding', 'polishing'], ['mixing', 'filling', 'packing'],
  ['turning', 'drilling', 'painting'], ['weaving', 'dyeing', 'folding'], ['sawing', 'joining', 'varnishing'],
] as const;
export const slackCol = (g: Stage, i: number): number => g.table.names.indexOf(at(S, i));
export interface Last { m: Model; s: Solved; g: Stage }
/** A problem with one best plan in whole units, no ties and no basic variable at nil. */
export function drawLast(rng: Rng, spec: Spec, fits: (g: Stage, m: Model) => boolean, tries = 60): Last | null {
  const d = drawModel(rng, spec, (s, m) => clean(s) && fits(s.last, m), tries);
  return d ? { ...d, g: d.s.last } : null;
}
/** Whole price of a limit, or null. */
export function price(g: Stage, m: Model, i: number): number | null {
  const p = priceOf(g, m.needs, i);
  return isWholeF(p) ? n0(p) : null;
}
const ends = (r: Reach): { down: number; up: number } | null => (isWholeF(r.down) && isWholeF(r.up) ? { down: n0(r.down), up: n0(r.up) } : null);
export const limitEnds = (g: Stage, m: Model, i: number) => ends(limitReach(g, m.needs, i));
export const worthEnds = (g: Stage, j: number) => ends(worthReach(g, j));

/** 's₁ and s₂ are the slacks of the cutting and the sewing hours.' */
export const slackWords = (names: readonly string[]): string =>
  `${names.map((_, i) => at(S, i)).join(', ').replace(/, (?=[^,]*$)/, ' and ')} are the slacks of the ${names.join(', ').replace(/, (?=[^,]*$)/, ' and ')} hours.`;

/**
 * The best Z when right sides move, from the printed table alone: its rows are equations, and a further unit of limit i
 * adds the column of its slack to the quantities (for a floor, the column of its surplus is taken off). All bases are tried.
 */
export function bestAfter(p: Printed, aim: Model['aim'], moves: readonly { name: string; by: number }[]): number {
  const rhs = p.rows.map((r, k) => moves.reduce((v, { name, by }) => v + by * n0(at(r, p.names.indexOf(name))), n0(at(p.rhs, k))));
  return bestByPlans({ aim, worth: p.cj.map((c) => n0(c.k)), needs: p.rows.map((r, k) => ({ takes: r.map(n0), sense: '=', rhs: at(rhs, k) })) });
}
/** Printed names in a table changed, for a table of the dual. */
export const renamed = (t: Table, swap: (s: string) => string): Table => ({ ...t, head: t.head.map(swap), rows: t.rows.map((r) => r.map((c, j) => (j === 0 || c.startsWith('Z = ') ? swap(c) : c))) });

/** A problem whose price for limit i holds for a while and then falls, with the price behind the end of the range. */
export function drawEnd(rng: Rng, i: number) {
  const d = drawLast(rng, { aim: 'max', n: 2, senses: ['<=', '<=', '<='], worth: [8, 90, 1], plan: [4, 30, 1], den: 7 }, (g, m) => {
    const r = limitEnds(g, m, i);
    return (price(g, m, i) ?? 0) > 3 && r !== null && r.up >= 3 && r.up <= 60 && g.table.basis.filter((b) => b < 2).length === 2 && new Set(m.needs.map((n) => at(n.takes, 0) / at(n.takes, 1))).size === 3;
  });
  if (!d) return null;
  const { m, g } = d;
  const up = (limitEnds(g, m, i) as { up: number }).up;
  const more = (by: number): Model => ({ ...m, needs: m.needs.map((n, k) => (k === i ? { ...n, rhs: n.rhs + by } : n)) });
  const z = (by: number) => { const s = solveModel(more(by)); return s.ending === 'best' ? s.last.z.k : frac(-1); };
  const next = z(up + 1).sub(z(up));
  // The second price must hold for some hours too.
  if (!isWholeF(next) || !z(up + 25).sub(z(up)).eq(next.mul(frac(25)))) return null;
  return { ...d, up, y: price(g, m, i) as number, next: n0(next), z };
}
