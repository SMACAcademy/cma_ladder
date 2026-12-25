/** Written units of S11: one strategy in four functions, productive staff, and production for a growing product. */
import type { DeskUnit } from '../types';
import { functionsUnit } from './S11.functions';
import { plantUnit } from './S11.plant';
import { staffUnit } from './S11.staff';

export const units: readonly DeskUnit[] = [functionsUnit, staffUnit, plantUnit];
