/** V22 shared pieces: durations in years with two decimals, tables of payments with their present values, and conventions. */
import type { Table } from '@/content/types';
import { discount } from '@/engine/finance/annuity';
import { bondFlows } from '@/engine/investment/bonds';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { OptionFormat } from '../shared/objective';
import { rupees } from './V21.shared';

export * from './V21.shared';

export const YEARS_2: OptionFormat = { dp: 2, text: (n) => `${toDecimals(n, 2)} years`, roundingNote: 'Times in the options are rounded to two decimal places.' };
export const POINTS: OptionFormat = { dp: 0, text: (n) => `${Math.round(n)} basis points`, roundingNote: 'Moves in the options are rounded to whole basis points.' };
export const NUMBERS: OptionFormat = { dp: 1, text: (n) => toDecimals(n, 1), roundingNote: 'Figures in the options are rounded to one decimal place.' };

export const p2 = (x: number): string => `${toDecimals(x, 2)}%`;
export const y2 = (x: number): string => `${toDecimals(x, 2)} years`;
export const MACAULAY = 'Duration here is Macaulay duration.';
export const BASIS = 'One basis point is 0.01%.';

/** Payments of a level bond with present values in paise, as printed. */
export function valuedFlows(coupon: number, redemption: number, yieldPct: number, n: number): { flows: number[]; values: number[]; price: number; table: Table } {
  const flows = bondFlows(coupon, redemption, n);
  const values = flows.map((x, i) => roundTo(x * discount(yieldPct, i + 1), 0));
  return {
    flows, values, price: values.reduce((a, b) => a + b, 0),
    table: { head: ['End of year', 'Payment (₹)', `Worth today at ${yieldPct}% (₹)`], rows: flows.map((x, i) => [String(i + 1), rupees(x).replace('₹ ', ''), rupees(values[i] as number).replace('₹ ', '')]) },
  };
}
export const sumOf = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
/** A column of a printed table as figures. */
export const columnOf = (q: { prompt: { tables?: Table[] } }, k: number): number[] => (q.prompt.tables?.[0]?.rows ?? []).map((r) => Number((r[k] ?? '').replace(/[₹,%\s]/g, '').replace(/[a-z]+/g, '')));
