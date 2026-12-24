/** Shared by the written questions of N09: pairs of events, their range tables and the tall list of random numbers. */
import type { Table } from '@/content/types';
import { drawEvent, type Event } from '@/generators/N/N09.shared';
import { rangeTable, tallNumbers, valuesOf } from '../P09/T18.kit';
import type { DeskSheet } from '../types';

export { at, drawUntil, grab, guidePart, listPart, plainCheck, rupeeCheck, sevenPoints, type Part } from './N07.kit';
export { INDEPENDENT, SHARING, steps } from '@/generators/N/N09.shared';
export { add } from '../P09/T18.kit';
export { drawEvent, type Event };

export const chanceTable = (e: Event): Table => ({ head: [e.name, 'Chance'], rows: e.values.map((v, i) => [String(v), `${e.chances[i]}%`]) });
export const rangesOf = (e: Event): Table => rangeTable(e.name, e.values, e.chances);
export const numbersTable = (period: string, events: readonly Event[]): Table => tallNumbers(period, events.map((e) => [`Number for ${e.short}`, e.numbers] as const));
/** The two runs as printed: tables 0 and 1 hold the chances, table 2 the numbers. */
export const bothRuns = (s: DeskSheet): [number[], number[]] => [valuesOf(s, 0, 2, 0), valuesOf(s, 1, 2, 1)];
/** The average of table `t` in the long run, from the printed chances. */
export const longRun = (s: DeskSheet, t: number): number =>
  (s.prompt.tables?.[t]?.rows ?? []).reduce((a, [v, c]) => a + Number(v) * Number.parseFloat(c ?? ''), 0) / 100;
/** A sum that may be negative, in words a cost sheet uses. */
export const signed = (n: number, inr: (x: number) => string): string => (n < 0 ? `loss of ${inr(-n)}` : inr(n));
