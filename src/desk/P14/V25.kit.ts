/** Shared by the written questions of V25, V26, V35 and V36. */
export { at, amount, dot, grab, near, patient, plainCheck, sum } from './V01.kit';
export { BP, cents, inPoints, paise, pc, points, rateCheck } from './V21.kit';
export { agrees, inr, num, step, unitsFor } from './kit';
import { roundTo, toDecimals } from '@/engine/math/round';

/** 1,250.375, or 1,250 for a whole number. */
export const unitsOf = (n: number): string => {
  const [a = '0', b = ''] = toDecimals(n, 3).split('.');
  return `${Number(a).toLocaleString('en-IN')}${b === '000' ? '' : `.${b}`}`;
};
/** '1 point', '4 points': the size of a whole number of points, without its sign. */
export const wholePoints = (n: number): string => `${Math.abs(n)} ${Math.abs(n) === 1 ? 'point' : 'points'}`;
/** '−2.40%' or '2.40%' */
export const signedRate = (x: number, dp = 2): string => `${roundTo(x, dp) < 0 ? '−' : ''}${toDecimals(Math.abs(x), dp)}%`;
/** The cell of a printed table beside a label, with its sign. */
export function cellOf(s: { prompt: { tables?: { head: string[]; rows: string[][] }[] } }, label: string, col = 1, table = 0): number {
  const raw = (s.prompt.tables?.[table]?.rows.find((r) => r[0] === label)?.[col] ?? '').replace(/[₹,%\s+]/g, '').replace('−', '-');
  return raw === '' ? NaN : Number(raw);
}
