import type { DeskUnit } from '../types';
import { statementUnit } from './C13.statement';
import { theoryUnit } from './C13.theory';

/** C13 Cost Accounting Standards 1 to 12. */
export const units: readonly DeskUnit[] = [statementUnit, theoryUnit];
