import type { DeskUnit } from '../types';
import { draftUnit, opinionsUnit, reportUnit } from './U17.theory';

/** U17 The audit report, and modified opinions. */
export const units: readonly DeskUnit[] = [opinionsUnit, reportUnit, draftUnit];
