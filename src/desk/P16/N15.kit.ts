/** Shared by the written questions of N15: functions of two unknowns as they are printed, and searches that need no derivative. */
export { drawUntil, fig, grab, plainCheck, rupeeCheck, peak, expr } from './N14.kit';
export { MEDIA, WORKS, bestWhole, fairHours, pickHeavy, pickPair, printQuad, quadAt, quadOf, readQuad, testFigure, type Pair, type Point } from '@/generators/N/N15.shared';
import { printedAs, readQuad, working } from '@/generators/N/N15.shared';
import type { DeskSheet } from '../types';

/** A quadratic function printed in bold in the question. */
export const quadIn = (s: DeskSheet, name: string) => readQuad(printedAs(s.prompt.text, name));
/** Any function of x and y printed in bold in the question. */
export const fnIn = (s: DeskSheet, name: string) => {
  const f = working(printedAs(s.prompt.text, name));
  return (x: number, y: number): number => f({ x, y });
};
export const whole = (...xs: number[]): boolean => xs.every((x) => Math.abs(x - Math.round(x)) < 1e-9);
