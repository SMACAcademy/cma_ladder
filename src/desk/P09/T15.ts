import type { DeskUnit } from '../types';
import { hoursUnit } from './T15.hours';
import { pointsUnit } from './T15.points';
import { roundsUnit } from './T15.rounds';
import { salesUnit } from './T15.sales';
import { theoryUnit } from './T15.theory';

/** T15 Job evaluation, and the assignment problem. */
export const units: readonly DeskUnit[] = [pointsUnit, hoursUnit, salesUnit, theoryUnit, roundsUnit];
