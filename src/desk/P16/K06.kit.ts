/** Shared by the written questions of K05 to K08: figures in ₹ thousand, and readers of a printed table. */
import type { Checkpoint, DeskSheet } from '../types';

export { amount, near, patient } from './K16.kit';
export const at = <T>(xs: readonly T[], i: number): T => xs[i] as T;
export const total = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

/** A figure that carries its measure in the label, such as '₹ thousand', hours or pieces. */
export const plain = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn'], tolerance = 0): Checkpoint => ({
  id, label, unit: 'plain', value, tolerance, look, ...(fromOwn ? { fromOwn } : {}),
});

const read = (x: string | undefined): number => {
  const m = /\d[\d,]*(?:\.\d+)?/.exec(x ?? '');
  return m ? Number(m[0].replace(/,/g, '')) : NaN;
};
/** The figures of a row in table `t` of the question. */
export const cellsOf = (s: DeskSheet, label: string | RegExp, t = 0): number[] => {
  const row = (s.prompt.tables?.[t]?.rows ?? []).find((r) => (typeof label === 'string' ? r[0] === label : label.test(r[0] ?? '')));
  return (row ?? []).slice(1).map(read);
};
export const rowsOf = (s: DeskSheet, t = 0): number[][] => (s.prompt.tables?.[t]?.rows ?? []).map((r) => r.slice(1).map(read));
export const answerText = (s: DeskSheet): string => s.answer.map((p) => p.text).join('\n');
