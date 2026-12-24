import type { DeskUnit } from '../types';
import { profitUnit } from './A85.profit';
import { sheetUnit } from './A85.sheet';
import { theoryUnit } from './A85.theory';

/** A85 Events after the reporting period: Ind AS 10 and AS 4. */
export const units: readonly DeskUnit[] = [profitUnit, sheetUnit, theoryUnit];
