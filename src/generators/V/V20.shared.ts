/** V20 shared pieces: multiples as options, factors in one line, and rows of a statement in crore. */
import { toDecimals } from '@/engine/math/round';
import type { OptionFormat } from '../shared/objective';

export * from './V19.shared';

export const TIMES: OptionFormat = { dp: 2, text: (n) => toDecimals(n, 2), roundingNote: 'Multiples in the options are rounded to two decimal places.' };
/** '1,240' or '−40' for a cell in crore. */
export const cell = (n: number, dp = 1): string => `${n < 0 ? '−' : ''}${Math.abs(Math.round(n * 10 ** dp) / 10 ** dp).toLocaleString('en-IN', { maximumFractionDigits: dp })}`;
export const whole = (...xs: number[]): boolean => xs.every((x) => Math.abs(x - Math.round(x)) < 1e-9);
/** Whether a figure lies so near a half that rounding could go either way. */
export const onEdge = (...xs: number[]): boolean => xs.some((x) => Math.abs((Math.abs(x) % 1) - 0.5) < 0.02);
