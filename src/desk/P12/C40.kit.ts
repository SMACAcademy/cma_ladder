/** Shared by the written questions on overhead and sales variances and on profit (C40 to C43): amounts with their direction, statements and small checks. */
import type { Rng } from '@/generators/rng';

/** Makers whose names say nothing of their trade, as each may make any kind of goods. */
export const pickFirm = (rng: Rng): string => rng.pick(['Arunodaya Works', 'Kesari Makers', 'Narmada Products', 'Sahyadri Products', 'Tapti Industries', 'Vaigai Industries', 'Ganga Makers', 'Malwa Works', 'Indravati Industries', 'Kaveri Products']);

export { AMOUNT_ONLY, follow, side, tag, towards, way } from '../P08/C25.kit';
export { grab, rupeeCheck, statement, unitCheck } from '../P08/C22.kit';

export const add = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
/** One of the amounts, with either sign. */
export const eitherWay = (rng: Rng, xs: readonly number[]): number => rng.pick([-1, 1]) * rng.pick(xs);
/** Every amount is large enough to be worth reporting. */
export const apart = (...xs: number[]): boolean => xs.every((x) => Math.abs(x) >= 200);
export const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
/** '+ ₹ 400' or '− ₹ 400' in a sum. */
export const sign = (n: number): string => (n < 0 ? '−' : '+');
/** Amounts written with a direction in the text of a question, in order: '₹ 1,200 adverse' is −1,200. */
export const directed = (text: string): number[] => [...text.matchAll(/₹ ([\d,]+) (adverse|favourable)/g)].map((m) => (m[2] === 'adverse' ? -1 : 1) * Number(m[1]!.replace(/,/g, '')));
