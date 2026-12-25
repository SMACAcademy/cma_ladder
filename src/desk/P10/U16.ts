import type { DeskUnit } from '../types';
import { confirmUnit, owedUnit, rightUnit } from './U16.theory';

/** U16 Audit of other assets, liabilities and equity. */
export const units: readonly DeskUnit[] = [confirmUnit, rightUnit, owedUnit];
