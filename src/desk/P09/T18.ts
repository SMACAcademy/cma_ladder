/** Written units of T18: goods that spoil, cash, a desk by the clock, two stock rules, and theory. */
import type { DeskUnit } from '../types';
import { deskUnit, stockUnit } from './T18.clock';
import { cashUnit, stallUnit } from './T18.fresh';
import { theoryUnit } from './T18.theory';

export const units: readonly DeskUnit[] = [stallUnit, cashUnit, deskUnit, stockUnit, theoryUnit];
