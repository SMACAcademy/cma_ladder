/** Reads the printed simplex tables of N02 and N03 as plain numbers, away from the generators, and works on them. */
import type { DeskSheet } from '@/desk/types';
import type { McqQuestion, Table } from '@/content/types';
import { bestOf, type Row } from './N01.kit';

/** M as a number that outweighs every other figure of the tables. */
export const M = 1e7;
export const value = (s: string): number => {
  const t = s.replace(/\*/g, '').replace(/[ZW] = |₹|,|\s/g, '').replace(/−/g, '-');
  if (!/^[-+\dM/]+$/.test(t)) return NaN;
  return (t.match(/[+-]?[^+-]+/g) ?? []).reduce((sum, part) => {
    const m = /^([+-]?)(\d*)(M?)(?:\/(\d+))?$/.exec(part)!;
    return sum + ((m[1] === '-' ? -1 : 1) * Number(m[2] || 1) * (m[3] ? M : 1)) / Number(m[4] || 1);
  }, 0);
};
export interface Grid {
  names: string[];
  cj: number[];
  basis: string[];
  cb: number[];
  rows: number[][];
  rhs: number[];
  index: number[];
  z: number;
}
export function gridOf(t: Table): Grid {
  const body = t.rows.filter((r) => !/^(Cj|Zj)/.test(r[0]!));
  const last = t.rows.find((r) => /^Cj − Zj/.test(r[0]!));
  const heads = body.map((r) => /^(\S+) \((.+)\)$/.exec(r[0]!)!);
  return {
    names: t.head.slice(1, -1),
    cj: t.rows.find((r) => r[0] === 'Cj')!.slice(1, -1).map(value),
    basis: heads.map((h) => h[1]!), cb: heads.map((h) => value(h[2]!)),
    rows: body.map((r) => r.slice(1, -1).map(value)), rhs: body.map((r) => value(r.at(-1)!)),
    index: last ? last.slice(1, -1).map(value) : [], z: last ? value(last.at(-1)!) : NaN,
  };
}
export const gridIn = (q: McqQuestion | DeskSheet, i = 0): Grid => gridOf(q.prompt.tables![i]!);
export const indexAt = (g: Grid, j: number): number => g.cj[j]! - g.rows.reduce((s, r, i) => s + g.cb[i]! * r[j]!, 0);
export const totalOf = (g: Grid): number => g.rhs.reduce((s, v, i) => s + g.cb[i]! * v, 0);
/** The rows of a table are equations of their own, so the problem behind it can be solved again. */
export const behind = (g: Grid): { rows: Row[]; worth: number[] } => ({ rows: g.rows.map((r, i) => ({ takes: r, sense: '=' as const, rhs: g.rhs[i]! })), worth: g.cj });
export const solveAgain = (g: Grid, aim: 'max' | 'min' = 'max') => { const b = behind(g); return bestOf(b.rows, b.worth, aim); };
/** A table that is whole: single 1 in each basic column, and a last row and a Z that fit. */
export function faultsOf(g: Grid): string[] {
  const out: string[] = [];
  g.basis.forEach((b, i) => {
    const j = g.names.indexOf(b);
    if (j >= 0 && g.rows.some((r, k) => Math.abs(r[j]! - (k === i ? 1 : 0)) > 1e-9)) out.push(`column of ${b}`);
    if (j >= 0 && Math.abs(g.cj[j]! - g.cb[i]!) > 1e-9) out.push(`Cb of ${b}`);
  });
  if (g.index.length) g.names.forEach((n, j) => { if (Math.abs(indexAt(g, j) - g.index[j]!) > 1e-3) out.push(`last row of ${n}: ${g.index[j]} and not ${indexAt(g, j)}`); });
  if (!Number.isNaN(g.z) && Math.abs(totalOf(g) - g.z) > 1e-3) out.push(`Z ${g.z} and not ${totalOf(g)}`);
  return out;
}
