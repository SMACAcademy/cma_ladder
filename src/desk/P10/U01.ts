import type { DeskUnit } from '../types';
import { principlesUnit } from './U01.principles';
import { aimsUnit, pairsUnit } from './U01.theory';

/** U01 Auditing: nature, scope, aims and kinds. */
export const units: readonly DeskUnit[] = [pairsUnit, aimsUnit, principlesUnit];
