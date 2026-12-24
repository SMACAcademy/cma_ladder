/** Shared by the written questions on evaluating performance (K27 to K30): variances with their direction, statements and small checks. */
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';

export { AMOUNT_ONLY, add, apart, cap, directed, eitherWay, follow, grab, rupeeCheck, side, sign, statement, tag, towards, way } from '../P12/C40.kit';
export { percentCheck, rate } from '../P08/C22.kit';
export { agrees, clean, inr, num, pickMonth, step, unitsFor } from './kit';

/** Firms whose names say nothing of their trade. */
export const pickFirm = (rng: Rng): string =>
  rng.pick(['Bhadra Works', 'Chenab Industries', 'Gomti Products', 'Kosi Makers', 'Penna Industries', 'Purna Works', 'Sharavati Products', 'Tungabhadra Makers', 'Vaitarna Industries', 'Zuari Works']);

/** Hours, kilograms, batches and other counts that are not goods: the label names the measure. */
export const plainCheck = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn']): Checkpoint => ({
  id, label, unit: 'plain', value, tolerance: 0, look, ...(fromOwn ? { fromOwn } : {}),
});

/** All numbers in a cell of a table of the question, by row and column: '3 kg at ₹ 20' gives [3, 20]. */
export const nums = (s: DeskSheet, table: number, row: number, col: number): number[] =>
  [...(s.prompt.tables?.[table]?.rows[row]?.[col] ?? '').matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((m) => Number(m[0].replace(/,/g, '')));
export const at = (s: DeskSheet, table: number, row: number, col: number): number => nums(s, table, row, col)[0] ?? NaN;
