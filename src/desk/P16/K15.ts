import type { DeskUnit } from '../types';
import { hoursUnit } from './K15.hours';
import { offerUnit, taxUnit } from './K15.offer';
import { outputUnit } from './K15.output';
import { theoryUnit } from './K15.theory';

/** K15 Transfer pricing: capacity, conflicts and goals of the group. */
export const units: readonly DeskUnit[] = [hoursUnit, offerUnit, outputUnit, taxUnit, theoryUnit];
