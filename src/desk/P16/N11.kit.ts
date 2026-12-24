/** Shared by the written questions of N11: chains of uncertain work, the lines of the normal table that a question needs, and chances read back from it. */
import type { Table } from '@/content/types';
import { toDecimals } from '@/engine/math/round';
import { tableArea } from '@/engine/operations/pert';
import { chanceBy, zOf } from '@/engine/operations/pertRisk';
import type { Rng } from '@/generators/rng';
import { areaTable, estimateFor, type PertJob } from '@/generators/T/T26.plans';
import type { Checkpoint, DeskSheet } from '../types';

export { FORMULA, HALF, jobPath, listed, pct, pertTable, pickPlan, readPert, span, type PertJob } from '@/generators/N/N11.shared';
export { drawUntil, grab, plainCheck, rupeeCheck } from './N07.kit';
export { chanceCheck, estimatesWorked, unclear } from '../P09/T26.kit';
export { at } from '@/generators/N/N10.shared';

export const ONE_PATH = 'only the critical path is looked at, with its own variance';
export const ROUND = 'Standard deviations and z are rounded to two decimal places.';

/** Activities one after another, named from `first` on; each entry is an expected time and a standard deviation. */
export function chain(rng: Rng, steps: readonly (readonly [time: number, sd: number])[], first = 0): PertJob[] {
  const name = (i: number) => 'ABCDEFGHIJ'.charAt(first + i);
  return steps.map(([time, sd], i) => ({ id: name(i), after: i === 0 ? [] : [name(i - 1)], time, ...estimateFor(rng, time, sd) }));
}
export const root = (xs: readonly number[]): number => Math.sqrt(xs.reduce((a, x) => a + x * x, 0));
export const two = (x: number): string => String(Number(toDecimals(x, 2)));
export const four = (x: number): string => toDecimals(x, 4);
export const money = (n: number): number => Math.round(n);

/** The table of the normal curve with the lines that are wanted, and a few that are not. */
export function normalTable(rng: Rng, wanted: readonly number[]): Table {
  const zs = new Set(wanted.map((z) => Math.round(Math.abs(z) * 100) / 100).filter((z) => z > 0));
  for (const extra of rng.shuffle([0.35, 0.65, 0.95, 1.15, 1.45, 1.85, 2.15]).slice(0, 2)) zs.add(extra);
  return areaTable([...zs]);
}
/** The area for |z| as the question prints it; z = 0 needs no line. */
export const printedArea = (s: DeskSheet, z: number): number => (Math.abs(z) < 0.005 ? 0 : Number(s.prompt.tables?.find((t) => t.head[0] === 'z')?.rows.find((r) => Math.abs(Number(r[0]) - Math.abs(z)) < 1e-9)?.[1]));
export const printedChance = (s: DeskSheet, date: number, mean: number, sd: number): number => { const z = Math.round(((date - mean) / sd) * 100) / 100; return 0.5 + Math.sign(z) * printedArea(s, z); };

/** 'z = (34 − 28) ÷ 6 = 1, area 0.3413, chance 0.5 + 0.3413 = 0.8413' */
export function chanceLine(date: number, mean: number, sd: number): string {
  const z = zOf(date, mean, sd);
  const a = four(tableArea(z));
  return `z = (${two(date)} − ${two(mean)}) ÷ ${two(sd)} = ${z < 0 ? '−' : ''}${two(Math.abs(z))}, area ${a}, chance 0.5 ${z < 0 ? '−' : '+'} ${a} = ${four(chanceBy(date, mean, sd))}`;
}
/** With the rounded standard deviation, z comes out the same as with the exact one, and it is not at the edge of a rounding. */
export const steady = (date: number, mean: number, sd: number): boolean => zOf(date, mean, sd) === zOf(date, mean, Number(toDecimals(sd, 2))) && Math.abs((((date - mean) / sd) * 100) % 1) !== 0.5;
/** A chance worked from the learner's own expected length. */
export const ownChance = (date: number, sd: number, of: string): Checkpoint['fromOwn'] => (own) => { const m = own[of] ?? 0; return m === date ? 50 : 100 * chanceBy(date, m, sd); };
