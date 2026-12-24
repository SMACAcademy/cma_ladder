import type { DeskUnit } from '../types';
import { claimsUnit, peopleUnit, yearUnit } from './U14.theory';

/** U14 Audit of income and expenses. */
export const units: readonly DeskUnit[] = [claimsUnit, yearUnit, peopleUnit];
