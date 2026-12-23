/** Written units of C28: production and purchase budgets, production and labour budgets, two cash budgets, and theory. */
import type { DeskUnit } from '../types';
import { cashUnit, overdraftUnit } from './C28.cash';
import { labourUnit, purchasesUnit } from './C28.functional';
import { theoryUnit } from './C28.theory';

export const units: readonly DeskUnit[] = [purchasesUnit, labourUnit, cashUnit, overdraftUnit, theoryUnit];
