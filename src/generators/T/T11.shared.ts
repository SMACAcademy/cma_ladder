/** Pieces shared by the figure and word templates of T08 to T11 and T20: number formats, workplaces, and short builders for scenes. */
import { toDecimals } from '@/engine/math/round';
import { err, type Scene } from '../C/costing.shared';
import type { OptionFormat } from '../shared/objective';

export { twoMarks } from '../C/C10.shared';

export const TENTHS: OptionFormat = { dp: 1, text: (n) => toDecimals(n, 1), roundingNote: 'Figures in the options are rounded to one decimal place.' };
export const HUNDREDTHS: OptionFormat = { dp: 2, text: (n) => toDecimals(n, 2), roundingNote: 'Figures in the options are rounded to two decimal places.' };

/** Small whole numbers, which may stand one apart. */
export const INTEGER: OptionFormat = { dp: 1, text: (n) => String(n), roundingNote: 'Figures in the options are rounded to one decimal place.' };

/** '12' or '12.5': a figure of a working with no more decimals than it needs. */
export const plain = (n: number, dp = 2): string => String(Math.round(n * 10 ** dp) / 10 ** dp);
export const whole = (n: number): boolean => Math.abs(n - Math.round(n)) < 1e-9;

export type Wrong = readonly [text: string, mistake: string, why: string];
/** A scene with its right option, the wrong option learners choose most, two others, and the reason. */
export const scene = (stem: string, correct: string, key: Wrong, b: Wrong, c: Wrong, why: string): Scene => ({
  stem,
  correct,
  wrong: [err(...key, true), err(...b), err(...c)],
  why,
});
