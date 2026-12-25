/**
 * Shared pieces for the finance topics (Paper 11): the cast of companies, tables of yearly flows with their present
 * value factors, option formats for an index, years and rates, and the conventions that these questions print.
 * The builders of questions come from the costing topics.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import { formatRupees, roundTo } from '@/engine/math/money';
import type { Rng } from '../rng';
import { readNumber, rupees, type OptionFormat } from '../C/costing.shared';

export * from '../C/costing.shared';
export { signedErrors, twoMarks } from '../C/C22.shared';

// ---------------------------------------------------------------- companies

const COMPANIES = [
  'Aravalli Ltd', 'Barak Ltd', 'Chenab Ltd', 'Damodar Ltd', 'Falgu Ltd', 'Gomati Ltd', 'Hooghly Ltd', 'Jhelum Ltd',
  'Kosi Ltd', 'Lohit Ltd', 'Manjira Ltd', 'Netravati Ltd', 'Penna Ltd', 'Ravi Ltd', 'Sharavati Ltd', 'Tawa Ltd',
] as const;
/** River names, which say nothing of the trade. */
export const pickCompany = (rng: Rng): string => rng.pick(COMPANIES);

// ---------------------------------------------------------------- how figures are shown

/** A profitability index or other plain ratio: '1.25'. */
export const INDEX: OptionFormat = { dp: 2, text: (n) => toDecimals(n, 2), roundingNote: 'Figures in the options are rounded to two decimal places.' };
/** '3.25 years' */
export const YEARS_2: OptionFormat = { dp: 2, text: (n) => `${toDecimals(n, 2)} years`, roundingNote: 'Years in the options are rounded to two decimal places.' };
/** '14.5%' */
export const PERCENT_1: OptionFormat = { dp: 1, text: (n) => `${toDecimals(n, 1)}%`, roundingNote: 'Rates in the options are rounded to one decimal place.' };

/** A factor as a table prints it: '0.909', or '3.170'. */
export const factorText = (f: number, dp = 3): string => toDecimals(f, dp);
/** '₹ 4,500', or '−₹ 4,500' with a true minus sign. */
export const signedRupees = (n: number): string => `${n < 0 ? '−' : ''}${formatRupees(Math.abs(n))}`;
/** 'Accept, as NPV is ₹ 4,500' or 'Reject, as NPV is −₹ 4,500'. */
export const npvVerdict = (n: number): string => `${n > 0 ? 'Accept' : 'Reject'}, as NPV is ${signedRupees(n)}`;

// ---------------------------------------------------------------- tables by year

/** One line for each year: `['Cash inflow', [40000, 50000]]` gives a column of amounts; strings are printed as they are. */
export function yearsTable(columns: readonly (readonly [head: string, cells: readonly (number | string)[]])[], first = 1, caption?: string): Table {
  const years = columns[0]?.[1].length ?? 0;
  return table(
    ['Year', ...columns.map(([h]) => h)],
    Array.from({ length: years }, (_, i) => [String(i + first), ...columns.map(([, cells]) => (typeof cells[i] === 'number' ? rupees(cells[i] as number) : String(cells[i])))]),
    caption,
  );
}

/** A column of a `yearsTable`, read back from the printed question; found by the start of its heading. */
export function yearColumn(q: Pick<McqQuestion, 'prompt'>, head: string): number[] {
  const t = q.prompt.tables?.find((x) => x.head[0] === 'Year' && x.head.some((h) => h.startsWith(head)));
  const at = t?.head.findIndex((h) => h.startsWith(head)) ?? -1;
  return (t?.rows ?? []).map((r) => readNumber(r[at]));
}

/** '40,000 × 0.909 = ₹ 36,360', for a line of working. */
export const discounted = (flow: number, factor: number, dp = 3): string => `${rupees(flow)} × ${factorText(factor, dp)} = ${rupees(flow * factor)}`;

export const dot = (xs: readonly number[], ys: readonly number[]): number => xs.reduce((s, x, i) => s + x * (ys[i] as number), 0);

// ---------------------------------------------------------------- conventions

export const YEAR_END = 'The outlay is paid now. Each year’s cash flow comes at the end of the year.';
export const EVENLY = 'Within a year, cash comes in evenly.';
export const FACTORS_GIVEN = 'Use the factors given, and no other rounding.';
