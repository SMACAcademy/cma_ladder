/** Written units of C51: a daily order from records, two measures of a choice, a budget with two open figures, and spread. */
import type { DeskUnit } from '../types';
import { budgetUnit, spreadUnit } from './C51.budget';
import { measuresUnit, orderUnit } from './C51.stock';

export const units: readonly DeskUnit[] = [orderUnit, measuresUnit, budgetUnit, spreadUnit];
