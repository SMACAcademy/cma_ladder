import type { DeskUnit } from '../types';
import { scheduleUnit } from './T23.schedule';
import { theoryUnit } from './T23.theory';

/** T23 Project planning, life cycle, Gantt charts and project software. */
export const units: readonly DeskUnit[] = [theoryUnit, scheduleUnit];
