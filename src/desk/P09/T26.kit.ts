/** Shared by the written questions on PERT: tables of estimates and of the normal curve, chances as whole percentages, readers. */
import { toDecimals } from '@/engine/math/round';
import type { Table } from '@/content/types';
import { expectedTime, tableArea, variance, type Estimate } from '@/engine/operations/pert';
import { areaTable, pct, readPert, type PertJob } from '@/generators/T/T26.plans';
import type { Checkpoint, DeskSheet } from '../types';

export { BELL, FORMULA, HALF, criticalSpread, drawPert, estimateFor, jobPaths, pertTable, readArea, type PertJob } from '@/generators/T/T26.plans';
export { areaTable, pct, readPert, tableArea };

/** A chance to the nearest whole percentage; what the four places of the table leave open is allowed for. */
export const chanceCheck = (id: string, label: string, percent: number, look: string, fromOwn?: Checkpoint['fromOwn']): Checkpoint => ({
  id, label: `${label} (to the nearest whole percentage)`, unit: 'percent', value: Math.round(percent), tolerance: 0.49, look, ...(fromOwn ? { fromOwn } : {}),
});
/** Too near a half to be rounded with a good conscience. */
export const unclear = (percent: number): boolean => Math.abs((percent % 1) - 0.5) < 0.05;

export const estimatesWorked = (jobs: readonly (Estimate & { id: string })[], unit: string): Table => ({
  caption: `Expected times and variances (${unit})`,
  head: ['Activity', 'Expected time: working', 'Expected time', 'Standard deviation', 'Variance'],
  rows: jobs.map((e) => [e.id, `(${e.optimistic} + 4 × ${e.likely} + ${e.pessimistic}) ÷ 6`, String(expectedTime(e)), `(${e.pessimistic} − ${e.optimistic}) ÷ 6 = ${(e.pessimistic - e.optimistic) / 6}`, String(variance(e))]),
});
export const jobsOf = (s: DeskSheet): PertJob[] => readPert({ prompt: s.prompt });
/** 'z' as it is written: up to two places. */
export const zText = (z: number): string => String(Number(toDecimals(z, 2)));
