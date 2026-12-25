/** V24 shared pieces: amounts in crore, and the note that dates the rules. */
import { toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import { rupees, type OptionFormat } from '../C/costing.shared';
import { tidy, unitsText } from './V23.shared';

export { keyed, listOf, patiently, pickFund, rowsOf, scene, tidy, twoMarks, unitsText, whole } from './V23.shared';

/** ₹ 1,250 crore, or ₹ 25.65 crore. */
export const crore = (x: number): string => {
  const v = tidy(x);
  return Number.isInteger(v) ? `${rupees(v)} crore` : `₹ ${two(v)} crore`;
};
/** 1012.5 becomes '1,012.50'. */
export const two = (x: number): string => `${unitsText(Math.floor(tidy(x)), 0)}${toDecimals(tidy(x) % 1, 2).slice(1)}`;
/** Whole numbers in the steps, with Indian grouping. */
export const g = (x: number): string => unitsText(x, 0);
export const CRORE: OptionFormat = { dp: 0, text: (n) => crore(n), roundingNote: 'Amounts in the options are rounded to whole crores.' };
export const CRORE2: OptionFormat = { dp: 2, text: (n) => `₹ ${toDecimals(n, 2)} crore`, roundingNote: 'Amounts in the options are rounded to two decimal places.' };
export const NOW = 'Go by the SEBI rules in force in December 2026.';
/** Templates of facts take no conventions of their own, so the date of the rules is added here. */
export const dated = (t: Template): Template => ({ ...t, generate: (rng, ctx) => { const q = t.generate(rng, ctx); return q && { ...q, conventions: [NOW, ...q.conventions] }; } });
