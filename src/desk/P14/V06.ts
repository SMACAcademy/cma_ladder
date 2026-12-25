/** V06 Social cost benefit analysis: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { roadUnit } from './V06.road';
import { stagesUnit } from './V06.stages';
import { theoryUnit } from './V06.theory';
import { wholeUnit } from './V06.whole';

export const units: readonly DeskUnit[] = [wholeUnit, roadUnit, stagesUnit, theoryUnit];
