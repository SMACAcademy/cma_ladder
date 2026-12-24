/** Written questions of A75: the Balance Sheet of Division II, profit and other comprehensive income, changes in equity, and theory. */
import type { DeskUnit } from '../types';
import { changesUnit } from './A75.changes';
import { incomeUnit } from './A75.income';
import { sheetUnit } from './A75.sheet';
import { theoryUnit } from './A75.theory';

export const units: readonly DeskUnit[] = [sheetUnit, incomeUnit, changesUnit, theoryUnit];
