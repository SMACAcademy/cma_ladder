import type { DeskUnit } from '../types';
import { officeUnit } from './U12.cases';
import { datesUnit, fourUnit } from './U12.tables';

/** U12 Cost audit. */
export const units: readonly DeskUnit[] = [officeUnit, datesUnit, fourUnit];
