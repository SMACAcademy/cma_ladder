import type { DeskUnit } from '../types';
import { rulesUnit } from './D07.rules';
import { miningUnit } from './D07.theory';

/** D07 Data analysis and data mining. */
export const units: readonly DeskUnit[] = [rulesUnit, miningUnit];
