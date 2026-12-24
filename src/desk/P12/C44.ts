import type { DeskUnit } from '../types';
import { salesUnit } from './C44.sales';
import { theoryUnit } from './C44.theory';

/** C44 Forecasts, budgets and the budget process. */
export const units: readonly DeskUnit[] = [salesUnit, theoryUnit];
