import type { DeskUnit } from '../types';
import { casesUnit, ceilingUnit } from './U08.cases';
import { tiesUnit } from './U08.ties';

/** U08 Who may be an auditor: eligibility and disqualification. */
export const units: readonly DeskUnit[] = [casesUnit, ceilingUnit, tiesUnit];
