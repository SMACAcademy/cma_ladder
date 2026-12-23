import type { DeskUnit } from '../types';
import { statementUnit } from './C14.statement';
import { theoryUnit } from './C14.theory';

/** C14 Cost Accounting Standards 13 to 24. */
export const units: readonly DeskUnit[] = [statementUnit, theoryUnit];
