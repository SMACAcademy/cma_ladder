import type { DeskUnit } from '../types';
import { officeUnit } from './U13.cases';
import { fourUnit, yearsUnit } from './U13.tables';

/** U13 Secretarial audit. */
export const units: readonly DeskUnit[] = [officeUnit, fourUnit, yearsUnit];
