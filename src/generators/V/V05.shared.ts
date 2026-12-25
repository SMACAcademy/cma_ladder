/** V05 shared pieces: firms with more sound projects than money, tables of proposals, names of sets and money in ₹ lakh. */
import { roundTo } from '@/engine/math/round';
import type { McqQuestion, Table } from '@/content/types';
import { table } from '@/content/rich';
import type { Proposal, Selection } from '@/engine/investment/rationing';
import type { Rng } from '../rng';
import type { OptionFormat } from '../shared/objective';
import { readNumber } from '../F/finance.shared';

export * from '../F/finance.shared';
export { keyed } from '../K/K16.shared';

export const at = <T>(xs: readonly T[], i: number): T => xs[i] as T;
export const tidy = (x: number): number => roundTo(x, 6);
export const two = (x: number): number => roundTo(tidy(x), 2);

const FIRMS = ['Nakshatra Hotels Ltd', 'Dhanya Agro Ltd', 'Tejas Motors Ltd', 'Sagarika Ports Ltd', 'Aranya Timber Ltd', 'Chetak Transport Ltd', 'Vishwa Pharma Ltd', 'Kundan Metals Ltd', 'Sparsh Hospitals Ltd', 'Gagan Airports Ltd'] as const;
export const pickOwner = (rng: Rng): string => rng.pick(FIRMS);
export const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;
export const letter = (i: number): string => at(LETTERS, i);

/** '₹ 46.5 lakh', '−₹ 3 lakh' */
export const lakh = (x: number): string => `${x < 0 ? '−' : ''}₹ ${two(Math.abs(x)).toLocaleString('en-IN')} lakh`;
export const LAKH: OptionFormat = { dp: 2, text: lakh, roundingNote: 'Amounts in the options are rounded to two decimal places.' };

/** 'A, C and D' */
export const names = (picks: readonly number[]): string => {
  const l = [...picks].sort((a, b) => a - b).map(letter);
  return l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${at(l, l.length - 1)}`;
};
export const same = (a: readonly number[], b: readonly number[]): boolean => names(a) === names(b);

/** Outlays in each budget year and NPV, all in ₹ lakh. */
export const proposals = (ps: readonly Proposal[], heads: readonly string[] = ['Outlay (₹ lakh)']): Table =>
  table(['Project', ...heads, 'NPV (₹ lakh)'], ps.map((p, i) => [letter(i), ...p.outlays.map(String), String(p.npv)]));
export const YEARS_NOW: readonly string[] = ['Outlay now (₹ lakh)', 'Outlay in a year (₹ lakh)'];
/** Reads a table of proposals again. */
export const readProposals = (q: Pick<McqQuestion, 'prompt'>, t = 0): Proposal[] =>
  (q.prompt.tables?.[t]?.rows ?? []).map((r) => ({ outlays: r.slice(1, -1).map(readNumber), npv: readNumber(r[r.length - 1]) }));

export const index = (p: Proposal): number => p.npv / at(p.outlays, 0);
export const byIndex = (ps: readonly Proposal[]): number[] => ps.map((_, i) => i).sort((a, b) => index(at(ps, b)) - index(at(ps, a)));
/** Goes down a list and takes each whole project that still fits every budget and every condition. */
export function inOrder(ps: readonly Proposal[], order: readonly number[], budgets: readonly number[], fits: (picks: readonly number[]) => boolean = () => true): Selection {
  const picks: number[] = [];
  for (const i of order) {
    const next = [...picks, i];
    if (fits(next) && budgets.every((b, t) => next.reduce((s, j) => s + at(at(ps, j).outlays, t), 0) <= b)) picks.push(i);
  }
  return { picks: picks.sort((a, b) => a - b), outlays: budgets.map((_, t) => picks.reduce((s, j) => s + at(at(ps, j).outlays, t), 0)), npv: picks.reduce((s, j) => s + at(ps, j).npv, 0) };
}
/** Projects whose NPV is a given share of the outlay, in whole lakh; no two shares lie close together. */
export function drawProposals(rng: Rng, n: number, lo = 20, hi = 80, apart = 0.03): Proposal[] | null {
  const ps = Array.from({ length: n }, () => {
    const outlay = rng.step(lo, hi, 10);
    return { outlays: [outlay], npv: Math.round(outlay * rng.step(0.12, 0.6, 0.01)) };
  });
  const xs = ps.map(index).sort((a, b) => a - b);
  return xs.some((x, i) => i > 0 && x - at(xs, i - 1) < apart) ? null : ps;
}

export const WHOLE = 'Each project is taken as a whole or not at all.';
export const SPLIT = 'Any part of a project can be taken up, with the same part of its outlay and of its NPV.';
export const ONCE = 'No project can be done twice. Money that is left over adds no NPV.';
