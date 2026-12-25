/** T15 shared pieces: who does what, tables of hours as they are printed and read back, and plans in words. */
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import { best, totalOf, type Costs, type Lines, type Plan } from '@/engine/operations/assignment';
import type { Rng } from '../rng';
import { count, readNumber } from '../C/costing.shared';
import { at } from './T12.shared';

export { again, at, twoMarks, whole } from './T12.shared';

export interface Setting {
  who: string;
  what: string;
  /** What a row does in a column: 'needs for a job'. */
  head: string;
}
const SETTINGS: readonly Setting[] = [
  { who: 'worker', what: 'job', head: 'Job' },
  { who: 'fitter', what: 'machine', head: 'Machine' },
  { who: 'auditor', what: 'branch', head: 'Branch' },
  { who: 'driver', what: 'route', head: 'Route' },
  { who: 'painter', what: 'house', head: 'House' },
  { who: 'typist', what: 'report', head: 'Report' },
];
export const pickSetting = (rng: Rng): Setting => rng.pick(SETTINGS);
export const many = (w: string): string => (w.endsWith('ch') ? `${w}es` : `${w}s`);
export const NAMES = ['A', 'B', 'C', 'D', 'E'];
const WORDS = ['nil', 'one', 'two', 'three', 'four', 'five'];
export const word = (n: number): string => at(WORDS, n);
export const heads = (s: Setting, n: number): string[] => Array.from({ length: n }, (_, i) => `${s.head} ${i + 1}`);

/** 'Four auditors are to be sent …': the opening of a question. */
export const intro = (firm: string, s: Setting, m: number, n: number): string =>
  `${firm} has ${word(m)} ${many(s.who)} for ${word(n)} ${many(s.what)}. ${m === n ? `Each ${s.who} takes one ${s.what}` : `A ${s.who} takes one ${s.what} at most, and a ${s.what} needs one ${s.who} only`.replace('A auditor', 'An auditor')}. The table shows the hours needed.`;

export const costTable = (s: Setting, t: Costs, caption = 'Hours'): Table =>
  table([s.who.charAt(0).toUpperCase() + s.who.slice(1), ...heads(s, at(t, 0).length)], t.map((r, i) => [at(NAMES, i), ...r.map((x) => (x === null ? 'barred' : count(x)))]), caption);
export function readCosts(q: Pick<McqQuestion, 'prompt'>, k = 0): (number | null)[][] {
  return (q.prompt.tables?.[k]?.rows ?? []).map((r) => r.slice(1).map((c) => (c === 'barred' ? null : readNumber(c))));
}
export const pair = (s: Setting, r: number, c: number): string => `${s.who} ${at(NAMES, r)} on ${s.what} ${c + 1}`;
/** 'A–2, B–4, C–1' */
export const planText = (plan: Plan, m: number, n: number): string => plan.flatMap((c, r) => (r < m && c < n ? [`${at(NAMES, r)}–${c + 1}`] : [])).join(', ');
export const sumOf = (t: Costs, plan: Plan, m: number, n: number): string => plan.flatMap((c, r) => (r < m && c < n ? [String(at(at(t, r), c))] : [])).join(' + ');

/** 'row B and columns 2 and 4' */
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
export const linesText = ({ rows, cols }: Lines): string =>
  [rows.length ? `row${rows.length > 1 ? 's' : ''} ${list(rows.map((r) => at(NAMES, r)))}` : '', cols.length ? `column${cols.length > 1 ? 's' : ''} ${list(cols.map((c) => String(c + 1)))}` : ''].filter(Boolean).join(' and ');
export function readLines(text: string): Lines {
  const rows = /rows? ((?:[A-E](?:, | and )?)+)/.exec(text)?.[1] ?? '';
  const cols = /columns? ((?:\d(?:, | and )?)+)/.exec(text)?.[1] ?? '';
  return { rows: [...rows.matchAll(/[A-E]/g)].map((m) => NAMES.indexOf(m[0])), cols: [...cols.matchAll(/\d/g)].map((m) => Number(m[0]) - 1) };
}

export const drawCosts = (rng: Rng, m: number, n: number, low = 3, high = 24): number[][] => Array.from({ length: m }, () => Array.from({ length: n }, () => rng.int(low, high)));

// ---------------------------------------------------------------- totals of hasty plans, for the wrong options

/** The cheapest free pair of the whole table, again and again. */
export function hasty(t: Costs): Plan {
  const plan = t.map(() => -1);
  for (let k = 0; k < t.length; k++) {
    let low = { x: Infinity, r: -1, c: -1 };
    t.forEach((row, r) => row.forEach((x, c) => { if (plan[r] === -1 && !plan.includes(c) && x !== null && x < low.x) low = { x, r, c }; }));
    if (low.r < 0) return plan;
    plan[low.r] = low.c;
  }
  return plan;
}
/** The first row chooses, then the second, and so on. */
export function inTurn(t: Costs): Plan {
  const plan: Plan = [];
  t.forEach((row) => {
    let low = { x: Infinity, c: -1 };
    row.forEach((x, c) => { if (!plan.includes(c) && x !== null && x < low.x) low = { x, c }; });
    plan.push(low.c);
  });
  return plan;
}
export const worth = (t: Costs, plan: Plan): number => (plan.includes(-1) ? Infinity : totalOf(t, plan));
export const rowDream = (t: Costs): number => t.reduce((s, r) => s + Math.min(...r.map((x) => x ?? Infinity)), 0);
export const colDream = (t: Costs): number => at(t, 0).reduce((s: number, _, c) => s + Math.min(...t.map((r) => at(r, c) ?? Infinity)), 0);
export const lowest = (t: Costs): number => best(t).total;

// ---------------------------------------------------------------- round trips through towns A, B, C …

export const townTable = (t: Costs, caption = 'Driving time (minutes)'): Table =>
  table(['From', ...t.map((_, j) => `To ${at(NAMES, j)}`)], t.map((r, i) => [at(NAMES, i), ...r.map((x) => (x === null ? '—' : count(x)))]), caption);
export const readTowns = (q: Pick<McqQuestion, 'prompt'>): (number | null)[][] => (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((c) => (c === '—' ? null : readNumber(c))));
/** 'A–C, B–D, C–A, D–B' */
export const townLegs = (plan: Plan): string => plan.map((c, r) => `${at(NAMES, r)}–${at(NAMES, c)}`).join(', ');
/** 'A–C–B–D–A' */
export const townRound = (order: readonly number[]): string => [...order, at(order, 0)].map((x) => at(NAMES, x)).join('–');
/** From town A always to the nearest town that is left; the first one in the table if two are equally near. */
export function nearestRound(t: Costs): number[] {
  const order = [0];
  while (order.length < t.length) {
    let low = { x: Infinity, c: -1 };
    at(t, at(order, order.length - 1)).forEach((x, c) => { if (!order.includes(c) && x !== null && x < low.x) low = { x, c }; });
    order.push(low.c);
  }
  return order;
}
