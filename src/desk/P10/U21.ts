import type { DeskUnit } from '../types';
import { profitUnit } from './U21.profit';
import { firmsUnit, itemsUnit, loansUnit } from './U21.theory';

/** U21 Audit of banks. */
export const units: readonly DeskUnit[] = [firmsUnit, loansUnit, profitUnit, itemsUnit];
