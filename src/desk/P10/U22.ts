import type { DeskUnit } from '../types';
import { noteUnit, societyUnit, surplusUnit, townUnit } from './U22.theory';

/** U22 Audit of co-operative societies and local bodies. */
export const units: readonly DeskUnit[] = [societyUnit, surplusUnit, townUnit, noteUnit];
