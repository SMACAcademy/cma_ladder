/** Written questions of A32: errors in the year, in a closed year, their effects, and the three stages. */
import type { DeskUnit } from '../types';
import { effectsUnit } from './A32.effects';
import { nextYearUnit } from './A32.nextYear';
import { stagesUnit } from './A32.stages';
import { thisYearUnit } from './A32.thisYear';

export const units: readonly DeskUnit[] = [thisYearUnit, nextYearUnit, effectsUnit, stagesUnit];
