/** Shared by the written questions on cost of capital, leverage, capital structure and dividends (F16, F17, F28 to F31). */
import type { DeskSheet } from '../types';
import { percentCheck as percentBox, rupeeCheck as rupeeBox } from '../P08/C22.kit';

export { grab, statement, unitCheck, type Row } from '../P08/C22.kit';
export { paise, pct, pickCompany } from '@/generators/F/F16.shared';

export const rupeeCheck = rupeeBox;
/** A percentage that a learner may round in an earlier step: a hair of rounding is let pass. */
export const percentCheck = (...args: Parameters<typeof percentBox>) => ({ ...percentBox(...args), tolerance: 0.05 });

/** All rates written in the text of the question, in order. */
export const rates = (s: DeskSheet): number[] => [...s.prompt.text.matchAll(/(\d+(?:\.\d+)?)%/g)].map((m) => Number(m[1]));
/** Every figure is a whole number above zero, but for noise. */
export const whole = (...xs: number[]): boolean => xs.every((x) => x > 0 && Math.abs(x - Math.round(x)) < 1e-6);
