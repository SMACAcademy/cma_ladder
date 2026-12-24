import type { DeskUnit } from '../types';
import { cashUnit } from './C45.cash';
import { reportUnit, stepsUnit } from './C45.flexible';
import { chainUnit, masterUnit } from './C45.master';
import { theoryUnit } from './C45.theory';

/** C45 Flexible, functional and master budgets. */
export const units: readonly DeskUnit[] = [stepsUnit, reportUnit, chainUnit, masterUnit, theoryUnit, cashUnit];
