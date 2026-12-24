import type { DeskUnit } from '../types';
import { fullUnit, tornUnit, twoUnit } from './C43.profit';
import { theoryUnit } from './C43.theory';

/** C43 Reconciling profit, working back and reading variances. */
export const units: readonly DeskUnit[] = [fullUnit, twoUnit, tornUnit, theoryUnit];
