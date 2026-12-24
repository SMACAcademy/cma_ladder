/** Shared by the written questions of F03: signed rates and the columns of a printed table read back as numbers. */
import type { Checkpoint, DeskSheet } from '../types';
import { percentCheck, plainCheck } from './finance.kit';

export * from './finance.kit';
export { pickCompany } from './F02.kit';
export { bare, rate } from '@/generators/F/F03.shared';

/** A percent-squared figure; learners may leave out the unit. */
export const squareCheck = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn']): Checkpoint => plainCheck(id, `${label} (in percent squared)`, value, look, fromOwn);
export const signedCell = (x: string | undefined): number => Number((x ?? 'x').replace('−', '-').replace(/[%₹,\s*]/g, ''));
/** Column `i` of the first printed table. */
export const column = (s: DeskSheet, i: number): number[] => (s.prompt.tables?.[0]?.rows ?? []).map((r) => signedCell(r[i]));
export const rowOf = (s: DeskSheet, label: string): number[] => (s.prompt.tables?.[0]?.rows.find((r) => r[0] === label) ?? []).slice(1).map(signedCell);
/** A rate found through a beta that a learner may have rounded. */
export const roughPercent = (...args: Parameters<typeof percentCheck>): Checkpoint => ({ ...percentCheck(...args), tolerance: 0.05 });
