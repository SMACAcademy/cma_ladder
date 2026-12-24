/** Shared by the written questions of T02 to T07: plain figures as checkpoints, sums as they are written, and readers. */
import { count } from '@/generators/C/costing.shared';
import type { Checkpoint, DeskSheet } from '../types';

export { grab, percentCheck, rupeeCheck, unitCheck } from '../P08/C22.kit';
export { dec, drawUntil, pickMonths, pickSeller, plus, signed } from '@/generators/T/T02.shared';
export { count };

/** A whole figure whose measure stands in its label. */
export const plainCheck = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn'], tolerance = 0): Checkpoint => ({
  id, label, unit: 'plain', value, tolerance, look, ...(fromOwn ? { fromOwn } : {}),
});

/** Every number of one column of a printed table. */
export const printedColumn = (s: DeskSheet, col: number, t = 0): number[] => (s.prompt.tables?.[t]?.rows ?? []).map((r) => Number((r[col] ?? '').replace(/[^\d.]/g, '')));
export const add = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
/** '−3' with a true minus sign. */
export const minus = (n: number): string => (n < 0 ? `−${count(-n)}` : count(n));
