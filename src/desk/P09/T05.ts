import type { DeskUnit } from '../types';
import { crewUnit } from './T05.crew';
import { daysUnit } from './T05.days';
import { plansUnit } from './T05.plans';
import { theoryUnit } from './T05.theory';

/** T05 Aggregate planning. */
export const units: readonly DeskUnit[] = [plansUnit, daysUnit, crewUnit, theoryUnit];
