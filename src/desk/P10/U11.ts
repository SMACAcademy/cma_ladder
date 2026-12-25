import type { DeskUnit } from '../types';
import { officeUnit } from './U11.cases';
import { committeeUnit, jointUnit } from './U11.tables';

/** U11 Branch audit, joint audit and the audit committee. */
export const units: readonly DeskUnit[] = [officeUnit, jointUnit, committeeUnit];
