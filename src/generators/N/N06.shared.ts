/** N06 shared pieces: people and tasks, their tables as printed and read back, profits turned round, towns, and daily flights. */
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import { best, type Costs, type Plan } from '@/engine/operations/assignment';
import { crewPairs, type Flight } from '@/engine/operations/roundTrips';
import type { Rng } from '../rng';
import { count } from '../C/costing.shared';
import { NAMES, at } from '../T/T15.shared';
import { readSigned, sg } from './N07.shared';

export { again, at, colDream, hasty, inTurn, NAMES, nearestRound, readTowns, rowDream, townLegs, townRound, townTable, twoMarks, worth } from '../T/T15.shared';
export { cap } from './N04.shared';
export { readSigned, sg };

export interface Team {
  firm: string;
  who: string;
  whos: string;
  what: string;
  whats: string;
}
const TEAMS: readonly Team[] = [
  { firm: 'Gautami Cranes', who: 'operator', whos: 'operators', what: 'site', whats: 'sites' },
  { firm: 'Varada Lifts', who: 'engineer', whos: 'engineers', what: 'building', whats: 'buildings' },
  { firm: 'Tejaswini Surveys', who: 'surveyor', whos: 'surveyors', what: 'village', whats: 'villages' },
  { firm: 'Panchali Caterers', who: 'cook', whos: 'cooks', what: 'party', whats: 'parties' },
  { firm: 'Kumudini Gardens', who: 'gardener', whos: 'gardeners', what: 'park', whats: 'parks' },
];
const WORDS = ['nil', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
export const word = (n: number): string => at(WORDS, n);
export const pickTeam = (rng: Rng): Team => rng.pick(TEAMS);
export const upper = (w: string): string => w.charAt(0).toUpperCase() + w.slice(1);
export const labels = (what: string, n: number): string[] => Array.from({ length: n }, (_, i) => `${upper(what)} ${i + 1}`);

const cell = (x: number | null) => (x === null ? 'barred' : x < 0 ? sg(x) : count(x));
/** People in rows, tasks in columns; `extra` adds rows with names of their own. */
export const grid = (head: string, cols: readonly string[], t: Costs, caption: string, extra: readonly string[] = [], names: readonly string[] = NAMES): Table =>
  table([head, ...cols], t.map((r, i) => [i < t.length - extra.length ? at(names, i) : at(extra, i - t.length + extra.length), ...r.map(cell)]), caption);
export const readGrid = (q: Pick<McqQuestion, 'prompt'>, k = 0): (number | null)[][] =>
  (q.prompt.tables?.[k]?.rows ?? []).map((r) => r.slice(1).map((c) => (c === 'barred' ? null : readSigned(c))));

/** Costs or profits between `low` and `high` in steps. */
export const draw = (rng: Rng, m: number, n: number, low: number, high: number, by = 1): number[][] => Array.from({ length: m }, () => Array.from({ length: n }, () => rng.step(low, high, by)));
export const without = (t: Costs, r: number, c: number): (number | null)[][] => t.map((row, i) => row.map((x, j) => (i === r && j === c ? null : x)));
export const column = (t: Costs, c: number): (number | null)[] => t.map((r) => at(r, c));
export const drop = (t: Costs, c: number): (number | null)[][] => t.map((r) => r.filter((_, j) => j !== c));
/** Rows are added until the table is square; `fee` holds what an undone task costs (nil if left out). */
export const squared = (t: Costs, fee?: readonly number[]): (number | null)[][] => {
  const n = at(t, 0).length;
  return [...t.map((r) => [...r]), ...Array.from({ length: n - t.length }, () => Array.from({ length: n }, (_, j) => fee?.[j] ?? 0))];
};
export const top = (t: Costs): number => Math.max(...t.flat().filter((x): x is number => x !== null));
/** Every figure taken from the highest one of the table; barred pairs stay barred. */
export const turned = (t: Costs): (number | null)[][] => { const h = top(t); return t.map((r) => r.map((x) => (x === null ? null : h - x))); };
export const gainOf = (t: Costs, plan: Plan): number => plan.reduce((s, c, r) => s + (at(at(t, r), c) ?? -Infinity), 0);
/** The highest total, with all plans that reach it. */
export function richest(t: Costs): { total: number; plans: Plan[] } {
  const b = best(t.map((r) => r.map((x) => (x === null ? null : -x))));
  return { total: -b.total, plans: b.plans };
}
/** 'A–2, B–4' for the first `m` people. */
export const pairs = (plan: Plan, m = plan.length, names: readonly string[] = NAMES): string => plan.flatMap((c, r) => (r < m ? [`${at(names, r)}–${c + 1}`] : [])).join(', ');
/** '12 + 9 + 14' of the first `m` people. */
export const adding = (t: Costs, plan: Plan, m = plan.length): string => plan.flatMap((c, r) => (r < m ? [cell(at(at(t, r), c))] : [])).join(' + ');

// ---------------------------------------------------------------- flights

export const clock = (min: number): string => { const m = ((min % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
export const unclock = (s: string | undefined): number => { const [h = 'x', m = 'x'] = (s ?? '').split(':'); return Number(h) * 60 + Number(m); };
export interface Line {
  firm: string;
  x: string;
  y: string;
  /** Minutes in the air, there and back. */
  there: number;
  back: number;
}
const LINES: readonly Line[] = [
  { firm: 'Kumudini Air', x: 'Kochi', y: 'Pune', there: 105, back: 135 },
  { firm: 'Pranhita Airways', x: 'Nagpur', y: 'Chennai', there: 105, back: 75 },
  { firm: 'Shravasti Air', x: 'Indore', y: 'Hyderabad', there: 75, back: 105 },
  { firm: 'Varada Wings', x: 'Jaipur', y: 'Ranchi', there: 135, back: 165 },
];
export const pickLine = (rng: Rng): Line => rng.pick(LINES);
/** `n` daily flights each way. Flights from X leave at quarter past, those from Y on the hour or half past, so that every wait is a whole number of hours. */
export function drawFlights(rng: Rng, l: Line, n: number): { out: Flight[]; back: Flight[] } {
  const hours = (from: number, to: number) => { const all = Array.from({ length: to - from + 1 }, (_, i) => from + i); return rng.shuffle(all).slice(0, n).sort((a, b) => a - b); };
  const out = hours(5, 21).map((h) => ({ leaves: h * 60 + 15, lands: h * 60 + 15 + l.there }));
  const minute = (15 + l.there) % 60;
  const back = hours(5, 21).map((h) => ({ leaves: h * 60 + minute, lands: h * 60 + minute + l.back }));
  return { out, back };
}
/** Out and back are two lists, so they are two tables: a phone would hide the right half of a joint one. */
export const flightTables = (l: Line, out: readonly Flight[], back: readonly Flight[]): Table[] => [
  table(['Flight', `Leaves ${l.x}`, `Lands ${l.y}`], out.map((f, i) => [String(i + 1), clock(f.leaves), clock(f.lands)]), `Daily flights from ${l.x} to ${l.y}`),
  table(['Flight', `Leaves ${l.y}`, `Lands ${l.x}`], back.map((f, i) => [at(NAMES, i), clock(f.leaves), clock(f.lands)]), `Daily flights from ${l.y} to ${l.x}`),
];
export function readFlights(q: Pick<McqQuestion, 'prompt'>): { out: Flight[]; back: Flight[] } {
  const read = (k: number) => (q.prompt.tables?.[k]?.rows ?? []).map((r) => ({ leaves: unclock(r[1]), lands: unclock(r[2]) }));
  return { out: read(0), back: read(1) };
}
/** Waits in whole hours, or null if a wait is not a whole number. */
export function waits(out: readonly Flight[], back: readonly Flight[], rest: number): { inY: number[][]; inX: number[][]; least: number[][] } {
  const p = crewPairs(out, back, rest * 60);
  const h = (t: number[][]) => t.map((r) => r.map((x) => x / 60));
  return { inY: h(p.inY), inX: h(p.inX), least: h(p.least) };
}
