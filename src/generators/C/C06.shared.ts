/** C06 shared pieces: percentages and the sentences that several figure questions print. */
import type { CommonError, McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { PERCENT, RUPEES, amounts, count, err, figureTemplate, money, percents, pickFirm, pickMonth, pickProduct, rupees, val } from './costing.shared';

export { PERCENT, RUPEES, amounts, count, err, figureTemplate, money, percents, pickFirm, pickMonth, pickProduct, rupees, table, val };
export type { CommonError, McqQuestion };

/** `pct` per cent of `base`. */
export const of = (pct: number, base: number): number => (base * pct) / 100;
/** `base` raised by `pct` per cent. */
export const up = (base: number, pct: number): number => (base * (100 + pct)) / 100;
export const v = (q: McqQuestion, label: string, col = 1): number => val(q, label, col);

export const ADMIN = 'Administration overheads relate to production.';
export const WIP = 'Work in progress is valued at works cost, and finished goods at cost of production.';
