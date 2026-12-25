/** Shared by the written questions of N14: small helpers for functions as they are printed. */
export { at, drawUntil, grab, plainCheck, rupeeCheck } from './N07.kit';
export { DEAREST, dip, peak, expr, fig, pickBulk, pickMade, working } from '@/generators/N/N14.shared';
import type { DeskSheet } from '../types';
import { printedAs, working } from '@/generators/N/N14.shared';

/** The function printed in bold in the question, as one that can be worked. */
export const fnOf = (s: DeskSheet, name: string, letter = 'x') => {
  const f = working(printedAs(s.prompt.text, name));
  return (x: number): number => f({ [letter]: x });
};
/** 'a profit of 84' or 'a loss of 78' */
export const result = (n: number, show: (x: number) => string): string => (n < 0 ? `a loss of ${show(-n)}` : `a profit of ${show(n)}`);
