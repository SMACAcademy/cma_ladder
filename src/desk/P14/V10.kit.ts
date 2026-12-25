/** Shared by the written questions of V10 to V12: signed sums, chances from a tree, and readers. */
import { toDecimals } from '@/engine/math/round';
import { tidy } from '@/generators/V/V10.shared';
import type { DeskSheet } from '../types';
import { num } from './kit';

export { amount, near, patient } from '../P16/K16.kit';
export { grab, percentCheck, statement } from '../P08/C22.kit';
export { at, tidy } from '@/generators/V/V10.shared';

export const LAKH = 1_00_000;
/** 1,20,000 or (1,20,000) in a table. */
export const cellOf = (x: number): string => (x < 0 ? `(${num(-x)})` : num(x));
/** ₹ 1,20,000 or −₹ 1,20,000 in a sentence. */
export const money = (x: number): string => `${x < 0 ? '−' : ''}₹ ${num(Math.abs(x))}`;
export const dec = (x: number, dp: number): string => `${x < 0 ? '−' : ''}${toDecimals(Math.abs(x), dp)}`;
export const plain = (x: number): string => String(tidy(x));
/** Every rupee amount in the text of the question, in order. */
export const sums = (s: DeskSheet): number[] => [...s.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] as string).replace(/,/g, '')));
export const cellNumber = (x: string | undefined): number => {
  const t = (x ?? '').replace(/[*,₹\s]/g, '');
  return t.startsWith('(') || t.startsWith('−') ? -Number(t.replace(/[()−]/g, '')) : Number(t);
};
