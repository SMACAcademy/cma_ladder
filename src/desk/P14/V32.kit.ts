/** Shared by the written questions of V32: rates and signed gaps in print, and rates read back from the question. */
import type { DeskSheet } from '../types';

export { bare, gap, neat, points, rate, readRate } from '@/generators/V/V32.shared';
export { at, grab, plainCheck, sum, tidy } from '../P11/finance.kit';
export { amount, near, patient } from '../P16/K16.kit';

/** The number that a pattern finds in the text, decimals included. */
export const dec = (s: DeskSheet, re: RegExp): number => Number((re.exec(s.prompt.text)?.[1] ?? 'NaN').replace(/,/g, '').replace('−', '-'));
export const LAKH = 1_00_000;
