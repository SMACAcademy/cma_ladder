/**
 * N02 shared pieces, also used by N03: simplex tables printed with the Cb beside the name and the row Cj − Zj, read
 * back from the page, programmes with limits of all kinds, and draws that keep the fractions small.
 */
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import type { Fraction } from '@/engine/math/fraction';
import { amount, isArtificial, solveModel, worthOf, type Model, type Solved, type Stage, type Weight } from '@/engine/operations/programme';
import { frac } from '@/engine/operations/simplex';
import type { Sense } from '@/engine/operations/linear';
import type { Rng } from '../rng';
import { at } from '../T/T12.shared';
import { X, ft, lineText, objective, readF, readProgramme, weightText } from '../T/T13.shared';

export { at, twoMarks, whole } from '../T/T12.shared';
export { figure, worded } from './N01.shared';
export { S, X, Y, equationText, ft, lineText, objective, readF, weightText } from '../T/T13.shared';
export { amount, solveModel } from '@/engine/operations/programme';
export type { Model, Solved, Stage } from '@/engine/operations/programme';

export const A = ['A₁', 'A₂', 'A₃', 'A₄'];
export const INDEX = 'The last row is Cj − Zj, not Zj − Cj. The figure in brackets beside a basic variable is its Cb.';
export const GONE = 'The columns of artificial variables are left out.';
export const RULE_MAX = 'In a maximum, the highest positive Cj − Zj enters, and the plan is best when none is positive.';
export const RULE_MIN = 'In a minimum, the most negative Cj − Zj enters, and the plan is best when none is negative.';
export const rule = (aim: Model['aim']): string => (aim === 'max' ? RULE_MAX : RULE_MIN);

export const needLine = (n: Model['needs'][number]): string => lineText(n.takes, X, n.sense, n.rhs);
export const aimText = (m: Model): string => objective(m.aim === 'max' ? 'Maximise' : 'Minimise', 'Z', m.worth, X);
/** The whole programme in lines; `names` say what each limit is. */
export function modelLines(m: Model, names?: readonly string[]): string {
  return `${aimText(m)}\nsubject to\n${m.needs.map((n, i) => `${needLine(n)}${names ? ` (${at(names, i)})` : ''}`).join('\n')}\n${X.slice(0, m.worth.length).join(', ')} ≥ 0`;
}
const SENSE: Record<string, Sense> = { '≤': '<=', '≥': '>=', '=': '=' };
export function readModel(text: string): Model {
  const p = readProgramme(text);
  return { aim: /Minimise/.test(text) ? 'min' : 'max', worth: [...p.worth], needs: p.limits.map((l, i) => ({ ...l, sense: SENSE[at(p.senses, i)] as Sense })) };
}
/** Objective of the first table: '5x₁ + 3x₂ + 0s₁ − MA₂'. */
export const fullObjective = (m: Model, sign = m.aim === 'max' ? '−' : '+'): string =>
  `${aimText(m)}${m.needs.map((n, i) => (n.sense === '=' ? '' : ` + 0s${at(SUB, i)}`)).join('')}${m.needs.map((n, i) => (n.sense === '<=' ? '' : ` ${sign} MA${at(SUB, i)}`)).join('')}`;
const SUB = ['₁', '₂', '₃', '₄'];

// ---------------------------------------------------------------- tables

interface Shown {
  /** Leave the last row out, or replace a cell of it. */
  index?: boolean;
  caption?: string;
}
/** A table of at most seven columns: Cb stands beside the name, and the columns of artificial variables are left out. */
export function stageTable(s: Stage, { index = true, caption }: Shown = {}): Table {
  const t = s.table;
  const cols = t.names.flatMap((n, j) => (isArtificial(n) ? [] : [j]));
  const cost = (j: number) => weightText(worthOf(s.aim, t, j));
  const row = (label: string, cells: string[], end: string) => [label, ...cells, end];
  return table(['Basis (Cb)', ...cols.map((j) => at(t.names, j)), 'Quantity'], [
    row('Cj', cols.map(cost), '—'),
    ...t.rows.map((r, i) => row(`${at(t.names, at(t.basis, i))} (${cost(at(t.basis, i))})`, cols.map((j) => ft(at(r, j))), ft(at(t.rhs, i)))),
    ...(index ? [row('Cj − Zj', cols.map((j) => weightText(at(s.index, j))), `Z = ${weightText(s.z)}`)] : []),
  ], caption);
}

/** '−4M/3 + 16' as so many M and a rest. */
export function readWeight(s: string): Weight {
  const t = s.trim();
  const m = /^(−?)([\d,]*)M(?:\/(\d+))?(?: ([+−]) ([\d,/]+))?$/.exec(t);
  if (!m) return { m: frac(0), k: readF(t) };
  const big = readF(`${m[1]}${m[2] === '' ? '1' : m[2]}${m[3] ? `/${m[3]}` : ''}`);
  return { m: big, k: m[5] ? readF(`${m[4] === '−' ? '−' : ''}${m[5]}`) : frac(0) };
}
export interface Printed {
  names: string[];
  cj: Weight[];
  basis: { name: string; cb: Weight }[];
  rows: Fraction[][];
  rhs: Fraction[];
  /** The printed last row, as text. */
  index: string[];
}
export function readStage(q: Pick<McqQuestion, 'prompt'>, i = 0): Printed {
  const t = q.prompt.tables?.[i] as Table;
  const body = t.rows.filter((r) => !/^(Cj|Zj)/.test(at(r, 0)));
  const cells = (r: readonly string[]) => r.slice(1, -1);
  return {
    names: t.head.slice(1, -1),
    cj: cells(t.rows.find((r) => r[0] === 'Cj') ?? []).map(readWeight),
    basis: body.map((r) => { const m = /^(\S+) \((.+)\)$/.exec(at(r, 0)); return { name: m?.[1] ?? '', cb: readWeight(m?.[2] ?? '') }; }),
    rows: body.map((r) => cells(r).map(readF)),
    rhs: body.map((r) => readF(at(r, r.length - 1))),
    index: cells(t.rows.find((r) => r[0] === 'Cj − Zj') ?? []),
  };
}
export const weightOf = (cells: readonly Fraction[], basis: Printed['basis']): Weight =>
  cells.reduce((s, f, i) => ({ m: s.m.add(f.mul(at(basis, i).cb.m)), k: s.k.add(f.mul(at(basis, i).cb.k)) }), { m: frac(0), k: frac(0) });
/** Cj − Zj of a column, worked from the printed rows. */
export function indexOf(p: Printed, j: number): Weight {
  const z = weightOf(p.rows.map((r) => at(r, j)), p.basis);
  return { m: at(p.cj, j).m.sub(z.m), k: at(p.cj, j).k.sub(z.k) };
}
/** '40 × 2 + 0 × 1/3', with negative figures in brackets. */
export const inBrackets = (f: Fraction): string => (f.numerator < 0 ? `(${ft(f)})` : ft(f));
export const sumOfProducts = (p: readonly { cb: Weight }[], cells: readonly Fraction[]): string =>
  p.map((b, i) => `${b.cb.m.numerator === 0 ? inBrackets(b.cb.k) : `(${weightText(b.cb)})`} × ${inBrackets(at(cells, i))}`).join(' + ');

// ---------------------------------------------------------------- draws

export interface Spec {
  aim: Model['aim'];
  n: 2 | 3;
  senses: readonly Sense[];
  /** Highest denominator in any table. */
  den?: number;
  worth?: readonly [number, number, number];
  /** Units of the hidden plan. */
  plan?: readonly [number, number, number];
  /** Highest use of a unit. */
  takes?: number;
  turns?: readonly [number, number];
}
export const small = (s: Solved, den: number): boolean =>
  s.stages.every(({ table: t, index }) => [...t.rows.flat(), ...t.rhs, ...index.flatMap((w) => [w.m, w.k])].every((f) => f.denominator <= den && Math.abs(f.numerator) < 20000));

/** A programme around a hidden plan, drawn until its tables suit the question. */
export function drawModel(rng: Rng, spec: Spec, fits: (s: Solved, m: Model) => boolean, tries = 400): { m: Model; s: Solved } | null {
  const { aim, n, senses, den = 6, worth = [4, 40, 1], plan = [2, 30, 1], takes = 5, turns = [1, 4] } = spec;
  for (let i = 0; i < tries; i++) {
    const x = Array.from({ length: n }, (_, j) => (n === 3 && j === 2 && rng.bool() ? 0 : rng.step(...plan)));
    const needs = senses.map((sense) => {
      const a = Array.from({ length: n }, () => (rng.int(1, 6) === 1 ? 0 : rng.int(1, takes)));
      const used = a.reduce((s, k, j) => s + k * at(x, j), 0);
      const room = rng.bool() ? 0 : rng.int(1, 10);
      return { takes: a, sense, rhs: sense === '<=' ? used + room : sense === '>=' ? used - room : used };
    });
    if (needs.some((l) => l.rhs < 4 || l.takes.filter((k) => k > 0).length < 2)) continue;
    const m: Model = { aim, worth: Array.from({ length: n }, () => rng.step(...worth)), needs };
    if (new Set(m.worth).size < n) continue;
    const s = solveModel(m);
    if (s.stages.length - 1 < turns[0] || s.stages.length - 1 > turns[1] || !small(s, den) || !fits(s, m)) continue;
    return { m, s };
  }
  return null;
}
/** One best plan in whole units, without ties on the way, and no basic variable at nil. */
export const clean = (s: Solved): boolean => s.ending === 'best' && !s.tie && s.last.z.k.denominator === 1 && s.last.table.rhs.every((v) => v.numerator > 0 && v.denominator === 1) && single(s);
/** No figure of the last row is nil outside the basis. */
export const single = (s: Solved): boolean => s.last.index.every((w, j) => s.last.table.basis.includes(j) || w.m.numerator !== 0 || w.k.numerator !== 0);
export const planOf = (s: Stage, n: number): Fraction[] => X.slice(0, n).map((x) => amount(s.table, x));
/** 'x₁ = 20, x₂ = 0 and x₃ = 15' */
export const planText = (values: readonly (Fraction | number)[]): string => {
  const parts = values.map((v, i) => `${at(X, i)} = ${typeof v === 'number' ? ft(frac(v)) : ft(v)}`);
  return parts.length < 2 ? (parts[0] ?? '') : `${parts.slice(0, -1).join(', ')} and ${at(parts, parts.length - 1)}`;
};
export const basisText = (s: Stage): string => s.table.basis.map((b) => at(s.table.names, b)).join(', ');
export const nameOf = (s: Stage, j: number): string => at(s.table.names, j);
/** 'x₁ enters, s₂ leaves (15)' for each turn. */
export const turnsText = (s: Solved): string[] =>
  s.stages.flatMap((g, i) => (g.turn ? [`Turn ${i + 1}: ${nameOf(g, g.turn.col)} enters, ${nameOf(g, at(g.table.basis, g.turn.row))} leaves (lowest ratio ${ft(at(g.turn.ratios, g.turn.row) as Fraction)})`] : []));
export const midStage = (s: Solved, i: number): Stage => at(s.stages, i);

/** The best value over all plans with as many positive variables as there are limits; for `check`, away from the tables. */
export function bestByPlans(m: Model): number {
  const n = m.worth.length;
  const cols: { a: number[]; c: number }[] = [
    ...m.worth.map((c, j) => ({ a: m.needs.map((l) => at(l.takes, j)), c })),
    ...m.needs.flatMap((l, i) => (l.sense === '=' ? [] : [{ a: m.needs.map((_, r) => (r === i ? (l.sense === '<=' ? 1 : -1) : 0)), c: 0 }])),
  ];
  const k = m.needs.length;
  let best = m.aim === 'max' ? -Infinity : Infinity;
  const pick = (from: number, chosen: number[]): void => {
    if (chosen.length === k) {
      const x = gauss(chosen.map((j) => at(cols, j).a), m.needs.map((l) => l.rhs));
      if (!x || x.some((v) => v < -1e-7)) return;
      const z = x.reduce((s, v, i) => s + v * at(cols, at(chosen, i)).c, 0);
      best = m.aim === 'max' ? Math.max(best, z) : Math.min(best, z);
      return;
    }
    for (let j = from; j < cols.length; j++) pick(j + 1, [...chosen, j]);
  };
  pick(0, []);
  return n > 0 ? Math.round(best * 1e6) / 1e6 : NaN;
}
/** Solves for weights of the given columns that add up to `rhs`. */
export function gauss(cols: readonly number[][], rhs: readonly number[]): number[] | null {
  const k = rhs.length;
  const m = rhs.map((v, i) => [...cols.map((c) => at(c, i)), v]);
  for (let c = 0; c < k; c++) {
    const p = m.findIndex((r, i) => i >= c && Math.abs(at(r, c)) > 1e-9);
    if (p < 0) return null;
    [m[c], m[p]] = [at(m, p), at(m, c)];
    const top = at(m, c);
    for (let r = 0; r < k; r++) if (r !== c) { const f = at(at(m, r), c) / at(top, c); m[r] = at(m, r).map((v, i) => v - f * at(top, i)); }
  }
  return m.map((r, i) => at(r, k) / at(r, i));
}
/** Three products that all earn just what their hours are worth, so that any two of them can make up a best plan. */
export function drawTied(rng: Rng, fits: (s: Solved, m: Model) => boolean): { m: Model; s: Solved } | null {
  for (let i = 0; i < 600; i++) {
    const a = [0, 1].map(() => [rng.int(1, 6), rng.int(1, 6), rng.int(1, 6)]);
    const u = [rng.int(1, 8), rng.int(1, 8)];
    const plan = rng.shuffle([rng.int(3, 40), rng.int(3, 40), 0]);
    const m: Model = {
      aim: 'max',
      worth: [0, 1, 2].map((j) => at(at(a, 0), j) * at(u, 0) + at(at(a, 1), j) * at(u, 1)),
      needs: a.map((r) => ({ takes: r, sense: '<=', rhs: r.reduce((s, k, j) => s + k * at(plan, j), 0) })),
    };
    if (new Set(m.worth).size < 3) continue;
    const s = solveModel(m);
    if (s.stages.every(({ table: t, index }) => [...t.rows.flat(), ...t.rhs, ...index.map((w) => w.k)].every((f) => f.denominator <= 7)) && fits(s, m)) return { m, s };
  }
  return null;
}
