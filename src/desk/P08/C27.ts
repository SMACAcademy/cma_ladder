/** Written units of C27: flexible budgets at several levels and from two levels, a budget report with ratios, a budget for next year, and theory. */
import type { DeskUnit } from '../types';
import { levelsUnit, reportUnit, thirdUnit } from './C27.budgets';
import { nextYearUnit } from './C27.nextyear';
import { theoryUnit } from './C27.theory';

export const units: readonly DeskUnit[] = [levelsUnit, thirdUnit, reportUnit, theoryUnit, nextYearUnit];
