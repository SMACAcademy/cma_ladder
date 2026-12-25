import type { DeskUnit } from '../types';
import { numberUnit } from './T11.number';
import { sampleUnit } from './T11.sample';
import { theoryUnit } from './T11.theory';
import { watchUnit } from './T11.watch';

/** T11 Method study, time study and work measurement. */
export const units: readonly DeskUnit[] = [theoryUnit, watchUnit, sampleUnit, numberUnit];
