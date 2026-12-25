/** Shared by the written questions of V33: everything of V32, and a column of a printed table read back. */
import type { DeskSheet } from '../types';
import { bare, near, readRate } from './V32.kit';

export * from './V32.kit';
export { LETTERS, sign } from '@/generators/V/V33.shared';
/** Column `i` of the first printed table, as numbers. */
export const cells = (s: DeskSheet, i: number): number[] => (s.prompt.tables?.[0]?.rows ?? []).map((r) => readRate(r[i]?.replace(/[₹,\s]/g, '')));
export const get = <T>(xs: readonly T[], i: number): T => xs[i] as T;
/** '**253**', or '253.37, or about **253**' */
export const about = (x: number): string => (Number(bare(x, 2)) === near(x) ? `**${near(x)}**` : `${bare(x, 2)}, or about **${near(x)}**`);
