/** Shared by the written questions of V17 to V20: money in crore, prices with paise, and a price set against an estimate. */
import { roundTo } from '@/engine/math/round';
import type { Checkpoint } from '../types';
import { amount as rupees, plainCheck, tidy } from './V01.kit';

export { at, grab, near, patient, plainCheck, sum, tidy } from './V01.kit';
export { cellNumber, dec, percentCheck, statement } from './V10.kit';
export { crore, paise, price } from '@/generators/V/V17.shared';

type Own = Checkpoint['fromOwn'];
/** Clears floating-point noise from a figure worked from the learner's own. */
const smooth = (f: Own): Own => f && ((o) => tidy(f(o)));
/** A rupee figure to be typed in, as in K16, with `fromOwn` free of noise. */
export const amount = (id: string, label: string, value: number, look: string, fromOwn?: Own, loose = 0): Checkpoint => rupees(id, label, value, look, smooth(fromOwn), loose);
/** A figure in crore of rupees, typed in as a plain number; the label names the unit. */
export const inCrore = (id: string, label: string, value: number, look: string, fromOwn?: Own): Checkpoint => plainCheck(id, `${label} (₹ crore)`, value, look, smooth(fromOwn));
/** '1,240' or '1,240.5' for a column in crore. */
export const cr = (x: number, dp = 2): string => `${x < 0 ? '−' : ''}${Math.abs(roundTo(x, dp)).toLocaleString('en-IN', { maximumFractionDigits: dp })}`;
export const paisa = (x: number): number => roundTo(x, 2);
/** 'above' or 'below': where the price stands against the estimate. */
export const side = (price: number, value: number): 'above' | 'below' => (price > value ? 'above' : 'below');
