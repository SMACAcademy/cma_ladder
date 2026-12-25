/** V14 Break-even rent, implicit rate and rent plans: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { leverUnit } from './V14.lever';
import { shapesUnit } from './V14.shapes';
import { theoryUnit } from './V14.theory';
import { wholeUnit } from './V14.whole';

export const units: readonly DeskUnit[] = [wholeUnit, shapesUnit, leverUnit, theoryUnit];
