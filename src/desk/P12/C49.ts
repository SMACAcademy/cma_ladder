import type { DeskUnit } from '../types';
import { branchesUnit, reportsUnit } from './C49.reports';
import { centresUnit } from './C49.theory';

/** C49 Responsibility centres and reports. */
export const units: readonly DeskUnit[] = [reportsUnit, branchesUnit, centresUnit];
