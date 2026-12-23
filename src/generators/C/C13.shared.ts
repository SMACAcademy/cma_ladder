/** What C13 and C14 share: the names of the Cost Accounting Standards in force, and small helpers. */
import type { CommonError, McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { COUNT, PERCENT, RUPEES, amounts, count, err, figureTemplate, money, percents, pickFirm, pickMonth, rupees, val } from './costing.shared';

export { COUNT, PERCENT, RUPEES, amounts, count, err, figureTemplate, money, percents, pickFirm, pickMonth, rupees, table };
export type { CommonError, McqQuestion };

/** Subject of each standard, in the words of its present title (checked on the board's own list, 31 May 2026). */
export const CAS: Readonly<Record<number, string>> = {
  1: 'Classification of cost',
  2: 'Capacity determination',
  3: 'Production and operation overheads',
  4: 'Cost of production, acquisition or supply of goods, or provision of services',
  5: 'Average (equalised) cost of transportation',
  6: 'Material cost',
  7: 'Employee cost',
  8: 'Cost of utilities',
  9: 'Packing material cost',
  10: 'Direct expenses',
  11: 'Administrative overheads',
  12: 'Repairs and maintenance cost',
  13: 'Cost of service cost centre',
  14: 'Pollution control cost',
  15: 'Selling and distribution overheads',
  16: 'Depreciation and amortisation',
  17: 'Interest and financing charges',
  18: 'Research and development costs',
  19: 'Joint costs',
  20: 'Royalty and technical know-how fee',
  21: 'Quality control',
  22: 'Manufacturing cost',
  23: 'Overburden removal cost',
  24: 'Treatment of revenue in cost statements',
};

/** 'CAS 6: Material cost' */
export const named = (n: number): string => `CAS ${n}: ${CAS[n]}`;
export const pairs = (from: number, to: number): [string, string][] => Array.from({ length: to - from + 1 }, (_, i) => [`CAS ${from + i}`, CAS[from + i] as string]);

export const v = (q: McqQuestion, label: string, col = 1): number => val(q, label, col);
