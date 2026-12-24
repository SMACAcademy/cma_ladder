/** Written units of T21: two inputs over two years, the hours of a month, and theory. */
import type { DeskUnit } from '../types';
import { hoursUnit } from './T21.hours';
import { theoryUnit } from './T21.theory';
import { yearsUnit } from './T21.years';

export const units: readonly DeskUnit[] = [yearsUnit, hoursUnit, theoryUnit];
