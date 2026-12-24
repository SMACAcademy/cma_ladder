import type { DeskUnit } from '../types';
import { officeUnit, riskUnit } from './U04.theory';

/** U04 Audit risk, internal control and internal check. */
export const units: readonly DeskUnit[] = [riskUnit, officeUnit];
