import type { DeskUnit } from '../types';
import { boxesUnit } from './D03.boxes';
import { functionsUnit } from './D03.theory';
import { usesUnit } from './D03.uses';

/** D03 Data processing and organisation. */
export const units: readonly DeskUnit[] = [functionsUnit, boxesUnit, usesUnit];
