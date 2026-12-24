/** Written units of N09: two chances and one profit, a whole question on two plans, a job with two paths, a cash budget, and theory. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { cashUnit } from './N09.cash';
import { gangUnit } from './N09.gang';
import { jobUnit } from './N09.job';
import { theoryUnit } from './N09.theory';
import { tripsUnit } from './N09.trips';

export const units: readonly DeskUnit[] = [tripsUnit, wholeQuestion(gangUnit), jobUnit, cashUnit, theoryUnit];
