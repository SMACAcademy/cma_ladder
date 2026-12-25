/** R21 shared pieces: conventions with the date of the rules, and sums in rupees. */
import { formatRupees } from '@/engine/math/money';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';

export { PERCENT, RUPEES, classifyTemplate, computedTextTemplate, err, fact, factTemplate, figureTemplate, grab, item, matchTemplate, percents, sceneTemplate, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
export { PAISE, keyed, tidy, twoMarks } from '../K/K16.shared';
export { patiently, rowsOf } from '../K/K19.shared';
export { scene } from '../V/V23.shared';
export { clear } from './R12.shared';

export const NOW = 'Go by the rules in force in December 2026.';
/** The rules on fraudulent payments change on 1 January 2027. The scheme for small frauds covers frauds of the first year only, so the questions stay within 2027. */
export const FROM_2027 = 'Go by the rules for payments made in 2027.';
/** Templates of facts take no conventions of their own, so the date of the rules is added here. */
export const dated = (t: Template, note = NOW): Template => ({ ...t, generate: (rng, ctx) => { const q = t.generate(rng, ctx); return q && { ...q, conventions: [note, ...q.conventions] }; } });

export const r = (n: number): string => formatRupees(n);
/** The rupee sums in the text of a question, in their order. */
export const rupeesOf = (q: McqQuestion): number[] => [...q.prompt.text.matchAll(/₹ ([\d,]+(?:\.\d+)?)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
