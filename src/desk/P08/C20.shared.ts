import { inr, num, unitsFor } from './kit';

/** The written units of C20, numbered d1, d2, … */
export const unitOf = unitsFor('C20');

/** A row of money in a statement: brackets for a minus, a dash for nothing. */
export const line = (label: string, xs: readonly number[]): string[] => [label, ...xs.map((x) => (x === 0 ? '—' : x < 0 ? `(${num(-x)})` : num(x)))];
export const bold = (row: string[]): string[] => row.map((c) => `**${c}**`);
export const add = (xs: readonly number[]): number => xs.reduce((t, x) => t + x, 0);
/** 'a loss of ₹ 500' or '₹ 500' */
export const profitText = (x: number): string => (x < 0 ? `a loss of ${inr(-x)}` : inr(x));
