/** Small pieces shared by the written questions of K09, K10 and K11: statements, readers, and checkpoints for a rise or a fall. */
import type { Checkpoint } from '../types';
import { inr } from './kit';

export { grab, rate, rupeeCheck, statement, unitCheck, type Row } from '../P08/C22.kit';

export const total = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
/** 'rises by ₹ 4,000', or 'falls by ₹ 4,000' for a figure below zero. */
export const moves = (n: number): string => `${n > 0 ? 'rises' : 'falls'} by ${inr(Math.abs(n))}`;
/** A plain figure such as hours or days, with the measure in the label. */
export const plainCheck = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn'], tolerance = 0): Checkpoint => ({
  id, label, unit: 'plain', value, tolerance, look, ...(fromOwn ? { fromOwn } : {}),
});
const NUMBERS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export const word = (n: number): string => NUMBERS[n] ?? String(n);
export const fromWord = (s: string | undefined): number => NUMBERS.indexOf(s ?? '');
