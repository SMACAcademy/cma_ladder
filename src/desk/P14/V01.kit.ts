/** Shared by the written questions of V01 to V03: verdicts that may go either way, and factors for a rate. */
import { formatRupees } from '@/engine/math/money';
import { roundTo } from '@/engine/math/round';

export { RATES, factorsOf, levelOf, pickRivals, type Rivals } from '@/generators/V/V02.shared';
export { at, byYear, closing, dot, factorText, grab, inColumn, plainCheck, signed, sum, tidy, yearColumn } from '../P11/finance.kit';
export { amount, near, patient } from '../P16/K16.kit';

/** 'positive' or 'negative', for a figure whose size alone is typed in. */
export const sign = (x: number): string => (x > 0 ? 'positive' : 'negative');
/** '3,237.9', with one decimal. */
export const tenths = (x: number): string => roundTo(x, 1).toLocaleString('en-IN', { minimumFractionDigits: 1 });
export const size = (x: number): string => formatRupees(Math.abs(x));
