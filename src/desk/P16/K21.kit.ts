/** Shared by the written questions on activities, just in time and throughput (K21 to K24): firms, statements, and small checks. */
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';

export { grab, percentCheck, rate, statement, unitCheck } from '../P08/C22.kit';
export { agrees, clean, figure, inr, num, pickMonth, step, unitsFor } from './kit';

/** Firms whose names say nothing of their trade. */
export const pickFirm = (rng: Rng): string =>
  rng.pick(['Ajanta Works', 'Betwa Industries', 'Devika Products', 'Girna Makers', 'Hiran Industries', 'Kundalika Works', 'Mula Products', 'Panjnad Makers', 'Sabarmati Enterprises', 'Ulhas Industries']);

export const add = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

/** A sum of rupees to be typed in. Small ones must be exact; larger ones may be out by a rupee. */
export const rupeeCheck = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn']): Checkpoint => ({
  id, label, unit: 'rupees', value, tolerance: Math.abs(value) > 200 ? 1 : 0, look, ...(fromOwn ? { fromOwn } : {}),
});

/** Counts that are not goods (set-ups, hours, orders): the label names the measure. */
export const plainCheck = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn']): Checkpoint => ({
  id, label, unit: 'plain', value, tolerance: 0, look, ...(fromOwn ? { fromOwn } : {}),
});

/** Draws again within one attempt, for units with many conditions. */
export function patient(build: (rng: Rng) => DeskSheet | null, tries = 60): (rng: Rng) => DeskSheet | null {
  return (rng) => {
    for (let i = 0; i < tries; i++) {
      const sheet = build(rng);
      if (sheet) return sheet;
    }
    return null;
  };
}

/** All numbers in a cell of a table of the question: '3 kg at ₹ 20' gives [3, 20]. */
export const nums = (s: DeskSheet, table: number, row: number, col: number): number[] =>
  [...(s.prompt.tables?.[table]?.rows[row]?.[col] ?? '').matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((m) => Number(m[0].replace(/,/g, '')));
export const at = (s: DeskSheet, table: number, row: number, col: number): number => nums(s, table, row, col)[0] ?? NaN;

/** 'profit of ₹ 4,000' or 'loss of ₹ 4,000'. */
export const profitOf = (x: number): string => `${x >= 0 ? 'profit' : 'loss'} of ${inrAbs(x)}`;
const inrAbs = (x: number): string => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
/** 'more' or 'less' beside an amount. */
export const moreLess = (x: number): string => `${inrAbs(x)} ${x >= 0 ? 'more' : 'less'}`;
export const allText = (s: DeskSheet): string => s.answer.map((p) => p.text).join('\n');
